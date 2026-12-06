/**
 * Sekme ömrü boyunca saklanan GitHub erişim belirteci.
 * Bilgi localStorage, cookie veya GitHub kayıt dosyasına ASLA yazılmaz.
 * Her yeniden yüklemede sunucu tarafı izinleri tekrar doğrulanmalıdır.
 */
const PREFIX='tkgm-bt-session-v1';
export function sessionKey(settings){
  const owner=String(settings?.owner||'').trim().toLowerCase();
  const repo=String(settings?.repo||'').trim().toLowerCase();
  if(!owner||!repo)return '';
  return `${PREFIX}:${owner}/${repo}`;
}
function defaultStorage(){
  try{return globalThis.sessionStorage;}catch{return null;}
}
export function loadSessionToken(settings,storage=defaultStorage()){
  const key=sessionKey(settings);
  if(!key||!storage)return '';
  try{return String(storage.getItem(key)||'').trim();}catch{return '';}
}
export function saveSessionToken(settings,token,storage=defaultStorage()){
  const key=sessionKey(settings);
  if(!key||!storage||typeof token!=='string'||!token.trim())return false;
  try{storage.setItem(key,token.trim());return true;}catch{return false;}
}
export function clearSessionToken(settings,storage=defaultStorage()){
  const key=sessionKey(settings);
  if(!key||!storage)return false;
  try{storage.removeItem(key);return true;}catch{return false;}
}
/**
 * Sadece yetki kesin biçimde reddedilmişse oturumu iptal et.
 * 403/429 API hız sınırı veya geçici hata da olabileceğinden otomatik silinmez.
 */
export function invalidSessionError(error){
  return error?.status===401 ||
    (error?.status===403 && /hesabınızda bu depoya yazma izni yok/i.test(String(error?.message||'')));
}
