import {ILLER,BAGLI_MUDURLUKLER} from './il-ilce.js';
/** Resmî liste başlangıç şablonudur. Kullanıcı düzenlemeleri data/records.json'a yazılır. */
export function defaultCatalog(){return {provinces:[...ILLER],units:BAGLI_MUDURLUKLER.map(b=>({...b}))};}
const comparable=v=>String(v||'').toLocaleLowerCase('tr-TR');
function clean(value,label,max=90){
  const s=String(value??'').trim().replace(/\s+/g,' ');
  if(!s || s.length>max || /[<>\x00-\x1F\x7F]/.test(s))throw new Error(`${label}: boş, aşırı uzun veya geçersiz bir değer.`);
  return s;
}
export function normalizeCatalog(raw){
  if(raw == null)return defaultCatalog();
  if(!raw || !Array.isArray(raw.provinces) || !Array.isArray(raw.units))throw new Error('İl / müdürlük kataloğu bozuk.');
  const provinces=[];
  for(const p of raw.provinces){const s=clean(p,'İl',70);if(provinces.some(x=>comparable(x)===comparable(s)))throw new Error('Katalogda yinelenen il var.');provinces.push(s);}
  const units=[];
  for(const entry of raw.units){
    if(!entry || typeof entry!=='object')throw new Error('Geçersiz müdürlük kaydı.');
    const il=clean(entry.il,'İl',70),ilce=clean(entry.ilce,'İlçe',80),tur=clean(entry.tur,'Müdürlük türü',50),ad=clean(entry.ad,'Müdürlük adı',120);
    if(!provinces.includes(il))throw new Error(`Müdürlük için tanımsız il: ${il}`);
    if(units.some(x=>comparable(x.ad)===comparable(ad)))throw new Error(`Müdürlük adı tekrar ediyor: ${ad}`);
    units.push({il,ilce,tur,ad});
  }
  return {provinces,units};
}
export function addProvince(raw,name){
  const catalog=normalizeCatalog(raw),il=clean(name,'İl',70);
  if(catalog.provinces.some(x=>comparable(x)===comparable(il)))throw new Error('Bu il zaten kayıtlı.');
  catalog.provinces.push(il);return catalog;
}
export function addUnit(raw,{il,ilce,tur='Tapu',ad}={}){
  const catalog=normalizeCatalog(raw);
  if(!catalog.provinces.includes(il))throw new Error('Önce geçerli bir il seçin.');
  ilce=clean(ilce,'İlçe',80);
  if(!['Tapu','Kadastro','Diğer'].includes(tur))throw new Error('Müdürlük türünü kontrol edin.');
  ad=clean(ad||`${ilce} ${tur==='Diğer'?'':tur+' '}Müdürlüğü`,'Müdürlük adı',120);
  if(catalog.units.some(x=>comparable(x.ad)===comparable(ad)))throw new Error('Bu müdürlük adı zaten kayıtlı. Benzer adlar için ayırt edici bir ad girin.');
  catalog.units.push({il,ilce,tur,ad});return catalog;
}
export function deleteUnit(raw,name,{tickets=[],assets=[]}={}){
  const catalog=normalizeCatalog(raw),ad=String(name||'');
  if(!catalog.units.some(x=>x.ad===ad))throw new Error('Silinecek müdürlük bulunamadı.');
  if(tickets.some(x=>x.unit===ad)||assets.some(x=>x.unit===ad))throw new Error('Bu müdürlüğe bağlı arıza/geçmiş arıza veya cihaz kaydı var. Önce ilgili kayıtları başka müdürlüğe taşıyın.');
  catalog.units=catalog.units.filter(x=>x.ad!==ad);return catalog;
}
export function deleteProvince(raw,name){
  const catalog=normalizeCatalog(raw),il=String(name||'');
  if(!catalog.provinces.includes(il))throw new Error('Silinecek il bulunamadı.');
  if(catalog.units.some(x=>x.il===il))throw new Error('Bu ile bağlı müdürlükler var. Önce bu müdürlükleri kaldırın.');
  catalog.provinces=catalog.provinces.filter(x=>x!==il);return catalog;
}
export const catalogProvinceUnits=(catalog,il)=>(catalog?.units||[]).filter(x=>x.il===il);
export const catalogUnitInfo=(catalog,ad)=>(catalog?.units||[]).find(x=>x.ad===ad)||null;
