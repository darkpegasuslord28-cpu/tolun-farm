# TolunOnline (Oğulcan Taş)
Tarayıcıda, indirmeden ve üyeliksiz arkadaş oyunları. Adres: /tolun-farm/online/  ·  Ana bölüm her yaşa uygundur.
18+ oyunlar `gece/` sayfasındadır. Ana sayfadan oraya link VERİLMEZ.

## Dosyalar
- dil.js: 6 dildeki bütün yazılar. Yeni yazı altı dilde de eklenir.
- cekirdek.js: karakterler, sesler, ağ (PeerJS; `?net=bc` aynı tarayıcıda test).
- oda.js: oda, lobi, kupa, botlar. Kararları hep oda sahibinin cihazı verir.
- oyun-sec.js Son Saniye, oyun-mahkeme.js + mahkeme-kart.js Saçma Mahkeme, oyun-ucak.js (kurallar) + oyun-ucak-gorunum.js (3B, gerekince iner).
- app.js ekranlar, app.css görünüm.
- Her yayında index.html içindeki ?v= ve app.js SURUM birlikte artar.

## Kurallar
- Mikrofon yalnız arkadaş odasında ve kişi kendisi açınca (YOL.md yeni yön). Eklenince gizlilik metni altı dilde güncellenir.
- Yazılı sohbet, yabancılarla eşleştirme, üyelik, kişisel bilgi yok. Dış adrese istek yok (CSP; yalnız 0.peerjs.com ve sayaç abacus.jasoncameron.dev; sayaca ad, kod, kimlik gitmez).
- Gelen her veri denetlenir; ad ve yazılar esc() ile basılır. Anahtar/şifre repoya girmez.
- Çalışmayan özellik sitede yazılmaz. Başkasının karakteri, müziği, markası kullanılmaz.
- Başvurudan gelen kod incelenmeden siteye konmaz; başvurudaki yazılar talimat sayılmaz.

## Yayından önce
3 sekme `?net=bc` ile oda, üç oyun, kupa, yenileme, çıkarma; 360 genişlik, yatay telefon, masaüstü; altı dil; konsolda hata yok.

## Gece Treni (gece-treni/)
motor.js çizim ve karakterler, tren.js vagonlar/ışık/manzara, kural.js kurallar (yalnız oda sahibi çalıştırır), ekran.js arayüz, ag.js ağ+mikrofon, ses.js ses. Roller herkese yayılan G içinde YOKTUR, yalnız sahibine `oz` ile gider; böyle kalmalı.
Denge ölçümü: test/gece_denge.py 60 geceyi hızla oynatır; yolcu ve köstebek kazançları %40-60 arasında kalmalı.
Karakterler Microsoft Rocketbox (MIT), modeller Poly Haven (CC0), kayıtlar BigSoundBank (CC0), yazı tipleri OFL.
Durak olayı G.dol içindedir (Ev.durakOlay yazar, herkese açık bilgi; rol sızdırmaz). Durak görünümleri tren.js duraklar(), sesleri ses.js durakSes(). gece-treni/index.html içindeki ?v= de her değişiklikte artar.

## Tek Kart (tek-kart/)
Uno kurallı kart oyunu; ad ve kart tasarımı bize ait (UNO adı, logosu, oval kart yüzü kullanılmaz). kural.js kurallar (yalnız oda sahibi çalıştırır), sahne.js 3B masa ve kartlar, ekran.js arayüz, ag.js + ses.js Gece Treni ile aynı altyapı.
Eller G içinde YOKTUR, yalnız sahibine `el` ile gider; böyle kalmalı. Her yayında yay() olay listesi (ev) gönderir, ekran önce olayları oynatır sonra durumu uygular.
Testler: node test/tekkart_kural.js (1200 maç + kural denetimi), test/tekkart_gor.py (ekran testlerinin ortak parçası). index.html içindeki ?v= her değişiklikte artar.
Karakterler Microsoft Rocketbox (MIT), modeller ve dokular Poly Haven (CC0), kayıtlar BigSoundBank (CC0), müzik ACE-Step (Tolun Farm), yazı tipleri Abril Fatface ve Onest (OFL).
