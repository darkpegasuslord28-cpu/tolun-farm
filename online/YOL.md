# TolunOnline yol planı
## YENİ YÖN (Oğulcan, 1 Ocak 2027 17:48) — önceki oyun listesinin yerine geçer
- Kısa kısa art arda oyun İSTEMİYOR. Mikrofonla konuşulan, sosyal etkileşimi yüksek, arkadaşların birlikte 2-3 saat geçireceği oyunlar.
- Her oyun ayrı bir evren: girince atmosfer değişsin (korku, komik, gerilim, sohbet). Hepsi aynı gibi durmasın.
- Örnek verdiği his: Among Us, Goose Goose Duck, Son Mum. Bilindik fikirler değiştirilebilir ama bizimki özgün olur (ad, karakter, harita, görünüm kopyalanmaz).
- Oyuncuların adı oyunun içinde geçsin. İkna işini oyuncular sesleriyle yapsın, hazır kart seçmesinler (Saçma Mahkeme böyle yenilenecek).
- "Bugün bunu oynayalım" dedirten az sayıda derin oyun. Her oyunun üstünde uzun çalışılır.
- Mikrofon yalnız linkle girilen arkadaş odasında, herkes isteyince açar. Flörtlü içerik yalnız 18+ bölümünde.
- SEÇİLEN OYUN: GECE TRENİ (Oğulcan 1 Ocak 18:10'da onayladı). İlk sürüm yayında: online/gece-treni/. Başka oyuna geçme.
- Gece Treni sıradaki adımlar: 1) gerçek arkadaş denemesinden gelen sorunlar (ses onarımı 1 Ocak akşamı eklendi, telefonda doğrulanmadı) 2) YAPILDI 2 Ocak: durak sahneleri ve olayları 3) SIRADAKİ: yeni gizli işler ve roller 4) ikinci tren bölümü: çatı/kömür vagonu 5) altı dil. Her adımda test/gece_testi.py, gece_durak_testi.py ve gece_ses_is_testi.py çalıştırılır.
Adaylar: Gece Treni (gerilim, gizli rol), Saçma Mahkeme yeni hâli (komik, sesli ikna), Ses Hırsızı (korku, ses değişimi), Issız Ada (sohbet, ittifak).
Şimdiki üç kısa oyun ilk büyük oyun çıkınca "ısınma" bölümüne iner.

## Gece bölümü (18+, gece/)
- Son Mum baş oyun (Oğulcan 1 Ocak'ta sitede yayınlanmasını istedi), yanında Son Sığınak ve Elini Bırakma. Her birinin kendi kapağı ve harf karakteri var.
- Son Mum'da Can/Yaren/Oğulcan'a özel sözler yalnız eski arkadaş cihazlarında açık ('dost' kaydı).

## Eksikler
- Gerçek telefonlarla deneme ve hız ölçümü (test/baglanti.html cihazın bağlantısını gösterir; bulut tarayıcıda WebRTC kapalı, orada hep OLMADI yazar)
- Kapalı ağlar için kendi aktarma sunucumuz: Oğulcan Cloudflare hesabı açınca
- Alan adı: Oğulcan alacak
- Ekran görüntüsünden otomatik test dosyası

## Yapılanlar
- 2 Oca: Tek Kart (tek-kart/) Oğulcan istedi: Uno kurallı, 2-6 kişi, mikrofonlu, botlu. Gerçek telefonda denenmedi.
- 2 Oca: Gece Treni durakları. Karaçam: bekçi tren yanaşırken kimin nerede olduğunu söyler. Kuzgun Geçidi: 3+ kişiyle üç fısıltı turu (15 sn, yalnız eşini duyarsın; 2 kişide hat görevlisi telsiz sayısını söyler). Akdere: sefer defteri kimin kaç iş bitirdiğini okur. Her durağın kendi görünümü ve sesi var. Denge: 60 gecede yolcu %57, köstebek %43. Gerçek telefonda denenmedi.
- 1 Oca akşam: ses onarımı, 14 sefer işi (3 küçük oyun + taşıma), yolcuların iş bitirerek kazanması, uzaktan kumanda, 3 köstebek türü, Dedektif/Bekçi/Gazeteci/Kaçak yolcu, tünel/fırtına/bilet kontrolü.
- 1 Oca: Gece Treni ilk sürüm, tam ekran düğmesi, ana sayfada büyük tanıtım.
- 1 Oca: gece bölümü yenilendi, Son Mum yabancılara uygun hâle geldi, yeni kapak.
- 1 Oca: toplam sayaç (test/sayac.html). Denerken adrese ?say=0 ekle ki sayılmasın.
- 1 Oca: Son Saniye, Saçma Mahkeme, Kâğıt Uçak, Günün uçuşu, Grup Kupası, 6 dil, ilk girişte dil menüsü.
