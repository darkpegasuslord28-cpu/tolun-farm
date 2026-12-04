# STATION 09 — THE OBSERVER'S DESK · canlı yayın tasarımı
(ChatGPT önerisi + Oğulcan, 4 Ara 2026 — uygulama sırası en altta)

## Çekirdek
- İzleyici "gece vardiyasındaki görünmez personel". Yayın izleyici olmasa da kendi kendine yaşar; sohbet gecikmeli de olsa küçük şeyleri etkiler; keşif = topluluğun birlikte çözdüğü uzun vadeli sırlar.
- Slogan: "YOU ARE NOT WATCHING THE STATION. THE STATION IS COUNTING YOU."
- Gecikme kusur değil, istasyonun bürokrasisi: "PERSONNEL REQUEST RECEIVED / REQUEST: RECHECK CAM 04 / QUEUE POSITION: 02 / ESTIMATED PROCESSING: 00:45".

## Sohbet komutları (45 sn'de bir okunur, kuyruğa alınır, yönetmen uygun olanı sonraki sahneye aktarır, OSD'de gösterilir)
- !report <cam> — anomali bildir · !inspect <cam> — kameraya yaklaş · !listen <cam> — ses analizi · !compare a b — iki kamera karşılaştır · !mark LIGHT — ışık olayı işaretle · !archive — eski olaylar
- Oylama her 10–15 dk: A RECHECK CAM 02 / B MONITOR THE PIER / C MAINTAIN CURRENT OBSERVATION.
- Spam filtresi, komut başına kullanıcı bekleme süresi, yavaş mod, engellenen kelimeler.

## İzleyici = personel
- Roller (katılımla açılır, izleme süresiyle değil): Observer, Signal Clerk, Night Recorder, Audio Monitor, Archive Technician, Shift Supervisor.
- Doğru rapor: "REPORT VERIFIED / OBSERVER: @ad / INCIDENT: 09-0142 / CONTRIBUTION: CONFIRMED". İsim yalnız gerçek katkıda ekrana gelir (ilk katılımda bir kez "personel kaydı": USERNAME / ID: OBS-184 / SHIFT STATUS: ACTIVE / REPORTS FILED: 00). Uzun adları kısalt; isteyen takma adını kapatabilsin; kişisel veri toplama yok.

## Olay sistemi
- Olay kimliği: INCIDENT ID / DATE-TIME (ET) / CAMERA / CLASSIFICATION / RELATED INCIDENTS / STATUS: OPEN-RESOLVED-RESTRICTED (örn. 09-0142 NORTH PIER UNRESOLVED, WITNESS COUNT: 0). Numaralar sonra başka olayda/zaman damgasında/arşiv şifresinde geri döner.
- Bulmaca testi: tek ipucu var mı, 2–3 kayıt birleştirme gerekiyor mu, çözüm evrene bilgi ekliyor mu, çözemeyen de izleyebiliyor mu.
- Sıklık: sık olaylar atmosfer, ara sıra olaylar hikâyeyi ilerletir, efsane olaylar keşif. Efsaneler rastgele değil koşullu (önceki kayıt, tarih, topluluk bulgusu).
- İlk 30 anomali örnekleri: iskelede suya yansımayan siluet · lambanın altında gölgesiz kişi · sahil yolunda ters yönde ilerleyen araç ışıkları · fenerin karaya dönmesi · kamera değişince aynı kişinin farklı noktada görünmesi · tüm kameraların aynı boş sandalyeyi göstermesi … (ekran kaydı: devamı ChatGPT cevabında)

## Gece ritmi (ET)
06–09 MORNING REVIEW (sakin, eski kayıtlar) · 09–12 MAINTENANCE · 12–15 ARCHIVE · … · 03:00 zirve (özel kalmalı).
Haftalık: Pzt … Çar BLIND CAMERA (bir kamera adı gizli) · Per PERSONNEL REVIEW · Cum RESTRICTED NIGHT (uzun/nadir) · Cmt OPEN INVESTIGATION (topluluk oylaması) · Paz WEEKLY REPORT.
Aylık: 9'u STATION LOCKDOWN (CAM 7 uzun) · 14'ü PERSONNEL AUDIT (kayıp personel) · ay sonu ARCHIVE PURGE (eski kayıt kaybolur, yeni dosya gelir).
Sezonlar: S01 THE COUNTING ERROR → S02 THE FOLLOWING LIGHT → S03 THE REPLACEMENT.

## Kalıcılık
Sayaçlar gerçek anlam taşır (TOTAL INCIDENTS yalnız yönetmenin kaydettiği olaylar); kayıp personel kayıtları; haftalık lider tablosu = doğru raporlar, ilk bulunan ipuçları, arşiv bağlantıları (mesaj sayısı DEĞİL).

## YouTube / YPP
En büyük risk: tekrarlayan/seri üretilmiş içerik (2025'te "inauthentic content" adıyla). Aynı klip farklı OSD ile tekrar tekrar = risk. Her görüntü olay kaydına ve sezon hikâyesine bağlansın; özgün senaryo + ses + kompozit + yönetmen mantığı; telif/lisans kaydı. Reklam araları 03:00 zirvesine değil sakin geçişlere. Moderasyon: spam filtresi, engellenen kelimeler, yavaş mod.

## Uygulama sırası
1. Motor güvenilir: 6 monitör + yakınlaştırma (✓), en az 30 olay tanımı, olay sıklığı + geçmiş kullanım kontrolü (aynı klibi gereksiz tekrarlama yok), ET + 03:00 penceresi (✓), çökerse otomatik toparlanma.
2. Etkileşim: sohbet komut kuyruğu + oylama, kalıcı olay ve vardiya veritabanı.
3. Sonra: büyük ARG, roller, lider tablosu, sezonlar.
