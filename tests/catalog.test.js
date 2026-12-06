import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultCatalog,normalizeCatalog,addProvince,addUnit,deleteProvince,deleteUnit,catalogUnitInfo,catalogProvinceUnits} from '../js/catalog.js';
import {emptyDoc,normalizeDoc} from '../js/data.js';
import {assetsByDirectorate,regionOfUnit} from '../js/directorates.js';
import {gecmisArizalar} from '../js/history.js';

test('v1.6 kayıt dosyası 54 resmî müdürlükle otomatik açılır ve mevcut kayıtlar korunur',()=>{
 const doc=normalizeDoc({tickets:[{id:'BT-01',unit:'Aladağ Tapu Müdürlüğü'}],assets:[],activity:[]});
 assert.equal(doc.unitCatalog.provinces.length,4);
 assert.equal(doc.unitCatalog.units.length,54);
 assert.equal(doc.tickets[0].id,'BT-01');
 assert.equal(emptyDoc().unitCatalog.units.length,54);
});
test('il ve ilçe/müdürlük eklenmesi mevcut listeyi bozmadan kaydedilir',()=>{
 let c=addProvince(defaultCatalog(),'Gaziantep');
 c=addUnit(c,{il:'Gaziantep',ilce:'Şehitkamil',tur:'Tapu'});
 assert.equal(c.provinces.length,5);assert.equal(c.units.length,55);
 assert.equal(catalogUnitInfo(c,'Şehitkamil Tapu Müdürlüğü').il,'Gaziantep');
 assert.equal(catalogProvinceUnits(c,'Gaziantep').length,1);
 assert.equal(normalizeDoc({tickets:[],assets:[],unitCatalog:c}).unitCatalog.provinces[4],'Gaziantep');
 const a=[{id:'VAR-1000',unit:'Şehitkamil Tapu Müdürlüğü',brand:'HP'}];
 assert.equal(regionOfUnit(a[0].unit,c),'Gaziantep');
 assert.equal(assetsByDirectorate(a,{region:'Gaziantep'},c).length,1);
 assert.equal(gecmisArizalar([{unit:'Şehitkamil Tapu Müdürlüğü',status:'Tamir Edildi'}],{province:'Gaziantep'},c).length,1);
});
test('aynı ad büyük/küçük harf veya Türkçe karakterle tekrar oluşturulamaz',()=>{
 const c=defaultCatalog();
 assert.throws(()=>addProvince(c,'HATAY'),/zaten kayıtlı/);
 assert.throws(()=>addUnit(c,{il:'Hatay',ilce:'Antakya',tur:'Tapu'}),/zaten kayıtlı/);
 assert.throws(()=>addUnit(c,{il:'Adana',ilce:'Ceyhan',tur:'Diğer',ad:'Antakya Tapu Müdürlüğü'}),/zaten kayıtlı/);
 assert.throws(()=>addProvince(c,'<script>'),/geçersiz/);
});
test('ilgili müdürlükte açık/geçmiş arıza veya cihaz varsa silinemez',()=>{
 const c=defaultCatalog();
 for(const status of ['Tamirde','Tamir Edildi','Teslim Edildi']){
  assert.throws(()=>deleteUnit(c,'Antakya Tapu Müdürlüğü',{tickets:[{unit:'Antakya Tapu Müdürlüğü',status}]}),/bağlı arıza/);
 }
 assert.throws(()=>deleteUnit(c,'Antakya Tapu Müdürlüğü',{assets:[{unit:'Antakya Tapu Müdürlüğü'}]}),/bağlı arıza/);
 assert.throws(()=>deleteProvince(c,'Hatay'),/bağlı müdürlükler/);
});
test('kullanılmayan il ve müdürlük sırayla silinebilir, diğerleri korunur',()=>{
 let c=addProvince(defaultCatalog(),'Gaziantep');
 c=addUnit(c,{il:'Gaziantep',ilce:'Şahinbey',tur:'Tapu'});
 c=deleteUnit(c,'Şahinbey Tapu Müdürlüğü');
 c=deleteProvince(c,'Gaziantep');
 assert.deepEqual(c,defaultCatalog());
 assert.throws(()=>deleteUnit(c,'Bilinmiyor'),/bulunamadı/);
});
test('boş il listesi kalıcıdır; eksik katalog eski sürümle uyumludur',()=>{
 const c={provinces:[],units:[]};
 assert.deepEqual(normalizeCatalog(c),c);
 assert.deepEqual(normalizeDoc({tickets:[],assets:[],unitCatalog:c}).unitCatalog,c);
 assert.equal(normalizeDoc({tickets:[],assets:[]}).unitCatalog.units.length,54);
});
test('bozuk veya çakışan katalog verisi sessizce kabul edilmez',()=>{
 assert.throws(()=>normalizeCatalog({provinces:['Hatay'],units:[{il:'Adana',ilce:'Seyhan',tur:'Tapu',ad:'Seyhan Tapu Müdürlüğü'}]}),/tanımsız il/);
 assert.throws(()=>normalizeCatalog({provinces:['Hatay','hatay'],units:[]}),/yinelenen il/);
 assert.throws(()=>addUnit(defaultCatalog(),{il:'Bursa',ilce:'Osmangazi',tur:'Tapu'}),/geçerli bir il/);
 assert.throws(()=>addUnit(defaultCatalog(),{il:'Hatay',ilce:'Antakya',tur:'Yasak'}),/türünü/);
});
