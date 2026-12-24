// Sorular, bilmeceler ve hikâye karakterleri
const CHAT = ['Yanıma gel','Yardım et!','Burada eşya var','Kaçalım!','Beni bekle','Mermim bitti','Üsse dönelim','Eline sağlık!'];
// [soru, doğru, yanlışlar]
const QUIZ = [
  ['Türkiye\'nin başkenti neresidir?','Ankara','İstanbul','İzmir','Bursa'],
  ['Cumhuriyet hangi yıl ilan edildi?','1923','1920','1919','1938'],
  ['İstiklal Marşı\'nın şairi kimdir?','Mehmet Akif Ersoy','Yahya Kemal Beyatlı','Orhan Veli Kanık','Nâzım Hikmet'],
  ['Türkiye\'nin en yüksek dağı hangisidir?','Ağrı Dağı','Erciyes','Uludağ','Süphan Dağı'],
  ['Türkiye\'nin en büyük gölü hangisidir?','Van Gölü','Tuz Gölü','Beyşehir Gölü','İznik Gölü'],
  ['Pamukkale hangi ilimizdedir?','Denizli','Aydın','Muğla','Nevşehir'],
  ['Hangi gezegene "Kızıl Gezegen" denir?','Mars','Venüs','Jüpiter','Merkür'],
  ['İnsan vücudunun en büyük organı hangisidir?','Deri','Karaciğer','Kalp','Akciğer'],
  ['Türkiye\'de acil çağrı numarası kaçtır?','112','911','118','182'],
  ['Kanayan bir yaraya önce ne yapılır?','Temiz bezle bastırılır','Üstüne toprak konur','Hızlıca koşulur','Sıcak suya sokulur'],
  ['Nasreddin Hoca göle ne çalmıştı?','Yoğurt mayası','Bal','Tuz','Pekmez'],
  ['Güneş hangi yönden doğar?','Doğu','Batı','Kuzey','Güney'],
  ['7 kere 8 kaç eder?','56','54','48','63'],
  ['Sümela Manastırı hangi ilimizdedir?','Trabzon','Rize','Artvin','Ordu'],
  ['Türkiye sınırları içindeki en uzun nehir hangisidir?','Kızılırmak','Sakarya','Fırat','Seyhan'],
  ['Satranç tahtasında kaç kare vardır?','64','48','81','100'],
  ['Karagöz\'ün en yakın arkadaşı kimdir?','Hacivat','Keloğlan','İbiş','Pişekâr'],
  ['Piri Reis en çok neyiyle tanınır?','Dünya haritasıyla','Şiirleriyle','Camileriyle','Heykelleriyle'],
  ['Suyun kimyasal formülü nedir?','H₂O','CO₂','O₂','NaCl'],
  ['Bir yılda kaç mevsim vardır?','4','3','6','12'],
  ['Peri bacaları hangi bölgede ünlüdür?','Kapadokya','Trakya','Çukurova','Karadeniz kıyısı'],
  ['Hangisi bir memelidir?','Yunus','Köpek balığı','Penguen','Timsah'],
  ['Şimşekte önce hangisi fark edilir?','Işık','Ses','İkisi aynı anda','Hiçbiri'],
  ['Efes Antik Kenti hangi ilimizdedir?','İzmir','Antalya','Çanakkale','Mersin']
];
const RIDDLES = [
  ['Çarşıdan aldım bir tane, eve geldim bin tane.','Nar','Ceviz','Soğan','Yumurta'],
  ['Kuyruğu var, at değil; kanadı var, kuş değil.','Balık','Uçurtma','Kedi','Kertenkele'],
  ['Ben giderim o gider, güneşte peşimden gelir.','Gölge','Rüzgâr','Bulut','Yol'],
  ['Gündüz kaybolur, gece göğe serpilir.','Yıldızlar','Kuşlar','Yağmur','Sis'],
  ['Dili var konuşmaz, yatağı var uyumaz; durmadan akar.','Irmak','Saat','Rüzgâr','Ateş']
];
// G: oyunun verdiği yardımcılar (say, has, take, give, xp, flag, quiz, act, stage, parts)
const NPCS = {
  selma:{n:'Doktor Selma',k:'#e8e2d8',talk(G){
    const f=G.flag('selma');
    G.say(f?'Yaralarına dikkat et. Geceleri ateşin yanından ayrılmayın.':'Hayattasınız! Ben Selma, bu sığınağın son doktoruyum. Telsizi onarabilirsek bizi almaya gelirler. Ne öğrenmek istersin?',[
      ['Ne yapmamız gerekiyor?',()=>G.say('Üç parça lazım: akü hastanede, anten sanayide, devre kartı karakolda. Hepsini bulup Radyo Tepesi\'ne gidin. Kemal orada sizi bekliyor.',[['Anlaştık',()=>G.talk('selma')]])],
      ['Yaralıyım, yardım eder misin?',()=>{ if(G.day()>(G.flag('selmaHeal')||0)){G.set('selmaHeal',G.day());G.heal();G.say('Tamam, sardım. Bugünlük bu kadar, malzemem az.',[['Sağ ol',G.close]]);} else G.say('Bugün seni zaten tedavi ettim. Yarın yine gel.',[['Peki',G.close]]); }],
      f?null:['3 bandaj bağışla',()=>{ if(G.take('bandaj',3)){G.set('selma',1);G.give('ilkyardim',2);G.xp(60);G.say('Bunlar üç can kurtarır. Al, ilk yardım çantalarım sende daha çok işe yarar.',[['Teşekkürler',G.close]]);} else G.say('Yanında üç bandaj yok. İki bezden bir bandaj üretebilirsin.',[['Tamam',G.close]]); }],
      ['Hoşça kal',G.close]]);
  }},
  hasan:{n:'Hasan Usta',k:'#d08a45',talk(G){
    const f=G.flag('hasan');
    if(f) return G.say('O taret nasıl, çalışıyor mu? Hurda buldukça silahını çantadan güçlendir. Tezgâhta daha iyilerini yaparsın.',[['Sağ ol usta',G.close]]);
    G.say('Kırk yıldır motor tamir ederim, böylesini görmedim. Bana 10 hurda getir, sana kendi kendine ateş eden bir şey yapayım.',[
      ['10 hurda ver',()=>{ if(G.take('hurda',10)){G.set('hasan',1);G.choose(); } else G.say('Hurda eksik. Arabalara kazmayla vur, sökülür.',[['Tamam',G.close]]); }],
      ['Anten nerede?',()=>G.say('Bu sanayideki büyük depoda. Yeşil sandığı ara.',[['Tamam',G.close]])],
      ['Sonra gelirim',G.close]]);
    G.choose=()=>G.say('Güzel malzeme. Ne istersin?',[
      ['Taret parçaları (savunma)',()=>{G.give('taret',2);G.xp(80);G.say('İki taret. Üssünüzün önüne koyun.',[['Harika',G.close]]);}],
      ['Pompalı tüfek (saldırı)',()=>{G.give('pompali',1);G.give('fisek',12);G.xp(80);G.say('Babamdan kaldı. Geri tepmesine dikkat.',[['Eyvallah',G.close]]);}]]);
  }},
  yavuz:{n:'Komiser Yavuz',k:'#5b7fa8',talk(G){
    if(G.flag('yavuz')) return G.say(G.flag('yavuz')==1?'O gün doğru olanı yaptın. Karakolun kapısı sana açık.':'Mermilerim yerine konmadı ama olsun, hayattasın.',[['Görüşürüz',G.close]]);
    G.say('Dur! Isırıldın mı? İyi. Cephaneliğin anahtarı bende. Ama önce söyle: dışarıda yaralı bir yabancı görsen ne yaparsın?',[
      ['Yardım ederim',()=>{G.set('yavuz',1);G.give('tabanca',1);G.give('mermi9',24);G.xp(70);G.say('Senin gibiler azaldı. Al şu tabancayı, bir can daha kurtar.',[['Söz',G.close]]);}],
      ['Önce kardeşimi korurum',()=>{G.set('yavuz',1);G.give('yelek',1);G.give('mermi9',12);G.xp(70);G.say('Dürüst cevap. Yeleği giy, kardeşinin önünde dur.',[['Dururum',G.close]]);}],
      ['Eşyalarını alırım',()=>{G.set('yavuz',2);G.give('mermi9',40);G.xp(30);G.say('Hiç değilse açık sözlüsün. Mermileri al ve git, gözüm üstünde.',[['Gidiyorum',G.close]]);}]]);
  }},
  elif:{n:'Elif Öğretmen',k:'#c25f8a',talk(G){
    if(G.day()<=(G.flag('elif')||0)) return G.say('Bugünün dersi bitti. Yarın yeni sorularım olacak.',[['Yarın görüşürüz',G.close]]);
    G.say('Dünya yıkılsa da ders sürer. Üç soruyu da bilirsen okulun deposundan ödül veririm. Hazır mısın?',[
      ['Hazırım',()=>{let ok=0,i=0;const next=()=>{ if(i++<3) G.quiz(QUIZ,r=>{ok+=r;next();},i+'. soru'); else {G.set('elif',G.day());G.xp(25*ok);
        if(ok==3){G.give('molotof',2);G.give('konserve',3);G.give('mermi9',15);} else if(ok) G.give('konserve',ok);
        G.say(ok==3?'Üçte üç! Depo senindir.':ok?ok+' doğru. Fena değil, şunları al.':'Hiç olmadı. Yarın yine dene.',[['Teşekkürler',G.close]]);}};next();}],
      ['Şimdi değil',G.close]]);
  }},
  arif:{n:'Arif Dede',k:'#b9a98c',talk(G){
    const k=G.flag('arif')||0;
    if(k>=RIDDLES.length) return G.say('Bilmecelerim bitti evlat. Artık sen bana anlatırsın.',[['Ellerinden öperim',G.close]]);
    G.say('Gel evlat, otur. Zombi zombi nereye kadar? Bir bilmece sorayım, bilirsen heybemden bir şey veririm.',[
      ['Sor bakalım dede',()=>G.quiz([RIDDLES[k]],r=>{ if(r){G.set('arif',k+1);G.xp(50);const o=[['balta',1],['fisek',10],['ilkyardim',1],['yelek',1],['mermi556',30]][k];G.give(o[0],o[1]);G.say('Aferin! Bu da senin hakkın.',[['Bir daha sor',()=>G.talk('arif')],['Sağ ol dede',G.close]]);} else G.say('Olmadı. Düşün de yine gel.',[['Tamam dede',G.close]]);},'Bilmece')],
      ['Acelem var',G.close]]);
  }},
  kemal:{n:'Radyocu Kemal',k:'#7f9a5b',talk(G){
    const s=G.stage(), p=G.parts();
    if(s==2) return G.say('Helikopter sığınaktakileri taşıyor. İsterseniz kalıp başkalarını da kurtarın.',[['Kalıyoruz',G.close]]);
    if(s==1) return G.say('Yayın gidiyor! Tepeyi bırakmayın!',[['Savaş!',G.close]]);
    if(p==7) return G.say('Üç parça da tamam! Ama telsizi açınca bütün şehir sesi duyar. Yaklaşık iki dakika tepeyi tutmanız gerek. Barikatları kurdunuz mu?',[
      ['Hazırız, aç telsizi!',()=>{G.act('R');G.close();}],['Biraz daha hazırlanalım',G.close]]);
    const m=[];if(!(p&1))m.push('akü (hastane)');if(!(p&2))m.push('anten (sanayi)');if(!(p&4))m.push('devre kartı (karakol)');
    G.say('Telsiz sağlam ama parçaları eksik. Kalanlar: '+m.join(', ')+'. Getirin, helikopteri çağıralım.',[['Buluruz',G.close]]);
  }}
};
