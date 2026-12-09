# FORGE — 30 gün

Türkçe, çevrimdışı çalışan kişisel gelişim PWA’sı. Halka açık kaynak kodda kişisel ölçü, kayıt veya fotoğraf yoktur. Veriler tarayıcının localStorage ve IndexedDB alanlarına yazılır. Bulut senkronizasyonu yoktur. Eski FORGE önizlemesinin aynı tarayıcı profilindeki görevleri ilk açılışta aktarılır. Mevcut 1000 Push-Up uygulamasının veri anahtarı ve sayfası değişmez.

## Çalıştırma

HTTP(S) sunucusuyla bu klasörü sun; GitHub Pages alt klasörü için tüm URL’ler göreli. Safari → Paylaş → Ana Ekrana Ekle. İlk açılışta çevrimiçi ol. Ayarlar’dan isteğe bağlı JSON yedeği al. Telefon ana ekranı ve Safari tarayıcısı bazı sürümlerde ayrı depolama kullanabilir; gerektiğinde yedekle/geri yükle.

Hatırlatmalar `.ics` dosyası ile Apple Takvim’e aktarılır. Web Push altyapısı yoktur. Dosya yenilenirse önceki takvim etkinliklerini kaldır. Uygulama tıbbi tavsiye veya tanı vermez.

## Dağıtım

`index.html`, `sw.js` ve `app.js` sürüm numaralarını birlikte değiştir. Service Worker tüm yeni paketi başarıyla önbelleğe almadan eskiyi kaldırmaz. Yerel kayıt anahtarlarını değiştirme.

## Sürüm 1.1.0

Vardiyaya göre günlük plan, 5/15 dakika seçeneği, rehberli set ve mola sayacı, son 7 gün özeti ve 1/7/14/30. gün ses karşılaştırması eklendi. Seans kayıtları eski yerel görev anahtarını kullanmaya devam eder. Süreler yaklaşıktır; dinlenmeyi ve egzersiz tekniğini süre uğruna kısaltma.
