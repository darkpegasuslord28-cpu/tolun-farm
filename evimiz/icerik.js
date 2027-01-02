// Evimiz: kartlar, görevler, sözler. {o} = partnerin adı
const L=s=>s.trim().split('\n').map(x=>x.trim()).filter(Boolean);
const DESTE={
cilve:{ad:'Cilve kartı',k:L(`
Sesimde seni en çok ne çekiyor?
Bana ilk ne zaman farklı bir gözle baktın?
Şu an yanımda olsan ilk on saniyede ne yapardın?
Beni kıskandığın ama belli etmediğin bir an anlat.
Bana ait en sevdiğin huy hangisi? Örnek ver, kaçamak yok.
Fotoğraflarımdan hangisine gereğinden uzun baktın?
Bana adımı, en sevdiğin tonla söyle.
Bende seni en çabuk gülümseten şey ne?
Seni öpmeden hemen önceki sessizlikte aklından ne geçiyor?
Beni bir kelimeyle baştan çıkaracak olsan hangi kelimeyi seçerdin?
Birlikte asansörde kaldık, yarım saat var. Plan ne?
Benim bir parçam sende kalacak olsa: kokum mu, sesim mi, gülüşüm mü?
Sana yazıp sonra sildiğim bir mesaj olsa ne yazmış olmamı isterdin?
Hangi kıyafetimle seni susturabilirim?
Bana söylemeye utandığın tatlı bir şey var mı? Şimdi söyle.
Bir gün boyunca her dediğimi yapacaksın desem, ilk korkun ne olurdu?
Boynuna fısıldasam ne duymak isterdin?
Beni hangi halimle yakalamak hoşuna gider: uykulu, sinirli, şımarık?
Elimi tuttuğunda ilk ne hissettin?
Aramızda en çok kim naz yapıyor? Kanıtla.
Şu an bana tek bir soru sorup kesin doğru cevap alacaksın. Sor.
Bu akşam beni kaçırıyorsun. Nereye?
Seni en savunmasız yakaladığım an hangisiydi?
Gözlerimin içine bakarken neyi saklıyorsun?
Bana yaptığın en gizli iyilik ne?
Uyumadan önce aklından geçen son şey ben miyim? Dürüst ol.
Birbirimize dokunmadan yan yana ne kadar dayanırız? Süre ver.
Beni özlediğinde ne yapıyorsun?`)},
cesaret:{ad:'Cesaret kartı',k:L(`
On saniye hiç konuşma, sadece nefesini duyur. Gülen kaybeder.
Bana fısıltıyla bir iltifat et. Yüksek ses yasak.
Spiker gibi, son dakika haberi: bana neden aşıksın?
Bana şu an bir lakap tak. Gece sonuna kadar onu kullanacaksın.
Bir şarkının nakaratını bana söyle. Kısık sesle olabilir.
Bana üç iltifat say, hiçbiri dış görünüşle ilgili olmasın.
Şimdi üç iltifat daha, hepsi dış görünüşle ilgili olsun.
Yirmi saniyede beni güldür. Gülersem kalpler bizim.
İlk buluşmamızı yeniden canlandır: bana kendini tanıt ve tavla.
Beni ciddi bir sesle azarla, ama her cümle iltifat olsun.
Bana bir öpücük sesi yolla. Yarım yamalak olanı saymam.
Seni özledim cümlesini üç farklı duyguyla söyle.
Bana bir dakikalık aşk mektubu oku. Şimdi, doğaçlama.
Beni ararken kullanacağın en çapkın açılış cümlesini söyle.
Gözlerini kapat ve beni tarif et. Ben dinliyorum.
Bana bir söz ver. Küçük olsun ama bu hafta tutulsun.
Naz yap. Ben gönlünü almaya çalışacağım, kolay pes etme.
Rolleri değiştirelim: bir dakika beni taklit et.
Beni evde karşılıyorsun. Kapı açıldı, ilk cümlen?
Şu an içinden geçeni sansürlemeden tek cümleyle söyle.`)},
yorgan:{ad:'Yorgan altı sohbeti',k:L(`
Işık kapalı, yüzümü görmüyorsun. Şu an nasıl baktığımı tarif et.
Uyumadan önce son cümlen bana ne olsun?
Yorganı kim çalıyor? Kendini savun.
Başını omzuma koydun. Kulağına ne fısıldamamı istersin?
Beni uyandırmanın en tatlı yolu ne? Adım adım anlat.
Uyku tutmadı. Beni uyutmak için mi uğraşırsın, uyanık tutmak için mi?
Sabah gözünü açtın, yanındayım. İlk ne yaparsın?
Rüyanda beni gördün. Neresini anlatmaya utanırsın?
Soğuk ayaklarımı sana değdirdim. Tepkin?
Bu gece tek bir şey isteyebilirsin. Fısılda.
Beş dakika daha yatmak için bana ne teklif edersin?
En güzel uykun hangi gündü, yanında kim vardı?
Sarılınca elini nereye koyarsın? Dürüst ol.
Horluyor muyum? Nazikçe söyle.`)},
kelepce:{ad:'Kelepçeli kartlar',k:L(`
Anahtar bende. Seni çözmem için beni ikna et.
Kaçamazsın artık. Benden sakladığın tatlı bir şeyi söyle.
Kelepçe çözülmeden kahve yapacağız. Kim ne yapıyor, anlat.
Polis geldi, kelepçeli bulunduk. Açıklamayı sen yap.
Ellerimiz bağlı. Burnun kaşındı, benden nasıl rica edersin?
Bir saat böyleyiz. İlk on dakikayı nasıl geçiririz?
Suçun beni kendine âşık etmek. Savunmanı yap.
Cezanı ben seçiyorum. Önce pazarlık etmeyi dene.
Anahtarı yuttum desem ilk tepkin ne olur?
Seni hangi suçtan tutuklardım sence? Tahmin et.
Tek elle bana iltifat edeceksin. Elinle anlat, ben tahmin edeyim.
Kelepçeyi çözsem kaçar mısın, kalır mısın? Neden?`)},
bahane:{ad:'Kaçma bahanesi',rol:1,k:L(`
“Annem arıyor, hemen kaçmam lazım!” Kapıya yöneldin. O seni ikna etsin.
“Ocakta yemek unuttum!” Ocağın yok ki. Yalanını büyüt, o yakalasın.
Ayakkabının teki kayıp, kaçamıyorsun. Onu suçla, o savunsun.
“Kedim beni bekliyor.” Kedin yok. Kediyi bütün ayrıntılarıyla anlat.
Tam kaçıyordun, üstünde onun kazağı var. Açıklamanı yap.
“Son otobüsü kaçıracağım!” Saat daha sekiz. Savun kendini.
Kapı koluna uzandın, o adını söyledi. Dönüp ne dersin?
“Yarın erken kalkacağım.” Yarın pazar. Kurtar durumu.
Pencereden kaçma planını anlat. Dışarısı deniz, hatırlatayım.
“Beş dakika daha kalırım, sonra giderim.” Bunu en inandırıcı halinle söyle.
Komşu kapıyı çaldı, sen perdenin arkasına saklandın. Ayakların görünüyor. Ne dersin?
Kaçarken anahtarı onun cebinde unuttun. Geri istemenin en cilveli yolu?
“Ben aslında gizli ajanım, görev çıktı.” Görevi anlat, o seninle gelmek istesin.
Kaçtın, iki dakika sonra geri döndün. Bahanen ne?`)},
ates:{ad:'Ateş başı itirafı',k:L(`
Benden önce kimseye anlatmadığın bir hayalin var mı?
Yanımda en çok ne zaman güvende hissettin?
Seni üzdüğüm ama söylemediğin bir an oldu mu? Şimdi söyle, ateş dinliyor.
Beş yıl sonra bu evde bir akşam: ne yapıyoruz?
Benimle değişen bir huyun var mı?
İlişkimizde en çok neyle gurur duyuyorsun?
Çocukluğundan bana göstermek istediğin bir yer neresi?
Bende hâlâ çözemediğin şey ne?
Zor bir günde benden ilk ne beklersin: söz mü, sarılma mı, sessizlik mi?
Bir anımızı sonsuza kadar tekrar yaşayacaksın. Hangisi?
Bana teşekkür etmek isteyip edemediğin bir şey var mı?
Seni sevdiğimi en çok hangi davranışımdan anlıyorsun?
Birlikte kurmak istediğin küçücük bir gelenek söyle.
Kavga ettiğimizde içinden geçen ama söylemediğin cümle ne?
Hayatının filminde benim ilk sahnem nasıl başlardı?
Bu eve bir kural koyacaksın. Sonsuza kadar geçerli. Nedir?`)},
fisilti:{ad:'Jakuzi fısıltısı',k:L(`
Kısık sesle söyle: bende en dayanamadığın şey ne?
Su ılık, yıldızlar tepede, yanındayım. Cümleyi sen tamamla.
Öpücük nereden başlar sence? Tek kelime, gerisi hayal gücüme.
Beni en çok hangi bakışınla yakalayacağını biliyorsun. Tarif et.
Gece üçte kapını çalsam ne derdin?
Saçına mı dokunsam, beline mi sarılsam? Seç ve nedenini söyle.
Bana yakın olduğunda ilk neyi fark ediyorsun?
En son ne zaman beni görünce kalbin hızlandı?
Bu gece tek bir kural koy. Ben uymak zorundayım.
Parmak uçlarımla sırtına bir kelime yazsam, hangisi olsun?
Beni delirten ama durmanı istemediğim huyun hangisi sence?
Fısılda: bugün benden ne istiyorsun?
Bir öpücüğün için ne kadar pazarlık edersin?
Yanaşsam mı, bekletsem mi? Hangisi seni daha çok heyecanlandırır?
Romantik mi olsun, yaramaz mı? Bu gecenin havasını seç.
Dışarıda soğuk, suda ikimiz. Bana yaklaşmak için bahanen ne?`)},
film:{ad:'Film gecesi',k:L(`
Filmimizin adı ne? Türü ne?
Filmde ilk öpücük sahnesi nerede çekilir?
Bizi hangi iki oyuncu oynasın? Savun.
Filmin en komik sahnesi hangi anımız olur?
Korku filmi açtık. Kim kime sarılır, kim bahane uydurur?
Filmin son cümlesini sen söylüyorsun. Söyle.
Fragmanın dış sesi ol ve aşkımızı anlat.
Filmdeki en büyük engelimiz ne? Nasıl aşıyoruz?
Işıklar kapandı, film başladı. Elin nerede: mısırda mı, elimde mi?
Yarısında uyuyakaldım. Ne yaparsın?
Ara verildi. Bana ne getirirsin, karşılığında ne istersin?
Devam filmi çekiliyor. Bizi nerede buluyoruz?`)},
dilek:{ad:'Yıldız dileği',k:L(`
Bir yıldız kaydı. İkimiz için bir dilek tut ve söyle.
Bu yıldıza ikimizin adını veriyoruz. Ne olsun?
Yıldızlara bakarken elimi tuttun. Ne söylersin?
Uzayda sadece ikimiz kaldık. İlk günümüz nasıl geçer?
Dileğin gerçekleşti, sabah uyandın. İlk ne görürsün?
Gökyüzüne benim için tek cümle yazsan ne yazardın?`)}};
// [soru, dört şık]: sorulan kişi gizlice seçer, partneri tahmin eder
const TANI=L(`
Bu akşam canım en çok ne çekiyor?|Sarılmak|Gülmek|Şımartılmak|Uzun uzun konuşmak
Beni ne daha çabuk yumuşatır?|Güzel bir söz|Sürpriz|Sarılma|Sevdiğim yemek
Kıskandığımda ne yaparım?|Susarım|Laf sokarım|Gülüp geçerim|Direkt sorarım
İdeal sabahım?|Yatakta tembellik|Uzun kahvaltı|Erken yürüyüş|Kahve ve sessizlik
Beni en çok ne utandırır?|İltifat|Uzun bakış|Fotoğrafımın çekilmesi|Duygusal konuşma
Hayalimdeki kaçamak?|Deniz kenarı|Dağ evi|Yabancı bir şehir|Evde telefonlar kapalı
Seni özlediğimde ne yaparım?|Mesaj atarım|Fotoğraflarına bakarım|Ararım|Senin yazmanı beklerim
En zayıf noktam?|Gülüşün|Sesin|Kokun|Bakışın
Kavgadan sonra ilk adımı nasıl atarım?|Şaka yaparım|Özür dilerim|Hiçbir şey olmamış gibi|Senden beklerim
Bana alınacak en doğru hediye?|El yazısı mektup|Giyebileceğim bir şey|Birlikte bir gün|Yiyecek
Filmde yanımda ne istersin?|Omzumda uyu|Yorum yap|Elimi tut|Mısırı paylaş
Beni en çok ne heyecanlandırır?|Sürpriz plan|Fısıltı|Beklenmedik mesaj|Yavaşça yaklaşman
Nazım ne kadar sürer?|Beş dakika|Bir saat|Gönlüm alınana kadar|Ben naz yapmam
Hangisi beni daha çok anlatır?|Ateş|Deniz|Rüzgâr|Gece
Bu evde en çok nerede vakit geçiririm?|Koltukta|Mutfakta|Terasta|Senin yanında
Beni güldürmenin en garanti yolu?|Taklit|Kelime şakası|Gıdıklama|Saçma dans
Romantizm anlayışım?|Küçük günlük şeyler|Büyük sürprizler|Dokunmak|Güzel sözler
Gecenin sonunda ne isterim?|Bir bölüm daha|Uyku ve sarılma|Derin sohbet|Gece atıştırması`).map(x=>x.split('|'));
// ikiniz aynı anda seçersiniz, tutarsa kalp
const AYNI=L(`
Bu gecenin havası?|Romantik|Yaramaz|Komik|Sakin
İlk kim pes eder?|Oda sahibi|Misafir
Öpücük nereye?|Alın|Yanak|Dudak|Boyun
Aramızda kim daha çapkın?|Oda sahibi|Misafir
Kaçıyoruz. Nereye?|Kapadokya|Ege|Paris|Karadeniz yaylası
Gece atıştırması?|Çikolata|Tost|Meyve|Cips
Kim daha çok naz yapar?|Oda sahibi|Misafir
Birlikte dövme?|Küçük kalp|Tarih|Asla|Komik bir şey
Yağmur başladı?|Koşarız|Öpüşürüz|Şemsiye açarız|Evde kalırız
Kim kimi daha çok seviyor?|Oda sahibi|Misafir|Eşit
Sabah uyandık?|Beş dakika daha|Kahvaltı|Duş|Yastık savaşı
Evcil hayvan?|Kedi|Köpek|İkisi de|Bitki yeter
Hangisi daha tehlikeli?|Fısıltı|Bakış|Gülüş|Sessizlik
Şarkımız nasıl olsun?|Yavaş|Oynak|Arabesk|Yabancı
Kim daha kıskanç?|Oda sahibi|Misafir
Tatil günü?|Evden çıkmayız|Deniz|Dağ|Plansız yol
Işıklar?|Kapalı|Mum|Loş|Açık
Aramızda kim önce âşık oldu?|Oda sahibi|Misafir|Aynı anda
Yan yana uzandık. İlk kim sarılır?|Oda sahibi|Misafir
Akşam yemeği?|Mantı|Makarna|Mangal|Dışarıdan söyleriz`).map(x=>x.split('|'));
const DILEK=L(`
Bana bir dakika boyunca hayranım gibi davran.
Seçtiğim bir kelimeyi her cümlende kullan, beş dakika.
Bana en tatlı sesinle iyi geceler hikâyesi anlat, üç cümle.
Bir sonraki buluşmada kahvem senden. Söz ver.
Bana “haklıydın” de. İnanarak.
Gece bitene kadar bana taktığım lakapla hitap et.
Bana bir iltifat zinciri yap: beş tane, hiç durmadan.
Bir sonraki buluşmada bir dakika kesintisiz sarılma borçlusun.
Bana kısık sesle bir sır ver.
Seni sevmemin üç sebebini tahmin et.
Yarın sabah ilk mesajı sen atıyorsun, hem de romantik.
Bir sonraki filmi ben seçiyorum, itiraz yok.
Bana bir öpücük borçlandın. Vadesini sen söyle.
Şu an beni nasıl öpeceğini tek cümleyle anlat.
Yirmi saniye boyunca sadece beni öv.
Bana özel bir şarkı mırıldan.`);
const GOREV=L(`
Adını en yumuşak sesinle söyle ve bir “canım” ekle.
Bugün onda fark ettiğin güzel bir şeyi söyle.
Gönlünü al: üç cümlede onu güldür.
Ona seni ilk etkilediği anı anlat.
Bir öpücük sesi yolla, sonra da kalp gönder.
“Seni şımartmam gerekiyormuş” de ve gereğini yap.
Onu kıskandığın tatlı bir anı itiraf et.
Fısıldayarak özlediğini söyle.
Yarın onun için yapacağın küçük bir şeyin sözünü ver.
Ona bir iltifat et ama içinde “gözlerin” geçsin.
Bir sonraki buluşmada ilk ne yapacağını söyle.
Onun için bir dize uydur. Kafiyeli olmak zorunda değil.
Naz yapmasına izin ver ve bir dakika alttan al.
Ona neden şanslı olduğunu anlat.`);
const YEMEK=[
['Domatesli makarna',['Su kaynat','Makarnayı at','Domatesi doğra','Sosu karıştır','Peynir serp']],
['Gece menemeni',['Yağı kızdır','Biberi at','Domatesi doğra','Yumurtayı kır','Ekmek böl']],
['Çikolatalı krep',['Yumurtayı kır','Unu ekle','Tavayı ısıt','Hamuru dök','Çikolata sür']],
['Sıcak çikolata',['Sütü ısıt','Çikolata sür','Şekeri ekle','Sosu karıştır','Krema koy']]];
const ADIM=[...new Set(YEMEK.flatMap(x=>x[1]))];
const MUTFAK_LAF=L(`
Ocağın başında arkandan sarıldım. Devam edebiliyor musun?
Tadına bakmak için kaşığı kime uzatırsın?
Burnuna un sürdüm. Cezam ne?
Yanan yemeğin suçlusu belli: bana bakan sensin.`);
const DANS=L(`
Gözlerinin içine bak. İlk gülen bir iltifat borçlu.
Kulağına bir cümle fısılda.
Elini beline koydu. Ne dersin?
Bu şarkı bitmesin diye bir bahane uydur.
Bir adım daha yaklaş.
Ayağıma bastın. Gönlümü al.
Şu an durup onu öper miydin?`);
const KACIS=L(`
Annesi aradı, hemen çıkması lazımmış. Yakala da helalleşin.
Son dilim pastayı o yedi. Kanıt ağzının kenarında.
Telefonunu kaptı, galeride komik fotoğrafın var.
Sana iltifat edip utandı, kaçıyor.
Terliğini çaldı. Tek ayakla kovalıyorsun.
Öpücük borcu var, ödemeden kaçıyor.
Taksi kapıda dedi. Kapıda taksi yok.
Kumandayı aldı, kanalı o seçecekmiş.`);
const KACSON=L(`
Yakaladın. Bırakman için sana ne teklif ediyor?
Yakalandı. Kaçma sebebini şimdi dürüstçe anlatsın.
Yakaladın. Kulağına tek cümle söyle, sonra bırak.`),KACTI=L(`
Kaçmayı başardı. Geri gelmesi için ona yalvar.
Yakalayamadın. Geri dönmesi için bir söz ver.
Kurtuldu ama özledi. Neden döndüğünü anlatsın.`);
const GECE=L(`
Işıklar kapandı. Gerisi sadece sizin.
Perde indi. Anlatıcı da odadan çıktı.
Burası karanlık. Birbirinizi sesinizden bulun.`),SABAH=L(`
Bir süre sonra… Yorganın tamamı bir tarafta.
Bir süre sonra… İkiniz de ben uyumadım diyorsunuz.
Bir süre sonra… Saçlar dağılmış, yüzler gülüyor.`);
const HFZ=['🌙','🌹','🍓','🎧','☕','🐈','🕯️','💌','🍒'];
const FAL=L(`
Fincanda iki kuş var, biri naz yapıyor. Kim olduğu belli.
Üç vakte kadar bir sarılma görünüyor. Uzunca.
Yakında birinden bir itiraf duyacaksın. Yanındaki biraz kızardı.
Falında deniz kenarı var, iki terlik, tek havlu.
Kalbinin üstünde bir harf çıkmış. Tahmin etmeyi sana bırakıyorum.
Bir yol görünüyor, sonunda o bekliyor, eli boş değil.
Bu gece söylenecek bir söz var. İlk söyleyen kazançlı çıkacak.
Fincanın dibinde kocaman bir kalp. Abartmıyorum, telveden taşmış.
Nazar var ama onun bakışından. Çaresi bir öpücük.
Bir kıskançlık görünüyor, tatlı türden.`);
const SOZ=L(`
{a} & {b}
Bu ev bizden önce boştu
Yanımda kal
En güzel manzara sensin
Bir şarkı daha
Her odada biraz sen
İyi ki geldin
Gece uzun, acelemiz yok
Seninle her yer ev
Gözlerimi senden alamıyorum`);
// Çıplaklık isteyen tür yok. Hepsi kapalı başlar, kişi kendi açar.
const FOTO=[['gulus','Gülüş','En tatlı gülüşünü gönder'],['goz','Gözler','Gözlerini yakından çek'],['sac','Saç','Saçını savur, öyle çek'],['el','El','Elinle kalp yap, gönder'],['kombin','Kombin','Üstündekini boydan göster'],['bacak','Bacak','Bacak bacak üstüne at, öyle çek'],['bel','Bel','Belini gösteren bir poz ver'],['surpriz','Sürpriz','Onu heyecanlandıracak bir şey gönder. Ne olacağına sen karar ver']];
