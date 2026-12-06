import test from 'node:test';
import assert from 'node:assert/strict';
import {isHandoverEligible,handoverReference,validateHandover} from '../js/tutanak.js';
const completed={id:'BT-2026-0091',status:'Tamir Edildi'};
const form={handoverDate:'2026-12-05',testResult:'Başarılı',operations:'Disk sağlığı kontrol edildi; termal bakım yapıldı.'};
test('PDF tutanağı yalnızca tamamlanan cihazlar için açılır',()=>{
 assert.equal(isHandoverEligible(completed),true);
 assert.equal(isHandoverEligible({...completed,status:'Teslim Edildi'}),true);
 for(const status of ['Tamirde','Parça Bekliyor','Test Sürecinde','Yeni Talep','İptal / İade'])assert.equal(isHandoverEligible({...completed,status}),false);
});
test('PDF tutanak numarası kayıt ve tarihe göre oluşturulur',()=>{
 assert.equal(handoverReference(completed,'2026-12-05'),'BT-2026-0091-TT-20261205');
 assert.equal(handoverReference({...completed,id:'<bad>!!'},'2026-12-05'),'bad-TT-20261205');
});
test('zorunlu tutanak alanları kontrol edilir',()=>{
 assert.equal(validateHandover(completed,form),true);
 assert.throws(()=>validateHandover({...completed,status:'Tamirde'},form),/yalnızca/);
 assert.throws(()=>validateHandover(completed,{...form,operations:'  '}),/bakım/);
 assert.throws(()=>validateHandover(completed,{...form,testResult:'Seçiniz'}),/Test/);
 assert.throws(()=>validateHandover(completed,{...form,handoverDate:'2026-12'}),/teslim tarihi/);
 assert.throws(()=>validateHandover(completed,{...form,operations:'a'.repeat(3501)}),/uzun/);
});
