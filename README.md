# XII. (HATAY) BÖLGE MÜDÜRLÜĞÜ — KURUMSAL BAŞLIK GÜNCELLEMESİ

**v1.8:** Görünen kurumsal ad `TAPU VE KADASTRO / XII. (HATAY) / BÖLGE MÜDÜRLÜĞÜ` olarak güncellenmiştir.

Değiştirilen yerler: sol menü başlığı, gösterge paneli üst şeridi, sayfa alt bilgisi, `js/config.js`, HTML sayfa açıklaması/başlığı, PWA manifest başlığı, bakım-onarım teslim tutanağının PDF üst bilgisi ve `assets/kurumsal-logo.webp` / `assets/kurumsal-logo.png` görsellerindeki basılı yazı. Amblem çizimi korunmuştur.

**Kurulum:** Güncelleme ZIP'inin içeriğini mevcut GitHub deponuzun kök dizinine yükleyip aynı dosya yollarıyla üzerine yazın. Veri dosyası `data/records.json` güncelleme paketinde yoktur; mevcut arıza/cihaz/personel yorumları etkilenmez. `js/config.js` içinde kendinize özel `owner/repo` değerleri değiştirilmişse yüklemeden önce karşılaştırın; bu pakette `owner: hatemitai` ve `repo: TKGM_Bilisim_Destek` korunmuştur.

PWA eski adı önbellekten gösterebilir. `sw.js` önbellek sürümü yükseltilmiştir; sayfayı yeniden açın ve gerekirse bir kez yenileyin. Telefonda yüklü PWA adının güncellenmesi işletim sistemi tarafından geciktirilebilir; gerekirse PWA'yı tekrar yükleyin.

---

# TKGM Bilişim Destek v1.8 – XII. (HATAY) Kurumsal Kimlik

Bu sürüm v1.7'nin İl / İlçe Yönetimi ve v1.6'nın arıza takibi, **Geçmiş Arıza Kaydı**, bakım-onarım PDF tutanağı, personel yorumları, otomatik GitHub yönetici tanıma ve sayfa yenilemede oturum koruma özelliklerini sürdürür.

## Yeni özellik: İl / İlçe Yönetimi

Yönetici GitHub belirteci ile giriş yaptıktan sonra soldaki **İl / İlçe Yönetimi** menüsüne girer.

- **Yeni İl Ekle:** İl adını yazar ve kaydeder.
- **Yeni İlçe / Müdürlük Ekle:** İli, ilçe adını ve müdürlük türünü (Tapu, Kadastro, Diğer) seçer. Müdürlük adını boş bırakırsa otomatik oluşur.
- **Kaldır:** Bağlı müdürlükleri olmayan il kaldırılabilir. Arıza veya envanterle ilişkisi olmayan müdürlük kaldırılabilir. *Geçmiş arızalar da kontrol edilir.*
- **Benzersiz isim kontrolü:** Aynı müdürlük adının birden fazla ilde kayıt karışıklığı yaratması engellenir. İlçe/müdürlük isimlerinin ayrı tutulması, aynı ilçede farklı türde müdürlüklerin bulunmasını sağlar.
- **Ortak katalog:** İl, ilçe ve müdürlük değişiklikleri GitHub'daki `data/records.json` içinde `unitCatalog` alanına yazılır. `js/il-ilce.js` dosyası **ilk kurulum için resmî 54 müdürlük şablonu** olarak kalır; bu dosyayı yeni yerler için elle değiştirmeyin.
- İl seçenekleri, arıza oluşturma/düzenleme, cihaz envanteri, bağlı müdürlükler, geçmiş arıza filtreleri ve CSV raporları otomatik güncellenir.

## v1.6'dan güncelleme

1. Var olan `data/records.json` dosyasını **yedekleyin**.
2. **Güncelleme ZIP'i** içindeki dosyaları ilgili klasörlere yükleyin. **Var olan `data/records.json` dosyasını değiştirmeyin**: önceki arıza, cihaz ve yorum kayıtları korunacaktır.
3. Commit sonrası GitHub Pages yayımlandığında uygulamayı açın. Gerekirse PWA önbelleği yenilensin diye sayfayı tekrar yükleyin.
4. Yönetici girişi → **İl / İlçe Yönetimi**. İlk kayıtta katalog mevcut resmî şablondan oluşturulur ve `data/records.json` içinde kalıcı olarak saklanır.
5. GitHub birleştirme çakışması oluşursa başka yöneticinin değişikliklerini kaybetmemek için sayfayı yenileyin, ardından tekrar kaydedin.

**Giriş:** GitHub deposunda yazma yetkisi bulunan hesapların kendi tokenları gerekir (`Contents: Read and write`); Supabase yoktur. Tokenları hiçbir dosyaya koymayın. GitHub Pages ile public GitHub deposunda kayıtlar kamuya açık olduğundan kişisel/gizli kurumsal veriler saklamayın.

**Not:** Listeden müdürlük kaldırmak arıza veya envanteri otomatik silmez ve GitHub'ın commit geçmişini temizlemez. Bağlı kayıtlar varsa silme engellenir; önce ilgili kayıtları geçerli bir birime taşıyın. Envanter ve tarihçenin bütünlüğü bu nedenle korunur.

## Teknik

```bash
npm test
python -m http.server 8080
```

Adres: http://localhost:8080

**Veri biçimi:** `data/records.json` ilk kurulumda v1.6 gibi dört boş kayıt dizisiyle başlar. `unitCatalog` alanı yoksa otomatik resmî 4 il / 54 müdürlük listesi kullanılır; bu geriye dönük uyumluluğu sağlar. Daha sonra yönetici kaydettiğinde tüm mevcut kayıtlarla birlikte `unitCatalog: {provinces, units}` alanı GitHub'a yazılır.
