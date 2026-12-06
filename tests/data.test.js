import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTicketId,makeAssetId,filterTickets,stats,csvCell,esc,normalizeDoc} from '../js/data.js';
import {repositorySettings} from '../js/config.js';
test('takip numarası yıl içinde çakışmaz',()=>{
 const ds=[{id:'BT-2026-0001'},{id:'BT-2025-0099'},{id:'BT-2026-0024'}];
 assert.equal(makeTicketId(ds,new Date('2026-12-05T10:00Z')),'BT-2026-0025');
 assert.equal(makeTicketId(ds,new Date('2027-01-01T10:00Z')),'BT-2027-0001');
});
test('envanter numarası benzersiz ilerler',()=>assert.equal(makeAssetId([{id:'VAR-0002'},{id:'VAR-0123'}]),'VAR-0124'));
test('arama ve filtreleme Türkçe karakterleri destekler',()=>{
 const arr=[{id:'BT-1',unit:'Antakya Tapu Müdürlüğü',subject:'Yazıcı arızası',status:'Tamirde',priority:'Yüksek',updatedAt:'2026-12-01'},{id:'BT-2',unit:'Aladağ Tapu Müdürlüğü',subject:'Bilgisayar',status:'Teslim Edildi',priority:'Düşük',updatedAt:'2026-11-01'}];
 assert.equal(filterTickets(arr,{query:'YAZICI'}).length,1);
 assert.equal(filterTickets(arr,{unit:'Antakya Tapu Müdürlüğü',priority:'Yüksek'}).length,1);
 assert.equal(stats(arr)['Tamirde'],1);
});
test('CSV formül enjeksiyonu ve HTML metni güvenli kaçış',()=>{
 assert.equal(csvCell('=HYPERLINK("bad")'),`"'=HYPERLINK(""bad"")"`);
 assert.equal(esc('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');
});
test('veri belgeleri beklenen alanlara göre doğrulanır',()=>{
 assert.throws(()=>normalizeDoc({tickets:{},assets:[]}));
 assert.deepEqual(normalizeDoc({tickets:[],assets:[]}).activity,[]);
});
test('GitHub Pages konumu depo adresine çözülür',()=>{
 const s=repositorySettings({owner:'',repo:'',branch:'main',dataPath:'data/records.json'},{hostname:'kurum.github.io',pathname:'/tkgm-bilisim-destek/'});
 assert.equal(s.owner,'kurum');assert.equal(s.repo,'tkgm-bilisim-destek');assert.equal(Object.hasOwn(s,'admins'),false);
});

test('canlı depo ayarları yönetici listesi gerektirmez',async()=>{
 const {CONFIG}=await import('../js/config.js');
 const s=repositorySettings(CONFIG,{hostname:'hatemitai.github.io',pathname:'/TKGM_Bilisim_Destek/'});
 assert.deepEqual([s.owner,s.repo,s.branch],['hatemitai','TKGM_Bilisim_Destek','main']);
 assert.equal(Object.hasOwn(s,'admins'),false);
});
