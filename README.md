# KumbaraPay Assessor

KumbaraPay Assessor, SENG 440 dersi için geliştirilen, kanıta dayalı test süreci değerlendirmesini öğreten tek kişilik bir tarayıcı oyunudur. Oyun, TMMi v2.0 Seviye 2 kapsamındaki K1, K2 ve K3 ünitelerini ele alır. Yaklaşık 35–45 dakika sürer ve oyun dili İngilizcedir.

Kurgusal mobil cüzdan KumbaraPay’in 3.2 sürümünde bir ödeme hatası müşterilerin aynı faturayı iki kez ödemesine yol açar. Dış değerlendirici rolünde politika, test planı, e-posta, görüşme notu ve hata kayıtları dahil 12 belgeyi incelersin. Her hedef için belgeleri kanıt olarak seçer, bir not verir ve kararını gerekçelendirirsin.

## Oyunu açma

1. Proje klasörünü aç.
2. `index.html` dosyasına çift tıklayarak güncel bir tarayıcıda aç.
3. İstersen `P1` gibi bir katılımcı kodu gir ve **Start with the pre-test** düğmesine bas. Gerçek adını kullanma.

`index.html` ve `content.js` aynı klasörde bulunmalıdır. Proje HTML, CSS ve JavaScript ile çalışır. Sunucu, paket kurulumu veya derleme adımı gerekmez. Google Fonts erişilemezse tarayıcı sistem yazı tipini kullanır.

## Oyun akışı

| Aşama | Yapılacaklar |
| --- | --- |
| Ön test | 10 çoktan seçmeli soruyu cevapla. Bu aşamada doğru cevaplar gösterilmez. |
| Brifing | TMMi Seviye 2 süreç alanlarını, not ölçeğini ve değerlendirme kurallarını gözden geçir. |
| Hedef görevleri | 10 hedefin her biri için kanıt seç, N/P/L/F notu ver ve gerekçeni işaretle. Yanıtını gönderdikten sonra seçimini uzman değerlendirmesiyle karşılaştır. |
| Toplama görevi | Hedef notlarından 2.3 ve 2.4 süreç alanlarının notunu çıkar ve şirketin olgunluk seviyesini belirle. |
| Değerlendirme raporu | Görev puanlarını, süreç alanı profilini ve karşılaştığın kavram yanılgılarını incele. |
| Son test ve sonuçlar | Aynı 10 soruyu tekrar cevapla, açıklamaları oku ve ön test ile son test sonuçlarını LO1–LO5 öğrenme çıktıları bazında karşılaştır. |

## Değerlendirme ve puanlama

| Not | Anlamı |
| --- | --- |
| N — Not achieved | Karşılanmamış |
| P — Partially achieved | Kısmen karşılanmış |
| L — Largely achieved | Büyük ölçüde karşılanmış |
| F — Fully achieved | Tam karşılanmış |

Her hedef görevi 10 puandır. Anahtar kanıtlar 3, doğru not 4, doğru gerekçe 3 puan getirir. Uzman notuna bir basamak yakın not 1 puan getirir. İlgisiz her belge kanıt puanını 1 düşürür ve kanıt puanı en az 0 olur. Toplama görevi 10 puandır ve toplam görev puanı 110 üzerinden hesaplanır. Ön ve son test ayrı ayrı 10 üzerinden değerlendirilir.

Oyunda süreç alanının notunu en düşük hedef notu belirler. Bir olgunluk seviyesine ulaşmak için o seviyedeki ve alt seviyelerdeki tüm süreç alanlarının L veya F olması gerekir. Kanıtları incelerken belgelerde tarif edilen uygulamanın gerçekten yürütüldüğünü gösteren kayıtları ara.

## İlerleme ve pilot sonuçları

Oyun varsayılan olarak açık temayla açılır. Üst çubuktaki **Dark mode** düğmesiyle koyu temaya geçebilir, aynı düğmeyle açık temaya dönebilirsin. Tema tercihi tarayıcıda saklanır.

Tarayıcı yerel depolamaya izin veriyorsa oyun ilerlemesi otomatik kaydedilir. Oyunu aynı dosya veya adresten, aynı tarayıcı profiliyle tekrar açtığında giriş ekranı gelir. **Continue** kayıtlı aşamayı açar.

Oyun sırasında üst çubuktaki **Home** giriş ekranını, **Back** bir önceki aşamayı açar.

Sonuç ekranındaki **Copy results** düğmesi, katılımcı kodunu, süreyi, test cevaplarını ve görev puanlarını içeren JSON kaydını panoya kopyalar. Pano erişimi kısıtlıysa oyun sonuç metnini seçer ve elle kopyalayabilirsin. Pilot ekibiyle paylaşım kullanıcı tarafından yapılır.

## Proje dosyaları

| Dosya | İçerik |
| --- | --- |
| [index.html](index.html) | Ekranlar, stiller, oyun akışı, puanlama ve kayıt işlemleri |
| [content.js](content.js) | Senaryo, kanıtlar, görevler, uzman geri bildirimleri ve test soruları |
| [NASIL_OYNANIR.txt](NASIL_OYNANIR.txt) | Türkçe oyuncu kılavuzu ve eğitmen notları |
| [DesignFile_DRAFT.md](DesignFile_DRAFT.md) | Öğrenme çıktıları, TMMi eşleştirme taslağı, cevap anahtarı ve pilot uygulama şablonu |

Arayüzü veya oyun akışını değiştirmek için `index.html`, senaryoyu veya eğitim içeriğini düzenlemek için `content.js` dosyasını kullan.

## Akademik teslim

Kumbara Teknoloji, KumbaraPay ve vakadaki kişiler kurgusaldır. Eğitim içeriği ve TMMi eşleştirmeleri taslak durumundadır. Teslimden önce ekip, eşleştirmeleri TMMi v2.0 çerçevesiyle doğrulamalı, tasarım dosyasındaki yer tutucuları tamamlamalı ve yapay zekâ kullanımını ders kurallarına göre beyan etmelidir.
