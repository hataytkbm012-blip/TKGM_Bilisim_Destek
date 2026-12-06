import test from 'node:test';
import assert from 'node:assert/strict';
import {ILLER,BAGLI_MUDURLUKLER,birimBilgisi,birimlerByIl,RESMI_BIRIM_ADLARI,KAYNAK_URL} from '../js/il-ilce.js';
import {regionOfUnit,directorateUnits,assetsByDirectorate,directorateCounts,makeStaffCommentId,recentStaffComments,issueLink} from '../js/directorates.js';
import {normalizeDoc,emptyDoc,UNITS,esc} from '../js/data.js';
const assets=[
 {id:'VAR-0001',unit:'Antakya Tapu Müdürlüğü',brand:'Canon',model:'i-SENSYS',inventoryNo:'ORNEK-01'},
 {id:'VAR-0002',unit:'Adana Kadastro Müdürlüğü',brand:'Dell',model:'Optiplex',inventoryNo:'ORNEK-02'},
 {id:'VAR-0003',unit:'Akdeniz Tapu Müdürlüğü',brand:'HP',model:'ProDesk',inventoryNo:'ORNEK-03'},
 {id:'VAR-0004',unit:'Bölge Müdürlüğü',brand:'Acer',model:'Aspire',inventoryNo:'ORNEK-04'},
 {id:'VAR-0005',unit:'Kayapınar Tapu',brand:'Old',model:'Legacy',inventoryNo:'ORNEK-05'},
 {id:'VAR-0006',unit:'Osmaniye Tapu Müdürlüğü',brand:'Asus',model:'VivoBook',inventoryNo:'ORNEK-06'},
];
test('resmî TKGM sayfası temel alınan 54 müdürlük, dört il ve benzersiz adlar',()=>{
 assert.equal(KAYNAK_URL,'https://www.tkgm.gov.tr/hatay-bm/bagli-mudurlukler');
 assert.deepEqual(ILLER,['Adana','Hatay','Mersin','Osmaniye']);
 assert.equal(BAGLI_MUDURLUKLER.length,54);
 assert.equal(new Set(RESMI_BIRIM_ADLARI).size,54);
 assert.deepEqual(ILLER.map(il=>birimlerByIl(il).length),[16,16,14,8]);
 assert.equal(BAGLI_MUDURLUKLER.filter(b=>b.tur==='Kadastro').length,4);
});
test('müdürlük adı, ilçe, il ve tür doğru eşlenir',()=>{
 assert.deepEqual(birimBilgisi('Yenişehir Tapu Müdürlüğü'),{il:'Mersin',ilce:'Yenişehir',tur:'Tapu',ad:'Yenişehir Tapu Müdürlüğü'});
 assert.equal(regionOfUnit('Antakya Tapu Müdürlüğü'),'Hatay');
 assert.equal(regionOfUnit('Adana Kadastro Müdürlüğü'),'Adana');
 assert.equal(regionOfUnit('Osmaniye Tapu Müdürlüğü'),'Osmaniye');
 assert.equal(regionOfUnit('Akdeniz Tapu Müdürlüğü'),'Mersin');
 assert.equal(regionOfUnit('Kayapınar Tapu'),null);
 assert.equal(regionOfUnit('Bölge Müdürlüğü'),null);
 assert.equal(directorateUnits(UNITS).length,54);
 assert(!directorateUnits(UNITS).includes('Bölge Müdürlüğü'));
});
test('envanter yalnızca resmî 54 müdürlüğe göre filtrelenir',()=>{
 assert.deepEqual(assetsByDirectorate(assets).map(a=>a.id),['VAR-0001','VAR-0002','VAR-0003','VAR-0006']);
 assert.deepEqual(assetsByDirectorate(assets,{region:'Adana'}).map(a=>a.id),['VAR-0002']);
 assert.deepEqual(assetsByDirectorate(assets,{region:'Osmaniye'}).map(a=>a.id),['VAR-0006']);
 assert.deepEqual(assetsByDirectorate(assets,{region:'Mersin',query:'prodesk'}).map(a=>a.id),['VAR-0003']);
 assert.equal(directorateCounts(assets,['Antakya Tapu Müdürlüğü'])[0].count,1);
});
test('v1.2/v1.4 veri belgesi personel yorumlarını korur',()=>{
 assert.deepEqual(normalizeDoc({tickets:[],assets:[]}).staffComments,[]);
 assert.deepEqual(emptyDoc().staffComments,[]);
 assert.deepEqual(normalizeDoc({tickets:[],assets:[],staffComments:[{id:'PY-0001'}]}).staffComments,[{id:'PY-0001'}]);
});
test('personel yorumları kimlikli ve tarih sıralı kalır',()=>{
 const comments=[{id:'PY-0001',assetId:'VAR-0002',createdAt:'2026-11-30'},{id:'PY-0024',assetId:'VAR-0001',createdAt:'2026-12-05'},{id:'PY-0003',assetId:'VAR-9999',createdAt:'2026-12-06'}];
 assert.equal(makeStaffCommentId(comments),'PY-0025');
 assert.deepEqual(recentStaffComments(comments,assets).map(c=>c.id),['PY-0024','PY-0001']);
});
test('yorum GitHub issue bağlantısı ve HTML kaçış denetimi',()=>{
 const url=new URL(issueLink({owner:'hatemitai',repo:'TKGM_Bilisim_Destek'},{asset:assets[1],category:'Arıza Bildirimi',text:'Yazıcı için destek isteği'}));
 assert.equal(url.hostname,'github.com');
 assert.equal(url.pathname,'/hatemitai/TKGM_Bilisim_Destek/issues/new');
 assert(url.searchParams.get('body').includes('Yazıcı için destek isteği'));
 assert.equal(esc('<script>'),'&lt;script&gt;');
});
