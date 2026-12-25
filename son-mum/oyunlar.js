// Ev sahibinin telefonu: kurallar, mini oyunlar, kuklalar (bot)
let G=null;const KUKAD=['Kukla Rıza','Kukla Nalan','Kukla Şakir'],karis=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const canli=i=>G.p[i]&&G.p[i].mum>0,CAN=()=>G.p.map((_,i)=>i).filter(canli),oto=i=>G.p[i].bot||!G.p[i].bag,insan=i=>!oto(i),AD=i=>G.p[i]?.ad||'?';
const olay=(n,o={})=>{const m={t:'o',n,...o};AG.yolla(m);olayAl(m)};
const gizli=(i,m)=>{m.t='giz';if(i==0)gizAl(m);else if(G.p[i].id)AG.ozel(G.p[i].id,m)};
const yolla=()=>{AG.yolla({t:'g',g:G})};
const KATEGORI={zar:['BLÖF','Yalancı Zarı'],kutu:['CESARET','Kara Kutu'],akil:['AKIL','Akıl Sınavı'],goz:['HAFIZA','Göz Kararı'],yab:['SOSYAL','Yabancı'],tek:['STRATEJİ','Tek Kalan'],pak:['SÖZ','Saatli Paket'],kad:['ZEHİR','Mürekkepli Kadeh'],san:['REFLEKS','Sandalye Kapmaca'],ara:['KORKU','Karanlık Arama'],sak:['SAKLAMBAÇ','Hastane Saklambacı'],hey:['SİNİR','Kıpırdama'],lab:['LABİRENT','Mühür Avı']};
// l: nasıl oynanır, k: kim kaybeder
const KURAL={
zar:{l:['Herkesin 4 gizli zarı var, kendininkini görürsün.','Sırayla “masada en az şu kadar şu var” de. Her iddia öncekinden büyük olmalı.','İnanmıyorsan YALAN! de, zarlar açılır.'],k:'İddia yanlışsa söyleyen, doğruysa inanmayan kaybeder.'},
kutu:{l:['Elini kutuda basılı tut.','Kimse çekmezse kapak ansızın düşer.','Biri çekince de kapak az sonra düşer, sen de çek.'],k:'Elini ilk çeken ya da içeride yakalanan kaybeder.'},
akil:{l:['3 soru gelir, dört şıktan birini seç.','Doğru cevap 100 puan. Süre açıksa hızlı olan biraz fazla alır.'],k:'Puanı en düşük olan kaybeder. Eşitlikte ek soru gelir.'},
goz:{l:['Masadaki eşyaları ezberle.','Işık söner, bir eşya kaybolur.','Hangisi eksik, bul.'],k:'Puanı en düşük olan kaybeder.'},
yab:{l:['Herkeste aynı kelime var, birinizde farklı.','Sırayla kelimeni ele vermeden tek kelimeyle anlat.','İki turdan sonra yabancıyı oyla.'],k:'Yakalanan yabancı kaybeder. Yakalanmazsa en çok oy alan kaybeder.'},
tek:{l:['1 ile 5 arasında gizlice bir sayı seç.','Aynı sayıyı seçen başkası yoksa o kadar puan alırsın.','3 el oynanır.'],k:'En az puanı toplayan kaybeder.'},
pak:{l:['Paket tik tak ediyor, ne zaman patlayacağı belli değil.','Paket sendeyse ekrandaki konuya uyan bir şey söyle, sonra birine ver.','Söyleneni tekrar etmek yok.'],k:'Paket kimin elinde patlarsa o kaybeder.'},
kad:{l:['Önce herkes gizlice bir kadehe mürekkep damlatır.','Sonra sırayla birer kadeh seçip içersiniz.','Kendi kadehini biliyorsun. Diğerlerini kandırmak serbest.'],k:'Mürekkebi içen kaybeder.'},
san:{l:['Müzik çalarken masanın çevresinde yürü. Durursan ceza alırsın.','Müzik susunca bir sandalyeye koş ve OTUR.'],k:'Ayakta kalan kaybeder.'},
ara:{l:['Evde senin renginde yanan bir mum var. Bul, AL, masaya getir ve KOY.','Ev Sahibi koşanı duyar. Çubuğu az itersen yavaş yürürsün, duymaz.'],k:'Mumunu en son getiren kaybeder.'},
sak:{l:['Biriniz ebe olur, diğerleri saklanır.','Dolapların ve yatakların yanında SAKLAN düğmesi çıkar.','Ebe gezer, dolaba BAK der, dışarıda gördüğünü YAKALAR. Saklananlar arada ses çıkarır.'],k:'İlk bulunan kaybeder. Süre bitene dek kimse bulunmazsa ebe kaybeder.'},
hey:{l:['Ormanın sonundaki kapıya yürü.','Ev Sahibi arkasını dönükken ilerle.','Sana bakarken hiç kıpırdama. Görürse seni geriye atar.'],k:'Kapıya en son varan kaybeder.'},
lab:{l:['Yeraltında parlayan mühürler var ama sayısı kişi sayısından bir eksik.','Birini AL, ortadaki masaya getirip KOY.','Ev Sahibi koşanı duyar. Yakalarsa mührün başka yere gider.'],k:'Eli boş kalan kaybeder.'}};
const DIS=['san','ara','sak','hey','lab'],MASA=['zar','kutu','akil','goz','yab','tek','pak','kad'],YERD={ara:'konak',sak:'hastane',hey:'orman',lab:'mahzen'},YERAD={konak:'Konak',hastane:'Terk edilmiş hastane',orman:'Gece ormanı',mahzen:'Yeraltı mahzeni'};
const yerVar=y=>y=='konak'||!!YB[y]?.hazir,NOK=()=>YA?.j.nok||{};
// ---------- süre: k 'd' karar (seçilen hıza uyar, sınırsızda bekler), 'a' hareketli oyun, 'b' bilgi ekranı
function sure(t,k='d'){const s=G.sm??1;G.sk=k;G.zg=k=='b'||k=='d'&&s==2?0:1;G.z=G.zt=k=='d'?(s==2?99999:t*(s?2:1)):k=='a'?t*[1,1.4,2][s]:t*[1,1.25,1.4][s];G.zb=G.z;G.hzr=[]}
const hazir=()=>G.zb-G.z>1.5&&CAN().filter(insan).every(i=>G.hzr.includes(i));
let K={};                                               // yalnızca ev sahibinde duran gizli bilgiler
function macBasla(p,mum){G={p,tur:0,faz:'giris',z:9,sm:LST.sure??1,yer:'konak',yt:0,mumMax:Math.max(3,mum),son:[],sonDis:[],sec:null,oyun:'',o:null,kazan:-1,dolu:2,hzr:[]};K={sor:karis(SORU.map((_,i)=>i)),kel:karis(KELIME.map((_,i)=>i)),kon:karis(KONU.map((_,i)=>i))};faz('giris',9,'b');olay('ses',{r:'ev_hos'});sonra(5.2,()=>G&&olay('ses',{r:'ev_kural'}));yolla()}
function faz(f,t,k='b'){G.faz=f;sure(t,k)}
// başka yere ışınla, sonra f() ile sürdür
function isinla(y,f){if(!yerVar(y))y='konak';if(y==G.yer){f();return}K.son=f;G.on=G.yer;G.yer=y;G.yt=0;faz('isin',3.4);G.z=3.4;olay('isin',{y});yolla()}
function secime(){G.tur++;G.o=null;G.oyun='';G.yt++;G.kader=G.tur>2&&Math.random()<.28?sec(['lanet','sans']):'';const n=CAN().length,hum=CAN().filter(insan).length,uy=MASA.filter(x=>x!='yab'||hum>=3),dis=DIS.filter(d=>!YERD[d]||yerVar(YERD[d]));
  if(G.tur%2==0){let d=dis.filter(d=>!G.sonDis.includes(d));if(!d.length)d=dis;const g=sec(d);G.kart=[g];G.secen=-1;oyuna(g);return}
  let L=karis(uy.filter(x=>!G.son.includes(x)));if(L.length<3)L=karis(uy);const kr=L.slice(0,3);if(Math.random()<.35)kr[2]=sec(dis);
  const yl=['konak','hastane','orman','mahzen'].filter(y=>y!=G.yer&&yerVar(y)),y=G.tur>1&&yl.length&&(G.yt>1||Math.random()<.6)?sec(yl):G.yer;
  isinla(y,()=>{G.kart=kr;G.secen=G.kay!==undefined&&G.p[G.kay]?G.kay:sec(CAN());K.bt=rnd(1.5,3);faz('sec',14,'d');olay('ses',{r:'ev_sec'});yolla()})}
function oyuna(g){G.oyun=g;if(DIS.includes(g)){G.sonDis.push(g);if(G.sonDis.length>3)G.sonDis.shift()}isinla(YERD[g]||G.yer,tanit)}
function tanit(){faz('tanit',G.gor?.includes(G.oyun)?9:14,'d');(G.gor||=[]).push(G.oyun);G.son.push(G.oyun);if(G.son.length>4)G.son.shift();olay('ses',{r:'ev_g_'+G.oyun});yolla()}
function kaybet(L,neden){L=[...new Set(L)].filter(canli);if(!L.length){faz('ara',3);yolla();return}G.kayL=L;G.neden=neden;G.kay=L[0];faz('sonuc',5);olay('kaybetti',{l:L,neden});yolla()}
function topa(){const i=G.kayL.shift();G.kay=i;G.hedef=i;G.dolu=Math.min(5,2+((G.tur-1)/2|0)*1);if(G.p.length==2)G.dolu=Math.min(5,G.dolu+1);G.dolu=kis(G.dolu+(G.kader=='lanet'?1:G.kader=='sans'?-1:0),1,5);K.f=karis([0,1,2,3,4,5]).slice(0,G.dolu);G.kesik=[];G.guv=[];G.tahmin={};G.secF=-1;faz('top',16,'d');K.bt=rnd(2.5,6);olay('topcik',{i});yolla()}
function fitil(f){if(G.secF>=0||G.kesik.includes(f))return;G.secF=f;faz('yan',3.6);olay('fitil',{f});yolla()}
function patla(){const v=K.f.includes(G.secF),i=G.hedef;let geri=[];for(const k in G.tahmin)if(!canli(+k)&&v&&K.f.includes(G.tahmin[k])){const q=G.p[k];q.ruh=(q.ruh||0)+1;if(q.ruh>=2){q.mum=1;q.ruh=0;geri.push(+k)}}
  if(v)G.p[i].mum--;olay('patla',{v:v?1:0,i,ol:v&&G.p[i].mum<=0?1:0,geri,d:K.f});if(G.p[i].mum<=0)G.p[i].ruh=0;faz('patladi',v?5.2:4);yolla()}
function sonrasi(){const c=CAN();if(c.length<=1){G.kazan=c[0]??G.hedef;faz('bitti',999);olay('bitti',{i:G.kazan});yolla();return}if(G.kayL.length){topa();return}
  if(G.tur%4==3)isinla('konak',()=>{faz('mola',42,'d');G.acik=[];olay('mola',{});K.don=0;yolla()});else{secime()}}
const ESYA={buyutec:'Büyüteç',makas:'Makas',ayna:'Ayna',mum:'Yedek mum'};
function mumTak(){for(const p of G.p)if(p.esya.includes('mum')&&p.mum>0&&p.mum<G.mumMax){p.esya.splice(p.esya.indexOf('mum'),1);p.mum++;olay('yazi',{s:p.ad+' yedek mumunu yaktı.'})}}
// ---------- mini oyunlar
const OYUN={
zar:{bas(){K.z={};const A=CAN();for(const i of A){K.z[i]=Array.from({length:4},()=>1+Math.random()*6|0);gizli(i,{k:'zar',z:K.z[i]})}G.o={sira:A,s:0,tek:null,ac:null};this.yeni();olay('zarat',{})},
  yeni(){sure(24);K.bt=rnd(2.2,5);yolla()},kim(){return G.o.sira[G.o.s]},
  yap(i,m){const o=G.o;if(o.ac||i!=this.kim())return;if(m.f=='art'){const n=m.n|0,y=m.y|0,t=o.tek;if(y<1||y>6||n<1||n>o.sira.length*4||t&&!(n>t.n||n==t.n&&y>t.y))return;o.tek={n,y,i};o.s=(o.s+1)%o.sira.length;olay('teklif',{i,n,y});this.yeni()}
    else if(m.f=='yalan'&&o.tek){const t=o.tek;let say=0;for(const k in K.z)for(const v of K.z[k])if(v==t.y)say++;o.ac={z:K.z,say,i};sure(7,'b');o.yal=say<t.n?1:0;olay('zarac',{i,yalan:o.yal,say,t});yolla()}},
  kare(dt){const o=G.o;if(o.ac){if(G.z<=0){const t=o.tek;kaybet([o.yal?t.i:o.ac.i],o.yal?`Masada ${o.ac.say} tane ${t.y} vardı. ${AD(t.i)} yalan söyledi.`:`Masada ${o.ac.say} tane ${t.y} vardı. ${AD(t.i)} doğru söylüyordu.`)}return}
    const i=this.kim(),t=o.tek,N=o.sira.length*4;if(oto(i)&&(K.bt-=dt)<0||G.z<=0){const b=K.z[i],el=y=>b.filter(v=>v==y).length;if(t){const bek=el(t.y)+(N-4)/6,p=t.n-bek;if(p>.9||p>.2&&Math.random()<.35||t.n>=N){this.yap(i,{f:'yalan'});return}}
      let y=[1,2,3,4,5,6].sort((a,c)=>el(c)-el(a))[Math.random()<.75?0:1],n=t?(y>t.y?t.n:t.n+1):Math.max(1,Math.round(el(y)+(N-4)/6-.6));this.yap(i,{f:'art',n:Math.min(N,n),y})}}},
kutu:{bas(){G.o={ic:[],cik:[],b:0,yak:null};sure(12);K.bek={};for(const i of CAN())K.bek[i]=rnd(.6,3);yolla()},
  yap(i,m){const o=G.o;if(!canli(i)||o.yak)return;if(m.f=='sok'&&!o.b){if(!o.ic.includes(i)){o.ic.push(i);olay('sok',{i});yolla()}}if(m.f=='cek'){const j=o.ic.indexOf(i);if(j>=0){o.ic.splice(j,1);if(o.b){o.cik.push(i);olay('cek',{i});if(o.cik.length==1)K.kap=Math.min(K.kap,rnd(.75,2.1));}yolla()}}},
  kare(dt){const o=G.o,A=CAN();if(o.yak){if(G.z<=0)kaybet(o.kayb,o.ned);return}for(const i of A)if(oto(i)){if(!o.b){if((K.bek[i]-=dt)<0&&!o.ic.includes(i))this.yap(i,{f:'sok'})}else if(o.ic.includes(i)){K.sab??={};K.sab[i]??=rnd(4,22);if(o.cik.length&&K.sab[i]<900)K.sab[i]=900+rnd(.35,1.7);if(K.sab[i]>=900){K.sab[i]-=dt;if(K.sab[i]<900)this.yap(i,{f:'cek'})}else if((K.sab[i]-=dt)<0)this.yap(i,{f:'cek'})}}
    if(!o.b){if(o.ic.length==A.length||G.z<=0){for(const i of A)if(!o.ic.includes(i))o.cik.push(i);o.b=1;K.sab={};K.kap=o.cik.length?rnd(.8,2):rnd(9,21);K.tit=rnd(2,4);sure(99,'b');G.z=99;olay('kutubas',{});yolla()}return}
    K.kap-=dt;if((K.tit-=dt)<0){K.tit=rnd(1.6,4.5);olay('kutut',{})}if(K.kap<=0||!o.ic.length){o.yak=[...o.ic];if(o.ic.length){const i=sec(o.ic);o.kayb=[i];o.ned=o.ic.length>1?`Kapak ${o.ic.map(AD).join(', ')} üzerine düştü. Kutu ${AD(i)} adını seçti.`:`Kapak ${AD(i)} üzerine düştü.`}else{o.kayb=[o.cik[0]];o.ned=`Elini ilk çeken ${AD(o.cik[0])} oldu.`}sure(3.4,'b');olay('kapak',{l:o.yak});yolla()}}},
akil:{bas(){G.o={n:0,say:3,puan:{},sure:{}};for(const i of CAN())G.o.puan[i]=0;this.yeni()},
  yeni(){const o=G.o,q=SORU[K.sor.pop()??0];if(K.sor.length<4)K.sor=karis(SORU.map((_,i)=>i));o.n++;K.dog=q[1];o.q=q[0];o.s=karis(q.slice(1));o.c={};o.ac=0;sure(22);K.bt={};for(const i of CAN())K.bt[i]=rnd(4,14);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.ac||!canli(i)||o.c[i]!==undefined)return;o.c[i]=m.s|0;(K.h??={})[i]=G.zg?G.z/G.zt*20:0;yolla()},
  kare(dt){const o=G.o,A=CAN();if(!o.ac){for(const i of A)if(oto(i)&&o.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()<.6?o.s.indexOf(K.dog):Math.random()*4|0});if(A.every(i=>o.c[i]!==undefined)||G.z<=0){o.ac=1;o.d=o.s.indexOf(K.dog);for(const i of A)if(o.c[i]===o.d)o.puan[i]+=100+Math.round((K.h[i]||0)*3);sure(4.6,'b');olay('cevap',{});yolla()}}
    else if(G.z<=0){if(o.n<o.say){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));const L=A.filter(i=>o.puan[i]==mn);if(L.length>1&&o.n<5){olay('yazi',{s:'Eşitlik var. Ek el!'});this.yeni();return}kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En düşük puan: ${mn}`)}}},
goz:{bas(){G.o={n:0,puan:{},f:0};for(const i of CAN())G.o.puan[i]=0;this.yeni()},
  yeni(){const o=G.o;o.n++;const s=karis(Object.keys(NESAD)).slice(0,o.n==1?7:9);o.es=s;K.ek=sec(s);o.eks=null;o.f=1;o.c={};o.ac=0;sure(12);olay('gozbas',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.f!=3||o.ac||!canli(i)||o.c[i]!==undefined)return;o.c[i]=m.s|0;(K.h??={})[i]=G.zg?G.z/G.zt*20:0;yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.f==1&&(G.z<=0||hazir())){o.f=2;sure(4,'b');G.z=4;olay('gozsonuk',{});yolla()}else if(o.f==2&&G.z<=0){o.f=3;const k=o.es;o.es=karis(k.filter(x=>x!=K.ek));o.s=karis([K.ek,...karis(k.filter(x=>x!=K.ek)).slice(0,0),...karis(Object.keys(NESAD).filter(x=>!k.includes(x))).slice(0,3)]);sure(18);K.bt={};for(const i of A)K.bt[i]=rnd(3,10);olay('gozac',{});yolla()}
    else if(o.f==3){if(!o.ac){for(const i of A)if(oto(i)&&o.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()<.6?o.s.indexOf(K.ek):Math.random()*4|0});if(A.every(i=>o.c[i]!==undefined)||G.z<=0){o.ac=1;o.d=o.s.indexOf(K.ek);for(const i of A)if(o.c[i]===o.d)o.puan[i]+=100+Math.round((K.h[i]||0)*3);sure(4.6,'b');olay('cevap',{});yolla()}}
      else if(G.z<=0){if(o.n<2){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));const L=A.filter(i=>o.puan[i]==mn);if(L.length>1&&o.n<4){olay('yazi',{s:'Eşitlik var. Ek el!'});this.yeni();return}kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En düşük puan: ${mn}`)}}}},
yab:{bas(){const A=karis(CAN()),q=karis(KELIME[K.kel.pop()??0]);if(K.kel.length<3)K.kel=karis(KELIME.map((_,i)=>i));K.yb=sec(A);K.w=q;for(const i of A)gizli(i,{k:'kel',w:i==K.yb?q[1]:q[0]});G.o={sira:A,s:0,el:1,oy:null};sure(20);yolla()},
  yap(i,m){const o=G.o;if(o.ac)return;if(o.oy){if(m.f=='oy'&&canli(i)&&canli(m.s)&&m.s!=i){o.oy[i]=m.s;yolla()}}else if(m.f=='gec'&&o.sira[o.s]==i)G.z=0},
  kare(){const o=G.o,A=CAN();if(o.ac){if(G.z<=0)kaybet([o.kayb],o.ned);return}if(!o.oy){if(G.z<=0||oto(o.sira[o.s])){o.s++;if(o.s>=o.sira.length){o.s=0;o.el++}if(o.el>2){o.oy={};sure(30);olay('oylama',{})}else sure(20);yolla()}return}
    if(A.filter(insan).every(i=>o.oy[i]!==undefined)||G.z<=0){const c={};for(const k in o.oy)c[o.oy[k]]=(c[o.oy[k]]||0)+1;const mx=Math.max(0,...Object.values(c)),L=A.filter(i=>(c[i]||0)==mx&&mx>0);o.ac=1;o.yb=K.yb;o.w=K.w;if(L.length==1&&L[0]==K.yb){o.kayb=K.yb;o.ned=`Yabancı yakalandı: ${AD(K.yb)}.`}else{const s=L.filter(i=>i!=K.yb);o.kayb=sec(s.length?s:A.filter(i=>i!=K.yb));o.ned=`Yabancı ${AD(K.yb)} kurtuldu. Bedelini ${AD(o.kayb)} ödüyor.`}sure(7,'b');olay('cevap',{});yolla()}}},
tek:{bas(){G.o={n:0,puan:{}};for(const i of CAN())G.o.puan[i]=0;this.yeni()},yeni(){const o=G.o;o.n++;o.ok=[];o.ac=null;K.c={};K.bt={};for(const i of CAN())K.bt[i]=rnd(2,7);sure(16);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.ac||!canli(i)||K.c[i]||m.s<1||m.s>5)return;K.c[i]=m.s|0;o.ok.push(i);yolla()},
  kare(dt){const o=G.o,A=CAN();if(!o.ac){for(const i of A)if(oto(i)&&!K.c[i]&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:sec([1,2,3,3,4,4,5,5])});if(A.every(i=>K.c[i])||G.z<=0){o.ac={...K.c};const s={};for(const i of A)if(K.c[i])s[K.c[i]]=(s[K.c[i]]||0)+1;for(const i of A)if(K.c[i]&&s[K.c[i]]==1)o.puan[i]+=K.c[i];sure(5,'b');olay('cevap',{});yolla()}}
    else if(G.z<=0){if(o.n<3){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));const L=A.filter(i=>o.puan[i]==mn);if(L.length>1&&o.n<5){olay('yazi',{s:'Eşitlik var. Ek el!'});this.yeni();return}kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En az puan: ${mn}`)}}},
san:{bas(){const A=CAN();G.o={say:karis([0,1,2,3]).slice(0,A.length-1),dolu:{},m:1};sure(20,'b');G.z=rnd(10,20);K.dur={};K.bt={};olay('sanbas',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='otur'||o.m||!canli(i)||Object.values(o.dolu).includes(i))return;const s=m.s|0;if(!o.say.includes(s)||o.dolu[s]!==undefined)return;if((K.dur[i]||0)>2.5&&K.t<.9)return;o.dolu[s]=i;olay('oturdu',{i,s});yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.m){for(const i of A)if(insan(i)){const p=G.p[i].k||{};K.dur[i]=(p.v||0)<.35?(K.dur[i]||0)+dt:0}if(G.z<=0){o.m=0;sure(14,'a');K.t=0;for(const i of A)K.bt[i]=rnd(1.1,2.6);olay('sansus',{});yolla()}return}K.t+=dt;
    for(const i of A)if(oto(i)&&!Object.values(o.dolu).includes(i)&&(K.bt[i]-=dt)<0){const b=o.say.filter(s=>o.dolu[s]===undefined);if(b.length)this.yap(i,{f:'otur',s:sec(b)})}
    const ot=Object.values(o.dolu),k=A.filter(i=>!ot.includes(i));if(k.length<=1&&!o.bt){o.bt=1;G.z=1.6}else if(G.z<=0)kaybet([o.bt?k[0]:sec(k)],`${AD(k[0])} ayakta kaldı.`)}},
ara:{bas(){const A=CAN(),y=karis(GIZLI_YER.map((_,i)=>i));G.o={yer:{},el:{},bit:[],yak:{}};A.forEach((i,n)=>G.o.yer[i]=y[n]);sure(100,'a');K.y=y.slice(A.length);K.ev={x:0,z:-8,a:0,h:null,bek:9,dn:0};K.bt={};for(const i of A)K.bt[i]=rnd(30,75);olay('arabas',{});sonra(8,()=>G?.oyun=='ara'&&olay('ses',{r:'ev_ara2'}));yolla()},
  yap(i,m){const o=G.o;if(!canli(i)||o.bit.includes(i))return;const p=G.p[i].k;if(m.f=='al'&&!o.el[i]&&p){const y=GIZLI_YER[o.yer[i]];if(Math.hypot(y[0]-p.x,y[2]-p.z)<1.7){o.el[i]=1;olay('mumaldi',{i});yolla()}}if(m.f=='koy'&&o.el[i]&&p&&Math.hypot(p.x,p.z)<1.9){o.bit.push(i);olay('mumkoydu',{i});yolla()}},
  kare(dt){const o=G.o,A=CAN();for(const i of A)if(oto(i)&&!o.bit.includes(i)&&(K.bt[i]-=dt)<0){o.bit.push(i);olay('mumkoydu',{i});yolla()}const k=A.filter(i=>!o.bit.includes(i));if(k.length<=1&&!o.son){o.son=1;G.z=2.4;yolla()}if(G.z<=0){const L=o.son?k:[sec(k.filter(i=>!o.el[i]).length?k.filter(i=>!o.el[i]):k)];kaybet(L,`${AD(L[0])} mumunu getiremedi.`);return}if(!o.son)evSim(dt,k,i=>{o.el[i]=0;o.yer[i]=K.y.length?K.y.pop():o.yer[i]})}},

// Saatli Paket: konuya uyan bir şey söyle, paketi ver
pak:{bas(){const A=CAN();G.o={kim:sec(A),on:-1,kat:KONU[K.kon.pop()??0],n:0,ac:0};if(K.kon.length<3)K.kon=karis(KONU.map((_,i)=>i));K.pat=rnd(26,52)*[1,1.5,2][G.sm??1];K.el=0;K.bt=rnd(2.5,5);sure(999,'b');G.z=999;olay('pakbas',{i:G.o.kim});yolla()},
  yap(i,m){const o=G.o;if(m.f!='ver'||o.ac||i!=o.kim||K.el<1||!canli(m.s)||m.s==i||m.s==o.on&&CAN().length>2)return;o.on=i;o.kim=m.s;o.n++;if(o.n%7==0){o.kat=KONU[K.kon.pop()??0];if(K.kon.length<3)K.kon=karis(KONU.map((_,i)=>i));olay('konu',{})}K.el=0;K.bt=rnd(2,4.5);olay('ver',{i,s:m.s});yolla()},
  kare(dt){const o=G.o;if(o.ac){if(G.z<=0)kaybet([o.kim],`Paket ${AD(o.kim)} elindeyken patladı.`);return}K.el+=dt;K.pat-=dt;if(oto(o.kim)&&(K.bt-=dt)<0)this.yap(o.kim,{f:'ver',s:sec(CAN().filter(j=>j!=o.kim&&(j!=o.on||CAN().length<3)))});if(K.pat<=0&&K.el>.8){o.ac=1;sure(2.8,'b');olay('pakpat',{i:o.kim});yolla()}}},
// Mürekkepli Kadeh
kad:{bas(){const A=karis(CAN());G.o={n:A.length+2,dur:Array(A.length+2).fill(-1),isa:[],f:0,sira:A,s:0,bek:-1,m:null};K.m={};K.bt={};for(const i of A)K.bt[i]=rnd(2,6);sure(20);olay('kadbas',{});yolla()},
  yap(i,m){const o=G.o,s=m.s|0;if(m.f!='c'||s<0||s>=o.n||o.m||!canli(i))return;if(!o.f){if(o.isa.includes(i))return;K.m[i]=s;o.isa.push(i);gizli(i,{k:'kad',z:s});olay('damla',{i});yolla();return}if(i!=o.sira[o.s]||o.bek>=0||o.dur[s]>=0)return;o.dur[s]=i;o.bek=s;sure(2.8,'b');olay('ic',{i,s});yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.m){if(G.z<=0)kaybet([o.kayb],`${AD(o.kayb)} mürekkebi içti.`);return}
    if(!o.f){for(const i of A)if(oto(i)&&!o.isa.includes(i)&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()*o.n|0});if(G.z<=0)for(const i of A)if(!o.isa.includes(i))this.yap(i,{f:'c',s:Math.random()*o.n|0});if(A.every(i=>o.isa.includes(i))){o.f=1;K.b1=rnd(2,4.5);sure(20);olay('kadic',{});yolla()}return}
    const i=o.sira[o.s];if(o.bek>=0){if(G.z>0)return;if(Object.values(K.m).includes(o.bek)){o.m={...K.m};o.kayb=i;sure(4,'b');olay('murekkep',{i});yolla()}else{olay('temiz',{i});o.bek=-1;o.s=(o.s+1)%o.sira.length;K.b1=rnd(2,4.5);sure(20);yolla()}return}
    if(oto(i)&&(K.b1-=dt)<0||G.z<=0){const b=o.dur.map((d,s)=>d<0?s:-1).filter(s=>s>=0),t=b.filter(s=>s!=K.m[i]);this.yap(i,{f:'c',s:sec(t.length?t:b)})}}},
// Hastane Saklambacı
sak:{bas(){const A=CAN(),e=A.filter(i=>i!=G.sonEbe);G.o={ebe:sec(e.length?e:A),f:0,gir:{},bul:-1};G.sonEbe=G.o.ebe;K.bt={};K.bk=0;K.ses=rnd(14,20);K.b={};K.lis=karis(NOK().sak.map((_,i)=>i));yerlestir();for(const i of A)K.bt[i]=rnd(3,11);sure(40);olay('sakbas',{});yolla()},
  yap(i,m){const o=G.o,S=NOK().sak,p=G.p[i].k;if(!canli(i)||o.bul>=0||!p)return;const y=S[m.s|0];
    if(i!=o.ebe){if(m.f=='gir'&&y&&o.gir[i]===undefined&&!Object.values(o.gir).includes(m.s)&&Math.hypot(y[4]-p.x,y[5]-p.z)<2){o.gir[i]=m.s;olay('girdi',{i,s:m.s});yolla()}else if(m.f=='cik'&&o.gir[i]!==undefined){const s=o.gir[i];delete o.gir[i];olay('cikti',{i,s});yolla()}return}
    if(!o.f)return;if(m.f=='bak'&&y&&K.bk<=0&&Math.hypot(y[4]-p.x,y[5]-p.z)<2.1){K.bk=2;const h=Object.keys(o.gir).find(q=>o.gir[q]==m.s);olay('bakti',{i,s:m.s,b:h===undefined?-1:+h});if(h!==undefined)this.bul(+h)}
    if(m.f=='tut'&&canli(m.h)&&m.h!=i&&o.gir[m.h]===undefined){const q=G.p[m.h].k;if(q&&Math.hypot(q.x-p.x,q.z-p.z)<2)this.bul(m.h)}},
  bul(h){const o=G.o;o.bul=h;sure(3.2,'b');olay('bulundu',{i:h});yolla()},
  kare(dt){const o=G.o,A=CAN(),S=NOK().sak;if(o.bul>=0){if(G.z<=0)kaybet([o.bul],`${AD(o.bul)} saklandığı yerde bulundu.`);return}K.bk-=dt;
    for(const i of A)if(i!=o.ebe&&oto(i)&&o.gir[i]===undefined&&(K.bt[i]-=dt)<0){const b=S.map((_,s)=>s).filter(s=>!Object.values(o.gir).includes(s));o.gir[i]=sec(b);yolla()}
    if(!o.f){const h=A.filter(i=>i!=o.ebe);if(G.z<=0||G.zb-G.z>4&&h.every(i=>o.gir[i]!==undefined&&(oto(i)||G.hzr.includes(i)))){o.f=1;sure(100,'a');olay('sakara',{i:o.ebe});yolla()}return}
    if((K.ses-=dt)<0){K.ses=rnd(11,18);const i=sec(A.filter(i=>i!=o.ebe));olay('cit',{i})}
    if(G.z<=0){kaybet([o.ebe],`${AD(o.ebe)} kimseyi bulamadı.`);return}
    if(oto(o.ebe)){const e=o.ebe,p=G.p[e].k;let en=null,ed=3.4;for(const i of A)if(i!=e&&o.gir[i]===undefined&&G.p[i].k){const q=G.p[i].k,d=Math.hypot(q.x-p.x,q.z-p.z);if(d<ed){ed=d;en=i}}if(en!==null){botYuru(e,G.p[en].k,2,dt);if(ed<1.1)this.yap(e,{f:'tut',h:en});return}
      K.hd??=K.lis.pop()??(K.lis=karis(S.map((_,i)=>i))).pop();const y=S[K.hd];if(botYuru(e,{x:y[4],z:y[5]},1.75,dt)<.8&&(K.bw=(K.bw??1.1)-dt)<0){K.bw=1.1;K.bk=0;this.yap(e,{f:'bak',s:K.hd});K.hd=undefined}}}},
// Kıpırdama: ormanda heykel
hey:{bas(){G.o={f:1,bit:[],geri:{}};K.s=rnd(3.5,5);K.b={};K.bg={};yerlestir('hey');sure(130,'a');G.ev={x:0,z:-14.1,a:Math.PI,v:0,m:1};olay('heybas',{});yolla()},
  don(i){const p=G.p[i].k,o=G.o;K.bg[i]=3.5;o.geri[i]=(o.geri[i]||0)+1;if(oto(i)&&p)p.z=Math.min(NOK().heyz,p.z+7);olay('gordu',{i});yolla()},
  kare(dt){const o=G.o,A=CAN(),H=NOK().hedef;K.s-=dt;for(const i in K.bg)K.bg[i]-=dt;
    if(K.s<=0){if(o.f==1){o.f=2;K.s=rnd(.75,1.15);olay('donuyor',{})}else if(o.f==2){o.f=0;K.s=rnd(2.2,4.4);K.g=.55;for(const i of A)K['h'+i]=Math.random()<.13;olay('dondu',{})}else{o.f=1;K.s=rnd(2.4,6.2);olay('serbest',{})}yolla()}
    G.ev.a=o.f==1?Math.PI:0;if(o.f==0){K.g-=dt;if(K.g<0)for(const i of A)if(!o.bit.includes(i)&&!(K.bg[i]>0)){if(insan(i)?(G.p[i].k?.v||0)>.3:K['h'+i]){K['h'+i]=0;this.don(i)}}}
    else for(const i of A)if(oto(i)&&!o.bit.includes(i)&&!(K.bg[i]>1.8))botYuru(i,{x:H[0],z:H[1]},1.45,dt);
    for(const i of A){const p=G.p[i].k;if(p&&!o.bit.includes(i)&&Math.hypot(p.x-H[0],p.z-H[1])<1.9){o.bit.push(i);olay('vardi',{i});yolla()}}
    const k=A.filter(i=>!o.bit.includes(i));if(k.length<=1&&!o.son){o.son=1;sure(2.4,'b')}if(G.z<=0){const u=i=>{const p=G.p[i].k;return p?Math.hypot(p.x-H[0],p.z-H[1]):99};k.sort((a,b)=>u(b)-u(a));kaybet([k[0]??A[0]],`${AD(k[0]??A[0])} ormanda en geride kaldı.`)}}},
// Mühür Avı: labirent
lab:{bas(){const A=CAN(),y=karis(NOK().muh.map((_,i)=>i));G.o={muh:y.slice(0,A.length-1),el:{},bit:[],yak:{}};K.y=y.slice(A.length-1);const g=NOK().gez,u=sec(g.filter(q=>Math.hypot(q[0],q[1])>7));K.ev={x:u[0],z:u[1],a:0,h:null,bek:12,dn:0};K.bt={};for(const i of A)K.bt[i]=rnd(38,85);yerlestir();sure(150,'a');olay('labbas',{});yolla()},
  yap(i,m){const o=G.o,p=G.p[i].k;if(!canli(i)||o.bit.includes(i)||!p)return;if(m.f=='al'&&o.el[i]===undefined){const s=m.s|0,y=NOK().muh[s];if(o.muh.includes(s)&&Math.hypot(y[0]-p.x,y[2]-p.z)<1.8){o.muh.splice(o.muh.indexOf(s),1);o.el[i]=s;olay('muhal',{i});yolla()}}if(m.f=='koy'&&o.el[i]!==undefined&&Math.hypot(p.x,p.z)<1.95){delete o.el[i];o.bit.push(i);olay('mumkoydu',{i});yolla()}},
  kare(dt){const o=G.o,A=CAN();for(const i of A)if(oto(i)&&!o.bit.includes(i)&&(K.bt[i]-=dt)<0){K.bt[i]=rnd(4,9);if(o.el[i]!==undefined){delete o.el[i];o.bit.push(i);olay('mumkoydu',{i})}else if(o.muh.length){o.el[i]=o.muh.splice(Math.random()*o.muh.length|0,1)[0];K.bt[i]=rnd(9,18);olay('muhal',{i})}yolla()}
    const k=A.filter(i=>!o.bit.includes(i));if(k.length<=1&&!o.son){o.son=1;sure(2.4,'b');yolla()}if(G.z<=0){const b=k.filter(i=>o.el[i]===undefined),L=[sec(b.length?b:k)];kaybet(L,`${AD(L[0])} mühürsüz kaldı.`);return}
    if(!o.son)evSim(dt,k,i=>{if(o.el[i]!==undefined){delete o.el[i];const y=K.y.length?K.y.pop():(NOK().muh.map((_,s)=>s).find(s=>!o.muh.includes(s))??0);o.muh.push(y)}})}}};
// ışınlanılan yerde herkesin başlama noktası
const basYer=i=>{const n=NOK(),s=G.p[i].sn;return G.oyun=='hey'?{x:n.hey[s],z:n.heyz,a:0}:n.bas?{x:n.bas[s][0],z:n.bas[s][1],a:Math.atan2(n.bas[s][0],n.bas[s][1])}:{x:SAND[s][0]*1.5,z:SAND[s][1]*1.5,a:0}};
function yerlestir(){for(const i of CAN())if(oto(i))G.p[i].k={...basYer(i),b:0,v:0,f:1,kb:1};else{const b=basYer(i);G.p[i].k={...(G.p[i].k||{b:0,f:1}),x:b.x,z:b.z,v:0}}}
// kuklayı hedefe yürüt, kalan uzaklığı döndür
function botYuru(i,h,hiz,dt){const k=G.p[i].k,b=(K.b??={})[i]??={t:0};if((b.t-=dt)<=0){b.t=.22;b.w=yol(k,h)}const w=b.w;k.v=0;if(w){const dx=w.x-k.x,dz=w.z-k.z,l=Math.hypot(dx,dz);if(l>.03){const s=Math.min(l,hiz*dt);k.x+=dx/l*s;k.z+=dz/l*s;k.a=Math.atan2(-dx,-dz);k.v=hiz}}return Math.hypot(h.x-k.x,h.z-k.z)}

// ---------- Ev Sahibi: karanlık aramada koşanı duyar
function izgara(){const Y=YA;if(Y.iz)return Y.iz;const s=Y.j.sinir||[-8.8,-9.2,8.8,3.2],x0=s[0]-.6,z0=s[1]-.6,n=Math.ceil((s[2]-s[0]+1.2)/.3),m=Math.ceil((s[3]-s[1]+1.2)/.3),g=new Uint8Array(n*m),c=kollar();for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=x0+(i+.5)*.3,z=z0+(j+.5)*.3;let o=x>s[0]&&x<s[2]&&z>s[1]&&z<s[3]&&x*x+z*z>1?1:0;if(o)for(const b of c)if(x>b[0]-.2&&x<b[2]+.2&&z>b[1]-.2&&z<b[3]+.2){o=0;break}g[j*n+i]=o}return Y.iz={g,n,m,x0,z0}}
function yol(a,b){const{g,n,m,x0,z0}=izgara(),hc=p=>kis(Math.floor((p.z-z0)/.3),0,m-1)*n+kis(Math.floor((p.x-x0)/.3),0,n-1),s=hc(a),h=hc(b);if(s==h)return b;const D=new Int32Array(n*m).fill(-1),q=[h];D[h]=h;for(let i=0;i<q.length;i++){const c=q[i];if(c==s)break;for(const d of[1,-1,n,-n]){const e=c+d;if(e<0||e>=n*m||D[e]>=0||!g[e]&&e!=s)continue;D[e]=c;q.push(e)}}if(D[s]<0)return null;let c=s;for(let i=0;i<2&&c!=h;i++)c=D[c];return{x:x0+(c%n+.5)*.3,z:z0+((c/n|0)+.5)*.3}}
const GEZK=[[6.5,1.4],[-6.4,1.6],[-6.2,-6],[-1,-7],[5,-7.2],[-6,-4.4],[6,-4.4],[0,-4.4],[2.6,.9]],gezin=()=>{const q=sec(NOK().gez||GEZK);return{x:q[0],z:q[1]}};
function evSim(dt,k,yaka){const E=K.ev,o=G.o,P=k.filter(insan).map(i=>[i,G.p[i].k]).filter(q=>q[1]&&!(o.yak[q[0]]>0));for(const i in o.yak)if(o.yak[i]>0){o.yak[i]-=dt;if(o.yak[i]<=0)yolla()}
  if(E.bek>0){E.bek-=dt;G.ev={x:E.x,z:E.z,a:E.a,v:0,m:0};return}
  let en=null,ed=99;for(const[i,p]of P){const d=Math.hypot(p.x-E.x,p.z-E.z);if(p.v>1.45&&d<8&&d<ed||d<1.9&&p.v>.5){ed=d;en=p}}if(en){if(!E.duy||E.duy<0){olay('duydu',{x:E.x,z:E.z});E.duy=7}E.h={x:en.x,z:en.z};E.kos=1.6}E.duy=(E.duy||0)-dt;E.kos=(E.kos||0)-dt;
  if(!E.h||Math.hypot(E.h.x-E.x,E.h.z-E.z)<.5)E.h=gezin();
  E.yn=(E.yn||0)-dt;if(E.yn<=0){E.yn=.25;E.w=yol(E,E.h);if(!E.w)E.h=null}let v=0;if(E.w){const dx=E.w.x-E.x,dz=E.w.z-E.z,l=Math.hypot(dx,dz);if(l>.04){v=E.kos>0?1.95:.95;const s=Math.min(l,v*dt);E.x+=dx/l*s;E.z+=dz/l*s;E.a=Math.atan2(dx,dz)}}G.ev={x:E.x,z:E.z,a:E.a,v,m:1};
  for(const[i,p]of P)if(Math.hypot(p.x-E.x,p.z-E.z)<.95){o.yak[i]=6;yaka(i);olay('evyakala',{i});E.bek=5;{const L=(NOK().gez||GEZK).map(q=>({x:q[0],z:q[1]})).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z)),u=L[Math.random()*3|0];E.x=u.x;E.z=u.z}E.h=null;yolla();return}}
// ---------- ortak akış
function yap(i,m){if(!G||!G.p[i])return;const p=G.p[i];
  if(m.f=='atla'){if(i==0&&!['yan','isin'].includes(G.faz)&&G.oyun!='pak')G.z=0;return}
  if(m.f=='hazir'){if(canli(i)&&(['tanit','mola'].includes(G.faz)||G.faz=='oyun'&&(G.oyun=='goz'&&G.o.f==1||G.oyun=='sak'&&!G.o.f))){const h=G.hzr;h.includes(i)?h.splice(h.indexOf(i),1):h.push(i);yolla()}return}
  if(m.f=='kart'){if(G.faz=='sec'&&i==G.secen&&G.kart[m.s])oyuna(G.kart[m.s]);return}
  if(m.f=='fitil'){if(G.faz!='top')return;if(i==G.hedef)fitil(m.s|0);else if(!canli(i)){G.tahmin[i]=m.s|0;yolla()}return}
  if(m.f=='esya'&&G.faz=='top'&&i==G.hedef&&p.esya.includes(m.e)&&G.secF<0){const al=()=>p.esya.splice(p.esya.indexOf(m.e),1),bos=[0,1,2,3,4,5].filter(f=>!K.f.includes(f)&&!G.guv.includes(f)&&!G.kesik.includes(f));if(m.e=='buyutec'&&bos.length){al();const f=sec(bos);G.guv.push(f);olay('esya',{i,e:m.e,s:`${p.ad} büyüteçle baktı: ${f+1} numara güvenli.`})}else if(m.e=='makas'&&K.f.length){al();const f=K.f.pop();G.kesik.push(f);G.dolu=K.f.length;olay('esya',{i,e:m.e,s:`${p.ad} dolu bir fitili kesti.`})}else if(m.e=='ayna'){const h=CAN().filter(q=>q!=i),t=h.includes(m.h)?m.h:sec(h);al();G.hedef=t;G.kay=t;G.tahmin={};K.bt=rnd(2,5);sure(16);olay('esya',{i,e:m.e,s:`${p.ad} topu ${AD(t)} tarafına çevirdi!`})}yolla();return}
  if(m.f=='karistir'&&G.faz=='mola'){const y=YERLER[m.s];if(!y||G.acik.includes(m.s)||!canli(i))return;G.acik.push(m.s);const r=Math.random();if(r<.52&&p.esya.length<3){const e=sec(['buyutec','buyutec','makas','ayna','ayna','mum']);p.esya.push(e);olay('buldu',{i,e,y:m.s})}else olay('buldu',{i,e:r<.72?'kork':'',y:m.s});yolla();return}
  if(m.f=='urpert'&&!canli(i)&&!(p.ur>0)){const c=CAN().filter(q=>q!=i);if(c.length){p.ur=14;olay('urpert',{i:c.includes(m.h)?m.h:sec(c)});yolla()}return}
  if(G.faz=='oyun'&&OYUN[G.oyun].yap)OYUN[G.oyun].yap(i,m)}
let senk=0;
function sim(dt){if(!G)return;if(YERI_!=G.yer&&G.faz!='isin')return;if(G.z>5000&&!CAN().some(insan))G.z=G.zt=G.zb=20;G.z-=dt;for(const p of G.p)if(p.ur>0)p.ur-=dt;senk-=dt;if(senk<0){senk=1.2;yolla()}
  switch(G.faz){case'giris':if(G.z<=0)secime();break;
  case'sec':if(oto(G.secen)&&(K.bt-=dt)<0||G.z<=0)oyuna(sec(G.kart));break;
  case'isin':if(G.z<=0&&YERI_==G.yer){const f=K.son;K.son=null;f?f():secime()}break;
  case'tanit':if(G.z<=0||G.zb-G.z>2.6&&hazir()){faz('oyun',9);OYUN[G.oyun].bas()}break;case'oyun':OYUN[G.oyun].kare(dt);if(MASA.includes(G.oyun)&&!G.o?.ac&&(K.ani=(K.ani??rnd(20,40))-dt)<0){K.ani=rnd(26,55);olay('ani',{k:sec(['lamba','ayak','fisilti','radyo','siluet','kapi','nefes'])})}break;
  case'sonuc':if(G.z<=0)topa();break;case'ara':if(G.z<=0)secime();break;
  case'top':if(oto(G.hedef)){if((K.bt-=dt)<0){const q=G.p[G.hedef],e=q.esya.find(x=>x!='mum'),n=q.esya.length;if(e)yap(G.hedef,{f:'esya',e});if(e&&q.esya.length<n)K.bt=rnd(1.5,3);else fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f)&&(!G.guv.length||G.guv.includes(f)))))}}else if(G.z<=0)fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f))));break;
  case'yan':if(G.z<=0)patla();break;case'patladi':if(G.z<=0)sonrasi();break;
  case'mola':for(const i of CAN())if(G.p[i].bot&&Math.random()<dt*.03&&G.acik.length<YERLER.length)yap(i,{f:'karistir',s:sec(YERLER.map((_,q)=>q).filter(q=>!G.acik.includes(q)))});if(CAN().some(insan)&&hazir()){G.z=0}if(G.z<=9&&!K.don&&G.z>0){K.don=1;olay('ses',{r:'ev_don'})}if(G.z<=0){mumTak();secime()}break}}
