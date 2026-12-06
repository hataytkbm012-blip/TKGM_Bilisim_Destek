import test from 'node:test';
import assert from 'node:assert/strict';
import {authenticate,readGitHubDoc,saveGitHubDoc,GitHubError} from '../js/github.js';
const settings={owner:'testadmin',repo:'demo',branch:'main',dataPath:'data/records.json'};
const doc={version:1,tickets:[],assets:[],activity:[]};
const b64=(v)=>Buffer.from(JSON.stringify(v),'utf8').toString('base64');
test('API kullanıcı ve depo yazma yetkilerini doğrular',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>new Response(JSON.stringify(url.endsWith('/user')?{login:'testadmin'}:{permissions:{push:true}}),{status:200});
 try{assert.equal((await authenticate('token',settings)).login,'testadmin');}finally{globalThis.fetch=original;}
});
test('GET dosya okuyabilir, PUT mevcut SHA kontrolüyle kaydeder',async()=>{
 const original=globalThis.fetch;let writes=0;
 globalThis.fetch=async(url,options={})=>{
  if(options.method==='PUT') {writes++;const body=JSON.parse(options.body);assert.equal(body.sha,'abc123');assert.equal(Buffer.from(body.content,'base64').toString('utf8').includes('"tickets"'),true);return new Response(JSON.stringify({content:{sha:'def456'}}),{status:200});}
  return new Response(JSON.stringify({type:'file',sha:'abc123',content:b64(doc)}),{status:200});
 };
 try{const get=await readGitHubDoc('token',settings);assert.equal(get.sha,'abc123');assert.equal(await saveGitHubDoc('token',settings,'abc123',get.data,'commit'),'def456');assert.equal(writes,1);}finally{globalThis.fetch=original;}
});
test('çakışan SHA üzerine yazmayı engeller',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>new Response(JSON.stringify({type:'file',sha:'different',content:b64(doc)}),{status:200});
 try{await assert.rejects(()=>saveGitHubDoc('token',settings,'outdated',doc,'commit'),error=>error instanceof GitHubError && error.status===409);}finally{globalThis.fetch=original;}
});

test('GitHub yazma izni olmayan kullanıcı yönetici olamaz',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>new Response(JSON.stringify(url.endsWith('/user')?{login:'guest'}:{full_name:'testadmin/demo',permissions:{push:false,admin:false}}),{status:200});
 try{await assert.rejects(()=>authenticate('token',settings),error=>error instanceof GitHubError && error.status===403);}finally{globalThis.fetch=original;}
});
test('yazma izni olan işbirlikçi otomatik tanınır',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>new Response(JSON.stringify(url.endsWith('/user')?{login:'helper'}:{full_name:'testadmin/demo',permissions:{push:true,admin:false}}),{status:200});
 try{const u=await authenticate('token',settings);assert.equal(u.login,'helper');assert.equal(u.role,'Yazma yetkili işbirlikçi');}finally{globalThis.fetch=original;}
});
test('başka bir depoya ait API sonucu reddedilir',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>new Response(JSON.stringify(url.endsWith('/user')?{login:'helper'}:{full_name:'other/repo',permissions:{push:true,admin:true}}),{status:200});
 try{await assert.rejects(()=>authenticate('token',settings),/farklı bir depo/);}finally{globalThis.fetch=original;}
});
test('token geçersizse yönetici girişi engellenir',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>new Response(JSON.stringify({message:'Bad credentials'}),{status:401});
 try{await assert.rejects(()=>authenticate('bad-token',settings),error=>error instanceof GitHubError && error.status===401);}finally{globalThis.fetch=original;}
});
