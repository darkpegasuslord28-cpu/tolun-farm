// Ev sahibinin telefonu: kurallar, mini oyunlar, kuklalar (bot)
let G=null;const KUKAD=['Kukla Rıza','Kukla Nalan','Kukla Şakir'],karis=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const canli=i=>G.p[i]&&G.p[i].mum>0,CAN=()=>G.p.map((_,i)=>i).filter(canli),oto=i=>G.p[i].bot||!G.p[i].bag,insan=i=>!oto(i),AD=i=>G.p[i]?.ad||'?';
const olay=(n,o={})=>{const m={t:'o',n,...o};AG.yolla(m);olayAl(m)};
const gizli=(i,m)=>{m.t='giz';if(i==0)gizAl(m);else if(G.p[i].id)AG.ozel(G.p[i].id,m)};
const yolla=()=>{AG.yolla({t:'g',g:G})};
const KATEGORI={zar:['BLÖF','Yalancı Zarı'],kutu:['CESARET','Kara Kutu'],akil:['AKIL','Akıl Sınavı'],goz:['HAFIZA','Göz Kararı'],yab:['SOSYAL','Yabancı'],tek:['STRATEJİ','Tek Kalan'],pak:['SÖZ','Saatli Paket'],kad:['ZEHİR','Mürekkepli Kadeh'],san:['REFLEKS','Sandalye Kapmaca'],ara:['KORKU','Karanlık Arama'],sak:['SAKLAMBAÇ','Hastane Saklambacı'],hey:['SİNİR','Kıpırdama'],lab:['LABİRENT','Mühür Avı'],guv:['GÜVEN','Paylaş ya da Çal'],yat:['YAKINLIK','Tek Yatak'],kim:['DEDİKODU','Kim Daha'],der:['DİKKAT','Ev Sahibi Diyor Ki'],gul:['SABIR','Gülme'],ask:['FLÖRT','Kalp Kalbe']};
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
san:{l:['Müzik çalarken gösterilen yönde masanın çevresinde dön. Yön değişebilir.','Durursan ya da ters dönersen ceza alır, müzik susunca bir süre oturamazsın.','Müzik gerçekten susunca OTUR. Sahte susmalara kanma.'],k:'Ayakta kalan kaybeder.'},
ara:{l:['Evde senin renginde yanan bir mum var. Bul, AL, masaya getir ve KOY.','Ev Sahibi koşanı duyar. Çubuğu az itersen yavaş yürürsün, duymaz.'],k:'Mumunu en son getiren kaybeder.'},
sak:{l:['Biriniz ebe olur, diğerleri saklanır.','Dolapların ve yatakların yanında SAKLAN düğmesi çıkar.','Ebe gezer, dolaba BAK der, dışarıda gördüğünü YAKALAR. Saklananlar arada ses çıkarır.'],k:'İlk bulunan kaybeder. Süre bitene dek kimse bulunmazsa ebe kaybeder.'},
hey:{l:['Ormanın sonundaki kapıya yürü.','Ev Sahibi arkasını dönükken ilerle.','Sana bakarken hiç kıpırdama. Görürse seni geriye atar.'],k:'Kapıya en son varan kaybeder.'},
lab:{l:['Yeraltında parlayan mühürler var ama sayısı kişi sayısından bir eksik.','Birini AL, ortadaki masaya getirip KOY.','Ev Sahibi koşanı duyar. Yakalarsa mührün başka yere gider.'],k:'Eli boş kalan kaybeder.'},
guv:{l:['Önce herkes açıkça söz verir: paylaşacağım ya da çalacağım.','Sonra herkes gizlice gerçek kararını verir.','Herkes paylaşırsa herkese 50. Tek kişi çalarsa 150’yi o alır, paylaşanlar avucunu yalar. İki kişi çalarsa hırsızlar 50 kaybeder.'],k:'3 el sonunda en az puanı olan kaybeder.'},
yat:{l:['Ev Sahibi bir sayı söyler: bir yatakta kaç kişi olacak?','Koş, tam o kadar kişi olacak şekilde aynı yatağa gir. Konuşup anlaşın.','Yatakta fazla ya da eksik kişi varsa hepsi çarpı alır. Herkes doğruysa son yatan alır.'],k:'Çarpısı en çok olan kaybeder.'},
kim:{l:['“Kim daha…” diye bir soru gelir.','Herkes gizlice birini seçer. Kendini seçemezsin.','En çok oyu alan damgayı yer. 4 soru sorulur.'],k:'En çok damgalanan kaybeder.'},
der:{l:['Yalnızca “Ev Sahibi diyor ki” ile başlayan emri yap.','Başında bu yoksa ya da başkası diyorsa sakın dokunma.','Yanlış yapan, geç kalan hata alır. Herkes doğruysa en yavaş olan alır.'],k:'6 emir sonunda en çok hatası olan kaybeder.'},
gul:{l:['Mikrofonlar açık. Ev Sahibi sizi güldürmeye çalışacak.','Gülersen, konuşursan, ses çıkarırsan uyarı alırsın. Mikrofonu kapatmak da uyarıdır.','Kulaklık takman iyi olur.'],k:'3 uyarı alan kaybeder. Süre biterse en çok ses çıkaran kaybeder.'},
ask:{l:['Bir soru gelir, herkes gizlice masadan birini seçer.','İki kişi birbirini seçerse kalp kalbe olur, ikisi de 100 alır.','Seni seçen her kişi için 30 alırsın.'],k:'3 soru sonunda en az puanı olan yalnız kalır, kaybeder.'}};
// el hareketleri
const EL={orta:['🖕','Orta parmak'],gul:['😂','Kahkaha'],alkis:['👏','Alkış'],salla:['👋','El salla'],op:['😘','Öpücük'],kafa:['🤦','Yüz avuç'],dans:['🕺','Dans'],osur:['💨','Osur'],domates:['🍅','Domates at']},EMIR={salla:'El salla',alkis:'Alkışla',gul:'Kahkaha at',op:'Öpücük gönder',dans:'Dans et',orta:'Orta parmağını göster'};
// tek yatak: hastane koğuşundaki yataklar (x, z, yön)
const YATAK=[[-11,-1.9,90],[-11,.4,90],[-11,2.4,90],[-5.2,-2.4,-90],[-5.2,-.4,-90]];
// aletler: çiple alınır, baktığın kişiye uygulanır. [simge, ad, fiyat]
const ALET={kafa:['🎈','Koca kafa',2],ses:['🐿️','Sincap sesi',2],kalin:['🐻','Ayı sesi',2],ters:['🙃','Baş aşağı',3],sarhos:['🥴','Sarhoş et',3],arama:['📞','Annesini ara',2],pil:['🪫','Pili bitsin',2],sahtekay:['💔','Sahte kayıp',1],yagmur:['🍅','Domates yağmuru',3],pire:['👠','Cırt ayakkabı',1],konfeti:['🎉','Konfeti',1],karanlik:['🕶️','Gözünü bağla',2]};
const DUKKAN={buyutec:4,ayna:5,makas:6,mum:12},SLOT=['🕯️','👻','💀','🎃','🍒'],ATLAR=['👻','🎃','💀','🧟'],CILGIN={kafa:'Çılgın tur: herkesin kafası şişti.',ses:'Çılgın tur: herkes sincap gibi konuşuyor.',disko:'Çılgın tur: disko! Ev Sahibi coştu.',sarhos:'Çılgın tur: oda dönüyor.'};
const cipli=(i,n)=>{const p=G.p[i];p.cip=Math.max(0,(p.cip??5)+n);return p.cip};
function aletYap(i,m){const p=G.p[i],a=ALET[m.a];if(!a||p.alz>0||(p.cip??5)<a[2]||['isin','bitti'].includes(G.faz))return;let h=m.h;if(h===undefined||h==i||!canli(h)){const L=CAN().filter(j=>j!=i);h=sec(L)}if(h===undefined)return;p.alz=3;cipli(i,-a[2]);olay('alet',{i,h,a:m.a});olay('saka',{k:m.a,i:h,w:Math.random()*99|0,o:1});yolla()}
// ---------- mola kumarı: oyun içi çiplerle
function kumar(i,m){const p=G.p[i];if(G.faz!='mola'&&G.faz!='salon')return;const c=p.cip??5;
  if(m.o=='slot'){const b=m.b==3?3:1;if(c<b||p.klz>0)return;p.klz=2.2;const r=[0,0,0].map(()=>Math.random()*5|0),uc=r[0]==r[1]&&r[1]==r[2],ik=!uc&&(r[0]==r[1]||r[1]==r[2]||r[0]==r[2]),k=uc?b*8:ik?b:0;cipli(i,k-b);if(uc&&r[0]==0&&p.esya.length<3)p.esya.push('mum');olay('slot',{i,r,k,b,j:uc&&r[0]==0?1:0});yolla()}
  else if(m.o=='rulet'){const b=kis(m.b|0,1,10);if(c<b||p.klz>0||!['k','s','y'].includes(m.r))return;p.klz=2.4;const n=Math.random()*37|0,s=n==0?'y':n%2?'k':'s',k=s==m.r?b*(s=='y'?20:2):0;cipli(i,k-b);olay('rulet',{i,n2:n,s,r:m.r,k,b});yolla()}
  else if(m.o=='bj'){const B=(K.bj??={}),e=B[i],dk=()=>1+Math.random()*13|0,tp=L=>{let t=0,a=0;for(const x of L){t+=x==1?11:Math.min(10,x);if(x==1)a++}while(t>21&&a--)t-=10;return t},gon=(s,k)=>{const q=B[i];gizli(i,{k:'bj',z:{b:q.b,el:q.el,ev:s?q.ev:[q.ev[0]],t:tp(q.el),te:s?tp(q.ev):0,son:s||'',k:k||0}})},bit=()=>{const q=B[i],a=tp(q.el);if(a<=21)while(tp(q.ev)<17)q.ev.push(dk());const v=tp(q.ev),bj=a==21&&q.el.length==2,s=a>21?'Battın':v>21||a>v?(bj?'21! Kazandın':'Kazandın'):a==v?'Berabere':'Ev Sahibi kazandı',k=a>21?0:v>21||a>v?Math.ceil(q.b*(bj?2.5:2)):a==v?q.b:0;cipli(i,k);gon(s,k);B[i]=null;if(k>=q.b*2&&q.b>=4)olay('yazi',{s:`${p.ad} 21’de ${k} çip aldı.`});yolla()};
    if(m.w=='bas'&&!e){const b=kis(m.b|0,1,10);if(c<b)return;cipli(i,-b);B[i]={b,el:[dk(),dk()],ev:[dk(),dk()]};if(tp(B[i].el)==21)bit();else{gon('');yolla()}}else if(m.w=='cek'&&e){e.el.push(dk());if(tp(e.el)>=21)bit();else gon('')}else if(m.w=='dur'&&e)bit()}
  else if(m.o=='du'){const b=kis(m.b|0,1,10);if(m.w=='iste'){const h=G.p[m.h];if(!h||m.h==i||c<b||(h.cip??5)<b||G.du)return;G.du={a:i,h:m.h,b,z:14};olay('duello',{i,h:m.h,b});if(oto(m.h))G.du.z=2}else if(G.du&&G.du.h==i){duelloBit(m.w=='kabul')}yolla()}
  else if(m.o=='mum'){if(G.faz!='mola')return;if(!canli(i)||p.mum<2||p.mum>=G.mumMax||p.mbh==G.tur)return;p.mbh=G.tur;const k=Math.random()<.46;p.mum+=k?1:-1;olay('mumbahis',{i,k:k?1:0});yolla()}
  else if(m.o=='al'){const f=DUKKAN[m.e];if(!f||c<f||p.esya.length>=3)return;cipli(i,-f);p.esya.push(m.e);olay('aldi',{i,e:m.e});yolla()}
  else if(m.o=='at'){const b=kis(m.b|0,1,10);if(c<b||m.h<0||m.h>3)return;const Y=G.yar??={f:0,z:12,bh:{}};if(Y.f||Y.bh[i])return;cipli(i,-b);Y.bh[i]={h:m.h,b};if(Object.keys(Y.bh).length==1)olay('yaris0',{i});if(G.z<26){G.z=26;G.zb=Math.max(G.zb,30)}yolla()}}
function duelloBit(k){const D=G.du;G.du=null;if(!k||(G.p[D.a].cip??5)<D.b||(G.p[D.h].cip??5)<D.b){olay('yazi',{s:`${G.p[D.h].ad} düellodan kaçtı!`});return}const w=Math.random()<.5?D.a:D.h,l=w==D.a?D.h:D.a;cipli(w,D.b);cipli(l,-D.b);olay('duellobit',{w,l,b:D.b})}
// ---------- kumarhane: korkudan sıkılınca oylayıp geçilen sohbet odası. Mum gitmez, süre yok.
const oyda=L=>L.filter(insan).length*2>G.p.filter((_,i)=>insan(i)).length;
function salona(){G.sln=1;G.oyun='';G.o=null;G.cil='';G.kader='';G.hzr=[];G.so=[];G.sis=null;G.yar=null;G.du=null;G.faz='salon';G.sk='b';G.zg=0;G.z=G.zt=G.zb=9e4;for(const p of G.p)p.cip=Math.max(3,p.cip??5);yolla()}
function salonOy(i){const L=G.so??=[];if(['yan','patladi','bitti','isin','giris'].includes(G.faz))return;L.includes(i)?L.splice(L.indexOf(i),1):L.push(i);if(oyda(L)){G.so=[];K.don=0;if(G.sln){G.sln=0;G.kayL=[];for(const p of G.p)p.ayk=0;olay('yazi',{s:'Mola bitti. Mumlar bekliyor.'});secime()}else{K.cz=-1;G.kayL=[];G.oyun='';G.o=null;G.cil='';olay('salonbas',{});isinla('salon',salona)}}else olay('salonoy',{i,n:L.filter(insan).length,g:G.sln?1:0});yolla()}
function salonYap(i,m){if(m.f=='ayk'){G.p[i].ayk=G.p[i].ayk?0:1;yolla()}
  if(m.f=='parti'&&MASA.includes(m.g)&&!G.sis&&!(G.yar&&G.yar.f==1)){const h=CAN(),hu=h.filter(insan).length;if((m.g=='yab'&&hu<3)||(['kim','ask'].includes(m.g)&&h.length<3)||(m.g=='gul'&&!h.filter(insan).every(q=>G.p[q].mk==1))){olay('yazi',{s:m.g=='gul'?'Gülme için herkesin mikrofonu açık olmalı.':'Bu oyun için yeterli kişi yok.'});return}for(const p of G.p)p.ayk=0;G.so=[];olay('yazi',{s:`${G.p[i].ad} seçti: ${KATEGORI[m.g][1]}`});G.oyun=m.g;tanit()}
  if(m.f=='sise'&&!G.sis){const L=G.p.map((_,q)=>q).filter(insan),h=sec(L.filter(q=>q!=K.ssn).length?L.filter(q=>q!=K.ssn):L);K.ssn=h;for(const p of G.p)p.ayk=0;G.sis={h,z:5.4};olay('sise',{i,h,t:Math.random()});yolla()}}
function yarisSim(dt){if(G.du&&(G.du.z-=dt)<0){duelloBit(oto(G.du.h)&&Math.random()<.8);yolla()}if(G.sis&&(G.sis.z-=dt)<0){const h=G.sis.h;G.sis=null;const c=G.cm;if(!c)G.cm=1;cezaya(h);if(!c)G.cmg=1;return}const Y=G.yar;if(!Y)return;Y.z-=dt;const ins=G.p.map((_,i)=>i).filter(insan);if(!Y.f){if(Y.z<=0||ins.every(i=>Y.bh[i]||!(G.p[i].cip??5))){const t=[0,1,2,3].map(()=>rnd(6,8.6)),kz=t.indexOf(Math.min(...t));Y.f=1;Y.t=t;Y.kz=kz;Y.z=9.4;olay('yaris1',{t,kz});yolla()}}
  else if(Y.f==1&&Y.z<=0){const L=[];for(const i in Y.bh)if(Y.bh[i].h==Y.kz){const k=Y.bh[i].b*3;cipli(+i,k);L.push([+i,k])}Y.f=2;Y.z=4;olay('yaris2',{kz:Y.kz,l:L});yolla()}else if(Y.f==2&&Y.z<=0){G.yar=null;yolla()}}
const enCok=(o,ek,en,ned)=>{const A=CAN(),mx=Math.max(...A.map(i=>o.x[i]||0)),L=A.filter(i=>(o.x[i]||0)==mx);if(L.length>1&&o.n<en){olay('yazi',{s:'Eşitlik var. Ek el!'});ek();return}const i=sec(L);kaybet([i],ned(i,mx))};
const DIS=['san','ara','sak','hey','lab','yat'],MASA=['zar','kutu','akil','goz','yab','tek','pak','kad','guv','kim','der','gul','ask'],YERD={yat:'hastane',ara:'konak',sak:'hastane',hey:'orman',lab:'mahzen'},YERAD={konak:'Konak',hastane:'Terk edilmiş hastane',orman:'Gece ormanı',mahzen:'Yeraltı mahzeni',salon:'Kumarhane'};
const yerVar=y=>y=='konak'||!!YB[y]?.hazir,NOK=()=>YA?.j.nok||{};
// ---------- süre: k 'd' karar (seçilen hıza uyar, sınırsızda bekler), 'a' hareketli oyun, 'b' bilgi ekranı
function sure(t,k='d'){const s=G.sm??1;G.sk=k;G.zg=k=='b'||k=='d'&&s==2?0:1;G.z=G.zt=k=='d'?(s==2?99999:t*(s?2:1)):k=='a'?t*[1,1.4,2][s]:t*[1,1.25,1.4][s];G.zb=G.z;G.hzr=[]}
const hazir=()=>G.zb-G.z>1.5&&CAN().filter(insan).every(i=>G.hzr.includes(i));
let K={};                                               // yalnızca ev sahibinde duran gizli bilgiler
function macBasla(p,mum){G={p,tur:0,faz:'giris',z:9,sm:LST.sure??1,cm:LST.ceza??2,yer:'konak',yt:0,mumMax:Math.max(3,mum),son:[],sonDis:[],sec:null,oyun:'',o:null,kazan:-1,dolu:2,hzr:[]};K={sor:karis(SORU.map((_,i)=>i)),kel:karis(KELIME.map((_,i)=>i)),kon:karis(KONU.map((_,i)=>i)),kim:karis(KIMSORU.map((_,i)=>i)),cz:-1,ck:{}};faz('giris',9,'b');olay('ses',{r:'ev_hos'});sonra(5.2,()=>G&&olay('ses',{r:'ev_kural'}));yolla()}
function faz(f,t,k='b'){G.faz=f;sure(t,k)}
// başka yere ışınla, sonra f() ile sürdür
function isinla(y,f){if(!yerVar(y))y='konak';if(y==G.yer){f();return}K.son=f;G.on=G.yer;G.yer=y;G.yt=0;faz('isin',3.4);G.z=3.4;olay('isin',{y});yolla()}
function secime(){G.tur++;G.o=null;G.oyun='';G.yt++;G.kader=G.tur>2&&Math.random()<.28?sec(['lanet','sans']):'';G.cil=G.tur>1&&Math.random()<.3?sec(Object.keys(CILGIN)):'';const n=CAN().length,hum=CAN().filter(insan).length,uy=MASA.filter(x=>x=='yab'?hum>=3:x=='kim'?n>=3:x=='ask'?n>=3&&G.cm==3:x=='gul'?hum>=2&&CAN().filter(insan).every(i=>G.p[i].mk==1):true),dis=DIS.filter(d=>!YERD[d]||yerVar(YERD[d]));
  if(G.tur%2==0){let d=dis.filter(d=>!G.sonDis.includes(d));if(!d.length)d=dis;const g=sec(d);G.kart=[g];G.secen=-1;oyuna(g);return}
  let L=karis(uy.filter(x=>!G.son.includes(x)));if(L.length<3)L=karis(uy);const kr=L.slice(0,3);if(Math.random()<.35)kr[2]=sec(dis);
  const yl=['konak','hastane','orman','mahzen'].filter(y=>y!=G.yer&&yerVar(y)),y=G.tur>1&&yl.length&&(G.yt>1||Math.random()<.6)?sec(yl):G.yer=='salon'?'konak':G.yer;
  isinla(y,()=>{G.kart=kr;G.secen=G.kay!==undefined&&G.p[G.kay]?G.kay:sec(CAN());K.bt=rnd(1.5,3);faz('sec',14,'d');olay('ses',{r:'ev_sec'});yolla()})}
function oyuna(g){G.oyun=g;if(DIS.includes(g)){G.sonDis.push(g);if(G.sonDis.length>3)G.sonDis.shift()}isinla(YERD[g]||G.yer,tanit)}
function tanit(){faz('tanit',G.gor?.includes(G.oyun)?9:14,'d');(G.gor||=[]).push(G.oyun);G.son.push(G.oyun);if(G.son.length>4)G.son.shift();olay('ses',{r:'ev_g_'+G.oyun});yolla()}
function kaybet(L,neden){if(G.sln&&!L.filter(canli).length){salona();return}L=[...new Set(L)].filter(canli);if(!L.length){faz('ara',3);yolla();return}G.kayL=L;G.neden=neden;for(const i of CAN())if(!L.includes(i))cipli(i,2);G.kay=L[0];faz('sonuc',5);olay('kaybetti',{l:L,neden});yolla()}
function topa(){const i=G.kayL.shift();G.kay=i;G.hedef=i;G.dolu=Math.min(5,2+((G.tur-1)/2|0)*1);if(G.p.length==2)G.dolu=Math.min(5,G.dolu+1);G.dolu=kis(G.dolu+(G.kader=='lanet'?1:G.kader=='sans'?-1:0),1,5);K.f=karis([0,1,2,3,4,5]).slice(0,G.dolu);G.kesik=[];G.guv=[];G.tahmin={};G.secF=-1;faz('top',16,'d');K.bt=rnd(2.5,6);olay('topcik',{i});yolla()}
function fitil(f){if(G.secF>=0||G.kesik.includes(f))return;G.secF=f;faz('yan',3.6);olay('fitil',{f});yolla()}
function patla(){const v=K.f.includes(G.secF),i=G.hedef;let geri=[];for(const k in G.tahmin)if(!canli(+k)&&v&&K.f.includes(G.tahmin[k])){const q=G.p[k];q.ruh=(q.ruh||0)+1;if(q.ruh>=2){q.mum=1;q.ruh=0;geri.push(+k)}}
  if(v){G.p[i].mum--;K.cz=i}olay('patla',{v:v?1:0,i,ol:v&&G.p[i].mum<=0?1:0,geri,d:K.f});if(G.p[i].mum<=0)G.p[i].ruh=0;faz('patladi',v?5.2:4);yolla()}
function sonrasi(){if(G.sln){if(G.cmg){G.cm=0;G.cmg=0}salona();return}const c=CAN();if(c.length<=1){G.kazan=c[0]??G.hedef;faz('bitti',999);olay('bitti',{i:G.kazan});yolla();return}if(K.cz>=0){const i=K.cz;K.cz=-1;if(G.cm&&insan(i)){cezaya(i);return}}if(G.kayL.length){topa();return}
  if(G.tur%4==3)isinla('konak',()=>{G.cil='';G.yar=null;faz('mola',70,'d');G.acik=[];olay('mola',{});K.don=0;yolla()});else{secime()}}
// ---------- ceza: her sönen mum için doğruluk mu cesaret mi. Soruyu cezalı seçer, cevaplayıp cevaplamamak ona kalmış.
function cezaya(i){G.cz={i,f:0,tip:'',s:[],q:''};faz('ceza',30,'d');olay('ceza',{i});yolla()}
function cezaYap(i,m){const c=G.cz;if(i!=c.i)return;if(c.f==0&&(m.f=='dog'||m.f=='ces')){const t=m.f=='dog'?'d':'c',L=CEZA[['ag','ha','ag','fl'][G.cm]||'ag'][t],k=G.cm+t;let d=(K.ck??={})[k];if(!d||d.length<3)d=K.ck[k]=karis(L.map((_,q)=>q));c.s=d.splice(-3).map(q=>L[q]);c.tip=t;c.f=1;sure(45,'d');yolla()}
  else if(c.f==1&&m.f=='c'&&c.s[m.s]){c.q=c.s[m.s];c.f=2;sure(120,'d');olay('cezaac',{i});yolla()}else if(c.f==2&&(m.f=='tamam'||m.f=='pas')){olay('cezabit',{i,y:m.f=='tamam'?1:0});c.f=3;sure(2.6,'b');yolla()}}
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
san:{bas(){const A=CAN();G.o={say:karis([0,1,2,3]).slice(0,A.length-1),dolu:{},m:1,yon:sec([-1,1]),sah:0,ihl:{}};sure(20,'b');G.z=rnd(13,24);K.dur={};K.hz={};K.bt={};K.don=rnd(5,9);K.sah=rnd(6,14);K.ck2={};olay('sanbas',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='otur'||!canli(i)||Object.values(o.dolu).includes(i))return;if(o.m){if(o.sah){this.ihlal(i,'sahte')}return}const s=m.s|0;if(!o.say.includes(s)||o.dolu[s]!==undefined)return;if((o.ihl[i]||0)>0&&K.t<1.3){if(!K.ck2['k'+i]){K.ck2['k'+i]=1;olay('kilit',{i})}return}o.dolu[s]=i;olay('oturdu',{i,s});yolla()},
  ihlal(i,n){const o=G.o;if(K.ck2[i]>0)return;K.ck2[i]=2.2;o.ihl[i]=1;olay('hile',{i,w:n});yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.m){for(const i in K.ck2)K.ck2[i]-=dt;
      // gerçekten dönüyor mu: açısal hız istenen yönde olmalı
      for(const i of A)if(insan(i)){const p=G.p[i].k;if(!p)continue;const a=Math.atan2(p.x,p.z),h=K.hz[i]??={a,t:0,w:.8};h.t+=dt;if(h.t>.35){const d=Math.atan2(Math.sin(a-h.a),Math.cos(a-h.a))/h.t*o.yon;h.w+=(d-h.w)*.55;h.a=a;h.t=0}if(h.w>.55&&o.ihl[i]&&!(K.ck2[i]>0)){delete o.ihl[i];yolla()}K.dur[i]=h.w<.28?(K.dur[i]||0)+dt:0;if(K.dur[i]>1.6){K.dur[i]=0;this.ihlal(i,h.w<-.2?'ters':'dur')}}
      if((K.don-=dt)<0){K.don=rnd(6,11);if(Math.random()<.7){o.yon*=-1;for(const i in K.hz){K.hz[i].w=.8;K.dur[i]=-1.4}olay('yon',{y:o.yon});yolla()}}
      if(o.sah>0){o.sah-=dt;if(o.sah<=0){o.sah=0;olay('sahtebit',{});yolla()}}else if((K.sah-=dt)<0&&G.z>3){K.sah=99;o.sah=1.3;for(const i in K.dur)K.dur[i]=-2.5;G.z+=2;olay('sahte',{});yolla()}
      if(G.z<=0&&!o.sah){o.m=0;sure(14,'a');K.t=0;for(const i of A)K.bt[i]=rnd(1.1,2.6);olay('sansus',{});yolla()}return}K.t+=dt;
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
    if(!o.son)evSim(dt,k,i=>{if(o.el[i]!==undefined){delete o.el[i];const y=K.y.length?K.y.pop():(NOK().muh.map((_,s)=>s).find(s=>!o.muh.includes(s))??0);o.muh.push(y)}})}},
// Paylaş ya da Çal
guv:{bas(){G.o={n:0,puan:{}};for(const i of CAN())G.o.puan[i]=0;this.yeni()},
  yeni(){const o=G.o;o.n++;o.f=0;o.soz={};o.ok=[];o.ac=null;K.c={};K.bt={};for(const i of CAN())K.bt[i]=rnd(2,6);sure(18);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(!canli(i)||m.f!='c'||o.ac)return;const s=m.s?1:0;if(!o.f){if(o.soz[i]===undefined){o.soz[i]=s;yolla()}}else if(K.c[i]===undefined){K.c[i]=s;o.ok.push(i);yolla()}},
  kare(dt){const o=G.o,A=CAN();if(o.ac){if(G.z>0)return;if(o.n<3){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i])),L=A.filter(i=>o.puan[i]==mn);if(L.length>1&&o.n<5){olay('yazi',{s:'Eşitlik var. Ek el!'});this.yeni();return}const i=sec(L);kaybet([i],`En az puan ${AD(i)}: ${mn}`);return}
    for(const i of A)if(oto(i)&&(o.f?K.c[i]:o.soz[i])===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()<(o.f?.38:.12)?1:0});
    if(!o.f){if(A.every(i=>o.soz[i]!==undefined)||G.z<=0){for(const i of A)o.soz[i]??=0;o.f=1;for(const i of A)K.bt[i]=rnd(2,6);sure(22);olay('sozbit',{});yolla()}return}
    if(A.every(i=>K.c[i]!==undefined)||G.z<=0){for(const i of A)K.c[i]??=0;const h=A.filter(i=>K.c[i]);o.ac={...K.c};o.kaz={};for(const i of A){const q=!h.length?50:h.length==1?(K.c[i]?150:0):K.c[i]?-50:50;o.kaz[i]=q;o.puan[i]+=q}o.yal=A.filter(i=>K.c[i]&&!o.soz[i]);sure(7,'b');olay('guvac',{h:h.length,y:o.yal});yolla()}}},
// Tek Yatak
yat:{bas(){G.o={n:0,x:{},yat:{},f:0,k:0};yerlestir();olay('yatbas',{});this.yeni()},
  yeni(){const o=G.o,n=CAN().length;o.n++;o.f=0;o.yat={};o.sira=[];o.ht=null;const L=n==2?[1,2,2]:n==3?[1,2,2,3]:[1,2,2,3,3,4];let k;do k=sec(L);while(k==K.yk&&Math.random()<.7);K.yk=k;o.k=k;sure(rnd(4,7),'b');yolla()},
  yap(i,m){const o=G.o,p=G.p[i].k;if(!canli(i)||o.f!=1)return;if(m.f=='yat'&&o.yat[i]===undefined&&YATAK[m.s]&&p){const y=YATAK[m.s];if(insan(i)&&Math.hypot(y[0]-p.x,y[1]-p.z)>2.4)return;o.yat[i]=m.s;o.sira=o.sira.filter(q=>q!=i).concat(i);olay('yatti',{i,s:m.s});yolla()}else if(m.f=='kalk'&&o.yat[i]!==undefined){const s=o.yat[i];delete o.yat[i];o.sira=o.sira.filter(q=>q!=i);olay('kalkti',{i,s});yolla()}},
  say(s){return Object.values(G.o.yat).filter(q=>q==s).length},
  kare(dt){const o=G.o,A=CAN();if(o.f==2){if(G.z<=0){if(o.n<4)this.yeni();else enCok(o,()=>this.yeni(),6,(i,m)=>`${AD(i)} yatakta ${m} kez yanlış yaptı.`)}return}
    if(!o.f){if(G.z<=0){o.f=1;K.tam=0;sure(16,'a');K.bt={};for(const i of A)K.bt[i]=rnd(2.2,6);olay('yatkom',{k:o.k});yolla()}return}
    for(const i of A)if(oto(i)&&(K.bt[i]-=dt)<0){K.bt[i]=rnd(1.5,3.5);const y=o.yat[i];if(y===undefined){const u=YATAK.map((_,s)=>s).filter(s=>{const c=this.say(s);return c>0&&c<o.k}),b=YATAK.map((_,s)=>s).filter(s=>!this.say(s));const s=u.length&&Math.random()<.9?sec(u):sec(b.length?b:[0]);const q=YATAK[s];G.p[i].k={...(G.p[i].k||{}),x:q[0]+Math.sin(q[2]*Math.PI/180)*1.35,z:q[1],v:0,kb:1,a:0,b:0,f:1};this.yap(i,{f:'yat',s})}else if(this.say(y)!=o.k&&Math.random()<.45)this.yap(i,{f:'kalk'})}
    const tam=A.every(i=>o.yat[i]!==undefined&&this.say(o.yat[i])==o.k);K.tam=tam?(K.tam||0)+dt:0;if(K.tam>.9||G.z<=0){let h=A.filter(i=>o.yat[i]===undefined||this.say(o.yat[i])!=o.k);if(!h.length)h=[o.sira.at(-1)];o.ht=h;for(const i of h)o.x[i]=(o.x[i]||0)+1;o.f=2;sure(4,'b');olay('yatson',{l:h});yolla()}}},
// Kim Daha
kim:{bas(){G.o={n:0,x:{}};this.yeni()},yeni(){const o=G.o;o.n++;const S=G.cm==3?[...KIMFL,...KIMSORU]:KIMSORU;if(!K.kim?.length)K.kim=karis(S.map((_,i)=>i));o.q=G.cm==3&&Math.random()<.5?sec(KIMFL):S[K.kim.pop()];o.ok=[];o.ac=null;K.c={};K.bt={};for(const i of CAN())K.bt[i]=rnd(2,7);sure(22);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='oy'||o.ac||!canli(i)||!canli(m.s)||m.s==i||K.c[i]!==undefined)return;K.c[i]=m.s;o.ok.push(i);yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.ac){if(G.z>0)return;if(o.n<4)this.yeni();else enCok(o,()=>this.yeni(),6,(i,m)=>`${AD(i)} ${m} damga yedi. Masa onu böyle görüyor.`);return}
    for(const i of A)if(oto(i)&&K.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'oy',s:sec(A.filter(j=>j!=i))});
    if(A.every(i=>K.c[i]!==undefined)||G.z<=0){const c={};for(const i of A)if(K.c[i]!==undefined)c[K.c[i]]=(c[K.c[i]]||0)+1;const mx=Math.max(0,...Object.values(c));o.ac=c;o.dm=A.filter(i=>mx&&(c[i]||0)==mx);for(const i of o.dm)o.x[i]=(o.x[i]||0)+1;sure(5.5,'b');olay('kimac',{l:o.dm});yolla()}}},
// Kalp Kalbe
ask:{bas(){G.o={n:0,puan:{}};for(const i of CAN())G.o.puan[i]=0;K.ask=karis(ASKSORU);this.yeni()},yeni(){const o=G.o;o.n++;o.q=K.ask.pop();o.ok=[];o.ac=null;K.c={};K.bt={};for(const i of CAN())K.bt[i]=rnd(2,7);sure(20);olay('soru',{});yolla()},
  yap(i,m){OYUN.kim.yap(i,m)},
  kare(dt){const o=G.o,A=CAN();if(o.ac){if(G.z>0)return;if(o.n<3){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i])),L=A.filter(i=>o.puan[i]==mn);if(L.length>1&&o.n<5){olay('yazi',{s:'Eşitlik var. Ek soru!'});this.yeni();return}const i=sec(L);kaybet([i],`${AD(i)} bu gece yalnız.`);return}
    for(const i of A)if(oto(i)&&K.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'oy',s:sec(A.filter(j=>j!=i))});
    if(A.every(i=>K.c[i]!==undefined)||G.z<=0){o.es=[];for(const i of A){const h=K.c[i];if(h===undefined)continue;o.puan[h]+=30;if(K.c[h]===i&&i<h){o.puan[i]+=100;o.puan[h]+=100;o.es.push([i,h])}}o.ac={...K.c};sure(6.5,'b');olay('askac',{e:o.es});yolla()}}},
// Ev Sahibi Diyor Ki
der:{bas(){G.o={n:0,x:{},f:0};this.yeni()},yeni(){const o=G.o;o.n++;o.f=0;o.y={};o.ht=null;sure(rnd(1.4,2.8),'b');yolla()},
  el(i,e){const o=G.o;if(o.f!=1||!canli(i)||o.y[i])return;o.y[i]=e;K.sr.push(i);yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.f==2){if(G.z<=0){if(o.n<6)this.yeni();else enCok(o,()=>this.yeni(),9,(i,m)=>`${AD(i)} ${m} hata yaptı.`)}return}
    if(!o.f){if(G.z<=0){o.f=1;o.e=sec(Object.keys(EMIR));o.d=Math.random()<.58?1:0;o.on=o.d?'Ev Sahibi diyor ki:':sec(['','','Ev Sahibesi diyor ki:','Kapıcı diyor ki:','Ev Sahibi demiyor ki:','Annen diyor ki:']);o.sr=karis(Object.keys(EMIR));K.sr=[];K.bt={};for(const i of A)K.bt[i]=rnd(1.8,4);sure(6,'a');olay('emir',{d:o.d,e:o.e});yolla()}return}
    for(const i of A)if(oto(i)&&!o.y[i]&&(K.bt[i]-=dt)<0){K.bt[i]=99;if(o.d?Math.random()<.93:Math.random()<.2)elYap(i,{e:Math.random()<.93?o.e:sec(Object.keys(EMIR))})}
    if(G.z<=0||o.d&&A.every(i=>o.y[i])){let h=o.d?A.filter(i=>o.y[i]!=o.e):A.filter(i=>o.y[i]);if(o.d&&!h.length)h=[K.sr.at(-1)];o.ht=h;for(const i of h)o.x[i]=(o.x[i]||0)+1;o.f=2;sure(3,'b');olay('emirson',{l:h});yolla()}}},
// Gülme
gul:{bas(){G.o={x:{},son:0};K.tp={};K.kz={};K.km=3;K.bt={};for(const i of CAN())K.bt[i]=rnd(14,50);sure(50,'a');olay('gulbas',{});yolla()},
  yap(i,m){if(m.f=='ses'&&canli(i)){K.tp[i]=Math.max(K.tp[i]||0,+m.v||0);if(m.g)this.uyar(i)}},
  uyar(i,n){const o=G.o;if(o.son||K.kz[i]>0)return;K.kz[i]=3;o.x[i]=(o.x[i]||0)+1;olay('guldu',{i,x:o.x[i],w:n||''});if(o.x[i]>=3){o.son=1;o.ky=i;sure(3,'b')}yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.son){if(G.z<=0)kaybet([o.ky],o.x[o.ky]>=3?`${AD(o.ky)} kendini tutamadı.`:`En çok sesi ${AD(o.ky)} çıkardı.`);return}for(const i in K.kz)K.kz[i]-=dt;
    for(const i of A){if(insan(i)&&G.p[i].mk!=1){K['mk'+i]=(K['mk'+i]||0)+dt;if(K['mk'+i]>4){K['mk'+i]=0;this.uyar(i,'mik')}}else K['mk'+i]=0;if(oto(i)&&(K.bt[i]-=dt)<0){K.bt[i]=rnd(12,40);elYap(i,{e:'gul'});this.uyar(i)}}
    if((K.km-=dt)<0){K.km=rnd(3.2,6);olay('komik',{k:sec(['osur','osur','laf','kafa','dans','yuz','ses','emoji','ters']),i:sec(A),w:Math.random()*99|0})}
    if(G.z<=0&&!o.son){const p=i=>(o.x[i]||0)*10+(K.tp[i]||0)+Math.random()*.01;o.ky=[...A].sort((a,b)=>p(b)-p(a))[0];o.son=1;sure(2,'b');yolla()}}}};
// ışınlanılan yerde herkesin başlama noktası
const basYer=i=>{const n=NOK(),s=G.p[i].sn;return G.oyun=='yat'?{x:-8.1,z:[-2.2,-.8,.6,2][s],a:Math.PI/2}:G.oyun=='hey'?{x:n.hey[s],z:n.heyz,a:0}:n.bas?{x:n.bas[s][0],z:n.bas[s][1],a:Math.atan2(n.bas[s][0],n.bas[s][1])}:{x:SAND[s][0]*1.5,z:SAND[s][1]*1.5,a:0}};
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
// ---------- el hareketi ve şakalar
function elYap(i,m){const p=G.p[i];if(!EL[m.e]||p.elz>0)return;p.elz=oyunMu('der')?.25:1.1;const h=m.h!==undefined&&m.h!=i&&canli(m.h)?m.h:-1;olay('el',{i,e:m.e,h});if(oyunMu('der'))OYUN.der.el(i,m.e);if(h>=0&&oto(h)&&canli(h)&&insan(i)&&(m.e=='orta'||m.e=='domates')&&Math.random()<.8)K.cvp={i:h,e:sec(['orta',m.e]),h:i,t:rnd(.9,1.8)}}
const oyunMu=o=>G.faz=='oyun'&&G.oyun==o;
function sakaYap(){const H=CAN().filter(insan),i=sec(H.length?H:CAN()),k=sec(['ters','arama','pil','isim','kafa','ses','laf','laf','osur','sahtekay','kalin']);olay('saka',{k,i,w:Math.random()*99|0})}
// ---------- ortak akış
function yap(i,m){if(!G||!G.p[i])return;const p=G.p[i];
  if(m.f=='atla'){if(i==0&&!['yan','isin'].includes(G.faz)&&G.oyun!='pak')G.z=0;return}
  if(m.f=='hazir'){if(canli(i)&&(['tanit','mola'].includes(G.faz)||G.faz=='oyun'&&(G.oyun=='goz'&&G.o.f==1||G.oyun=='sak'&&!G.o.f))){const h=G.hzr;h.includes(i)?h.splice(h.indexOf(i),1):h.push(i);yolla()}return}
  if(m.f=='salonoy'){salonOy(i);return}if(G.faz=='salon'&&['ayk','parti','sise'].includes(m.f)){salonYap(i,m);return}
  if(m.f=='el'){elYap(i,m);return}if(m.f=='alet'){aletYap(i,m);return}if(m.f=='kumar'){kumar(i,m);return}
  if(G.faz=='ceza'){cezaYap(i,m);return}
  if(m.f=='kart'){if(G.faz=='sec'&&i==G.secen&&G.kart[m.s])oyuna(G.kart[m.s]);return}
  if(m.f=='fitil'){if(G.faz!='top')return;if(i==G.hedef)fitil(m.s|0);else if(!canli(i)){G.tahmin[i]=m.s|0;yolla()}return}
  if(m.f=='esya'&&G.faz=='top'&&i==G.hedef&&p.esya.includes(m.e)&&G.secF<0){const al=()=>p.esya.splice(p.esya.indexOf(m.e),1),bos=[0,1,2,3,4,5].filter(f=>!K.f.includes(f)&&!G.guv.includes(f)&&!G.kesik.includes(f));if(m.e=='buyutec'&&bos.length){al();const f=sec(bos);G.guv.push(f);olay('esya',{i,e:m.e,s:`${p.ad} büyüteçle baktı: ${f+1} numara güvenli.`})}else if(m.e=='makas'&&K.f.length){al();const f=K.f.pop();G.kesik.push(f);G.dolu=K.f.length;olay('esya',{i,e:m.e,s:`${p.ad} dolu bir fitili kesti.`})}else if(m.e=='ayna'){const h=CAN().filter(q=>q!=i),t=h.includes(m.h)?m.h:sec(h);al();G.hedef=t;G.kay=t;G.tahmin={};K.bt=rnd(2,5);sure(16);olay('esya',{i,e:m.e,s:`${p.ad} topu ${AD(t)} tarafına çevirdi!`})}yolla();return}
  if(m.f=='karistir'&&G.faz=='mola'){const y=YERLER[m.s];if(!y||G.acik.includes(m.s)||!canli(i))return;G.acik.push(m.s);const r=Math.random();if(r<.52&&p.esya.length<3){const e=sec(['buyutec','buyutec','makas','ayna','ayna','mum']);p.esya.push(e);olay('buldu',{i,e,y:m.s})}else olay('buldu',{i,e:r<.72?'kork':'',y:m.s});yolla();return}
  if(m.f=='urpert'&&!canli(i)&&!(p.ur>0)){const c=CAN().filter(q=>q!=i);if(c.length){p.ur=14;olay('urpert',{i:c.includes(m.h)?m.h:sec(c)});yolla()}return}
  if(G.faz=='oyun'&&OYUN[G.oyun].yap)OYUN[G.oyun].yap(i,m)}
let senk=0;
function sim(dt){if(!G)return;if(YERI_!=G.yer&&G.faz!='isin')return;if(G.z>5000&&G.faz!='salon'&&!CAN().some(insan))G.z=G.zt=G.zb=20;G.z-=dt;for(const p of G.p)if(p.ur>0)p.ur-=dt;for(const p of G.p){if(p.elz>0)p.elz-=dt;if(p.alz>0)p.alz-=dt;if(p.klz>0)p.klz-=dt}if(K.cvp&&(K.cvp.t-=dt)<0){const c=K.cvp;K.cvp=null;elYap(c.i,c)}if((K.kel2=(K.kel2??20)-dt)<0){K.kel2=rnd(14,34);const b=CAN().filter(oto);if(b.length&&['sec','sonuc','patladi','oyun'].includes(G.faz)&&!oyunMu('der')&&!oyunMu('gul')&&!DIS.includes(G.oyun)){const q=sec(b);if(Math.random()<.3)aletYap(q,{a:sec(Object.keys(ALET)),h:sec(CAN())});else elYap(q,{e:sec(Object.keys(EL)),h:sec(CAN())})}}senk-=dt;if(senk<0){senk=1.2;yolla()}
  switch(G.faz){case'giris':if(G.z<=0)secime();break;
  case'sec':if(oto(G.secen)&&(K.bt-=dt)<0||G.z<=0)oyuna(sec(G.kart));break;
  case'isin':if(G.z<=0&&YERI_==G.yer){const f=K.son;K.son=null;f?f():secime()}break;
  case'tanit':if(G.z<=0||G.zb-G.z>2.6&&hazir()){faz('oyun',9);OYUN[G.oyun].bas()}break;case'oyun':OYUN[G.oyun].kare(dt);if(MASA.includes(G.oyun)&&!G.o?.ac&&(K.ani=(K.ani??rnd(20,40))-dt)<0){K.ani=rnd(20,42);if(G.oyun!='gul'){if(G.sln||Math.random()<.5)sakaYap();else olay('ani',{k:sec(['lamba','ayak','fisilti','radyo','siluet','kapi','nefes'])})}}break;
  case'salon':yarisSim(dt);break;case'sonuc':if(G.z<=0){if(G.sln)salona();else topa()}break;case'ara':if(G.z<=0){if(G.sln)salona();else secime()}break;
  case'top':if(oto(G.hedef)){if((K.bt-=dt)<0){const q=G.p[G.hedef],e=q.esya.find(x=>x!='mum'),n=q.esya.length;if(e)yap(G.hedef,{f:'esya',e});if(e&&q.esya.length<n)K.bt=rnd(1.5,3);else fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f)&&(!G.guv.length||G.guv.includes(f)))))}}else if(G.z<=0)fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f))));break;
  case'yan':if(G.z<=0)patla();break;case'patladi':if(G.z<=0)sonrasi();break;case'ceza':if(!insan(G.cz.i)&&G.cz.f<3||G.z<=0){if(G.cz.f==0&&insan(G.cz.i))cezaYap(G.cz.i,{f:'dog'});else if(G.cz.f==1&&insan(G.cz.i))cezaYap(G.cz.i,{f:'c',s:Math.random()*3|0});else sonrasi()}break;
  case'mola':yarisSim(dt);for(const i of CAN())if(G.p[i].bot&&Math.random()<dt*.03&&G.acik.length<YERLER.length)yap(i,{f:'karistir',s:sec(YERLER.map((_,q)=>q).filter(q=>!G.acik.includes(q)))});if(CAN().some(insan)&&hazir()&&!(G.yar&&G.yar.f<2)){G.z=0}if(G.z<=9&&!K.don&&G.z>0){K.don=1;olay('ses',{r:'ev_don'})}if(G.z<=0){mumTak();secime()}break}}
