import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CONFIG} from '../js/config.js';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Hatay XII. bölge kimliği merkezi yapılandırmada tanımlı',()=>{
 assert.equal(CONFIG.regionCode,'XII.');
 assert.equal(CONFIG.regionCity,'HATAY');
 assert.equal(CONFIG.organization,'Tapu ve Kadastro XII. (HATAY) Bölge Müdürlüğü');
});
test('arayüz ve PDF kurumsal başlık için merkezi yapılandırmayı kullanır',()=>{
 const app=read('js/app.js');const pdf=read('js/tutanak.js');
 assert.match(app,/CONFIG\.regionCode/);
 assert.match(app,/CONFIG\.regionCity/);
 assert.match(app,/CONFIG\.organization/);
 assert.match(pdf,/CONFIG\.regionCode/);
 assert.match(pdf,/CONFIG\.regionCity/);
});
test('HTML ve PWA manifest Hatay XII. adını kullanır',()=>{
 assert.match(read('index.html'),/XII\. \(HATAY\)/);
 assert.match(read('manifest.webmanifest'),/XII\. \(HATAY\)/);
});
test('aktif kaynaklarda Diyarbakır VII. eski kurumsal adı kalmamıştır',()=>{
 for(const path of ['js/app.js','js/config.js','js/tutanak.js','index.html','manifest.webmanifest','README.md']){
   const content=read(path);
   assert.doesNotMatch(content,/VII\.\s*(?:\(D[iİıI]YARBAKIR\)|BÖLGE)|Diyarbakır|DİYARBAKIR/i, path);
 }
});
