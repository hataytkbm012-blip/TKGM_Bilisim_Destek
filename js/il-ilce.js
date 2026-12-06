/**
 * İl / ilçe ve bağlı tapu-kadastro müdürlükleri.
 * Kaynak: T.C. Tapu ve Kadastro Genel Müdürlüğü,
 * XII. Hatay Bölge Müdürlüğü – Bağlı Müdürlükler.
 * https://www.tkgm.gov.tr/hatay-bm/bagli-mudurlukler
 * Kontrol tarihi: 05.12.2026; resmî sayfada 54 müdürlük listelenmiştir.
 * Not: Bölge Müdürlüğü ayrı, eski kayıtlar ise arşiv kategorisindedir.
 */
export const KAYNAK_URL = 'https://www.tkgm.gov.tr/hatay-bm/bagli-mudurlukler';
export const ILLER = Object.freeze(['Adana','Hatay','Mersin','Osmaniye']);
export const BAGLI_MUDURLUKLER = Object.freeze([
  Object.freeze({il:"Adana",ilce:"Adana",tur:"Kadastro",ad:"Adana Kadastro Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Aladağ",tur:"Tapu",ad:"Aladağ Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Ceyhan",tur:"Tapu",ad:"Ceyhan Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Çukurova",tur:"Tapu",ad:"Çukurova Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Feke",tur:"Tapu",ad:"Feke Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"İmamoğlu",tur:"Tapu",ad:"İmamoğlu Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Karaisalı",tur:"Tapu",ad:"Karaisalı Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Karataş",tur:"Tapu",ad:"Karataş Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Kozan",tur:"Tapu",ad:"Kozan Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Pozantı",tur:"Tapu",ad:"Pozantı Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Saimbeyli",tur:"Tapu",ad:"Saimbeyli Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Sarıçam",tur:"Tapu",ad:"Sarıçam Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Seyhan",tur:"Tapu",ad:"Seyhan Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Tufanbeyli",tur:"Tapu",ad:"Tufanbeyli Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Yumurtalık",tur:"Tapu",ad:"Yumurtalık Tapu Müdürlüğü"}),
  Object.freeze({il:"Adana",ilce:"Yüreğir",tur:"Tapu",ad:"Yüreğir Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Hatay",tur:"Kadastro",ad:"Hatay Kadastro Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Altınözü",tur:"Tapu",ad:"Altınözü Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Antakya",tur:"Tapu",ad:"Antakya Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Arsuz",tur:"Tapu",ad:"Arsuz Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Belen",tur:"Tapu",ad:"Belen Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Defne",tur:"Tapu",ad:"Defne Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Dörtyol",tur:"Tapu",ad:"Dörtyol Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Erzin",tur:"Tapu",ad:"Erzin Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Hassa",tur:"Tapu",ad:"Hassa Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"İskenderun",tur:"Tapu",ad:"İskenderun Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Kırıkhan",tur:"Tapu",ad:"Kırıkhan Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Kumlu",tur:"Tapu",ad:"Kumlu Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Payas",tur:"Tapu",ad:"Payas Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Reyhanlı",tur:"Tapu",ad:"Reyhanlı Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Samandağ",tur:"Tapu",ad:"Samandağ Tapu Müdürlüğü"}),
  Object.freeze({il:"Hatay",ilce:"Yayladağı",tur:"Tapu",ad:"Yayladağı Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Mersin",tur:"Kadastro",ad:"Mersin Kadastro Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Akdeniz",tur:"Tapu",ad:"Akdeniz Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Anamur",tur:"Tapu",ad:"Anamur Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Aydıncık",tur:"Tapu",ad:"Aydıncık Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Bozyazı",tur:"Tapu",ad:"Bozyazı Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Çamlıyayla",tur:"Tapu",ad:"Çamlıyayla Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Erdemli",tur:"Tapu",ad:"Erdemli Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Gülnar",tur:"Tapu",ad:"Gülnar Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Mezitli",tur:"Tapu",ad:"Mezitli Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Mut",tur:"Tapu",ad:"Mut Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Silifke",tur:"Tapu",ad:"Silifke Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Tarsus",tur:"Tapu",ad:"Tarsus Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Toroslar",tur:"Tapu",ad:"Toroslar Tapu Müdürlüğü"}),
  Object.freeze({il:"Mersin",ilce:"Yenişehir",tur:"Tapu",ad:"Yenişehir Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Osmaniye",tur:"Kadastro",ad:"Osmaniye Kadastro Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Bahçe",tur:"Tapu",ad:"Bahçe Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Düziçi",tur:"Tapu",ad:"Düziçi Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Hasanbeyli",tur:"Tapu",ad:"Hasanbeyli Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Kadirli",tur:"Tapu",ad:"Kadirli Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Osmaniye",tur:"Tapu",ad:"Osmaniye Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Sumbas",tur:"Tapu",ad:"Sumbas Tapu Müdürlüğü"}),
  Object.freeze({il:"Osmaniye",ilce:"Toprakkale",tur:"Tapu",ad:"Toprakkale Tapu Müdürlüğü"}),
]);
const adHaritasi = new Map(BAGLI_MUDURLUKLER.map(b => [b.ad,b]));
export function birimBilgisi(ad) { return adHaritasi.get(String(ad||'')) || null; }
export function birimlerByIl(il) { return BAGLI_MUDURLUKLER.filter(b => b.il === il); }
export const RESMI_BIRIM_ADLARI = Object.freeze(BAGLI_MUDURLUKLER.map(b => b.ad));
