// Ev sahibinin telefonu: kurallar, mini oyunlar, kuklalar (bot)
let G=null;const KUKAD=['Kukla Rıza','Kukla Nalan','Kukla Şakir'],karis=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const canli=i=>G.p[i]&&G.p[i].mum>0,CAN=()=>G.p.map((_,i)=>i).filter(canli),oto=i=>G.p[i].bot||!G.p[i].bag,insan=i=>!oto(i),AD=i=>G.p[i]?.ad||'?';
const olay=(n,o={})=>{const m={t:'o',n,...o};AG.yolla(m);olayAl(m)};
const gizli=(i,m)=>{m.t='giz';if(i==0)gizAl(m);else if(G.p[i].id)AG.ozel(G.p[i].id,m)};
const yolla=()=>{AG.yolla({t:'g',g:G})};
const KATEGORI={zar:['BLÖF','Yalancı Zarı'],kutu:['CESARET','Kara Kutu'],akil:['AKIL','Akıl Sınavı'],goz:['HAFIZA','Göz Kararı'],yab:['SOSYAL','Yabancı'],tek:['STRATEJİ','Tek Kalan'],san:['REFLEKS','Sandalye Kapmaca'],ara:['KORKU','Karanlık Arama']};
const KURAL={zar:'Herkesin 4 gizli zarı var. Sırayla “masada en az şu kadar şu var” de. İnanmıyorsan YALAN! de.',kutu:'Elini kutuda basılı tut. İlk çeken kaybeder. Ama biri çekince kapak düşer: içeride kalan yakalanır.',akil:'3 soru. Doğru ve hızlı ol. En düşük puan kaybeder.',goz:'Masadaki eşyaları ezberle. Işık sönüp yanınca hangisinin eksik olduğunu bul.',yab:'Herkeste aynı kelime var, birinizde farklı. Sırayla tek kelimeyle anlatın, sonra yabancıyı oylayın.',tek:'1 ile 5 arasında gizlice sayı seç. Aynısını seçen olmazsa o kadar puan alırsın. 3 el, en az puan kaybeder.',san:'Müzik çalarken yürü. Susunca bir sandalyeye koş ve OTUR.',ara:'Evin içinde kendi renginde yanan mumu bul, masaya getir. Son kalan kaybeder. Ev Sahibi koşanı duyar.'};
const DIS=['san','ara'],MASA=['zar','kutu','akil','goz','yab','tek'];
let K={};                                               // yalnızca ev sahibinde duran gizli bilgiler
function macBasla(p,mum){G={p,tur:0,faz:'giris',z:9,mumMax:Math.max(3,mum),son:[],sec:null,oyun:'',o:null,kazan:-1,dolu:2};K={sor:karis(SORU.map((_,i)=>i)),kel:karis(KELIME.map((_,i)=>i))};olay('ses',{r:'ev_hos'});sonra(5.2,()=>G&&olay('ses',{r:'ev_kural'}));yolla()}
function faz(f,z){G.faz=f;G.z=z}
function secime(){G.tur++;G.o=null;G.oyun='';const n=CAN().length,hum=CAN().filter(insan).length;const uy=MASA.filter(x=>x!='yab'||hum>=3);
  if(G.tur%3==0){const g=sec(DIS.filter(d=>d!=G.sonDis));G.sonDis=g;G.kart=[g];G.secen=-1;G.oyun=g;tanit();return}
  let L=karis(uy.filter(x=>!G.son.includes(x)));if(L.length<3)L=karis(uy);G.kart=L.slice(0,3);if(Math.random()<.35)G.kart[2]=sec(DIS);G.secen=G.kay!==undefined&&G.p[G.kay]?G.kay:sec(CAN());faz('sec',12);olay('ses',{r:'ev_sec'});yolla()}
function tanit(){faz('tanit',G.tur<=8&&!G.gor?.includes(G.oyun)?10:6.5);(G.gor||=[]).push(G.oyun);G.son.push(G.oyun);if(G.son.length>3)G.son.shift();olay('ses',{r:'ev_g_'+G.oyun});yolla()}
function kaybet(L,neden){L=[...new Set(L)].filter(canli);if(!L.length){faz('ara',3);yolla();return}G.kayL=L;G.neden=neden;G.kay=L[0];faz('sonuc',4.6);olay('kaybetti',{l:L,neden});yolla()}
function topa(){const i=G.kayL.shift();G.kay=i;G.hedef=i;G.dolu=Math.min(5,2+((G.tur-1)/2|0)*1);if(G.p.length==2)G.dolu=Math.min(5,G.dolu+1);K.f=karis([0,1,2,3,4,5]).slice(0,G.dolu);G.kesik=[];G.guv=[];G.tahmin={};G.secF=-1;faz('top',16);K.bt=rnd(2.5,6);olay('topcik',{i});yolla()}
function fitil(f){if(G.secF>=0||G.kesik.includes(f))return;G.secF=f;faz('yan',3.6);olay('fitil',{f});yolla()}
function patla(){const v=K.f.includes(G.secF),i=G.hedef;let geri=[];for(const k in G.tahmin)if(!canli(+k)&&v&&K.f.includes(G.tahmin[k])){const q=G.p[k];q.ruh=(q.ruh||0)+1;if(q.ruh>=2){q.mum=1;q.ruh=0;geri.push(+k)}}
  if(v)G.p[i].mum--;olay('patla',{v:v?1:0,i,ol:v&&G.p[i].mum<=0?1:0,geri,d:K.f});if(G.p[i].mum<=0)G.p[i].ruh=0;faz('patladi',v?5.2:4);yolla()}
function sonrasi(){const c=CAN();if(c.length<=1){G.kazan=c[0]??G.hedef;faz('bitti',999);olay('bitti',{i:G.kazan});yolla();return}if(G.kayL.length){topa();return}
  if(G.tur%3==2){faz('mola',42);G.acik=[];K.dol=karis(YERLER.map((_,i)=>i));olay('mola',{});K.don=0;yolla()}else{secime()}}
const ESYA={buyutec:'Büyüteç',makas:'Makas',ayna:'Ayna',mum:'Yedek mum'};
function mumTak(){for(const p of G.p)if(p.esya.includes('mum')&&p.mum>0&&p.mum<G.mumMax){p.esya.splice(p.esya.indexOf('mum'),1);p.mum++;olay('yazi',{s:p.ad+' yedek mumunu yaktı.'})}}
// ---------- mini oyunlar
const OYUN={
zar:{bas(){K.z={};const A=CAN();for(const i of A){K.z[i]=Array.from({length:4},()=>1+Math.random()*6|0);gizli(i,{k:'zar',z:K.z[i]})}G.o={sira:A,s:0,tek:null,ac:null};this.yeni();olay('zarat',{})},
  yeni(){G.z=22;K.bt=rnd(2.2,5);yolla()},kim(){return G.o.sira[G.o.s]},
  yap(i,m){const o=G.o;if(o.ac||i!=this.kim())return;if(m.f=='art'){const n=m.n|0,y=m.y|0,t=o.tek;if(y<1||y>6||n<1||n>o.sira.length*4||t&&!(n>t.n||n==t.n&&y>t.y))return;o.tek={n,y,i};o.s=(o.s+1)%o.sira.length;olay('teklif',{i,n,y});this.yeni()}
    else if(m.f=='yalan'&&o.tek){const t=o.tek;let say=0;for(const k in K.z)for(const v of K.z[k])if(v==t.y)say++;o.ac={z:K.z,say,i};G.z=6.5;o.yal=say<t.n?1:0;olay('zarac',{i,yalan:o.yal,say,t});yolla()}},
  kare(dt){const o=G.o;if(o.ac){if(G.z<=0){const t=o.tek;kaybet([o.yal?t.i:o.ac.i],o.yal?`Masada ${o.ac.say} tane ${t.y} vardı. ${AD(t.i)} yalan söyledi.`:`Masada ${o.ac.say} tane ${t.y} vardı. ${AD(t.i)} doğru söylüyordu.`)}return}
    const i=this.kim(),t=o.tek,N=o.sira.length*4;if(oto(i)&&(K.bt-=dt)<0||G.z<=0){const b=K.z[i],el=y=>b.filter(v=>v==y).length;if(t){const bek=el(t.y)+(N-4)/6,p=t.n-bek;if(p>.9||p>.2&&Math.random()<.35||t.n>=N){this.yap(i,{f:'yalan'});return}}
      let y=[1,2,3,4,5,6].sort((a,c)=>el(c)-el(a))[Math.random()<.75?0:1],n=t?(y>t.y?t.n:t.n+1):Math.max(1,Math.round(el(y)+(N-4)/6-.6));this.yap(i,{f:'art',n:Math.min(N,n),y})}}},
kutu:{bas(){G.o={ic:[],cik:[],b:0,yak:null};G.z=9;K.bek={};for(const i of CAN())K.bek[i]=rnd(.6,3);yolla()},
  yap(i,m){const o=G.o;if(!canli(i)||o.yak)return;if(m.f=='sok'&&!o.b){if(!o.ic.includes(i)){o.ic.push(i);olay('sok',{i});yolla()}}if(m.f=='cek'){const j=o.ic.indexOf(i);if(j>=0){o.ic.splice(j,1);if(o.b){o.cik.push(i);olay('cek',{i});if(o.cik.length==1)K.kap=Math.min(K.kap,rnd(.75,2.1));}yolla()}}},
  kare(dt){const o=G.o,A=CAN();if(o.yak){if(G.z<=0)kaybet(o.kayb,o.ned);return}for(const i of A)if(oto(i)){if(!o.b){if((K.bek[i]-=dt)<0&&!o.ic.includes(i))this.yap(i,{f:'sok'})}else if(o.ic.includes(i)){K.sab??={};K.sab[i]??=rnd(4,22);if(o.cik.length&&K.sab[i]<900)K.sab[i]=900+rnd(.35,1.7);if(K.sab[i]>=900){K.sab[i]-=dt;if(K.sab[i]<900)this.yap(i,{f:'cek'})}else if((K.sab[i]-=dt)<0)this.yap(i,{f:'cek'})}}
    if(!o.b){if(o.ic.length==A.length||G.z<=0){for(const i of A)if(!o.ic.includes(i))o.cik.push(i);o.b=1;K.sab={};K.kap=o.cik.length?rnd(.8,2):rnd(9,21);K.tit=rnd(2,4);G.z=99;olay('kutubas',{});yolla()}return}
    K.kap-=dt;if((K.tit-=dt)<0){K.tit=rnd(1.6,4.5);olay('kutut',{})}if(K.kap<=0||!o.ic.length){o.yak=[...o.ic];if(o.ic.length){const i=sec(o.ic);o.kayb=[i];o.ned=o.ic.length>1?`Kapak ${o.ic.map(AD).join(', ')} üzerine düştü. Kutu ${AD(i)} adını seçti.`:`Kapak ${AD(i)} üzerine düştü.`}else{o.kayb=[o.cik[0]];o.ned=`Elini ilk çeken ${AD(o.cik[0])} oldu.`}G.z=3;olay('kapak',{l:o.yak});yolla()}}},
akil:{bas(){G.o={n:0,say:3,puan:{},sure:{}};for(const i of CAN())G.o.puan[i]=0;this.yeni()},
  yeni(){const o=G.o,q=SORU[K.sor.pop()??0];if(K.sor.length<4)K.sor=karis(SORU.map((_,i)=>i));o.n++;K.dog=q[1];o.q=q[0];o.s=karis(q.slice(1));o.c={};o.ac=0;G.z=20;K.bt={};for(const i of CAN())K.bt[i]=rnd(4,14);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.ac||!canli(i)||o.c[i]!==undefined)return;o.c[i]=m.s|0;(K.h??={})[i]=G.z;yolla()},
  kare(dt){const o=G.o,A=CAN();if(!o.ac){for(const i of A)if(oto(i)&&o.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()<.6?o.s.indexOf(K.dog):Math.random()*4|0});if(A.every(i=>o.c[i]!==undefined)||G.z<=0){o.ac=1;o.d=o.s.indexOf(K.dog);for(const i of A)if(o.c[i]===o.d)o.puan[i]+=100+Math.round((K.h[i]||0)*3);G.z=4.2;olay('cevap',{});yolla()}}
    else if(G.z<=0){if(o.n<o.say){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En düşük puan: ${mn}`)}}},
goz:{bas(){G.o={n:0,puan:{},f:0};for(const i of CAN())G.o.puan[i]=0;this.yeni()},
  yeni(){const o=G.o;o.n++;const s=karis(Object.keys(NESAD)).slice(0,o.n==1?7:9);o.es=s;K.ek=sec(s);o.eks=null;o.f=1;o.c={};o.ac=0;G.z=o.n==1?9:8;olay('gozbas',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.f!=3||o.ac||!canli(i)||o.c[i]!==undefined)return;o.c[i]=m.s|0;(K.h??={})[i]=G.z;yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.f==1&&G.z<=0){o.f=2;G.z=4;olay('gozsonuk',{});yolla()}else if(o.f==2&&G.z<=0){o.f=3;const k=o.es;o.es=karis(k.filter(x=>x!=K.ek));o.s=karis([K.ek,...karis(k.filter(x=>x!=K.ek)).slice(0,0),...karis(Object.keys(NESAD).filter(x=>!k.includes(x))).slice(0,3)]);G.z=15;K.bt={};for(const i of A)K.bt[i]=rnd(3,10);olay('gozac',{});yolla()}
    else if(o.f==3){if(!o.ac){for(const i of A)if(oto(i)&&o.c[i]===undefined&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:Math.random()<.6?o.s.indexOf(K.ek):Math.random()*4|0});if(A.every(i=>o.c[i]!==undefined)||G.z<=0){o.ac=1;o.d=o.s.indexOf(K.ek);for(const i of A)if(o.c[i]===o.d)o.puan[i]+=100+Math.round((K.h[i]||0)*4);G.z=4;olay('cevap',{});yolla()}}
      else if(G.z<=0){if(o.n<2){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En düşük puan: ${mn}`)}}}},
yab:{bas(){const A=karis(CAN()),q=karis(KELIME[K.kel.pop()??0]);if(K.kel.length<3)K.kel=karis(KELIME.map((_,i)=>i));K.yb=sec(A);K.w=q;for(const i of A)gizli(i,{k:'kel',w:i==K.yb?q[1]:q[0]});G.o={sira:A,s:0,el:1,oy:null};G.z=14;yolla()},
  yap(i,m){const o=G.o;if(o.ac)return;if(o.oy){if(m.f=='oy'&&canli(i)&&canli(m.s)&&m.s!=i){o.oy[i]=m.s;yolla()}}else if(m.f=='gec'&&o.sira[o.s]==i)G.z=0},
  kare(){const o=G.o,A=CAN();if(o.ac){if(G.z<=0)kaybet([o.kayb],o.ned);return}if(!o.oy){if(G.z<=0||oto(o.sira[o.s])){o.s++;if(o.s>=o.sira.length){o.s=0;o.el++}if(o.el>2){o.oy={};G.z=25;olay('oylama',{})}else G.z=14;yolla()}return}
    if(A.filter(insan).every(i=>o.oy[i]!==undefined)||G.z<=0){const c={};for(const k in o.oy)c[o.oy[k]]=(c[o.oy[k]]||0)+1;const mx=Math.max(0,...Object.values(c)),L=A.filter(i=>(c[i]||0)==mx&&mx>0);o.ac=1;o.yb=K.yb;o.w=K.w;if(L.length==1&&L[0]==K.yb){o.kayb=K.yb;o.ned=`Yabancı yakalandı: ${AD(K.yb)}.`}else{const s=L.filter(i=>i!=K.yb);o.kayb=sec(s.length?s:A.filter(i=>i!=K.yb));o.ned=`Yabancı ${AD(K.yb)} kurtuldu. Bedelini ${AD(o.kayb)} ödüyor.`}G.z=6;olay('cevap',{});yolla()}}},
tek:{bas(){G.o={n:0,puan:{}};for(const i of CAN())G.o.puan[i]=0;this.yeni()},yeni(){const o=G.o;o.n++;o.ok=[];o.ac=null;K.c={};K.bt={};for(const i of CAN())K.bt[i]=rnd(2,7);G.z=14;olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='c'||o.ac||!canli(i)||K.c[i]||m.s<1||m.s>5)return;K.c[i]=m.s|0;o.ok.push(i);yolla()},
  kare(dt){const o=G.o,A=CAN();if(!o.ac){for(const i of A)if(oto(i)&&!K.c[i]&&(K.bt[i]-=dt)<0)this.yap(i,{f:'c',s:sec([1,2,3,3,4,4,5,5])});if(A.every(i=>K.c[i])||G.z<=0){o.ac={...K.c};const s={};for(const i of A)if(K.c[i])s[K.c[i]]=(s[K.c[i]]||0)+1;for(const i of A)if(K.c[i]&&s[K.c[i]]==1)o.puan[i]+=K.c[i];G.z=4.5;olay('cevap',{});yolla()}}
    else if(G.z<=0){if(o.n<3){this.yeni();return}const mn=Math.min(...A.map(i=>o.puan[i]));kaybet([sec(A.filter(i=>o.puan[i]==mn))],`En az puan: ${mn}`)}}},
san:{bas(){const A=CAN();G.o={say:karis([0,1,2,3]).slice(0,A.length-1),dolu:{},m:1};G.z=rnd(10,20);K.dur={};K.bt={};olay('sanbas',{});yolla()},
  yap(i,m){const o=G.o;if(m.f!='otur'||o.m||!canli(i)||Object.values(o.dolu).includes(i))return;const s=m.s|0;if(!o.say.includes(s)||o.dolu[s]!==undefined)return;if((K.dur[i]||0)>2.5&&K.t<.9)return;o.dolu[s]=i;olay('oturdu',{i,s});yolla()},
  kare(dt){const o=G.o,A=CAN();if(o.m){for(const i of A)if(insan(i)){const p=G.p[i].k||{};K.dur[i]=(p.v||0)<.35?(K.dur[i]||0)+dt:0}if(G.z<=0){o.m=0;G.z=14;K.t=0;for(const i of A)K.bt[i]=rnd(1.1,2.6);olay('sansus',{});yolla()}return}K.t+=dt;
    for(const i of A)if(oto(i)&&!Object.values(o.dolu).includes(i)&&(K.bt[i]-=dt)<0){const b=o.say.filter(s=>o.dolu[s]===undefined);if(b.length)this.yap(i,{f:'otur',s:sec(b)})}
    const ot=Object.values(o.dolu),k=A.filter(i=>!ot.includes(i));if(k.length<=1&&!o.bt){o.bt=1;G.z=1.6}else if(G.z<=0)kaybet([o.bt?k[0]:sec(k)],`${AD(k[0])} ayakta kaldı.`)}},
ara:{bas(){const A=CAN(),y=karis(GIZLI_YER.map((_,i)=>i));G.o={yer:{},el:{},bit:[],yak:{}};A.forEach((i,n)=>G.o.yer[i]=y[n]);G.z=100;K.y=y.slice(A.length);K.ev={x:0,z:-8,a:0,h:null,bek:9,dn:0};K.bt={};for(const i of A)K.bt[i]=rnd(30,75);olay('arabas',{});sonra(8,()=>G?.oyun=='ara'&&olay('ses',{r:'ev_ara2'}));yolla()},
  yap(i,m){const o=G.o;if(!canli(i)||o.bit.includes(i))return;const p=G.p[i].k;if(m.f=='al'&&!o.el[i]&&p){const y=GIZLI_YER[o.yer[i]];if(Math.hypot(y[0]-p.x,y[2]-p.z)<1.7){o.el[i]=1;olay('mumaldi',{i});yolla()}}if(m.f=='koy'&&o.el[i]&&p&&Math.hypot(p.x,p.z)<1.9){o.bit.push(i);olay('mumkoydu',{i});yolla()}},
  kare(dt){const o=G.o,A=CAN();for(const i of A)if(oto(i)&&!o.bit.includes(i)&&(K.bt[i]-=dt)<0){o.bit.push(i);olay('mumkoydu',{i});yolla()}const k=A.filter(i=>!o.bit.includes(i));if(k.length<=1&&!o.son){o.son=1;G.z=2.4;yolla()}if(G.z<=0){const L=o.son?k:[sec(k.filter(i=>!o.el[i]).length?k.filter(i=>!o.el[i]):k)];kaybet(L,`${AD(L[0])} mumunu getiremedi.`);return}if(!o.son)evSim(dt,k)}}};
// ---------- Ev Sahibi: karanlık aramada koşanı duyar
let IZG=null;const GN=66,GM=48,ix=x=>kis(Math.floor((x+9.9)/.3),0,GN-1),iz_=z=>kis(Math.floor((z+9.9)/.3),0,GM-1);
function izgara(){if(IZG)return IZG;IZG=new Uint8Array(GN*GM);const c=kollar();for(let i=0;i<GN;i++)for(let j=0;j<GM;j++){const x=-9.75+i*.3,z=-9.75+j*.3;let o=x>-8.8&&x<8.8&&z>-9.2&&z<3.2?1:0;if(o)for(const b of c)if(x>b[0]-.2&&x<b[2]+.2&&z>b[1]-.2&&z<b[3]+.2){o=0;break}IZG[j*GN+i]=o}return IZG}
function yol(a,b){const g=izgara();let s=iz_(a.z)*GN+ix(a.x),h=iz_(b.z)*GN+ix(b.x);if(s==h)return b;const D=new Int32Array(GN*GM).fill(-1),q=[h];D[h]=h;for(let n=0;n<q.length;n++){const c=q[n];if(c==s)break;for(const d of[1,-1,GN,-GN]){const e=c+d;if(e<0||e>=GN*GM||D[e]>=0||!g[e]&&e!=s)continue;D[e]=c;q.push(e)}}if(D[s]<0)return null;let c=s;for(let n=0;n<2&&c!=h;n++)c=D[c];return{x:-9.75+c%GN*.3,z:-9.75+(c/GN|0)*.3}}
function evSim(dt,k){const E=K.ev,o=G.o,P=k.filter(insan).map(i=>[i,G.p[i].k]).filter(q=>q[1]&&!(o.yak[q[0]]>0));for(const i in o.yak)if(o.yak[i]>0){o.yak[i]-=dt;if(o.yak[i]<=0)yolla()}
  if(E.bek>0){E.bek-=dt;G.ev={x:E.x,z:E.z,a:E.a,v:0,m:0};return}
  let en=null,ed=99;for(const[i,p]of P){const d=Math.hypot(p.x-E.x,p.z-E.z);if(p.v>1.45&&d<8&&d<ed||d<1.9&&p.v>.5){ed=d;en=p}}if(en){if(!E.duy||E.duy<0){olay('duydu',{x:E.x,z:E.z});E.duy=7}E.h={x:en.x,z:en.z};E.kos=1.6}E.duy=(E.duy||0)-dt;E.kos=(E.kos||0)-dt;
  if(!E.h||Math.hypot(E.h.x-E.x,E.h.z-E.z)<.5)E.h=sec([{x:6.5,z:1.4},{x:-6.4,z:1.6},{x:-6.2,z:-6.0},{x:-1,z:-7},{x:5,z:-7.2},{x:-6,z:-4.4},{x:6,z:-4.4},{x:0,z:-4.4},{x:2.6,z:.9}]);
  E.yn=(E.yn||0)-dt;if(E.yn<=0){E.yn=.25;E.w=yol(E,E.h);if(!E.w)E.h=null}let v=0;if(E.w){const dx=E.w.x-E.x,dz=E.w.z-E.z,l=Math.hypot(dx,dz);if(l>.04){v=E.kos>0?1.95:.95;const s=Math.min(l,v*dt);E.x+=dx/l*s;E.z+=dz/l*s;E.a=Math.atan2(dx,dz)}}G.ev={x:E.x,z:E.z,a:E.a,v,m:1};
  for(const[i,p]of P)if(Math.hypot(p.x-E.x,p.z-E.z)<.95){o.yak[i]=6;if(!o.el[i]||1){o.el[i]=0;o.yer[i]=K.y.length?K.y.pop():o.yer[i]}olay('evyakala',{i});E.bek=4;E.x=sec([-6,6]);E.z=-7;E.h=null;yolla();return}}
// ---------- ortak akış
function yap(i,m){if(!G||!G.p[i])return;const p=G.p[i];
  if(m.f=='kart'){if(G.faz=='sec'&&i==G.secen&&G.kart[m.s]){G.oyun=G.kart[m.s];tanit()}return}
  if(m.f=='fitil'){if(G.faz!='top')return;if(i==G.hedef)fitil(m.s|0);else if(!canli(i)){G.tahmin[i]=m.s|0;yolla()}return}
  if(m.f=='esya'&&G.faz=='top'&&i==G.hedef&&p.esya.includes(m.e)&&G.secF<0){const al=()=>p.esya.splice(p.esya.indexOf(m.e),1),bos=[0,1,2,3,4,5].filter(f=>!K.f.includes(f)&&!G.guv.includes(f)&&!G.kesik.includes(f));if(m.e=='buyutec'&&bos.length){al();const f=sec(bos);G.guv.push(f);olay('esya',{i,e:m.e,s:`${p.ad} büyüteçle baktı: ${f+1} numara güvenli.`})}else if(m.e=='makas'&&K.f.length){al();const f=K.f.pop();G.kesik.push(f);G.dolu=K.f.length;olay('esya',{i,e:m.e,s:`${p.ad} dolu bir fitili kesti.`})}else if(m.e=='ayna'){const h=CAN().filter(q=>q!=i),t=h.includes(m.h)?m.h:sec(h);al();G.hedef=t;G.kay=t;G.tahmin={};K.bt=rnd(2,5);G.z=16;olay('esya',{i,e:m.e,s:`${p.ad} topu ${AD(t)} tarafına çevirdi!`})}yolla();return}
  if(m.f=='karistir'&&G.faz=='mola'){const y=YERLER[m.s];if(!y||G.acik.includes(m.s)||!canli(i))return;G.acik.push(m.s);const r=Math.random();if(r<.52&&p.esya.length<3){const e=sec(['buyutec','buyutec','makas','ayna','ayna','mum']);p.esya.push(e);olay('buldu',{i,e,y:m.s})}else olay('buldu',{i,e:r<.72?'kork':'',y:m.s});yolla();return}
  if(m.f=='hazir'&&G.faz=='mola'){(G.hzr??=[]).includes(i)||G.hzr.push(i);if(CAN().filter(insan).every(q=>G.hzr.includes(q)))G.z=Math.min(G.z,.2);return}
  if(m.f=='urpert'&&!canli(i)&&!(p.ur>0)){const c=CAN().filter(q=>q!=i);if(c.length){p.ur=14;olay('urpert',{i:c.includes(m.h)?m.h:sec(c)});yolla()}return}
  if(G.faz=='oyun'&&OYUN[G.oyun].yap)OYUN[G.oyun].yap(i,m)}
let senk=0;
function sim(dt){if(!G)return;G.z-=dt;for(const p of G.p)if(p.ur>0)p.ur-=dt;senk-=dt;if(senk<0){senk=1.2;yolla()}
  switch(G.faz){case'giris':if(G.z<=0)secime();break;
  case'sec':if(oto(G.secen)&&G.z<9||G.z<=0){G.oyun=sec(G.kart);tanit()}break;
  case'tanit':if(G.z<=0){G.faz='oyun';OYUN[G.oyun].bas()}break;case'oyun':OYUN[G.oyun].kare(dt);break;
  case'sonuc':if(G.z<=0)topa();break;case'ara':if(G.z<=0)secime();break;
  case'top':if(oto(G.hedef)){if((K.bt-=dt)<0){const q=G.p[G.hedef],e=q.esya.find(x=>x!='mum'),n=q.esya.length;if(e)yap(G.hedef,{f:'esya',e});if(e&&q.esya.length<n)K.bt=rnd(1.5,3);else fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f)&&(!G.guv.length||G.guv.includes(f)))))}}else if(G.z<=0)fitil(sec([0,1,2,3,4,5].filter(f=>!G.kesik.includes(f))));break;
  case'yan':if(G.z<=0)patla();break;case'patladi':if(G.z<=0)sonrasi();break;
  case'mola':for(const i of CAN())if(G.p[i].bot&&Math.random()<dt*.03&&G.acik.length<YERLER.length)yap(i,{f:'karistir',s:sec(YERLER.map((_,q)=>q).filter(q=>!G.acik.includes(q)))});if(G.z<=9&&!K.don){K.don=1;olay('ses',{r:'ev_don'})}if(G.z<=0){G.hzr=[];mumTak();secime()}break}}
