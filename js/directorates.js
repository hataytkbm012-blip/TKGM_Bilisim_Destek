import {ILLER,birimBilgisi} from './il-ilce.js';
import {catalogUnitInfo,defaultCatalog} from './catalog.js';
/** Bağlı müdürlük envanteri ve yönetici onaylı personel yorumları. */
export const FEEDBACK_TYPES = Object.freeze(['Arıza Bildirimi','Kullanım Deneyimi','İyileştirme Önerisi','Teşekkür','Diğer']);
export const REGION_FILTERS = Object.freeze(['Tümü',...ILLER]);
export function regionOfUnit(unit,catalog=defaultCatalog()) {
  const info=catalogUnitInfo(catalog,unit);
  return info?.il || null;
}
export function directorateUnits(units,catalog=defaultCatalog()) {return units.filter(u=>Boolean(catalogUnitInfo(catalog,u)));}
export function assetsByDirectorate(assets,{region='Tümü',unit='',query=''}={},catalog=defaultCatalog()) {
  const q=String(query).toLocaleLowerCase('tr-TR').trim();
  return assets.filter(a=>{
    const il=regionOfUnit(a.unit,catalog);
    if(!catalog.provinces.includes(il))return false;
    if(region!=='Tümü'&&il!==region)return false;
    if(unit&&unit!==a.unit)return false;
    return !q||[a.id,a.inventoryNo,a.brand,a.model,a.unit,a.category,a.location,a.userLabel].some(v=>String(v||'').toLocaleLowerCase('tr-TR').includes(q));
  });
}
export function directorateCounts(assets,units,catalog=defaultCatalog()){return units.map(unit=>({unit,region:regionOfUnit(unit,catalog),count:assets.filter(a=>a.unit===unit).length}));}
export function makeStaffCommentId(comments){const max=comments.reduce((n,c)=>{const m=/^PY-(\d+)$/.exec(c.id||'');return m?Math.max(n,Number(m[1])):n;},0);return `PY-${String(max+1).padStart(4,'0')}`;}
export function recentStaffComments(comments,assets,limit=6){const active=new Set(assets.map(a=>a.id));return comments.filter(c=>active.has(c.assetId)).slice().sort((a,b)=>Date.parse(b.createdAt||0)-Date.parse(a.createdAt||0)).slice(0,limit);}
export function issueLink(settings,{asset,category,text}) {
  if(!asset?.id)throw new Error('Yorum için bir cihaz seçin.');
  const title=`[PERSONEL YORUMU] ${asset.id} - ${category}`;
  const body=`Cihaz kayıt no: ${asset.id}\nBirim: ${asset.unit}\nKategori: ${category}\n\nYorum / geri bildirim:\n${String(text||'').trim()}\n\nNOT: Bu GitHub kaydı HERKESE AÇIKTIR. Personel adı, telefon, IP, parola, cihaz seri numarası veya gizli kurumsal bilgi girmeyin. Gönderilen talep uygulamanın yorum panelinde otomatik yayımlanmaz; yönetici incelemesi gerekir.`;
  return `https://github.com/${encodeURIComponent(settings.owner)}/${encodeURIComponent(settings.repo)}/issues/new?${new URLSearchParams({title,body})}`;
}
