import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GECMIS_DURUMLARI,gecmisArizalar,kapanisTarihi} from '../js/history.js';
import {BAGLI_MUDURLUKLER,ILLER} from '../js/il-ilce.js';
import {UNITS} from '../js/data.js';
const cases=[
 {id:'BT-01',unit:'Antakya Tapu Müdürlüğü',subject:'Yazıcı',status:'Tamirde',openedAt:'2026-12-01T00:00:00Z'},
 {id:'BT-02',unit:'Antakya Tapu Müdürlüğü',subject:'Yazıcı',status:'Tamir Edildi',openedAt:'2026-12-01T00:00:00Z',closedAt:'2026-12-03T09:00:00Z'},
 {id:'BT-03',unit:'Seyhan Tapu Müdürlüğü',subject:'Network',status:'Teslim Edildi',closedAt:'2026-12-04T09:00:00Z'},
 {id:'BT-04',unit:'Osmaniye Kadastro Müdürlüğü',subject:'Bilgisayar',status:'İptal / İade',updatedAt:'2026-12-05T09:00:00Z'},
 {id:'BT-05',unit:'Mersin Kadastro Müdürlüğü',subject:'Başvuru',status:'Yeni Talep',openedAt:'2026-12-06T09:00:00Z'}
];
test('resmî il/müdürlük listesi 54 kurum ve yalnızca dört il içeriyor',()=>{
 assert.deepEqual(ILLER,['Adana','Hatay','Mersin','Osmaniye']);
 assert.equal(BAGLI_MUDURLUKLER.length,54);
 assert.equal(UNITS.length,54);
 assert.equal(new Set(UNITS).size,54);
 assert(!UNITS.includes('Kayapınar Tapu'));
 assert(!UNITS.includes('Bölge Müdürlüğü'));
});
test('paketin veri dosyası örnekler ve eski kayıtlar olmadan başlar',()=>{
 const doc=JSON.parse(fs.readFileSync(new URL('../data/records.json',import.meta.url)));
 assert.equal(doc.sample,false);
 for(const k of ['tickets','assets','staffComments','activity']) assert.deepEqual(doc[k],[]);
});
test('geçmişte yalnızca sonuçlandırılmış statüler yer alır',()=>{
 assert.deepEqual(GECMIS_DURUMLARI,['Tamir Edildi','Teslim Edildi','İptal / İade']);
 assert.deepEqual(gecmisArizalar(cases).map(t=>t.id),['BT-04','BT-03','BT-02']);
 assert.equal(gecmisArizalar(cases,{status:'Teslim Edildi'}).length,1);
});
test('il, müdürlük, tarih, arama ve sıra filtreleri uygulanır',()=>{
 assert.deepEqual(gecmisArizalar(cases,{province:'Hatay'}).map(t=>t.id),['BT-02']);
 assert.deepEqual(gecmisArizalar(cases,{unit:'Osmaniye Kadastro Müdürlüğü'}).map(t=>t.id),['BT-04']);
 assert.deepEqual(gecmisArizalar(cases,{from:'2026-12-04',to:'2026-12-05'}).map(t=>t.id),['BT-04','BT-03']);
 assert.deepEqual(gecmisArizalar(cases,{query:'yazıcı'}).map(t=>t.id),['BT-02']);
 assert.deepEqual(gecmisArizalar(cases,{sort:'oldest'}).map(t=>t.id),['BT-02','BT-03','BT-04']);
 assert.equal(kapanisTarihi(cases[3]),'2026-12-05');
});
test('kayıtların aslı filtrelemeyle değiştirilmez',()=>{
 const snapshot=JSON.stringify(cases);
 gecmisArizalar(cases,{province:'Hatay'});
 assert.equal(JSON.stringify(cases),snapshot);
});
