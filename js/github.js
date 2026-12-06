import {normalizeDoc} from './data.js';

export class GitHubError extends Error {
  constructor(message,status=0) {super(message);this.name='GitHubError';this.status=status;}
}
async function githubFetch(url,token,options={}) {
  const resp=await fetch(url,{...options,cache:'no-store',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{Authorization:`Bearer ${token}`} : {}),...options.headers}});
  const body=await resp.json().catch(()=>({}));
  if(!resp.ok) throw new GitHubError(resp.status===401?'GitHub belirteci geçersiz veya süresi dolmuş.':resp.status===403?'GitHub bu işlem için izin vermiyor. Token izinlerini kontrol edin.':resp.status===404?'GitHub deposu veya veri dosyası bulunamadı.':resp.status===409||resp.status===422?'Kayıt başka bir kullanıcı tarafından değiştirilmiş olabilir. Önce yenileyin.':body.message||`GitHub API hatası: ${resp.status}`,resp.status);
  return body;
}
export function contentsUrl(settings) {
  const {owner,repo,dataPath,branch}=settings;
  const encodedPath=dataPath.split('/').map(encodeURIComponent).join('/');
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;
}
export async function authenticate(token,settings) {
  if(!token?.trim()) throw new GitHubError('Erişim belirteci gerekli.');
  const user=await githubFetch('https://api.github.com/user',token.trim());
  const repo=await githubFetch(`https://api.github.com/repos/${encodeURIComponent(settings.owner)}/${encodeURIComponent(settings.repo)}`,token.trim());
  if(!user?.login) throw new GitHubError('GitHub kullanıcı kimliği doğrulanamadı.');
  if(repo.full_name && repo.full_name.toLowerCase()!==`${settings.owner}/${settings.repo}`.toLowerCase())
    throw new GitHubError('GitHub farklı bir depo döndürdü; yetkilendirme durduruldu.');
  if(repo.permissions?.push!==true && repo.permissions?.admin!==true)
    throw new GitHubError('GitHub hesabınızda bu depoya yazma izni yok. Depo sahibi Settings → Collaborators üzerinden yetki vermelidir.',403);
  return {login:user.login,avatar_url:user.avatar_url,role:repo.permissions?.admin?'Depo yöneticisi':'Yazma yetkili işbirlikçi'};
}
function decodeContent(base64) {
  const binary=atob(base64.replace(/\s/g,''));
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeContent(str) {
  const bytes=new TextEncoder().encode(str);
  let binary='';
  for(let i=0;i<bytes.length;i+=16384) binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(binary);
}
export async function readGitHubDoc(token,settings) {
  const file=await githubFetch(contentsUrl(settings),token);
  if(file.type!=='file'||!file.content||!file.sha) throw new GitHubError('Beklenen JSON dosyası okunamadı.');
  const data=normalizeDoc(JSON.parse(decodeContent(file.content)));
  return {data,sha:file.sha};
}
export async function saveGitHubDoc(token,settings,oldSha,doc,message) {
  // Sunucudaki SHA değeri kontrol edilir: eski verinin üzerine sessizce yazılmaz.
  const remote=await readGitHubDoc(token,settings);
  if(remote.sha!==oldSha) throw new GitHubError('Başka bir yönetici kayıtları güncelledi. Veri kaybını önlemek için yenileyin.',409);
  const {branch}=settings;
  const url=contentsUrl(settings).split('?')[0];
  const data=await githubFetch(url,token,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,content:encodeContent(JSON.stringify(normalizeDoc(doc),null,2)+'\n'),sha:oldSha,branch})});
  if(!data?.content?.sha) throw new GitHubError('GitHub kayıt işlemini onaylamadı.');
  return data.content.sha;
}
export async function readPublicDoc(settings) {
  // Herkese açık GitHub deposundan canlı veri okuyun (Pages derleme gecikmesini azaltır).
  // GitHub'ın anonim API hız sınırına ulaşıldığında Pages kopyasına geri dönün.
  if(settings?.owner && settings?.repo) {
    try { return (await readGitHubDoc(undefined,settings)).data; }
    catch(err) { console.warn('Canlı GitHub okuma kullanılamıyor; Pages kopyası okunuyor.',err.status||''); }
  }
  const response=await fetch(`./data/records.json?t=${Date.now()}`,{cache:'no-store'});
  if(!response.ok) throw new Error('Yayınlanan kayıt dosyası yüklenemedi. Sayfayı yeniden açın.');
  return normalizeDoc(await response.json());
}
