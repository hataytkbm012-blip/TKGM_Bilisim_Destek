import {RESMI_BIRIM_ADLARI} from './il-ilce.js';
import {defaultCatalog,normalizeCatalog} from './catalog.js';
export const STATUS = Object.freeze([
  'Yeni Talep', 'İşleme Alınacak', 'Onay Bekliyor', 'Tamirde',
  'Parça Bekliyor', 'Test Sürecinde', 'Tamir Edildi', 'Teslim Edildi', 'İptal / İade'
]);
export const PRIORITIES = Object.freeze(['Düşük', 'Normal', 'Yüksek', 'Kritik']);
export const CATEGORIES = Object.freeze(['Bilgisayar', 'Yazıcı / Tarayıcı', 'Ağ / İnternet', 'Yazılım', 'Sunucu', 'Güvenlik Kamerası', 'Donanım', 'Diğer']);
export const ASSET_STATUSES = Object.freeze(['Aktif', 'Bakımda', 'Arızalı', 'Hurda / Pasif']);
export const DASH = Object.freeze([
  { status:'Yeni Talep', title:'YENİ TALEPLER', color:'orange', icon:'plus-circle' },
  { status:'İşleme Alınacak', title:'İŞLEME ALINACAKLAR', color:'navy', icon:'clock' },
  { status:'Tamirde', title:'TAMİRDE OLANLAR', color:'green', icon:'tool' },
  { status:'Parça Bekliyor', title:'PARÇA BEKLEYENLER', color:'blue', icon:'package' },
  { status:'Test Sürecinde', title:'TEST SÜRECİNDEKİLER', color:'purple', icon:'activity' },
  { status:'Tamir Edildi', title:'TAMİR EDİLENLER', color:'teal', icon:'check' },
  { status:'Teslim Edildi', title:'TESLİM EDİLENLER', color:'pink', icon:'truck' },
  { status:'İptal / İade', title:'İPTAL / İADE', color:'red', icon:'x-circle' }
]);
export const UNITS = Object.freeze([...RESMI_BIRIM_ADLARI]);
export const emptyDoc = () => ({ version:2, sample:false, tickets:[], assets:[], staffComments:[], activity:[], unitCatalog:defaultCatalog() });
export function normalizeDoc(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('Kayıt dosyası geçersiz.');
  if (!Array.isArray(doc.tickets) || !Array.isArray(doc.assets)) throw new Error('Kayıt dizileri eksik.');
  return { version:2, sample: Boolean(doc.sample), tickets:doc.tickets, assets:doc.assets, staffComments:Array.isArray(doc.staffComments)?doc.staffComments:[], activity:Array.isArray(doc.activity)?doc.activity:[], unitCatalog:normalizeCatalog(doc.unitCatalog) };
}
export function makeTicketId(tickets, date = new Date()) {
  const year = date.getUTCFullYear();
  const start = `BT-${year}-`;
  const max = tickets.reduce((m,t) => t.id?.startsWith(start) ? Math.max(m, Number.parseInt(t.id.slice(start.length),10)||0) : m, 0);
  return `${start}${String(max + 1).padStart(4,'0')}`;
}
export function makeAssetId(assets) {
  const max=assets.reduce((m,a) => Math.max(m, /^VAR-(\d+)$/.test(a.id || '')?Number(a.id.slice(4)):0),0);
  return `VAR-${String(max+1).padStart(4,'0')}`;
}
export function filterTickets(tickets,{query='',status='',priority='',unit='',sort='newest'}={}) {
  const q=query.toLocaleLowerCase('tr-TR').trim();
  const filtered=tickets.filter(t => {
    if(status && t.status!==status) return false;
    if(priority && t.priority!==priority) return false;
    if(unit && t.unit!==unit) return false;
    return !q || [t.id,t.subject,t.unit,t.category,t.brand,t.model,t.inventoryNo,t.description,t.assignee].some(v=>String(v||'').toLocaleLowerCase('tr-TR').includes(q));
  });
  return filtered.sort((a,b) => sort==='oldest'?Date.parse(a.openedAt||'')-Date.parse(b.openedAt||'') : sort==='priority'?PRIORITIES.indexOf(b.priority)-PRIORITIES.indexOf(a.priority) : Date.parse(b.updatedAt||b.openedAt||'')-Date.parse(a.updatedAt||a.openedAt||''));
}
export function stats(tickets) {
  return Object.fromEntries(STATUS.map(status=>[status,tickets.filter(t=>t.status===status).length]));
}
export function csvCell(value) {
  const str=String(value??'');
  const safe = /^[\s]*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g,'""')}"`;
}
export function toCSV(rows, fields) {
  return '\uFEFF'+[fields.map(f=>csvCell(f[0])).join(';'),...rows.map(row=>fields.map(f=>csvCell(row[f[1]])).join(';'))].join('\r\n');
}
export function esc(value) {
  return String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export const formatDate = (iso) => {
  if(!iso) return '—';
  const d=new Date(iso);
  return Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}).format(d) : '—';
};
export function isoOrNull(input) {return input ? `${input}T12:00:00.000Z` : null;}
export function isValidISO(input) {return !input || (Number.isFinite(Date.parse(input)) && /^\d{4}-\d{2}-\d{2}$/.test(input));}
