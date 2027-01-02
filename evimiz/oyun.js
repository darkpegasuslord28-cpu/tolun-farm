// Evimiz: kurallar (oda sahibi yürütür), arayüz, yürüme
let S=null,BN=0,T0=0,YER_='menu',FAC=[[],[]],ESK='',KAPI=null,ACIK='',BUR=false;
const BEN={x:4.5,z:4.3,a:0,b:0,o:null,hz:0,mx:0,mz:0},O={x:4.5,z:1.6,a:Math.PI,b:0,o:null,hz:0,hx:4.5,hz_:1.6,var:false,gul:0};
const AD=i=>S?.p?.[i]?.ad||(i?'Misafir':'Ev sahibi'),KL='<svg class="kp" viewBox="0 0 24 24"><path d="M12 21C3 14.5 2 10 2 7.5A5.3 5.3 0 0 1 12 5a5.3 5.3 0 0 1 10 2.5C22 10 21 14.5 12 21z"/></svg>',ac180=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PROF=dep.al('prof',{ad:'',av:'m07',kiy:0,sac:0}),ANAH=dep.al('anah','')||(()=>{const k=rastKod(14);dep.yaz('anah',k);return k})();
let FOTOAC=dep.al('foto',[]);
SOZF=i=>SOZ[i%SOZ.length].replace('{a}',AD(0)).replace('{b}',AD(1));
const GEREK={ates:['somine','Şömine'],fisilti:['jakuzi','Jakuzi'],film:['tv','Televizyon','proj'],dilek:['teleskop','Teleskop'],yem:['mutfak','Mutfak'],dans:['pikap','Plak çalar']};
const OYUN=[['kac','Yakala beni','30 saniyelik komik kovalamaca',1],['yastik','Yastık savaşı','Beş isabet alan kazanır',1],['av','Kalp avı','Eve saçılan kalpleri kap',1],['bilek','Bilek güreşi','Sekiz saniye, var gücünle dokun',1],['tkm','Taş kâğıt makas','İki eli alan kazanır',1],['kalp','Kalbi yakala','Kalp çıkınca ilk sen dokun',1],['cilve','Cilve kartları','Sırayla sorular, kaçamak yok'],['cesaret','Cesaret kartları','Sesinle yap, puanı o versin'],['bahane','Kaçma bahanesi','Biri kaçmaya çalışır, öteki ikna eder'],['tani','Beni tanıyor musun?','Biri gizlice seçer, öteki tahmin eder'],['ayni','Aynı anda','Aynı şeyi seçerseniz kalp gelir'],['ates','Ateş başı itirafları','Daha derin sorular'],['dans','Yavaş dans','Ritmi birlikte tutun'],['yem','Birlikte yemek','Biri tarif eder, öteki pişirir'],['film','Film gecesi','Kendi filminizi çekin'],['dilek','Yıldız dileği','Kayan yıldıza dilek'],['fisilti','Jakuzi fısıltısı','Kısık sesle cevaplayın']];
const KAPIS=OYUN.filter(x=>x[3]).map(x=>x[0]),EVDEO=['kac','av','yastik'],oynar=o=>o&&!o.f&&!o.son;
const acikMi=t=>{const g=GEREK[t];return!g||S.es.some(e=>e.n==g[0]||e.n==g[2])};
// ---------- kurallar
const bosEv=()=>({v:1,p:[null,null],mut:[65,65],kalp:45,es:[],o:null,g:[null,null],ist:null,no:1,sira:0,kno:0,tor:{},top:0,mk:null});
const BEK=[0,0],PAS=[0,0],VUR=[0,0];let KZ=0;
function cek(k,n){let L_=S.tor[k];if(!L_?.length)L_=S.tor[k]=karistir([...Array(n).keys()]);return L_.pop()}
const kazan=(n,m0=0,m1=m0)=>{S.kalp+=n;S.top+=n;S.mut=[clamp(S.mut[0]+m0,0,100),clamp(S.mut[1]+m1,0,100)];if(n>0)efekt({e:'kazan',n})};
function yeniKart(d){const k=DESTE[d].k;S.sira^=1;S.o={t:'kart',d,q:k[cek(d,k.length)],k:S.sira,no:S.no++};if(++S.kno%6==0&&d!='bahane'){const b=DESTE.bahane.k;S.o={...S.o,d2:1,d:'bahane',q:b[cek('bahane',b.length)],ana:d}}if(S.kno%7==0&&!S.ist&&saat()>BEK[S.sira^1]&&FAC[S.sira].length)S.ist={v:S.sira,t:FAC[S.sira][Math.random()*FAC[S.sira].length|0],kart:1}}
function basla(t,i){S.g_=0;if(DESTE[t])return yeniKart(t);const no=S.no++;
 if(t=='tani'){S.sira^=1;const q=cek('tani',TANI.length);S.o={t,q,k:S.sira,c:[null,null],no}}
 else if(t=='ayni')S.o={t,q:cek('ayni',AYNI.length),c:[null,null],no};
 else if(t=='kalp')S.o={t,sk:[0,0],f:'tur',g:1400+Math.random()*3600|0,z:[null,null],no};
 else if(t=='kac'){S.kr=S.kr===1?0:1;S.o={t,k:S.kr,q:cek('kac',KACIS.length),z:saat(),no}}
 else if(t=='bilek')S.o={t,n:[0,0],b:[0,0],z:saat(),no};
 else if(t=='tkm')S.o={t,sk:[0,0],c:[null,null],no};
 else if(t=='yastik')S.o={t,n:[0,0],z:saat(),no};
 else if(t=='av')S.o={t,n:[0,0],y:kalpSac(13),z:saat(),no};
 else if(t=='yem'){S.sira^=1;const y=cek('yem',YEMEK.length),L_=YEMEK[y][1];S.o={t,y,ad:0,h:0,k:S.sira,sc:karistir([...L_,...karistir(ADIM.filter(x=>!L_.includes(x))).slice(0,3)]),no}}
 else if(t=='dans'){S.o={t,p:[null,null],no,z:saat()};const p=S.es.find(e=>e.n=='pikap');if(p&&!p.a)p.a=1}}
function islem(i,m){const o=S.o,j=1-i;switch(m.a){
 case'bas':if(OYUN.some(x=>x[0]==m.t)&&acikMi(m.t))basla(m.t,i);break;
 case'bitir':S.o=null;break;
 case'kart':if(o?.t!='kart')return;if(m.c=='pas'&&i==o.k)yeniKart(o.ana||o.d);else if(i==j&&0);else if(i!=o.k){if(m.c=='begen')kazan(12,i?8:10,i?10:8);else if(m.c=='kacamak')kazan(4,2);else return;yeniKart(o.ana||o.d)}break;
 case'sec':if(o?.t!='tani'&&o?.t!='ayni'||o.son||o.c[i]!==null||!Number.isInteger(m.n))return;{const n=(o.t=='tani'?TANI:AYNI)[o.q].length-1;if(m.n<0||m.n>=n)return;o.c[i]=m.n;if(o.c[j]!==null){o.son=o.c[0]==o.c[1]?2:1;o.son==2?kazan(15,8):kazan(4,2)}}break;
 case'sira':if((o?.t=='tani'||o?.t=='ayni')&&o.son||o?.t=='yem'&&o.son||o?.t=='dans'&&o.son||o?.f=='bit')basla(o.t,i);break;
 case'tik':if(o?.t!='kalp'||o.f!='tur'||o.no!=m.no||o.z[i]!==null)return;o.z[i]=num(m.ms,0,9999,9999)|0;if(o.z[j]!==null){const[a,b]=o.z,w=a==b?0:a<b?0:1;if(Math.min(a,b)<9000)o.sk[w]++;o.sonz=[a,b];if(o.sk[w]>=3){bitti(w)}else{o.z=[null,null];o.g=1400+Math.random()*3600|0;o.no=S.no++}}break;
 case'dile':if(o?.f=='dile'&&i==o.w&&o.dl.includes(m.n)){o.dq=m.n;o.f='yap'}break;
 case'odul':if(o?.f!='odul'||i!=o.w)return;if(m.c=='dilek'){o.f='dile';o.dl=karistir([...DILEK.keys()]).slice(0,3)}else if(m.c=='kalp'){o.f='bit';o.od='kalp';kazan(25,i?4:14,i?14:4)}else if(m.c=='foto'&&!o.fy&&!S.ist&&saat()>PAS[i]&&FAC[j].includes(m.f)){o.f='bekle';S.ist={v:j,t:m.f,od:1}}else return;break;
 case'bilek':if(o?.t!='bilek'||!oynar(o)||o.no!=m.no)return;o.n[i]=Math.max(o.n[i],num(m.n,0,Math.min(130,Math.max(0,(saat()-o.z-2000)/1000*17)),0)|0);if(m.s)o.b[i]=1;if(o.b[0]&&o.b[1])sayiBit();break;
 case'tkm':if(o?.t!='tkm'||!oynar(o)||o.c[i]!==null||![0,1,2].includes(m.n))return;o.c[i]=m.n;if(o.c[j]!==null){const[a,b]=o.c;o.el=[a,b];o.c=[null,null];o.no=S.no++;if(a!=b){const w=(a-b+3)%3==1?0:1;if(++o.sk[w]>=2)bitti(w)}}break;
 case'kap':{if(o?.t!='av'||!oynar(o)||saat()-o.z<2600)return;const k=o.y.findIndex(y=>y[2]===m.id);if(k<0)return;o.y.splice(k,1);o.n[i]++;efekt({e:'kap',i});if(!o.y.length)sayiBit();break}
 case'at':if(o?.t!='yastik'||!oynar(o)||saat()-o.z<2600)return;efekt({e:'yas',i,x:num(m.x,-1,10,0),z:num(m.z,-1,11,0),y:num(m.y,0,3,1.5),h:num(m.h,-99,99,0),b:num(m.b,-2,2,0)});return;
 case'isabet':if(o?.t!='yastik'||!oynar(o)||saat()-VUR[i]<600)return;VUR[i]=saat();o.n[i]++;efekt({e:'isabet',i});if(o.n[i]>=5)bitti(i);break;
 case'oldu':if(o?.f=='yap'&&i==o.w){o.f='bit';kazan(25,12)}break;
 case'yem':if(o?.t!='yem'||o.son||i!=o.k)return;if(o.sc[m.n]==YEMEK[o.y][1][o.ad]){o.ad++;efekt({e:'pis'});if(o.ad>=5){o.son=1;o.laf=cek('laf',MUTFAK_LAF.length);kazan(Math.max(12,32-o.h*5),12)}}else{o.h++;efekt({e:'yandi'})}break;
 case'yak':if(o?.t!='kac'||o.son||i==o.k||saat()-o.z<3500)return;kacBit(1);break;
 case'dans':if(o?.t!='dans'||o.son)return;o.p[i]=num(m.p,0,1,0);if(o.p[j]!==null)dansBit();break;
 case'al':{const d=ESYA[m.n];if(!d||S.es.some(e=>e.n==m.n)||S.kalp<d.f)return;const r=num(m.r,-9,9,0),[x,z]=yerSik(m.n,num(m.x,0,EW,4.5),num(m.z,0,TD,3),r);if(!yerUygun(m.n,x,z,r))return gonder1(i,{t:'n',s:'Oraya sığmadı, başka yer dene.'});S.kalp-=d.f;S.es.push({id:S.no++,n:m.n,x:d.sabit?0:x,z:d.sabit?0:z,r:d.sabit?0:num(m.r,-9,9,0),a:d.a0||0});kazan(0,6);efekt({e:'aldi',n:m.n});break}
 case'tasi':{const e=S.es.find(e=>e.id===m.id);if(!e||ESYA[e.n].sabit)return;const r=num(m.r,-9,9,0),[x,z]=yerSik(e.n,num(m.x,0,EW,e.x),num(m.z,0,TD,e.z),r);if(!yerUygun(e.n,x,z,r,e.id))return gonder1(i,{t:'n',s:'Oraya sığmadı, başka yer dene.'});Object.assign(e,{x,z,r:num(m.r,-9,9,0)});break}
 case'kul':{const e=S.es.find(e=>e.id===m.id),d=e&&ESYA[e.n];if(!d?.kul)return;if(d.n){e.a=(e.a+1)%d.n;efekt({e:'tik',id:e.id});break}const z=saat();if(z-(e._z||0)>150000){e._z=z;kazan(5,3)}efekt({e:d.ol,id:e.id,i,r:Math.random()*FAL.length|0});break}
 case'gorY':if(S.g[i]&&!S.g[i].y)S.g[i].y=1;break;
 case'gorO':if(!S.g[j]?.y)return;if(m.ok){S.g[j]=null;S.mut[i]=clamp(S.mut[i]+38,0,100);kazan(20)}else S.g[j]={q:cek('gorev',GOREV.length),y:0,tk:1};break;
 // fotoğraf: yalnız karşıdakinin açtığı tür istenir, puan vermez, geçmek bedelsizdir
 case'foto':if(S.ist||!FAC[j].includes(m.f)||saat()<BEK[i])return;S.ist={v:j,t:m.f};BEK[i]=saat()+120000;break;
 case'fotoC':if(!S.ist||S.ist.v!=i)return;if(S.ist.od&&o?.f=='bekle'){if(m.c=='yolla'){o.f='bit';o.od='foto'}else if(m.c=='gec'){o.f='odul';o.fy=1}}if(m.c=='gec')PAS[j]=saat()+300000;S.ist=null;gonder1(j,{t:'n',s:m.c=='yolla'?'Fotoğraf yolda, WhatsApp’a bak.':m.c=='soru'?AD(i)+' fotoğraf yerine soru seçti.':AD(i)+' bu sefer geçti.'});if(m.c!='yolla')BEK[j]=saat()+300000;if(m.c=='soru')yeniKart('cilve');break;
 case'fotoAc':FAC[i]=Array.isArray(m.L)?FOTO.map(f=>f[0]).filter(f=>m.L.includes(f)):[];if(S.ist?.v==i&&!FAC[i].includes(S.ist.t)){S.ist=null;if(o?.f=='bekle'){o.f='odul';o.fy=1}}break;
 case'ef':if(['kalp','opucuk','gul'].includes(m.e))efekt({e:m.e,i});return;
 default:return}dagit()}
function kacBit(y){const o=S.o,L_=y?KACSON:KACTI;o.son=y?2:1;o.laf=cek(y?'ks':'kt',L_.length);bitti(y?1-o.k:o.k)}
// her kapışma ödül ekranına çıkar: dilek, kalp ya da (kaybeden o türü açtıysa) fotoğraf
function bitti(w){const o=S.o;o.w=w;o.f='odul';kazan(10,6)}
function sayiBit(){const[a,b]=S.o.n;if(a==b){efekt({e:'bera'});basla(S.o.t,0)}else bitti(a>b?0:1)}
function kalpSac(n){const L_=[];for(let d=0;L_.length<n&&d<900;d++){const x=.6+Math.random()*(EW-1.2),z=.6+Math.random()*(TD-1.2);if(Math.abs(z-6)<.5||L_.some(y=>Math.hypot(y[0]-x,y[1]-z)<(d<600?1.2:.5)))continue;let u=1;for(const e of EVDE.values())if(!e.d.ince&&!e.d.sabit&&!e.d.duvar){const[w,h]=olcu(e.d,e.r);if(Math.abs(x-e.x)<w+.3&&Math.abs(z-e.z)<h+.3)u=0}if(u)L_.push([+x.toFixed(2),+z.toFixed(2),L_.length])}if(L_.length%2==0)L_.pop();return L_}
function dansBit(){const o=S.o,p=((o.p[0]??o.p[1]??0)+(o.p[1]??o.p[0]??0))/2;o.son=1;o.pu=Math.round(p*100);kazan(Math.round(10+p*25),14)}
const gonder1=(i,m)=>i==BN?olay(m):Ag.yolla(m);
function efekt(m){const q={t:'f',...m};olay(q);Ag.yolla(q)}
// gizli seçim karşıya gitmez, yalnız seçildiği bilgisi gider
function gorunus(i){const s={...S,tor:0,mk:0,fo:FAC[1-i],fi:saat()>PAS[i]};if(s.o?.c&&!s.o.son)s.o={...s.o,c:s.o.c.map((v,k)=>k==i||v===null?v:-1)};if(s.o?.t=='kalp')s.o={...s.o,z:0,ben:s.o.z[i]};return s}
let KAYT=0;function dagit(){if(BN!=0)return;esyaEsle(S.es);if(O.var)Ag.yolla({t:'d',d:gorunus(1)});G_=gorunus(0);clearTimeout(KAYT);KAYT=setTimeout(kaydet,400);ciz2()}
function kaydet(){if(BN==0&&S)dep.yaz('ev',{kod:Ag.kod,S:{...S,o:null,ist:null}})}
let G_=null;const yap=m=>{if(BN==0)islem(0,m);else Ag.yolla({t:'i',m})};
setInterval(()=>{if(BN||!S||YER_!='ev'||!O.var)return;S.mut=S.mut.map(v=>Math.max(0,v-1/9));let d=++KZ%5==0;for(const i of[0,1])if(S.mut[i]<42&&!S.g[1-i]){S.g[1-i]={q:cek('gorev',GOREV.length),y:0};d=1}if(S.o?.t=='dans'&&!S.o.son&&saat()-S.o.z>66000){dansBit();d=1}if(S.o?.t=='kac'&&!S.o.son&&saat()-S.o.z>34000){kacBit(0);d=1}{const o=S.o;if(oynar(o)&&(o.t=='bilek'&&saat()-o.z>16000||o.t=='av'&&saat()-o.z>75000||o.t=='yastik'&&saat()-o.z>63000)){sayiBit();d=1}}if(d)dagit()},1000);
// ---------- bağlantı
function odaKur(kod,eski){BN=0;S=eski||bosEv();S.p[0]={...PROF};S.g??=[null,null];O.var=false;YER_='ev';const ol={acildi(){dagit()},gitti(k){if(k==O.pid){O.var=false;Mik.liste=[];not(AD(1)+' çıktı. Aynı kodla geri dönebilir.');S.o=null;S.ist=null;dagit()}},mesaj(m,k){if(m.t=='bip')return Ag.yolla({t:'bop'},k);if(m.t=='gir'){const p=profTemiz(m.p);if(!p||m.yas!==1)return Ag.yolla({t:'red',s:'Giriş bilgisi eksik.'},k);const key=String(m.k).slice(0,20);if(O.var&&O.pid!=k&&S.mk!=key)return Ag.yolla({t:'red',s:'Bu evde zaten iki kişi var.'},k);if(S.mk==key)return al(k,p);KAPI={k,p,key};Ag.yolla({t:'bekle'},k);tik('can',.12);ciz2()}else if(k==O.pid&&O.var){if(m.t=='i'&&m.m&&typeof m.m=='object')islem(1,m.m);else if(m.t=='y')konum(m)}},
  dolu:n=>{not('Ev başka bir sekmede açık görünüyor, deneniyor…');return n<20},hata(){not('Bağlantı sunucusuna ulaşılamadı. İnterneti kontrol et.')}};
 const al=(k,p)=>{O.pid=k;O.var=true;S.p[1]=p;avatarlar();Mik.liste=[k];Mik.cagir();dagit();not(p.ad+' eve geldi.')};odaKur.al=al;Ag.kur(kod,true,ol);evGir()}
function katil(kod){BN=1;YER_='bag';$('#menu').innerHTML=pn('<h2>Kapı çalınıyor</h2><p>Ev sahibi evde olmalı ve seni içeri almalı.</p><button data-a="iptal" class="ik">Vazgeç</button>');
 Ag.kur(kod,false,{acildi(){Ag.yolla({t:'gir',k:ANAH,p:PROF,yas:1})},koptu(){O.var=false;if(YER_=='ev'){ust('Bağlantı koptu, eve dönülüyor…')}},yok(){if(YER_=='bag')$('#menu p').textContent='Bu kodla açık bir ev bulunamadı. Ev sahibi oyunu açtıysa birazdan bağlanır.'},hata(){not('Bağlantı kurulamadı. İnterneti kontrol et.')},
  mesaj(m){if(m.t=='d'){const ilk=YER_!='ev';S=G_=m.d;if(!O.var){O.var=true;Mik.liste=['tolunev1-'+kod];Mik.cagir();ust('')}if(ilk){dep.yaz('son',kod);evGir();yap({a:'fotoAc',L:FOTOAC})}else if(!katil.f)yap({a:'fotoAc',L:FOTOAC});katil.f=1;esyaEsle(S.es);avatarlar();ciz2()}else if(m.t=='y')konum(m);else if(m.t=='f'||m.t=='n')olay(m);else if(m.t=='red'){Ag.kapat();menu(m.s)}}})}
const profTemiz=p=>{if(!p||typeof p!='object')return null;const ad=adTemiz(p.ad);if(!ad)return null;return{ad,av:[...AVL.k,...AVL.e].includes(p.av)?p.av:'f08',kiy:num(p.kiy,0,6)|0,sac:num(p.sac,0,4)|0}};
function konum(m){O.hx=num(m.x,-1,10,4.5);O.hz_=num(m.z,-1,11,3);O.a=num(m.y,-99,99);O.b=num(m.b,-2,2);O.o=Array.isArray(m.o)&&Number.isInteger(m.o[0])?[m.o[0],m.o[1]===1?1:0]:null}
// ---------- avatarlar
let KB=null,KO=null;function kisiAl(eski,p){if(!p)return eski;let K=eski;if(!K||K.id!=p.av){if(K)SAHNE.remove(K.g);K=new Kisi(p.av);K.fz=Math.random()*9}giydir(K,p);return K}
function avatarlar(){KB=kisiAl(KB,S?.p?.[BN]||PROF);if(S?.p?.[1-BN])KO=kisiAl(KO,S.p[1-BN]);const t=AD(0)+AD(1);if(avatarlar.t!=t){avatarlar.t=t;const e=var_('tablo');if(e){esyaSok(e);EVDE.delete(e.id);esyaEsle(S.es)}}}
// ---------- ses ve olaylar
const tik=(a,v=.25,o={})=>ses(a,{v,kuru:1,...o});
function tel(h,v=.1,g=0,u=1.1,t='triangle'){if(!ac)return;const z=ac.currentTime+g,o=ac.createOscillator(),q=ac.createGain();o.type=t;o.frequency.value=h;q.gain.setValueAtTime(.0001,z);q.gain.linearRampToValueAtTime(v,z+.008);q.gain.exponentialRampToValueAtTime(.0005,z+u);o.connect(q);q.connect(ANA);q.connect(YANKI);o.start(z);o.stop(z+u+.05)}
function mirla(){if(!ac)return;const z=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),q=ac.createGain();s.buffer=TMP._k;f.type='lowpass';f.frequency.value=170;g.gain.setValueAtTime(.0001,z);g.gain.linearRampToValueAtTime(.4,z+.4);g.gain.linearRampToValueAtTime(.0001,z+3);l.frequency.value=24;q.gain.value=.3;l.connect(q).connect(g.gain);s.connect(f).connect(g).connect(ANA);s.start(z);s.stop(z+3.1);l.start(z);l.stop(z+3.1)}
let NZ=0;function not(s){const e=$('#not');e.textContent=s;e.className='ac';clearTimeout(NZ);NZ=setTimeout(()=>e.className='',3800)}
const ust=s=>{const e=$('#kop');e.hidden=!s;e.textContent=s};
function olay(m){if(m.t=='n')return not(String(m.s).slice(0,120));const e=EVDE.get(m.id),kim=m.i===undefined?'':m.i==BN?'Sen':AD(m.i),yer=i=>i==BN?[KAM.position.x-Math.sin(BEN.a)*.9,1.1,KAM.position.z-Math.cos(BEN.a)*.9]:[O.x,(O.ot?O.ot.y+.75:1.65),O.z];
 switch(m.e){case'kazan':{const k=$('#kk');k.classList.remove('zip');void k.offsetWidth;k.classList.add('zip');[523,659,784].forEach((h,i)=>tel(h,.045,i*.08,.7,'sine'));if(O.var)kalpUcur(...yer(1-BN),6);ucan('+'+(m.n|0));break}
 case'aldi':tik('kapak',.3);not(ESYA[m.n]?.ad+' eve geldi.');break;case'tik':tik('salter',.22);break;
 case'kadeh':tik('kadehtik',.5);setTimeout(()=>tik('yudum',.16),900);if(e)kalpUcur(e.x,.9,e.z,4);not('Çın! Göz göze bakmadan içmek yok.');break;
 case'kedi':mirla();if(e)kalpUcur(e.x,.8,e.z,5,0xffb0a0);not(kim=='Sen'?'Kediyi sevdin. Şimdi sıra partnerinde.':kim+' kediyi sevdi. Kıskandın mı?');break;
 case'calgi':[392,494,587,784,659,587,494].forEach((h,i)=>tel(h,.085,i*.21,1.3));if(e)kalpUcur(e.x,1,e.z,4,0xffc070);break;
 case'fal':tik('kapak',.2);kartGoster('Fincandan çıkan',FAL[m.r]||FAL[0]);break;
 case'yildiz':UK.uKay.value=T0;[880,1174,1567].forEach((h,i)=>tel(h,.03,i*.12,1.8,'sine'));not('Yıldız kaydı. Denize bakın, dilek tutun.');break;
 case'pis':tik('tahta0',.3);break;case'yandi':tik('kibrit',.3);break;
 case'kalp':kalpUcur(...yer(m.i),9);tel(700,.04,0,.5,'sine');break;case'opucuk':kalpUcur(...yer(m.i),14,0xff3355);tel(1200,.05,0,.09,'sine');tel(1900,.05,.07,.07,'sine');if(m.i!=BN)not(AD(m.i)+' öpücük yolladı.');break;
 case'yas':yastikAt(m.i,m);break;case'isabet':tik('kapak',.4);if(m.i!=BN){const k=$('#vur');k.classList.remove('v');void k.offsetWidth;k.classList.add('v')}else if(O.var)kalpUcur(O.x,1.5,O.z,4,0xfff0e0);break;case'kap':tel(m.i==BN?988:520,.05,0,.3,'sine');break;case'bera':not('Berabere! Bir daha.');break;
 case'gul':if(m.i!=BN)O.gul=3;break}}
function ucan(s){const e=document.createElement('b');e.className='ucan';e.textContent=s;$('#hud').append(e);setTimeout(()=>e.remove(),1500)}
function kartGoster(b,s){$('#orta').innerHTML=`<div class="fal"><small>${esc(b)}</small><p>${esc(s)}</p><button data-a="orta">Kapat</button></div>`}
// ---------- menü
const pn=s=>`<div class="pn">${s}</div>`;let YAS=dep.al('yas',0),MH='';
function menu(h=''){YER_='menu';try{screen.orientation.unlock()}catch{}boyut();MH=h;S=null;O.var=false;esyaEsle([]);$('#hud').hidden=true;const ev=dep.al('ev',null),hk=(location.hash.slice(1)||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6),son=hk||dep.al('son','');
 $('#menu').innerHTML=`<header><h1>Evimiz</h1><p>Boş bir ev, iki kişi. Cilveleştikçe dolar.</p></header>`+pn(`${h?`<p class="hata">${esc(h)}</p>`:''}<label>Adın<input id="iAd" maxlength="14" autocomplete="off" value="${esc(PROF.ad)}"></label>
 <div class="st"><span>Karakter</span>${[...AVL.k,...AVL.e].map((k,i)=>`<button data-a="av" data-v="${k}" class="${PROF.av==k?'s':''}">${i<2?'Kadın '+(i+1):'Erkek '+(i-1)}</button>`).join('')}</div>
 <div class="st"><span>Kıyafet</span>${KIYR.map((k,i)=>`<button data-a="kiy" data-v="${i}" aria-label="Kıyafet rengi ${i}" class="rk ${PROF.kiy==i?'s':''}" style="--r:${k?rgb(k):'conic-gradient(#8a7,#79b,#b98,#8a7)'}"></button>`).join('')}</div>
 <div class="st"><span>Saç</span>${SACR.map((k,i)=>`<button data-a="sac" data-v="${i}" aria-label="Saç rengi ${i}" class="rk ${PROF.sac==i?'s':''}" style="--r:${k?rgb(k):'conic-gradient(#8a7,#79b,#b98,#8a7)'}"></button>`).join('')}</div>
 <label class="on"><input type="checkbox" id="iYas" ${YAS?'checked':''}> 18 yaşından büyüğüm ve isteyerek oynuyorum</label>
 ${hk?'':`<button class="bb" data-a="${ev?'don':'kur'}">${ev?'Evimize dön':'Boş evi aç'}</button>`}
 <div class="kd"><input id="iKod" maxlength="6" placeholder="Ev kodu" autocapitalize="characters" autocomplete="off" aria-label="Ev kodu" value="${esc(son)}"><button class="${hk?'bb':'ik'}" data-a="katil">Kapıyı çal</button></div>
 ${ev&&!hk?'<button class="dz" data-a="sifir">Yeni boş ev aç</button>':''}`)}
const rgb=k=>`rgb(${k.map(v=>Math.round(Math.pow(v,.75)*255))})`;
function profAl(){PROF.ad=adTemiz($('#iAd').value);if(!PROF.ad){menuHata('Önce adını yaz.');return false}if(!$('#iYas').checked){menuHata('Devam etmek için 18 yaş kutusunu işaretle.');return false}YAS=1;dep.yaz('yas',1);dep.yaz('prof',PROF);sesAc();if(matchMedia('(pointer:coarse)').matches)tam();return true}
function menuHata(s){let e=$('#menu .hata');if(!e){e=document.createElement('p');e.className='hata';$('#menu .pn').prepend(e)}e.textContent=s}
function evGir(){YER_='ev';$('#menu').innerHTML='';$('#hud').hidden=false;BEN.x=BN?1:4.5;BEN.z=BN?4.6:3;BEN.a=BN?-Math.PI/2:Math.PI;BEN.b=0;BEN.o=null;if(BN==0)G_=gorunus(0);esyaEsle(S.es);avatarlar();ciz2();boyut();Mik.ac_().then(t=>{if(!t&&Mik.hata)not(Mik.hata);mikCiz()});if(!dep.al('fsor',0))ACIK='foto';ciz2()}
// ---------- arayüz
const mikCiz=()=>{const b=$('#bM');b.className=Mik.acik&&!Mik.sus?'mk':'';b.textContent=Mik.acik?Mik.sus?'Mikrofon kapalı':'Mikrofon açık':'Mikrofonu aç'};Mik.degisti=mikCiz;
const mutL=i=>`<div class="mu"><span>${esc(AD(i))}</span><i><b style="width:${Math.round(G_.mut[i])}%"></b></i></div>`;
function ciz2(){if(YER_!='ev'||!G_)return;const g=G_,im=JSON.stringify([g.kalp,g.mut.map(v=>Math.round(v)),g.o&&g.o.t=='bilek'&&!g.o.f?{...g.o,n:0}:g.o,g.fi,g.g,g.ist,g.fo,g.p,g.es,O.var,ACIK,KAPI?.k,!!YR,FOTOAC,Ag.kod]);if(im==ESK)return;ESK=im;
 $('#kk').innerHTML=KL+(g.kalp|0);$('#mut').innerHTML=mutL(BN)+(g.p[1-BN]?mutL(1-BN):'');
 // davet
 $('#dav').innerHTML=BN==0&&!O.var&&!KAPI?`<p>Ev kodu <b>${Ag.kod}</b></p><button data-a="davet">Daveti kopyala</button>`:'';
 // görev
 const b=g.g[BN],k=g.g[1-BN];$('#gor').innerHTML=!O.var?'':(k?.y?`<p>${esc(AD(1-BN))} gönlünü almaya çalıştı. Oldu mu?</p><div><button data-a="gorO" data-v="1">Mutlu oldum</button><button class="ik" data-a="gorO" data-v="0">Naz yap</button></div>`:b&&!b.y?`<p><b>${esc(AD(1-BN))} ilgi bekliyor.</b> ${b.tk?'Naz yaptı, bir daha: ':''}${esc(GOREV[b.q])}</p><button data-a="gorY">Yaptım</button>`:b?.y?`<p>${esc(AD(1-BN))} karar veriyor…</p>`:'');
 // alt panel
 const P=$('#pan');let h='';if(KAPI)h=`<h2>${esc(KAPI.p.ad)} kapıda</h2><p>İçeri alınca sesiniz bağlanır. Tanımıyorsan alma.</p><div class="ik2"><button class="bb" data-a="iceri">İçeri al</button><button class="ik" data-a="alma">Alma</button></div>`;
 else if(g.ist?.v==BN){const f=FOTO.find(f=>f[0]==g.ist.t);h=`<small>${g.ist.od?esc(AD(1-BN))+' kazandı, ödül olarak istiyor':g.ist.kart?'Fotoğraf kartı çıktı':esc(AD(1-BN))+' senden istiyor'}</small><h2>${esc(f[2])}</h2><p>Gönderirsen WhatsApp’tan. Oyun fotoğrafı görmez, puanı etkilemez.${g.ist.od?' Geçersen başka ödül seçer.':''}</p><div class="ik2"><button class="bb" data-a="fotoC" data-v="yolla">WhatsApp’tan yolladım</button><button class="ik" data-a="fotoC" data-v="soru">Yerine soru sor</button><button class="ik" data-a="fotoC" data-v="gec">Geç</button></div>`}
 else if(YR)h='';else if(ACIK=='oyun')h=`<h2>Ne yapalım?</h2>${[1,undefined].map(k=>`<h3>${k?'Kapışma: kazanana ödül':'Sohbet ve romantizm'}</h3><div class="ls">${OYUN.filter(x=>x[3]===k).map(([t,a,s])=>{const o=acikMi(t);return`<button data-a="bas" data-v="${t}" ${o&&O.var?'':'disabled'}><b>${a}</b><span>${o?s:GEREK[t][1]+' alınca açılır'}</span></button>`}).join('')}</div>`).join('')}${O.var?'':'<p>Partnerin gelince başlar.</p>'}<button class="ik" data-a="kapa">Kapat</button>`;
 else if(ACIK=='esya')h=`<h2>Evi dolduralım</h2><p>${g.es.length} / ${SIRALI.length} eşya. Kalpler ortak.</p><div class="ls">${SIRALI.map(n=>{const d=ESYA[n],e=g.es.find(e=>e.n==n);return e?`<button class="var" data-a="kul" data-v="${e.id}" ${d.kul?'':'disabled'}><b>${d.ad}</b><span>${d.kul?d.kul[d.n?e.a%d.n:0]:'Evde'}</span></button>`:`<button data-a="al" data-v="${n}" ${g.kalp>=d.f?'':'disabled'}><b>${d.ad}</b><em>${KL}${d.f}</em><span>${d.ac}</span></button>`}).join('')}</div><button class="ik" data-a="kapa">Kapat</button>`;
 else if(ACIK=='foto')h=`<h2>Fotoğraf kartları</h2><p>Senden hangileri istenebilir? ${g.p[1-BN]?esc(AD(1-BN)):'Partnerin'} yalnızca açtıklarını görür. İstediğin an kapat, geçmenin bedeli yok.</p><div class="ft">${FOTO.map(f=>`<button data-a="fac" data-v="${f[0]}" aria-pressed="${FOTOAC.includes(f[0])}">${f[1]}</button>`).join('')}</div><p>Çıplak fotoğraf istenmez. Fotoğraflar WhatsApp’tan gider, oyuna girmez.</p><button class="bb" data-a="facT">Tamam</button>`;
 else if(ACIK=='iste')h=`<h2>Bir fotoğraf iste</h2>${g.fo?.length?`<div class="ft">${FOTO.filter(f=>g.fo.includes(f[0])).map(f=>`<button data-a="ist" data-v="${f[0]}">${f[1]}</button>`).join('')}</div><p>Gönderip göndermemek onun kararı. İki dakikada bir istenebilir.</p>`:`<p>${esc(AD(1-BN))} henüz bir fotoğraf türü açmadı. Açarsa burada görünür.</p>`}<div class="ik2"><button class="ik" data-a="facAc">Benimkileri ayarla</button><button class="ik" data-a="kapa">Kapat</button></div>`;
 else if(ACIK=='ayar')h=`<h2>Ayarlar</h2><label>Partnerinin sesi<input type="range" min="0" max="2" step=".05" value="${SEV.konus}" id="rK"></label><label>Oyun ve müzik sesi<input type="range" min="0" max="1" step=".05" value="${SEV.oyun}" id="rO"></label><label class="on"><input type="checkbox" id="iKul" ${dep.al('kulaklik',0)?'checked':''}> Kulaklık takıyorum</label><div class="ik2"><button class="ik" data-a="sesy">Sesi yenile</button><button class="ik" data-a="tam">Tam ekran</button><button class="ik" data-a="kal">Görüntü: ${KALITE>.7?'yüksek':'hızlı'}</button><button class="ik" data-a="facAc">Fotoğraf kartlarım</button><button class="ik" data-a="cik">Evden çık</button><button class="bb" data-a="kapa">Tamam</button></div>`;
 else if(g.o&&O.var)h=oyunCiz(g.o);
 P.innerHTML=h;P.hidden=!h;$('#bar').hidden=!!h||!!YR;P.classList.toggle('ince',EVDEO.includes(g.o?.t)&&oynar(g.o)&&!g.ist?.od&&g.ist?.v!=BN&&!ACIK&&!KAPI);$('#yrl').hidden=!YR;$('#atis').hidden=!(g.o?.t=='yastik'&&oynar(g.o)&&O.var);if(g.o?.no!=OY.no){OY.no=g.o?.no;OY.z=saat();if(EVDEO.includes(g.o?.t)&&oynar(g.o)){ACIK='';if(YR)yerBit(0);if(BEN.o)kalk()}OY.v=0;OY.it=0;OY.hp=0;OY.yol=0;OY.vn=0;OY.vz=0;KAPZ={}}}
const OY={no:-1};let KAPZ={};
// ---------- yastık ve yerdeki kalpler
const YST=[],AVK=[];let ATZ=0;
function yastikAt(i,m){let y=YST.find(y=>y.t>1);if(!y){y={m:top_('#krem',0,-9,0,.19),t:9};const P=y.m.geometry.attributes.position,q=v=>Math.sign(v)*Math.pow(Math.abs(v)/.19,.5)*.19;for(let k=0;k<P.count;k++){const a=P.getX(k),c=P.getZ(k);P.setXYZ(k,q(a),P.getY(k),q(c))}y.m.geometry.computeVertexNormals();y.m.scale.set(1.15,.42,.8);SAHNE.add(y.m);YST.push(y)}const c=Math.cos(m.b),v=V3(-Math.sin(m.h)*c,Math.sin(m.b),-Math.cos(m.h)*c);Object.assign(y,{t:0,i,o:V3(m.x,m.y-.15,m.z),v,b:0});tik('sandalye1',.08)}
function yastikKare(dt){for(const y of YST){if(y.t>1){y.m.visible=false;continue}y.t+=dt;const u=y.t*8.5;y.m.visible=true;const p=y.m.position;const oz=p.z;p.set(y.o.x+y.v.x*u,y.o.y+y.v.y*u+y.t*.9-y.t*y.t*2.6,y.o.z+y.v.z*u);y.m.rotation.set(y.t*9,y.t*6,0);if(p.y<.1||p.x<.1||p.x>EW-.1||p.z<.1||p.z>TD||y.t>.03&&(oz-6)*(p.z-6)<0&&(p.x<3||p.x>6)){y.t=9;continue}if(y.i==BN&&O.var&&!y.b&&Math.hypot(p.x-O.x,p.z-O.z)<.48&&p.y<1.95){y.b=1;y.t=9;yap({a:'isabet'})}else if(y.i!=BN&&Math.hypot(p.x-BEN.x,p.z-BEN.z)<.3)y.t=9}
 const o=G_?.o,L_=o?.t=='av'&&oynar(o)&&O.var&&YER_=='ev'?o.y:[];for(let k=0;k<Math.max(L_.length,AVK.length);k++){let s=AVK[k];if(!s){s=AVK[k]=new THREE.Sprite(new THREE.SpriteMaterial({map:KALPT,color:0xff4d6d,transparent:true,depthWrite:false}));SAHNE.add(s)}const y=L_[k];s.visible=!!y;if(y){s.position.set(y[0],.75+Math.sin(T0*3+y[2])*.09,y[1]);s.scale.setScalar(.34+.03*Math.sin(T0*5+y[2]))}}}
function firlat(){const t=(saat()-OY.z)/1000;if(t<3||saat()-ATZ<800||G_?.o?.t!='yastik')return;ATZ=saat();yap({a:'at',x:KAM.position.x,y:1.55,z:KAM.position.z,h:BEN.a,b:BEN.b});const b=$('#atis');b.classList.remove('d');void b.offsetWidth;b.classList.add('d')}
const sikk=(L_,a,c,d)=>`<div class="sk">${L_.map((s,n)=>`<button data-a="${a}" data-v="${n}" class="${c?.[BN]===n?'s':''} ${d&&c[1-BN]===n?'o':''}" ${c&&c[BN]!==null?'disabled':''}>${esc(s.replace('Oda sahibi',AD(0)).replace('Misafir',AD(1)))}</button>`).join('')}</div>`;
const alts=(n='Sıradaki')=>`<div class="ik2">${n?`<button class="bb" data-a="sira">${n}</button>`:''}<button class="ik" data-a="bitir">Bitir</button></div>`;
const ELL=['Taş','Kâğıt','Makas'];
function odulCiz(o){const r=esc(AD(1-BN)),w=o.w==BN,g=G_,ad=OYUN.find(x=>x[0]==o.t)[1],sk=o.sk||o.n,bas=`<small>${ad} · ${w?'kazandın':r+' kazandı'}${sk?` ${sk[BN]}-${sk[1-BN]}`:''}</small>`;
 if(o.f=='odul')return w?`${bas}<h2>${o.laf!==undefined?esc((o.son==2?KACSON:KACTI)[o.laf]):'Ödülünü seç'}</h2><div class="ik2"><button class="bb" data-a="odul" data-v="dilek">Dilek dile</button><button class="bb" data-a="odul" data-v="kalp">${KL.replace('kp','kp ko')}25 kalp</button></div>${o.fy?`<p>${r} fotoğrafı geçti. Başka bir ödül seç.</p>`:g.fo?.length&&g.fi?`<p>Ya da fotoğraf iste. Göndermek ona kalmış.</p><div class="ft">${FOTO.filter(f=>g.fo.includes(f[0])).map(f=>`<button data-a="odulF" data-v="${f[0]}">${f[1]}</button>`).join('')}</div>`:g.fo?.length?'':`<p>${r} fotoğraf türü açarsa burada o da çıkar.</p>`}<button class="ik" data-a="bitir">Ödülsüz bitir</button>`:`${bas}<h2>Ödülünü seçiyor</h2><p>Hazırlan. Rövanş hakkın var.</p>`;
 if(o.f=='bekle')return`${bas}<h2>${w?'Karar onda':'Karar sende'}</h2><p>${w?'Gönderirse WhatsApp’tan gelir.':''}</p>`;
 if(o.f=='dile')return w?`${bas}<h2>Ondan ne istiyorsun?</h2><div class="ls">${o.dl.map(n=>`<button data-a="dile" data-v="${n}"><b>${esc(DILEK[n])}</b></button>`).join('')}</div>`:`${bas}<h2>Dileğini seçiyor</h2><p>Hazırlan.</p>`;
 if(o.f=='bit')return`${bas}<h2>${o.od=='kalp'?'25 kalp eve girdi.':o.od=='foto'?'Ödül WhatsApp’tan yola çıktı.':'Dilek yerine geldi.'}</h2>`+alts('Rövanş');
 return`<small>${w?'Senin dileğin':r+' diliyor'}</small><h2>${esc(DILEK[o.dq])}</h2>${w?'<div class="ik2"><button class="bb" data-a="oldu">Yaptı, kabul</button><button class="ik" data-a="bitir">Affettim</button></div>':`<p>Yap, ${r} onaylasın. İstemezsen bitir.</p><button class="ik" data-a="bitir">Bitir</button>`}`}
function oyunCiz(o){if(o.f&&o.f!='tur')return odulCiz(o);const r=esc(AD(1-BN)),ben=o.k==BN,skor=o.n?`Sen ${o.n[BN]} · ${o.n[1-BN]} ${r}`:'';switch(o.t){
 case'bilek':return`<small id="bS">Hazır ol</small><div id="bG" data-a="vurus"><i><b id="bB"></b></i><p>Dokun, dokun, dokun!</p></div><div class="ad2"><span>Sen</span><span>${r}</span></div>`;
 case'tkm':return`<small>Sen ${o.sk[BN]} · ${o.sk[1-BN]} ${r}</small><h2>${o.el?o.el[0]==o.el[1]?'İkiniz de '+ELL[o.el[0]].toLocaleLowerCase('tr')+' dediniz':`Sen ${ELL[o.el[BN]].toLocaleLowerCase('tr')}, o ${ELL[o.el[1-BN]].toLocaleLowerCase('tr')}`:'Üçe kadar say, seç'}</h2><div class="sk uc">${ELL.map((e,n)=>`<button data-a="tkm" data-v="${n}" class="${o.c[BN]===n?'s':''}" ${o.c[BN]!==null?'disabled':''}>${e}</button>`).join('')}</div><p>${o.c[BN]!==null?r+' seçiyor…':o.c[1-BN]!==null?r+' seçti, seni bekliyor.':'İkisi de gizli.'}</p><button class="ik" data-a="bitir">Bitir</button>`;
 case'yastik':return`<small>${skor} · <b id="kS"></b></small><p>Nişan al, fırlat, kaç. Beş isabet kazanır.</p>`;
 case'av':return`<small>${skor} · <b id="kS"></b></small><p>Kalplerin üstünden geç, ondan önce kap.</p>`;
 case'kart':return`<small>${DESTE[o.d].ad} · ${ben?'sıra sende':'sıra onda: '+r}</small><h2>${esc(o.q)}</h2>${ben?`<p>Sesli cevapla. Puanı ${r} verecek.</p><div class="ik2"><button class="ik" data-a="kart" data-v="pas">Pas geç</button><button class="ik" data-a="bitir">Bitir</button></div>`:`<div class="ik2"><button class="bb" data-a="kart" data-v="begen">Hoşuma gitti</button><button class="ik" data-a="kart" data-v="kacamak">Kaçamak cevap</button><button class="ik" data-a="bitir">Bitir</button></div>`}`;
 case'kac':return`<small>${ben?'Sen kaçıyorsun':'Sen kovalıyorsun'} · <b id="kS"></b></small><p>${esc(KACIS[o.q])}</p>`;
 case'tani':{const q=TANI[o.q];return`<small>${o.son?'Sonuç':ben?'Kendin için gizlice seç':r+' ne seçti? Tahmin et'}</small><h2>${esc(ben?q[0]:r+' soruyor: '+q[0])}</h2>${sikk(q.slice(1),'sec',o.c,o.son)}${o.son?`<p>${o.son==2?'Tam isabet. Birbirinizi okuyorsunuz.':'Olmadı. Doğrusunu anlatsın, sen dinle.'}</p>`+alts():o.c[BN]!==null?`<p>${r} bekleniyor…</p>`:''}`}
 case'ayni':{const q=AYNI[o.q];return`<small>${o.son?'Sonuç':'İkiniz aynı anda seçin'}</small><h2>${esc(q[0])}</h2>${sikk(q.slice(1),'sec',o.c,o.son)}${o.son?`<p>${o.son==2?'Aynı şeyi seçtiniz.':'Farklı düşündünüz. Birbirinizi ikna edin.'}</p>`+alts():o.c[BN]!==null?`<p>${r} bekleniyor…</p>`:''}`}
 case'kalp':{const sk=`${esc(AD(BN))} ${o.sk[BN]} · ${o.sk[1-BN]} ${r}`;if(o.f=='tur')return`<small>${sk}</small><div id="kalpA" data-a="tik"><p>Kalp çıkınca dokun</p></div>${o.sonz?`<p>Son tur: sen ${ms(o.sonz[BN])}, ${r} ${ms(o.sonz[1-BN])}</p>`:'<p>Üç turu alan ödül seçer. Erken dokunan turu kaybeder.</p>'}<button class="ik" data-a="bitir">Bitir</button>`;}
 case'yem':{const y=YEMEK[o.y];if(o.son)return`<small>${y[0]} hazır</small><h2>${esc(MUTFAK_LAF[o.laf])}</h2><p>${o.h?o.h+' kez dibi tuttu ama yenir.':'Kusursuz pişti.'}</p>`+alts('Başka yemek');return ben?`<small>${y[0]} · ${o.ad}/5</small><h2>${r} ne diyorsa onu yap</h2>${sikk(o.sc,'yem')}<button class="ik" data-a="bitir">Bitir</button>`:`<small>${y[0]} · ${o.ad}/5 · tarif sende</small><h2>${esc(y[1][o.ad])}</h2><p>Sesli söyle, o yapsın. Nasıl söylediğin sana kalmış.</p><button class="ik" data-a="bitir">Bitir</button>`}
 case'dans':return o.son?`<small>Uyum %${o.pu}</small><h2>${o.pu>75?'Tek vücut gibiydiniz.':o.pu>45?'Ayağına bastın ama güzeldi.':'Ritim kaçtı, romantizm kaldı.'}</h2>`+alts('Bir şarkı daha'):`<small id="dS">Yavaş dans</small><h2 id="dL"></h2><div id="dA" data-a="adim"><i id="dH"></i><b>${KL}</b></div><p>Halka kalbe değince dokun.</p>`}return''}
const ms=v=>v>=9000?'erken dokundu':v+' ms';
function oyunKare(){const o=G_?.o;if(!o||!O.var)return;const t=(saat()-OY.z)/1000;
 if(o.t=='kalp'&&o.f=='tur'){const e=$('#kalpA');if(!e)return;const ck=t*1000>o.g;if(ck&&!OY.v){OY.v=saat();e.innerHTML=KL;e.classList.add('v')}if(OY.v&&!OY.it&&saat()-OY.v>4000){OY.it=1;yap({a:'tik',no:o.no,ms:8000})}}
 if((o.t=='yastik'||o.t=='av')&&oynar(o)){const e=$('#kS'),u=o.t=='av'?78:63;if(e)e.textContent=t<3?'Hazır… '+Math.ceil(3-t):Math.max(0,Math.ceil(u-t))+' sn';if(o.t=='av'&&t>3)for(const y of o.y)if(Math.hypot(BEN.x-y[0],BEN.z-y[1])<.55&&saat()-(KAPZ[y[2]]||0)>700){KAPZ[y[2]]=saat();yap({a:'kap',id:y[2]})}}
 if(o.t=='bilek'&&oynar(o)){const e=$('#bS');if(e)e.textContent=t<3?'Hazır… '+Math.ceil(3-t):t<11?Math.ceil(11-t)+' sn':'Bitti';const a=Math.max(OY.vn||0,o.n[BN]),b=o.n[1-BN],f=$('#bB');if(f)f.style.width=clamp(50+(a-b)*2.4,4,96)+'%';if(t>3&&saat()-(OY.vz||0)>350&&!OY.yol){OY.vz=saat();const s=t>11.1;if(s)OY.yol=1;yap({a:'bilek',n:OY.vn||0,no:o.no,s})}}
 if(o.t=='kac'&&oynar(o)){const e=$('#kS');if(e)e.textContent=t<4?'Hazır… '+Math.ceil(4-t):Math.max(0,Math.ceil(34-t))+' sn';if(o.k!=BN&&t>4&&!BEN.o&&Math.hypot(BEN.x-O.x,BEN.z-O.z)<.85&&saat()-(OY.yk||0)>500){OY.yk=saat();yap({a:'yak'})}}
 if(o.t=='dans'&&!o.son){const B=1.7,n=t/B|0,f=t/B-n,h=$('#dH');if(h)h.style.transform=`scale(${2.5-1.5*f})`;const l=$('#dL');if(l&&OY.dl!=(t/12|0)){OY.dl=t/12|0;l.textContent=DANS[(OY.dl+o.no)%DANS.length]}if(t>48&&!OY.yol){OY.yol=1;yap({a:'dans',p:Math.min(1,OY.hp/24)})}}}
// ---------- yerleştirme
let YR=null;function yerBas(n,id){const d=ESYA[n];if(d.sabit){yap({a:'al',n,x:4,z:3,r:0});return}ACIK='';const v=id&&G_.es.find(e=>e.id==id);YR={n,id,r:v?v.r:Math.round(BEN.a/(Math.PI/4))*Math.PI/4+(d.ters?Math.PI:0),e:esyaKur({id:-1,n,x:4,z:3,r:0,a:0})};if(YR.e.dun)SAHNE.remove(YR.e.dun);if(v)EVDE.get(id).g.visible=false;$('#yrA').textContent=d.ad;ciz2()}
function yerBit(ok){if(!YR)return;const y=YR;if(ok){if(!y.ok)return not(ESYA[y.n].dis&&y.z<6?'Bu eşya terasa konur. Cam kapıdan çık.':'Buraya sığmıyor.');yap(y.id?{a:'tasi',id:y.id,x:y.x,z:y.z,r:y.rr}:{a:'al',n:y.n,x:y.x,z:y.z,r:y.rr})}SAHNE.remove(y.e.g);const e=EVDE.get(y.id);if(e)e.g.visible=true;YR=null;IZ.visible=false;ciz2()}
function yerKare(){if(!YR)return;const d=ESYA[YR.n],u=1.35+d.r,fx=-Math.sin(BEN.a),fz=-Math.cos(BEN.a);let x=BEN.x+fx*u,z=BEN.z+fz*u,r=YR.r;if(d.duvar){const kx=fx>0?(EW-BEN.x)/fx:-BEN.x/Math.min(-1e-4,fx)*1,tx=fx>0?(EW-BEN.x)/Math.max(fx,1e-4):BEN.x/Math.max(-fx,1e-4),tz=fz<0?BEN.z/Math.max(-fz,1e-4):1e9;if(tx<tz){z=clamp(BEN.z+fz*tx,.6,5.4);x=fx>0?EW-.01:.01;r=fx>0?-Math.PI/2:Math.PI/2}else{x=clamp(BEN.x+fx*tz,.6,8.4);z=.01;r=0}}else[x,z]=yerSik(YR.n,Math.round(x*20)/20,Math.round(z*20)/20,r);YR.x=x;YR.z=z;YR.rr=r;YR.ok=yerUygun(YR.n,x,z,r,YR.id);YR.e.g.position.set(x,0,z);YR.e.g.rotation.y=r;IZ.visible=!d.duvar;IZ.position.x=x;IZ.position.z=z;IZ.scale.setScalar(Math.max(.35,d.r));IZ.material.color.setHex(YR.ok?0x8dffb0:0xff5060);$('#yrO').textContent=YR.ok?(YR.id?'Buraya taşı':'Buraya koy'):d.dis&&z<6?'Terasa çık':'Sığmıyor'}
// ---------- hareket
// çevrilmiş ekranda listeler elle kaydırılır
let KYD=null;const PANE=$('#pan');PANE.addEventListener('pointerdown',e=>{if(DON&&e.target.type!='range')KYD={id:e.pointerId,y:YX(e)[1],s:PANE.scrollTop}});addEventListener('pointermove',e=>{if(KYD?.id==e.pointerId)PANE.scrollTop=KYD.s-(YX(e)[1]-KYD.y)});for(const o of['pointerup','pointercancel'])addEventListener(o,()=>KYD=null);
const tamVar=()=>!!document.documentElement.requestFullscreen;
async function tam(){if(!tamVar())return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}}
const TUS={};let JOY=null,BAK=null,YAK=null;
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;TUS[e.code]=1;if(e.code=='Space'&&!e.repeat)firlat();if(e.code=='KeyE')$('#et button')?.click()});addEventListener('keyup',e=>TUS[e.code]=0);addEventListener('blur',()=>{for(const k in TUS)TUS[k]=0});
const C=$('#c');C.addEventListener('pointerdown',e=>{if(YER_!='ev')return;try{C.setPointerCapture(e.pointerId)}catch{}const[X,Y]=YX(e);if(e.pointerType!='mouse'&&X<EN()*.45&&!JOY){JOY={id:e.pointerId,x:X,y:Y,dx:0,dy:0};const j=$('#joy');j.style.cssText=`left:${X-parseFloat(getComputedStyle($('#hud')).left)}px;top:${Y}px;opacity:1`}else if(!BAK)BAK={id:e.pointerId,x:X,y:Y}});
C.addEventListener('pointermove',e=>{const[X,Y]=YX(e);if(JOY?.id==e.pointerId){let x=X-JOY.x,y=Y-JOY.y;const l=Math.hypot(x,y)||1,k=Math.min(l,46)/l;JOY.dx=x*k/46;JOY.dy=y*k/46;$('#joy i').style.transform=`translate(${x*k}px,${y*k}px)`}else if(BAK?.id==e.pointerId){BEN.a-=(X-BAK.x)*.0052;BEN.b=clamp(BEN.b-(Y-BAK.y)*.0042,-1.2,1.35);BAK.x=X;BAK.y=Y}});
for(const o of['pointerup','pointercancel'])C.addEventListener(o,e=>{if(JOY?.id==e.pointerId){JOY=null;$('#joy').style.opacity=0;$('#joy i').style.transform=''}if(BAK?.id==e.pointerId)BAK=null});
function yuru(dt){let x=(JOY?.dx||0)+(TUS.KeyD||TUS.ArrowRight?1:0)-(TUS.KeyA||TUS.ArrowLeft?1:0),y=(JOY?.dy||0)+(TUS.KeyS||TUS.ArrowDown?1:0)-(TUS.KeyW||TUS.ArrowUp?1:0);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(l>.25&&BEN.o)kalk();const k=Math.min(1,dt*9);BEN.mx+=(x-BEN.mx)*k;BEN.mz+=(y-BEN.mz)*k;if(BEN.o||G_?.o?.t=='dans'&&!G_.o.son&&O.var){BEN.hz=0;return}
 const kv=O.var&&EVDEO.includes(G_?.o?.t)&&oynar(G_.o)?G_.o:null,s=!kv?2.1:kv.t!='kac'?(saat()-OY.z<3000?0:kv.t=='av'?2.9:2.5):kv.k==BN?2.75:saat()-OY.z<4000?0:3,c=Math.cos(BEN.a),n=Math.sin(BEN.a);let nx=BEN.x+(BEN.mx*c+BEN.mz*n)*s*dt,nz=BEN.z+(-BEN.mx*n+BEN.mz*c)*s*dt;const ic=BEN.z<6;nx=clamp(nx,.3,EW-.3);nz=clamp(nz,.3,TD-.3);if(Math.abs(nz-6)<.22&&!(nx>3.15&&nx<5.85)){if(Math.abs(BEN.z-6)<.22)nx=clamp(nx,3.15,5.85);else nz=ic?5.78:6.22}
 for(const e of EVDE.values()){if(e.d.ince||e.d.sabit||e.d.duvar||e.id==YR?.id)continue;const[w,h]=olcu(e.d,e.r),dx=nx-e.x,dz=nz-e.z,px=w+.17-Math.abs(dx),pz=h+.17-Math.abs(dz);if(px>0&&pz>0){if(px<pz)nx=e.x+Math.sign(dx||1)*(w+.17);else nz=e.z+Math.sign(dz||1)*(h+.17)}}
 if(O.var&&!kv){const dx=nx-O.x,dz=nz-O.z,u=Math.hypot(dx,dz);if(u<.42&&u>.01&&!O.o){nx=O.x+dx/u*.42;nz=O.z+dz/u*.42}}
 nx=clamp(nx,.25,EW-.25);nz=clamp(nz,.25,TD-.25);BEN.hz=Math.hypot(nx-BEN.x,nz-BEN.z)/Math.max(dt,.001);BEN.yol=(BEN.yol||0)+BEN.hz*dt;if(BEN.yol>.72){BEN.yol=0;tik(nz>6?'tahta'+(Math.random()*2|0):'parke'+(1+(Math.random()*2|0)),.1)}BEN.x=nx;BEN.z=nz}
function kalk(){const e=BEN.o&&EVDE.get(BEN.o[0]),y=e&&oturYer(e,BEN.o[1]);if(y){BEN.x=clamp(e.x+Math.sin(y.r)*(e.d.r+.35),.4,EW-.4);BEN.z=clamp(e.z+Math.cos(y.r)*(e.d.r+.35),.4,TD-.4)}BEN.o=null;BEN.b=clamp(BEN.b,-.6,.4);tik('sandalye1',.06)}
function otur(e){const i=O.o&&O.o[0]==e.id&&O.o[1]==0&&e.d.otur.length>1?1:0;if(O.o&&O.o[0]==e.id&&O.o[1]==i)return not('Orası dolu. Yanına sıkışacak yer yok.');BEN.o=[e.id,i];const y=oturYer(e,i);BEN.a=y.r+Math.PI;BEN.b=e.d.yatay?.95:0;tik('sandalye1',.07)}
function yakin(){let b=null,bu=9;if(!YR&&!BEN.o)for(const e of EVDE.values()){if(e.d.sabit||e.d.ince)continue;const dx=e.x-BEN.x,dz=e.z-BEN.z,u=Math.hypot(dx,dz);if(u>e.d.r+1.25)continue;const f=-(dx*Math.sin(BEN.a)+dz*Math.cos(BEN.a))/(u||1);if(f<.45&&u>.5)continue;const s=u-e.d.r-f*.8;if(s<bu){bu=s;b=e}}if(BEN.o)b=EVDE.get(BEN.o[0]);const im=b?b.id+'.'+b.a+'.'+!!BEN.o:'';if(im!=YAK){YAK=im;const d=b?.d;$('#et').innerHTML=!b?'':(BEN.o?'<button data-a="kalk">Kalk</button>':'')+(d.kul?`<button data-a="kul" data-v="${b.id}">${d.kul[d.n?b.a%d.n:0]}</button>`:'')+(d.otur&&!BEN.o?`<button data-a="otur" data-v="${b.id}">${d.yatay?'Uzan':'Otur'}</button>`:'')+(BEN.o?'':`<button class="ik" data-a="tasi" data-v="${b.id}">Taşı</button>`)}}
// ---------- dokunuşlar
document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-a="tik"],[data-a="adim"],[data-a="vurus"],[data-a="firlat"]');if(!t)return;const o=G_?.o;if(t.dataset.a=='firlat')return firlat();if(t.dataset.a=='vurus'){const z=saat()-OY.z;if(z>3000&&z<11000){OY.vn=(OY.vn||0)+1;tik('tahta0',.07)}return}if(t.dataset.a=='tik'&&o?.t=='kalp'&&!OY.it){OY.it=1;const v=OY.v?saat()-OY.v:9999;yap({a:'tik',no:o.no,ms:v|0});const k=$('#kalpA');if(k){k.classList.add('b');if(v>9000)k.innerHTML='<p>Erken dokundun</p>'}}
 if(t.dataset.a=='adim'&&o?.t=='dans'){const B=1.7,z=(saat()-OY.z)/1000/B,n=Math.round(z);if(n!=OY.sn&&Math.abs(z-n)*B<.34){OY.sn=n;OY.hp++;t.classList.remove('i');void t.offsetWidth;t.classList.add('i')}}});
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const a=t.dataset.a,v=t.dataset.v;sesAc();switch(a){
 case'av':PROF.av=v;case'kiy':case'sac':if(a!='av')PROF[a]=+v;PROF.ad=adTemiz($('#iAd').value)||PROF.ad;dep.yaz('prof',PROF);KB=kisiAl(KB,PROF);t.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('s',b==t));break;
 case'kur':case'sifir':if(a=='sifir'&&t.textContent!='Emin misin? Eski ev silinir'){t.textContent='Emin misin? Eski ev silinir';break}if(profAl())odaKur(rastKod(6));break;
 case'don':if(profAl()){const d=dep.al('ev',null);odaKur(d.kod,d.S)}break;
 case'katil':{const k=$('#iKod').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length!=6){menuHata('Ev kodu 6 karakter.');break}if(profAl())katil(k);break}
 case'iptal':Ag.kapat();menu();break;
 case'davet':{const s='Evimiz boş, seni bekliyorum: '+location.origin+location.pathname+'#'+Ag.kod;try{await navigator.clipboard.writeText(s);not('Davet kopyalandı. WhatsApp’tan gönder.')}catch{not('Kopyalanamadı. Kodu söyle: '+Ag.kod)}break}
 case'iceri':S.mk=KAPI.key;{const k=KAPI;KAPI=null;odaKur.al(k.k,k.p)}break;case'alma':Ag.yolla({t:'red',s:'Ev sahibi kapıyı açmadı.'},KAPI.k);KAPI=null;ciz2();break;
 case'ac':ACIK=ACIK==v?'':v;ciz2();break;case'kapa':ACIK='';ciz2();break;case'orta':$('#orta').innerHTML='';break;
 case'bas':ACIK='';if(v=='yem'||v=='dans'){kalkma()}yap({a:'bas',t:v});ciz2();break;
 case'al':yerBas(v);break;case'kul':yap({a:'kul',id:+v});break;case'tasi':yerBas(EVDE.get(+v).n,+v);break;case'otur':otur(EVDE.get(+v));break;case'kalk':kalk();break;
 case'kart':yap({a:'kart',c:v});break;case'sec':yap({a:'sec',n:+v});break;case'yem':yap({a:'yem',n:+v});break;case'dile':yap({a:'dile',n:+v});break;case'tkm':yap({a:'tkm',n:+v});break;case'odul':yap({a:'odul',c:v});break;case'odulF':yap({a:'odul',c:'foto',f:v});break;case'sira':case'bitir':case'oldu':case'gorY':yap({a});break;case'gorO':yap({a,ok:v=='1'});break;
 case'fac':FOTOAC=FOTOAC.includes(v)?FOTOAC.filter(x=>x!=v):[...FOTOAC,v];dep.yaz('foto',FOTOAC);yap({a:'fotoAc',L:FOTOAC});ciz2();break;case'facT':dep.yaz('fsor',1);ACIK='';yap({a:'fotoAc',L:FOTOAC});ciz2();break;case'facAc':ACIK='foto';ciz2();break;
 case'ist':ACIK='';yap({a:'foto',f:v});not('İstek gitti. Karar onda.');ciz2();break;case'fotoC':yap({a:'fotoC',c:v});break;
 case'ef':yap({a:'ef',e:v});break;
 case'mik':if(Mik.acik)Mik.cevir();else if(!await Mik.ac_())not(Mik.hata);mikCiz();break;
 case'sesy':sesYenile('elle',1);not('Ses yenilendi.');break;case'kal':KALITE=KALITE>.7?.6:1;dep.yaz('kal',KALITE);boyut();ESK='';ciz2();break;
 case'tam':if(!tamVar())not('iPhone’da: Safari’de Paylaş, Ana Ekrana Ekle. Oradan açınca tam ekran olur.');else if(document.fullscreenElement)document.exitFullscreen();else tam();break;
 case'cik':kaydet();Mik.kapat_();Ag.kapat();ACIK='';for(const k in LP)LP[k].g?.gain.setTargetAtTime(0,ac.currentTime,.1);location.hash='';menu();break;
 case'yrD':YR.r+=Math.PI/4;break;case'yrO':yerBit(1);break;case'yrX':yerBit(0);break}});
const kalkma=()=>{if(BEN.o)kalk()};
document.addEventListener('input',e=>{const i=e.target.id,v=+e.target.value;if(i=='rK'){SEV.konus=v;dep.yaz('sk',v);if(KONUS)KONUS.gain.value=v}if(i=='rO'){SEV.oyun=v;dep.yaz('so',v);if(ANA)ANA.gain.value=v}if(i=='iKul'){dep.yaz('kulaklik',e.target.checked?1:0);if(Mik.acik)Mik.ac_()}});
// ---------- kare
let SONK=0,YOLZ=0,FPS=[],DX=4.5,DZ=3;
const kadinMi=p=>AVL.k.includes(p?.av);
function dansYeri(){const m=[[4.5,3.3],[4.5,8.3],[3,2.5],[6,2.5],[3,8],[6,8],[4.5,4.4]];let b=m[0],bu=-1;for(const[x,z]of m){let u=3;for(const e of EVDE.values())if(!e.d.ince&&!e.d.sabit)u=Math.min(u,Math.hypot(e.x-x,e.z-z)-e.d.r);if(u>bu+.25){bu=u;b=[x,z]}}return b}
function kare(z){requestAnimationFrame(kare);const dt=Math.min(.05,(z-SONK)/1000||.016);SONK=z;T0=z/1000;U.uT.value=T0%3600;let dans=false;
 if(YER_=='ev'){yuru(dt);yerKare();yakin();oyunKare();
  if(O.var){const k=Math.min(1,dt*10),ex=O.x,ez=O.z;O.x+=(O.hx-O.x)*k;O.z+=(O.hz_-O.z)*k;O.hz=O.hz*.8+.2*Math.hypot(O.x-ex,O.z-ez)/Math.max(dt,.004);O.gul=Math.max(0,O.gul-dt)}
  dans=G_?.o?.t=='dans'&&!G_.o.son&&O.var;if(dans&&OY.dy!=G_.o.no){OY.dy=G_.o.no;[DX,DZ]=dansYeri();BEN.o=null}
  const pid=Mik.liste[0],ko=Mik.sev(pid),kb=Mik.sev();
  if(KO){KO.g.visible=O.var;if(O.var){const e=O.o&&EVDE.get(O.o[0]);if(dans){const r=T0*.32;poz(KO,{dans:1,x:DX+Math.sin(r)*.24,z:DZ+Math.cos(r)*.24,r:r+Math.PI,kadin:kadinMi(G_.p[1-BN])},dt,ko)}else if(e){const y=O.ot=oturYer(e,O.o[1]);poz(KO,{ot:y,yatay:e.d.yatay,by:clamp(ac180(O.a+Math.PI-y.r),-1.15,1.15),bx:clamp(-O.b*.7,-.5,.5)},dt,ko)}else{O.ot=null;poz(KO,{x:O.x,z:O.z,r:O.a+Math.PI,bx:clamp(-O.b*.7,-.5,.5),hz:O.hz,gul:O.gul},dt,ko)}}}
  if(KB){KB.g.visible=dans;if(dans){const r=T0*.32+Math.PI;poz(KB,{dans:1,x:DX+Math.sin(r)*.24,z:DZ+Math.cos(r)*.24,r:r+Math.PI,kadin:kadinMi(G_.p[BN])},dt,kb)}}
  const e=BEN.o&&EVDE.get(BEN.o[0]);if(BEN.o&&!e)BEN.o=null;
  if(dans){const a=T0*-.13,u=BOY()>EN()?2.5:2.15;let x=DX+Math.sin(a)*u,zz=DZ+Math.cos(a)*u;x=clamp(x,.35,EW-.35);zz=DZ<6?clamp(zz,.35,5.8):clamp(zz,6.25,TD-.2);KAM.position.set(x,1.5,zz);KAM.lookAt(DX,BOY()>EN()?.95:1.2,DZ)}
  else if(e){const y=oturYer(e,BEN.o[1]);if(e.d.yatay)KAM.position.set(y.x-Math.sin(y.r)*.72,y.y+.28,y.z-Math.cos(y.r)*.72);else KAM.position.set(y.x+Math.sin(y.r)*.1,y.y+.74,y.z+Math.cos(y.r)*.1);KAM.rotation.set(BEN.b,BEN.a,0)}
  else{const s=Math.min(1,BEN.hz/2);KAM.position.set(BEN.x,1.6+Math.sin(BEN.yol*8.7)*.014*s,BEN.z);KAM.rotation.set(BEN.b,BEN.a,0)}
  if(pid){const p=O.ot||O;Mik.yer(pid,p.x,p.z,.95,16000)}
  if(z-YOLZ>100&&O.var){YOLZ=z;const e2=e&&oturYer(e,BEN.o[1]);Ag.yolla({t:'y',hafif:1,x:+(e2?e2.x:BEN.x).toFixed(2),z:+(e2?e2.z:BEN.z).toFixed(2),y:+BEN.a.toFixed(2),b:+BEN.b.toFixed(2),o:BEN.o})}
  $('#bM').style.setProperty('--s',(Mik.acik&&!Mik.sus?kb:0).toFixed(2));
  if(ac){dinleyici(KAM.position.x,1.6,KAM.position.z,KAM.rotation.y,0);const u=(n,r)=>{const e=var_(n);return e?e.par/(1+Math.pow(Math.hypot(e.x-KAM.position.x,e.z-KAM.position.z)/r,2)):0},p=var_('pikap'),d=KAM.position.z>6?1:.35;dongu('ugu','l_deniz',.10*d);dongu('ates','l_ates',.22*u('somine',2));dongu('su','l_su',.14*u('jakuzi',1.8));dongu('m1','~vals',p?.a==1?dans?.075:.045:0);dongu('m2','~sahil',p?.a==2?dans?.075:.045:0)}}
 else{if(KB){KB.g.visible=true;poz(KB,{x:4.5,z:3,r:Math.sin(T0*.25)*.5,hz:0},dt,0)}if(KO)KO.g.visible=false;const d=BOY()>EN();KAM.position.set(d?4.5:3.9,1.5,d?5.7:5.3);KAM.rotation.set(d?-.33:-.1,d?0:-.12,0)}
 isikKare(dt);yastikKare(dt);KAM.updateMatrixWorld();ciz();
 if(z>6000&&!kare.b){FPS.push(dt);if(FPS.length>150){const o=FPS.reduce((a,b)=>a+b)/FPS.length;FPS=[];if(o>.036&&KALITE>.45&&!BUR){KALITE=KALITE>.7?.65:.45;boyut()}else kare.b=++kare.n>4}}}
kare.n=0;
addEventListener('pagehide',kaydet);
(async()=>{KALITE=dep.al('kal',1);try{const[j,b,hj,hb]=await Promise.all(['model.json','model.bin','kar/hareket.json','kar/hareket.bin'].map((f,i)=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return i%2?r.arrayBuffer():r.json()})));await Promise.all([document.fonts.load('600 20px Fra','ĞğİışŞ A'),document.fonts.load('20px Fig','ğA'),document.fonts.load('600 20px Fig','ğA')]).catch(()=>{});MOD={j,b};HAR={k:hj.k,p:hj.p,c:{},B:new Int16Array(hb)};let o=0;for(const[n,c,s]of hj.c){HAR.c[n]={o,n:c,s};o+=c*95}motorKur($('#c'));evKur();KB=kisiAl(null,PROF);menu();mikCiz();requestAnimationFrame(kare);const i=setInterval(()=>{if(yuklenen<toplam||!KB.k)return;clearInterval(i);$('#yuk').classList.add('g');setTimeout(()=>$('#yuk').remove(),800);window.HZ=1},120)}catch(e){console.error(e);$('#yuk').innerHTML='<b>Evimiz</b><span>Açılamadı. Sayfayı yenile ya da linki Chrome veya Safari’de aç.</span>'}})();
