import test from 'node:test';
import assert from 'node:assert/strict';
import {sessionKey,loadSessionToken,saveSessionToken,clearSessionToken,invalidSessionError} from '../js/session.js';
const repo={owner:'HatemiTai',repo:'TKGM_Bilisim_Destek'};
function memoryStorage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),m};}
test('belirteç sayfa yenilenmesini simgeleyen tekrar okumada korunur',()=>{
 const store=memoryStorage();
 assert.ok(saveSessionToken(repo,' github_pat_secret ',store));
 assert.equal(loadSessionToken(repo,store),'github_pat_secret');
 assert.equal(store.m.size,1);
});
test('her GitHub deposunun oturum anahtarı ayrıdır',()=>{
 const store=memoryStorage();
 saveSessionToken(repo,'token-a',store);
 assert.equal(loadSessionToken({owner:'different',repo:repo.repo},store),'');
 assert.equal(sessionKey(repo),sessionKey({owner:'hatemitai',repo:repo.repo.toLowerCase()}));
});
test('çıkış saklanan tokenı geri dönmemek üzere temizler',()=>{
 const store=memoryStorage();saveSessionToken(repo,'token',store);
 assert.equal(clearSessionToken(repo,store),true);
 assert.equal(loadSessionToken(repo,store),'');
});
test('gizli depolama/erişim engellenince hata oluşturmaz',()=>{
 const blocked={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')},removeItem(){throw new Error('blocked')}};
 assert.equal(loadSessionToken(repo,blocked),'');
 assert.equal(saveSessionToken(repo,'token',blocked),false);
 assert.equal(clearSessionToken(repo,blocked),false);
 assert.equal(saveSessionToken(repo,'',memoryStorage()),false);
});
test('kesin geçersiz oturum ile geçici GitHub servis hatası ayrıştırılır',()=>{
 assert.equal(invalidSessionError({status:401}),true);
 assert.equal(invalidSessionError({status:403,message:'GitHub hesabınızda bu depoya yazma izni yok.'}),true);
 assert.equal(invalidSessionError({status:403,message:'API rate limit exceeded'}),false);
 assert.equal(invalidSessionError({status:429}),false);
 assert.equal(invalidSessionError({status:500}),false);
});
