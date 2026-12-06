/**
 * GitHub Pages depo konumundan yöneticiler otomatik doğrulanır.
 * Yönetici listesi, şifre veya erişim belirteci bu dosyada BULUNMAZ.
 * Yönetici yetkisi = GitHub deposunda yazma izni + kullanıcıya ait uygun token.
 * Başka bir kullanıcıya yetki vermek için GitHub → Settings → Collaborators.
 */
export const CONFIG = Object.freeze({
  appName: 'Bilişim Destek ve Arıza Takip',
  organization: 'Tapu ve Kadastro XII. (HATAY) Bölge Müdürlüğü',
  regionCode: 'XII.',
  regionCity: 'HATAY',
  owner: 'hataytkbm012-blip',
  repo: 'TKGM_Bilisim_Destek',
  branch: 'main',
  dataPath: 'data/records.json',
  refreshSeconds: 120
});

export function repositorySettings(config = CONFIG, location = globalThis.location) {
  let owner = String(config.owner ?? '').trim();
  let repo = String(config.repo ?? '').trim();
  const hostname = String(location?.hostname ?? '').toLowerCase();
  if (hostname.endsWith('.github.io')) {
    owner ||= hostname.split('.')[0];
    repo ||= String(location.pathname ?? '').split('/').filter(Boolean)[0] || `${owner}.github.io`;
  }
  return {owner, repo, branch:config.branch || 'main', dataPath:config.dataPath || 'data/records.json'};
}
