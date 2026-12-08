# Kadraj

**Kadraj**, film ve dizi hikâyelerini keşfetmek, yapımları türlerine göre incelemek ve içerik önerilerini paylaşmak için hazırlanmış Türkçe bir web projesidir. Arayüz, UI Cookies’in Streamline temasından yararlanılarak Kadraj’ın içeriklerine ve görsel diline göre özelleştirilmiştir.

## Proje Hakkında

Kadraj’ın amacı, sinemaya ilgi duyan ziyaretçilerin farklı türlerdeki film ve dizilere kolayca ulaşmasını sağlamaktır. Katalogda her yapım için kısa tanıtım bilgileri ve ayrı bir detay sayfası bulunur. Ziyaretçiler sezonları, bölüm açıklamalarını ve benzer yapımları inceleyebilir.

## Özellikler

- Beş yapımın gösterildiği, ileri/geri kontrolleri ve duraklatma seçeneği bulunan ana sayfa carousel’i
- Editör seçkisi, türe göre keşif ve duyuru alanları
- Yapım adına göre arama; film/dizi ve tür filtreleri
- Yapım kartlarından ayrıntı sayfalarına geçiş
- Sezon ve bölüm bilgileri, bölüm açıklamaları ve benzer yapımlara bağlantılar
- Duyuruları ana sayfada pencerede okuma ve duyuru arşivinde listeleme
- Duyurulara PDF, Word veya görsel dosyası ekleme
- Hakkımızda, Misyon ve Vizyon, Birimlerimiz, İletişim ve İstatistik sayfaları
- Şikâyet veya öneri türü seçilebilen iletişim formu
- Yapım sayısı, içerik türü ve tür dağılımı için katalogdan hesaplanan istatistikler
- Yapımlar, yapım detayları, duyurular, sayfa içerikleri ve mesajlar için yönetim ekranları
- Masaüstü, tablet ve telefon ekranlarına uyum sağlayan responsive tasarım

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana Sayfa | [index.html](index.html) | Carousel, editör seçkisi, türlere göre keşif, duyurular ve sıkça sorulan sorular |
| Ürünlerimiz | [urunlerimiz.html](urunlerimiz.html) | Arama ve filtreleme seçenekleriyle yapım kataloğu |
| Yapım Detayı | [title.html](title.html) | Seçilen yapımın tanıtımı, sezonları, bölümleri ve benzer yapımları |
| Hakkımızda | [hakkimizda.html](hakkimizda.html) | Kadraj’ın yaklaşımı ve amacı |
| Misyon ve Vizyon | [misyon-vizyon.html](misyon-vizyon.html) | Misyon, vizyon ve değerler |
| Birimlerimiz | [birimlerimiz.html](birimlerimiz.html) | İçerik ve seçki, editoryal ve duyuru, tasarım ve teknoloji, izleyici ilişkileri |
| İletişim | [iletisim.html](iletisim.html) | Konum bilgisi ve şikâyet/öneri formu |
| İstatistik | [istatistik.html](istatistik.html) | Katalogdaki yapım ve tür dağılımları |
| Duyuru Arşivi | [duyurular.html](duyurular.html) | Tüm duyuruların listesi |
| Yönetim | [admin.html](admin.html) | Yapım, duyuru, sayfa içeriği ve mesaj yönetimi |

## Örnek Katalog

- **Gece Bulvarı** — Dizi · Gerilim
- **Uzun Gerçek** — Film · Drama
- **Mükemmeliyetçi** — Dizi · Bilim Kurgu
- **Liman Salonu** — Film · Müzik
- **Mesai Sonrası Şehir** — Dizi · Gerilim
- **Gümüş Perde Günlükleri** — Film · Belgesel

## Teknolojiler

- **HTML5:** Sayfaların içeriği ve yapısı
- **CSS3:** Renkler, tipografi, yerleşim ve farklı ekran boyutlarına uyum
- **JavaScript:** Arama, filtreleme, carousel, sezon sekmeleri, duyuru pencereleri, formlar ve yönetim işlevleri
- **Bootstrap:** Temel stil ve arayüz bileşenleri
- **localStorage:** Demo kayıtlarının aynı tarayıcı profili içinde saklanması

## Projeyi Çalıştırma

Proje statik HTML, CSS ve JavaScript dosyalarından oluşur; ayrıca paket kurulumu gerektirmez.

1. Depoyu bilgisayarınıza indirin veya klonlayın.
2. Klasörü Visual Studio Code’da açın.
3. index.html dosyasını bir tarayıcıda açın. Formlar ve tarayıcı depolamasıyla ilgili işlevlerin tutarlı çalışması için projeyi VS Code’daki **Live Server** gibi yerel bir sunucu üzerinden açmanız önerilir.

## Yönetim ve Veri Saklama

Yönetim ekranında yapım bilgileri ve detayları, duyurular, sayfa içerikleri ve ziyaretçi mesajları düzenlenebilir. Eklenen duyuru dosyaları için arayüz PDF, Word ve görsel biçimlerini destekler.

Bu sürümde veriler sunucuya değil, localStorage aracılığıyla kullanılan tarayıcı profiline yazılır. Bu nedenle bir tarayıcıda yapılan düzenlemeler başka cihazlara veya ziyaretçilerin tarayıcılarına otomatik olarak aktarılmaz. İletişim formu da gerçek bir e-posta gönderim servisine bağlı değildir; mesajlar yerel tarayıcı kaydında tutulur. Duyuru eklerinde dosya başına 1 MB, toplamda 2 MB sınırı uygulanır.

Yönetim girişi tarayıcıda çalışan JavaScript ile kontrol edilir. Bu yöntem yalnızca proje arayüzünün demo işlevi içindir; gerçek kullanıcı hesapları veya sunucu tarafında güvenli kimlik doğrulaması sağlamaz. Üretim ortamında kullanılacak bir sürüm için sunucu, veritabanı ve güvenli kimlik doğrulama altyapısı gerekir.

## Kaynak Tema

Başlangıç tasarım kaynağı [UI Cookies — Streamline](https://uicookies.com/demo/theme/streamline/#trending) temasıdır. Tema, Kadraj’ın sayfa yapısına ve içeriklerine göre uyarlanmıştır.

## Yayınlama

GitHub deposu kaynak kodlarını paylaşır; tek başına çalışan bir canlı web sitesi oluşturmaz. Siteyi çevrimiçi göstermek için GitHub Pages veya başka bir statik site barındırıcısında ayrıca yayınlama ayarı yapılmalıdır.
