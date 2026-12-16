# TESTOPOLIS — Sunum Kılavuzu (sayfa sayfa)

Sunumda oyunu baştan sona göstermek için sıra. Her sayfada **ne var**, **ne söylenebilir** ve **neye tıklanır** yazıyor.

> Sunumdan önce: Ayarlar → **Reset progress** ile ilerlemeyi sıfırlayın, ya da tarayıcıda gizli pencere açın. Böylece oyun ilk açılış ekranından başlar.

---

## 1. Açılış ekranı (Landing) — `/`
**Ne var**
- 3D bir kampüs girişi: "NOVA CAMPUS" kapısı, yerde büyük **TESTOPOLIS** harfleri ve etrafta uçan bir QA dronu.
- Sol üstte oyunun adı, **The Road to Quality**. Sağ üstte ayarlar düğmesi.
- Altta geniş bir şerit üç bölümden oluşuyor:
  - hikâye: "You are the new Process Improvement Manager. CareLink 2.8 just failed 3,000 patients…";
  - süre (30–45 dk) ve kapsam (K1 · K2 · K3, TMMi v2.0 2.1–2.6);
  - **learner code** kutusu ve **Start** butonu.
- Daha önce başlamış oyuncu kod kutusunu görmez; onun yerine **Continue / or / Restart** butonlarını görür.
- En altta yasal not: kurum ve karakterler kurgusaldır, oyun puanı TMMi derecesi değildir.

**Anlatılacak**
- Oyuncu NOVA Technologies'e yeni katılan Process Improvement Manager'dır.
- Gerçek isim değil, bir öğrenci kodu girilir. Bu kod oyun boyunca oyuncunun adı olur.

**Tıkla:** Kodu yazın (ör. `DEMO1`) → **Start**.

---

## 2. Arrival check (ön test) — `/check/pre/`
**Ne var:** 10 çoktan seçmeli soru. Soruların hepsi TMMi v2.0 Seviye 2 süreç alanlarından.

**Anlatılacak**
- Bu test, oyundan önce oyuncunun ne bildiğini ölçer.
- Doğru cevaplar bilerek **gösterilmez**. Öğrenme kazancı sonda, final check ile karşılaştırılır.

**Tıkla:** Soruları cevaplayın → gönderin → kampüse geçin.

---

## 3. Kampüs haritası (Map) — `/campus/`
Oyunun merkezi burası.

**Ne var**
- **3D kampüs:** 5 bina var. Her bina bir bölümdür:
  - 1 Headquarters
  - 2 Planning Center
  - 3 Team Office
  - 4 Quality Lab
  - 5 Assessment Center
- **Kilitli binalar:** Üzerlerinde kilit simgesi ve inşaat iskelesi var. Fareyle üzerine gelince açılma şartını söyleyen ipucu çıkar, ör. "Take the arrival check first".
- **Canlı detaylar:** Yollarda arabalar ve yürüyen insanlar, binalarda dönen vinçler var. Bir bölüm tamamlanınca o binanın iskelesi kalkar ve camları yanar.
- **Sol üstte TESTOPOLIS paneli:** Sıradaki hedefi gösterir ("Next objective") ve yanında **Go** butonu var.
- **Sağ üstte:**
  - **XP:** oyun içi ödül puanı.
  - **0/5 chapters:** tamamlanan bölüm sayısı.
  - **Ev simgesi:** açılış ekranına döner.
  - **Dişli:** ayarları açar.
- **Sağ kenarda harita kontrolleri:** sola ve sağa döndürme (360°), yakınlaştırma ve uzaklaştırma, başlangıç görünümüne dönme.
- **Sol altta NOVA health:** Şirketin dört göstergesi: Clarity, Capability, Confidence, Trust. Kararlarınızla değişirler. Bunlar bir **hikâye ölçüsüdür**; öğrenme puanı da TMMi derecesi de değildir.
- **Sağ altta bina kartı:** Seçili binanın bölümü, görev adı, kısa açıklaması, süresi ve kapsamı. Bina kilitliyse kilidin sebebi de burada yazar.
- **Altta ana menü:** Map · Missions · Team · Reports.

**Gösterilecek**
- Haritayı sürükleyip kaydırın, sağ tık ile sürükleyerek ya da Q/E tuşlarıyla döndürün, tekerlekle yakınlaştırın.
- Kilitli bir binanın üzerine gelip ipucunu gösterin.
- **Headquarters** binasına tek tıklayın: görev açılır.

---

## 4. Görev odası (Mission) — `/missions/m1-strategy/` vb.
Her bina bir görev açar. Görevler adım adım ilerler. Üstteki başlık panelinde bölüm, görev adı, oda ve süre yazar; adım çubuğu da kaçıncı adımda olduğunuzu gösterir.

**Adım türleri**
1. **Dialogue:** NOVA çalışanlarıyla konuşma. Konuşma baloncukları renk kodludur. Oyuncunun satırlarında oyuncunun kodu görünür. Önceki kararlarınız karakterlerin söylediklerini değiştirir.
2. **Briefing (Field guide):** Bu görevin süreç alanlarının kısa özeti, hedef ve pratik referanslarıyla. Örnek referans: `TPS G1 P1.1, s. 23`.
3. **Evidence:** Şirket belgelerini okuyun: strateji taslağı, plan, log, hata raporu. Eksik ya da yanlış olanı bulun.
4. **Sort:** Kartları doğru sütuna yerleştirin, ör. *policy / strategy / indicator*. Sürükle-bırak ya da klavyeyle yapılır.
5. **Decision:** Ne yapılacağını seçin. Her seçenek için **neden doğru veya yanlış olduğu** TMMi pratiğine atıfla açıklanır.

**Anlatılacak:** Her içerik TMMi v2.0'daki süreç alanına, hedefe, pratiğe ve **sayfa numarasına** bağlıdır.

### Bölümler
| # | Bina | Görev | Süreç alanları |
|---|---|---|---|
| 1 | Headquarters | The Missing Strategy | 2.1 Test Policy & Strategy, 2.6 Implementation & Habit |
| 2 | Planning Center | The Release Plan | 2.2 Test Planning |
| 3 | Team Office | The Broken Team | 2.6 IH, 2.3 Test Monitoring & Control |
| 4 | Quality Lab | The Quality Crisis | 2.4 Test Design & Execution, 2.5 Test Environment |
| 5 | Assessment Center | The Quality Board | Altı alanın hepsinin gayriresmî değerlendirmesi |

Bölümler sırayla açılır.

---

## 5. Görev sonucu (Results) — `/missions/<id>/results/`
**Ne var**
- **Learning:** Bu görevdeki öğrenme puanı.
- **Rewards:** Kazanılan XP ve rozetler.
- **NOVA health:** Kararların şirket göstergelerine etkisi.
- **Your tasks, reviewed:** Her adımın tek tek değerlendirmesi ve tekrar bakılması gereken yanlış kavramlar (misconceptions).

**Tıkla:** Kampüse dönün. Sıradaki bina açılmış olur, tamamlanan binanın da iskelesi kalkmıştır.

---

## 6. Missions (görev listesi) — `/missions/`
**Ne var:** Beş bölüm bir kampüs yolu üzerinde sıralanır. Her durakta bölüm adı, bina, durum (locked / available / in progress / completed) ve puan yazar. Açık olan bölüme buradan da girilebilir.

---

## 7. Team (ekip) — `/team/`
**Ne var**
- **"The cast."** başlığı altında ekip.
- **Oyuncu kartı:** Kod adınız, "THIS IS YOU" etiketi ve unvanınız (Process Improvement Manager).
- **Dört kurgusal çalışan:**
  - Sophia Reyes (Project Manager)
  - Lucas Moreau (Test Lead)
  - Emma Lindqvist (Software Tester)
  - David Okafor (Business Analyst)
- Her karakterin **ruh hâli ve durumu** kararlarınıza göre değişir. Örneğin planlama yapılmazsa tester fazla mesaiden tükenir.

**Anlatılacak:** Unvanlar NOVA'ya aittir, **resmî TMMi rolleri değildir**.

---

## 8. Reports (rapor) — `/reports/`
**Ne var:** "Quality Day dossier".
- **By learning outcome:** Öğrenme hedeflerine (LO1–LO5) göre puan.
- **TMMi goals you worked with:** Çalışılan TMMi hedefleri.
- **Arrival check / Final check / Gain:** Ön test, son test ve aradaki **öğrenme kazancı**.
- **Decision log:** Verilen bütün kararların kaydı.
- **Experience:** XP ve rozetler.

**Anlatılacak:** Ön test ile son test arasındaki fark, oyunun öğretme etkisini gösterir.

---

## 9. Final check (son test) — `/check/post/`
5 bölüm bitince açılır. Ön testle aynı yapıdadır, ama bu sefer **doğru cevaplar ve açıklamalar gösterilir**. Sonuç Reports sayfasına işlenir.

---

## 10. Settings (ayarlar) — `/settings/`
**Ne var**
- **About the model:** TMMi v2.0 ve TAMAR hakkında kısa not. Bu oyun gayriresmî bir öğrenme aracıdır, resmî derecelendirme yapmaz.
- **Motion:** Animasyonları azaltma seçeneği (erişilebilirlik).
- **Text size:** Yazı boyutu.
- **Reset progress:** Bütün ilerlemeyi sıfırlar. Onay kutusu ister.

---

## Önerilen 5 dakikalık demo sırası
1. Açılış ekranı → kod gir → Start (20 sn)
2. Arrival check: birkaç soru gösterip gönder (40 sn)
3. Kampüs: döndür, yakınlaştır, kilit ipucunu göster, Headquarters'a tıkla (40 sn)
4. Görev 1: diyalog → briefing → evidence → sort → decision ve geri bildirim (90 sn)
5. Sonuç ekranı → kampüse dön, açılan binayı göster (30 sn)
6. Missions, Team ve Reports sayfaları (50 sn)
7. Settings ve kapanış: "Oyun puanı TMMi derecesi değildir" (10 sn)

**İpucu:** Final check'i ve Reports'taki kazanç grafiğini göstermek için 5 bölümün de bitmiş olması gerekir. Bunu sunumdan önce başka bir tarayıcıda (ör. Edge) bitirip hazır bekletin, sunumda o pencereye geçin.
