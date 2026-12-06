import {catalogUnitInfo,defaultCatalog} from './catalog.js';
/** Sonuçlandırılmış/iptal edilmiş iş emirlerini aktif kayıtları silmeden geçmişte gösterir. */
export const GECMIS_DURUMLARI = Object.freeze(['Tamir Edildi','Teslim Edildi','İptal / İade']);
export function kapanisTarihi(ticket) {
  return String(ticket?.closedAt || ticket?.updatedAt || ticket?.openedAt || '').slice(0,10);
}
export function gecmisArizalar(tickets,{query='',status='',province='',unit='',from='',to='',sort='newest'}={},catalog=defaultCatalog()) {
  const q=String(query||'').toLocaleLowerCase('tr-TR').trim();
  const filtered=(Array.isArray(tickets)?tickets:[]).filter(t=>{
    if(!GECMIS_DURUMLARI.includes(t.status))return false;
    if(status && t.status!==status)return false;
    if(unit && t.unit!==unit)return false;
    if(province && catalogUnitInfo(catalog,t.unit)?.il!==province)return false;
    const d=kapanisTarihi(t);
    if(from && (!d || d<from))return false;
    if(to && (!d || d>to))return false;
    return !q || [t.id,t.subject,t.unit,t.brand,t.model,t.inventoryNo,t.category,t.description,t.assignee]
      .some(v=>String(v||'').toLocaleLowerCase('tr-TR').includes(q));
  });
  filtered.sort((a,b)=>{
    const first=String(a.closedAt||a.updatedAt||a.openedAt||'');
    const second=String(b.closedAt||b.updatedAt||b.openedAt||'');
    const cmp=first.localeCompare(second);
    return sort==='oldest'?cmp:-cmp;
  });
  return filtered;
}
