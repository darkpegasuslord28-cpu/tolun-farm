// Elini Bırakma — iki kişilik korku oyunu
const $=s=>document.querySelector(s),rnd=(a,b)=>a+Math.random()*(b-a),sec=a=>a[Math.random()*a.length|0],kis=(v,a,b)=>Math.max(a,Math.min(b,v)),uzak=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ac180=a=>Math.atan2(Math.sin(a),Math.cos(a));
const dep={al:(k,v)=>{try{return JSON.parse(localStorage['eb-'+k])??v}catch{return v}},yaz:(k,v)=>{try{localStorage['eb-'+k]=JSON.stringify(v)}catch{}}};
const KARS=[['m10','Kırmızı'],['m07','Yelekli'],['f08','Kot'],['f09','Örgülü']];
let AYAR={ses:1,kal:dep.al('kal',1),has:dep.al('has',1)};
const yeni=()=>({x:-.6,y:18,z:5.7,a:0,b:0,hiz:0,ses:0,fen:1,el:0,kar:'m10',ad:'Sen',sal:0,tutsak:0});
let BEN=yeni(),KAR=yeni(),ADAM=null,KIR=null,SAHTE=null,GOLGE=null,ben=0,OYNA=false,G=null,T0=0,IZ=[];
// G: evsahibinin yönettiği ortak durum
const HOL=['tekerlekli','sallanan','hsaat','heykel','ayna','ordekler','htv','cuce','valiz','tavansandalye','mumlar','hkedi','cizmeler','telefon','radyo','kemer'],INS=['kadin','adam','comelen'],DAI=['fsallanan','ftavan','fcomelen','ftekerlekli','fheykel','ftv','fmum','fsaat'];
const kar=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
function katKur(k){G.kat=k;G.acik=0;G.t=0;G.olay=rnd(9,15);G.kor=-1;G.hata=0;const g=Math.random()*2|0,Y=(ids)=>ids.map((id,i)=>({id,g:(g+i)%2,ok:0}));
  if(k==6)G.yan=Y([sec(['tekerlekli','hsaat','heykel','sallanan'])]);
  if(k==5)G.yan=Y([sec(['ordekler','cizmeler','cuce','hkedi']),sec(['tavansandalye','htv','mumlar','radyo'])]);
  if(k==4)G.yan=Y(kar([sec(['kadin','adam']),...kar(['ayna','telefon','valiz','tekerlekli','heykel']).slice(0,2)]));
  if(k==3)G.yan=Y(kar([sec(['fadam','fkadin']),...kar(DAI).slice(0,2)]));
  if(k==2)G.yan=[...Y([sec(['kemer','sallanan','radyo','comelen'])]),{id:'sahte',g:0,ok:0},{id:'sahte',g:1,ok:0}];
  if(k==1){G.kor=g;G.yan=kar([...INS,'tavansandalye','heykel','mumlar']).slice(0,3).map(id=>({id,g:G.kor,ok:0}))}
  if(k==0){G.yan=[];G.acik=1;G.bag=0}
  G.kaset=k<6&&k>0?0:1;G.sure=[60,24,28,34,38,42,60][k];G.kir={m:0,x:0,z:0,y:k*H,a:0,t:0,bek:k==1?16:k==0?0:4};if(k==6){G.kutu=G.kutu||0;G.anahtar=G.anahtar||0;G.kapi=G.kapi||0}G.anG=g;G.anY=Math.random()*ANAHTAR.length|0}
const ANAHTAR=[[-6.62,.5,3.95],[-2.5,.46,6.2],[-4.45,.93,6.72],[1.7,.55,6.25],[-6.3,.9,8.75]];
function basla(){G={faz:1,isik:0,k6:1,tut:-1,vur:0,son:0,sahne:0};katKur(6)}
const E=()=>AG.ev;                                  // ev sahibi miyim
const oy=i=>i==ben?BEN:KAR;
function olay(n,o={}){const m={t:'o',n,...o};AG.yolla(m);olayAl(m)}
// ---------- çarpışma ve zemin
let KOLS={};
function kollar(k,ds){const c=[...BINA.kol.hol];const B=c.findIndex(v=>v[0]==-4.5&&v[1]==2.4&&v[2]==-3.5);if(ds.b&&B>=0)c.splice(B,1);if(ds.d){c.push(...BINA.kol.daire);if(ds.y)c.push([-3.2,7.9,-3.0,8.8])}c.push([-.15,-3.0,.15,-.3]);
  for(const y of BINA.yer){if(!y.c||!(y.k=='hol'||y.k=='d'+k||y.k=='daire'&&ds.d))continue;if(y.c<0)c.push([y.bb[0],y.bb[2],y.bb[3],y.bb[5]]);else c.push([y.x-y.c*.8,y.z-y.c*.8,y.x+y.c*.8,y.z+y.c*.8])}return c}
const kd=()=>({d:G&&(G.kat==6||G.kat==3),b:G&&(G.kat==6&&G.kapi||G.kat==3),y:0});
function kolAl(k,tuts){const s=kd();if(tuts){s.d=1;s.b=0;s.y=1}else if(!(k==G.kat)){s.d=s.b=0}const an=k+'|'+s.d+s.b+s.y;return KOLS[an]||=kollar(k,s)}
function carp(p,c,r=.24){for(let n=0;n<3;n++)for(const b of c){const x=kis(p.x,b[0],b[2]),z=kis(p.z,b[1],b[3]);let dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;if(d>=r*r)continue;if(d>1e-9){d=Math.sqrt(d);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}else{const e=[p.x-b[0],b[2]-p.x,p.z-b[1],b[3]-p.z],i=e.indexOf(Math.min(...e));if(i==0)p.x=b[0]-r;else if(i==1)p.x=b[2]+r;else if(i==2)p.z=b[1]-r;else p.z=b[3]+r}}}
function zemin(x,z,y){if(z>-.3||Math.abs(x)>1.65)return Math.round((y)/H)*H;let c;if(z<-3)c=1.5;else{const t=(-.3-z)/2.7;c=x>0?t*1.5:3-t*1.5}return c+Math.round((y-c)/H)*H}
const katOf=y=>Math.round(y/H);
// ---------- giriş (dokunmatik + klavye)
const PT={},JOY={x:0,y:0},TUS={};let elBas=false,elK=0;
const yer=e=>DON?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform),APP=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone;
function dokBas(e){if(!OYNA)return;const[x,y]=yer(e),b=e.target.closest?.('.bt');sesAc();if(b){const id=b.id;if(id=='bA'){$('#ayar').classList.add('ac');return}if(id=='bF'){BEN.fen^=1;ses('dugme',{v:.25,hiz:1.9});return}if(id=='bS'){BEN.sal=2.2;AG.yolla({t:'sal'});return}if(id=='bD')dokun();if(id=='bE')elBas=true;PT[e.pointerId]={k:id,x,y};return}
  if(x<GEN*.42&&!Object.values(PT).some(p=>p.k=='joy')){PT[e.pointerId]={k:'joy',x,y};const j=$('#jy');j.style.display='block';j.style.left=x-58+'px';j.style.top=y-58+'px'}else PT[e.pointerId]={k:'bak',x,y}}
function dokSur(e){const p=PT[e.pointerId];if(!p)return;const[x,y]=yer(e);if(p.k=='joy'){let dx=(x-p.x)/50,dy=(y-p.y)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JOY.x=dx;JOY.y=dy;$('#jt').style.transform=`translate(${dx*38}px,${dy*38}px)`}else{const h=[.0034,.0052,.0078][AYAR.has];BEN.a-=(x-p.x)*h;BEN.b=kis(BEN.b-(y-p.y)*h,-1.35,1.35);p.x=x;p.y=y}}
function dokBirak(e){const p=PT[e.pointerId];if(!p)return;delete PT[e.pointerId];if(p.k=='joy'){JOY.x=JOY.y=0;$('#jy').style.display='none';$('#jt').style.transform=''}if(p.k=='bE')elBas=false}
addEventListener('pointerdown',dokBas);addEventListener('pointermove',dokSur);addEventListener('pointerup',dokBirak);addEventListener('click',e=>{if(!fareOK&&e.target.tagName!='INPUT')tam()},true);addEventListener('touchend',e=>{if(!fareOK&&OYNA&&!tamMi())tam()});addEventListener('pointercancel',dokBirak);addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.sol'))e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(!OYNA||e.repeat)return;TUS[e.code]=1;if(e.code=='KeyE')dokun();if(e.code=='KeyF')BEN.fen^=1;if(e.code=='Space')elBas=true;if(e.code=='KeyQ'){BEN.sal=2.2;AG.yolla({t:'sal'})}});addEventListener('keyup',e=>{TUS[e.code]=0;if(e.code=='Space')elBas=false});
var fareOK=matchMedia('(pointer:fine)').matches;if(fareOK){$('#c').addEventListener('click',()=>{if(OYNA)$('#c').requestPointerLock?.()});addEventListener('mousemove',e=>{if(document.pointerLockElement){BEN.a-=e.movementX*.0024;BEN.b=kis(BEN.b-e.movementY*.0024,-1.35,1.35)}})}
// ---------- hedefler ve dokunma
let HEDEF=null;
function hedefler(){const k=katOf(BEN.y),L=[];if(BEN.tutsak){L.push({n:'VUR',x:-3.0,z:8.35,r:1.5,f:'vur'});return L}if(!G)return L;
  for(const o of OTO)L.push({n:'IŞIK',x:o[0],z:o[1],r:1.35,f:'isik'});
  if(k==G.kat){if(!G.kaset)L.push({n:'DİNLE',...KASETY(k),r:1.4,f:'kaset'});
    if(k==6){if(!G.sahne)L.push({n:'DİNLE',x:-.15,z:4.85,r:1.75,f:'kaset0'});else if(!G.kutu)L.push({n:'AL',x:-.6,z:8.05,r:1.6,f:'kutu'});if(G.kutu&&!G.anahtar){const a=ANAHTAR[G.anY];L.push({n:'DOKUN',x:a[0],z:a[2],r:1.5,f:'anahtar',giz:G.anG==ben})}if(!G.kapi)L.push({n:'AÇ',x:-4,z:2.65,r:1.5,f:'kapi'})}
    if(G.tut>=0&&G.tut!=ben)L.push({n:'KAPIYI<br>AÇ',x:6.9,z:1.2,r:1.7,f:'kurtar'});
    if(k==0&&G.son==1)L.push({n:'ÇIK',x:6.9,z:1.2,r:1.7,f:'cik'})}
  return L}
const KASETY=k=>({x:[0,4.6,-2.2,2.0,5.9,-5.4][k],z:[0,2.05,.35,.4,2.05,.35][k]});
function hedefBul(){let b=null,bd=9;const fx=-Math.sin(BEN.a),fz=-Math.cos(BEN.a);for(const h of hedefler()){if(h.giz)continue;const dx=h.x-BEN.x,dz=h.z-BEN.z,d=Math.hypot(dx,dz);if(d>h.r)continue;const c=(dx*fx+dz*fz)/(d+.01);if(c<.45&&d>.5)continue;const s=d+(1-c)*2;if(s<bd){bd=s;b=h}}return b}
let dokZ=0;
function dokun(){if(!OYNA||performance.now()<dokZ)return;dokZ=performance.now()+650;const h=HEDEF=hedefBul(),fx=-Math.sin(BEN.a),fz=-Math.cos(BEN.a);elAnim=1;
  if(h&&h.f=='anahtar'){iste({f:'anahtar'});return}if(h&&h.f=='cik'&&!cikOnay){cikOnay=1;orta('Çıkarsan kardeşin içeride kalır.<br>Yine de çıkmak için bir daha bas.',4);setTimeout(()=>cikOnay=0,4500);return}
  if(h&&h.f=='kutu'&&!G.anahtar&&0)return;
  if(h){iste({f:h.f,x:h.x,z:h.z});return}
  // boşluğa ya da eşyaya dokunma
  iste({f:'yanlis',x:BEN.x,z:BEN.z,fx,fz,sah:SAHTE?.g.visible?[SAHTE.g.position.x,SAHTE.g.position.z]:0})}
let cikOnay=0,elAnim=0;
function iste(m){m.t='i';m.p=ben;if(E())yap(m);else AG.yolla(m)}
// ---------- ev sahibi: kurallar
function yap(m){const p=m.p,o=oy(p);if(!G)return;
  if(m.f=='isik'){if(o.tutsak)return;const s=G.isik<=0;G.isik=G.sure;G.kir.kay=1;olay('isik',{x:m.x,z:m.z,s:s?1:0,k:katOf(o.y)});if(!G.dif1&&G.kat==6&&G.kapi){G.dif1=1;sirala([['ner_1',1.5],['ner_2',8.5],['ner_3',17.5]])}yolla();return}
  if(m.f=='kaset0'){G.sahne=1;olay('kaset',{r:'ann_ac',x:-.15,z:4.85,y:.6});yolla();return}
  if(m.f=='kaset'){G.kaset=1;olay('kaset',{r:'ann_k'+G.kat,x:m.x,z:m.z,y:.2});yolla();return}
  if(m.f=='kutu'){G.kutu=1;olay('kutu',{x:m.x,z:m.z});yolla();return}
  if(m.f=='anahtar'){if(p==G.anG)return;G.anahtar=1;olay('anahtar',{});yolla();return}
  if(m.f=='kapi'){if(!G.anahtar){olay('kilit',{p,s:G.kutu});return}G.kapi=1;KOLS={};olay('kapiac',{});yolla();return}
  if(m.f=='vur'){G.vur++;olay('vur13',{});return}
  if(m.f=='kurtar'){if(G.tut<0)return;const q=G.tut;G.tut=-1;olay('kurtul',{p:q});G.isik=Math.max(G.isik,14);G.kir.m=0;G.kir.bek=9;yolla();return}
  if(m.f=='cik'){if(G.son!=1)return;G.son=3;olay('son',{sn:'cik',p});return}
  if(m.f=='yanlis'){const k=katOf(o.y);if(k!=G.kat||G.kat==0)return;
    if(G.kat==2&&m.sah){const y=G.yan.find(y=>y.id=='sahte'&&y.g==p&&!y.ok);const d=(x,z)=>{const dx=x-m.x,dz=z-m.z,l=Math.hypot(dx,dz);return l<1.9&&(dx*m.fx+dz*m.fz)/(l+.01)>.5?l:99};const a=d(...m.sah),b=d(oy(1-p).x,oy(1-p).z);if(y&&a<b&&a<99){bitti(y,p,m.sah[0],m.sah[1]);return}if(y&&b<99&&b<a){olay('hayir',{p,kardes:1});ceza();return}}
    let b=null,bd=9;for(const y of G.yan){if(y.ok||y.id=='sahte')continue;const e=GR.yanlis[y.id].userData.bb,X=m.x+m.fx*.75,Z=m.z+m.fz*.75,dx=X-kis(X,e[0],e[3]),dz=Z-kis(Z,e[2],e[5]),d=Math.hypot(dx,dz);if(d<.72&&d<bd){bd=d;b=y}}
    if(b){if(b.g==p){olay('sen',{p});return}const e=GR.yanlis[b.id].userData.bb;bitti(b,p,(e[0]+e[3])/2,(e[2]+e[5])/2);return}
    if(G.kat==6&&!G.kapi)return;olay('hayir',{p});ceza()}}
function bitti(y,p,x,z){y.ok=1;olay('buldu',{id:y.id,p,x,z});if(G.yan.every(y=>y.ok)){G.acik=1;setTimeout(()=>{olay('acildi',{});yolla()},2600)}yolla()}
function ceza(){G.hata++;if(G.isik>0)G.isik=Math.max(.6,G.isik-9);if(G.hata%2==0)olay('dif',{r:sec(['ner_y1','ner_y2','ner_y3'])});yolla()}
const SIRA=[];function sirala(l){for(const[r,t]of l)SIRA.push({r,t:T0+t,k:G.kat})}
const yolla=()=>AG.yolla({t:'g',g:G});
// yol bulma: kaba ızgara
let IZG=null,IZA='';const GN=54,ix=x=>kis(Math.floor((x+8.6)/.3),0,GN-1),iz_=z=>kis(Math.floor((z+4.8)/.3),0,GN-1);
function izgara(){const an=G.kat+'|'+JSON.stringify(kd());if(an==IZA)return IZG;IZA=an;const c=kolAl(G.kat,0);IZG=new Uint8Array(GN*GN);for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){const x=-8.45+i*.3,z=-4.65+j*.3;let o=1;if(z<2.4&&(Math.abs(x)>6.95||z<0&&Math.abs(x)>1.5&&!(x>-5.8&&x<-3.5&&z>-2.3)))o=0;if(z<0&&Math.abs(x)<1.6)o=z>-.3?1:0;if(z>2.4&&!kd().d)o=0;if(o)for(const b of c)if(x>b[0]-.2&&x<b[2]+.2&&z>b[1]-.2&&z<b[3]+.2){o=0;break}IZG[j*GN+i]=o}return IZG}
function yol(a,b){const g=izgara(),s=iz_(a.z)*GN+ix(a.x),h=iz_(b.z)*GN+ix(b.x);if(s==h)return b;const D=new Int32Array(GN*GN).fill(-1),q=[h];D[h]=h;for(let n=0;n<q.length;n++){const c=q[n];if(c==s)break;for(const d of[1,-1,GN,-GN,GN+1,GN-1,-GN+1,-GN-1]){const e=c+d;if(e<0||e>=GN*GN||D[e]>=0||!g[e]&&e!=s)continue;D[e]=c;q.push(e)}}let c=s;if(D[s]<0)return null;for(let n=0;n<2&&c!=h;n++)c=D[c];return{x:-8.45+c%GN*.3,z:-4.65+(c/GN|0)*.3}}
let elele=false;
function evSim(dt){if(!G||!G.faz)return;G.t+=dt;const once=G.isik;if(G.isik>0){G.isik-=dt;if(G.isik<=0){G.isik=0;G.kar=0;olay('sondu',{});yolla()}}else G.kar=(G.kar||0)+dt;
  for(let i=SIRA.length;i--;)if(T0>SIRA[i].t){const s=SIRA.splice(i,1)[0];if(s.k==G.kat)olay('dif',{r:s.r})}
  const A=[BEN,KAR];for(const p of A)p.k=katOf(p.y);
  // aşağı inme
  if(G.acik&&G.kat>0&&(BEN.k==G.kat-1||KAR.k==G.kat-1)&&!BEN.tutsak&&!KAR.tutsak){katKur(G.kat-1);KOLS={};const k=G.kat;olay('kat',{k});const R={5:[],4:[['ner_k4',4]],3:[['ner_k3',4]],2:[['ner_k2',4]],1:[['ner_k1',4]],0:[['ner_k0',6]]}[k];sirala(R);G.isik=Math.max(G.isik,G.sure);yolla();return}
  if(G.kat==0){finalSim(dt);kirSim(dt);return}
  if(G.kat==6&&!G.kapi)return;
  // gerilim yönetmeni
  G.olay-=dt;if(G.olay<0){G.olay=rnd(11,21)-(6-G.kat);yonet()}
  kirSim(dt)}
function yonet(){const k=G.kat,q=Math.random()*2|0,p=oy(q),L=['kapi','fisilti','titre','asansor','ayak','cocuk','kopya'];if(k<=5)L.push('golge','kol','kapi');if(k<=4)L.push('zil','golge','bas','kopya');if(k<=2)L.push('bas','ayak','golge');if(k==6)L.splice(3,1);let n=sec(L);if(n==G.sonO)n=sec(L);G.sonO=n;const ar=2.4+Math.random()*2;
  const x=p.x+Math.sin(p.a)*ar,z=kis(p.z+Math.cos(p.a)*ar,-4,G.kat==3?10:2.3);
  if(n=='kapi')olay('kapivur',{x:sec([-4,4]),s:Math.random()*2|0});else if(n=='zil'){const x=sec([-4,4]);olay('zil',{x});sirala([]);setTimeout(()=>G&&G.kat==k&&olay('fis',{r:'kir_6',x,z:2.7,p:-1,duvar:1}),3200)}
  else if(n=='fisilti')olay('fis',{r:sec(k<=2?['kir_2','kir_3','kir_5','kir_4']:['kir_3','kir_5','coc_1']),p:q,x,z});else if(n=='cocuk')olay('fis',{r:sec(['coc_3','coc_4','gul']),p:-1,x:sec([-1,1]),z:-4.2,y:sec([1.5,-1.5])});
  else if(n=='golge')olay('golge',{p:q});else if(n=='kopya')olay('kopya',{p:q,x,z});else if(n=='bas')olay('bas',{p:q});else if(n=='ayak')olay('ayak',{p:q});else olay(n,{x:sec([-4,4])})}
function kirSim(dt){const K=G.kir,k=G.kat,aktif=(k<=5&&k>0&&(G.isik<=0||k==1))||(k==0&&G.son==2);if(!aktif){if(K.m){K.m=0;yolla()}return}
  const ACT=[0,1].filter(i=>!oy(i).tutsak&&katOf(oy(i).y)==k);
  for(const i of[0,1]){const p=oy(i);p.sesT=(p.hiz>.45&&!(p.elele))?0:(p.sesT??9)+dt}
  if(k==1&&K.m&&K.m!=3&&(K.tur=(K.tur||0)+dt)>14){K.tur=0;K.m=0;K.bek=10;return}
  if(K.bek>0){K.bek-=dt;return}
  if(!K.m){if(k!=1&&k!=0&&G.kar<(k==5?3.4:2.4))return;if(!ACT.length)return;const Y=[[-6.3,1.2],[6.2,1.2],[0,-.1],...(k==3?[[-4,8.4],[1.6,6],[-6.4,3]]:[[-4.6,-1.3]])].filter(([x,z])=>ACT.every(i=>Math.hypot(oy(i).x-x,oy(i).z-z)>3.4));if(!Y.length)return;const y=sec(Y);K.m=1;K.x=y[0];K.z=y[1];K.y=k*H;K.h=null;K.t=0;K.dn=0;olay('kirgel',{x:K.x,z:K.z});return}
  K.t+=dt;const hiz=(k==1?1.05:1.35)+(5-k)*.07;
  // hedef: son ses
  let en=null,ed=99;for(const i of ACT){const p=oy(i);if(p.sesT<.4){const d=uzak(p,K);if(d<ed){ed=d;en=p}}}if(k==0&&ACT.length){en={x:(BEN.x+KAR.x)/2,z:(BEN.z+KAR.z)/2}}
  if(en){K.h={x:en.x,z:en.z};K.m=K.m==3?3:1}
  if(K.m==3){K.dn-=dt;for(const i of ACT){const p=oy(i);if(uzak(p,K)<1.5&&p.sesT<.15&&!p.elele){yakala(i);return}}if(K.dn<=0){K.m=1;K.h={x:rnd(-6,6),z:1.2};K.bek=k==1?1:0;K.yok=2.5}return}
  if(!K.h||Math.hypot(K.h.x-K.x,K.h.z-K.z)<.35){K.dol=(K.dol||0)-dt;if(K.dol<=0){K.dol=rnd(1,3);K.h=k==3&&Math.random()<.7?sec([{x:-4,z:5},{x:-1,z:6},{x:-4,z:8.4},{x:-6,z:3.2}]):{x:rnd(-6.2,6.2),z:rnd(.5,1.9)}}}
  if(K.h){K.yn=(K.yn||0)-dt;if(K.yn<=0||!K.w){K.yn=.25;K.w=yol(K,K.h)}const w=K.w;if(w){const dx=w.x-K.x,dz=w.z-K.z,l=Math.hypot(dx,dz);if(l>.05){const v=Math.min(l,hiz*(en?1.15:.6)*dt);K.x+=dx/l*v;K.z+=dz/l*v;K.a=Math.atan2(dx,dz);K.v=v/dt}}else K.h=null}
  if(K.yok>0){K.yok-=dt;return}
  for(const i of ACT){const p=oy(i),d=uzak(p,K);if(d<1.05){if(p.sesT<.35&&!p.elele){yakala(i);return}K.m=3;K.dn=k==0?99:3.6+Math.random()*2;K.v=0;K.a=Math.atan2(p.x-K.x,p.z-K.z);olay('kokla',{p:i,e:p.elele?1:0});return}}}
function yakala(i){const o=1-i;G.kir.m=0;G.kir.bek=7;if(G.kat==0){return}if(G.tut==o){olay('yakala',{p:i,iki:1});G.tut=-1;for(const y of G.yan)y.ok=0;G.acik=0;setTimeout(()=>{G.isik=G.sure;olay('bastan',{});yolla()},4200)}else{G.tut=i;olay('yakala',{p:i});G.isik=Math.max(G.isik,10)}yolla()}
function finalSim(dt){const iki=katOf(BEN.y)==0&&katOf(KAR.y)==0;if(!G.son){if(iki&&G.t>17){G.son=1;olay('kapi0',{});yolla()}return}
  if(G.son==1){if(elele){G.son=2;G.bag=0;G.isik=0;G.kar=9;olay('sondu',{});G.kir.m=1;G.kir.x=BEN.x<0?6:-6;G.kir.z=1.2;G.kir.bek=0;yolla()}}
  else if(G.son==2){if(elele)G.bag+=dt;else{G.bag=Math.max(0,G.bag-dt*2);G.ayr=(G.ayr||0)+dt;if(G.ayr>5){G.ayr=0;G.son=1;G.isik=12;G.kir.m=0;olay('ayrildi',{});yolla();return}}if(elele)G.ayr=0;
    for(const[t,n,o]of[[3,'fis',{r:'coc_1',x:-1,z:-2,y:-1}],[7,'fis',{r:'kir_4',p:0}],[10,'fis',{r:'kir_1',p:1}],[13.5,'fis',{r:'kir_2',p:-1}],[17,'fis',{r:'coc_2',x:0,z:-2,y:-1}],[20.5,'fis',{r:'kir_1',p:-1}]])if(G.bag>t&&(G.sn||0)<t){G.sn=t;olay(n,{x:G.kir.x,z:G.kir.z,...o})}
    if(G.bag>25){G.son=4;G.kir.m=0;olay('son',{sn:'iyi'});yolla()}}}
// ---------- olaylar (iki telefonda da)
let FL=0,TIT=0,KORKU=0,SOGU=0,ALT=0,BAS=0,ORT=0,KILIT=0,ASK=0;const ZM=[];const sonra=(t,f)=>ZM.push([T0+t,f]);
function altyazi(s,k,t){const e=$('#alt');e.innerHTML=(k?`<i>${k}:</i> `:'')+s;e.style.opacity=1;ALT=T0+t}
function orta(s,t=3){const e=$('#orta');e.innerHTML=s;e.style.opacity=1;ORT=T0+t}
const difY=()=>[2.05,katOf(BEN.y)*H+1.45,2.35];
function konus(r,o={}){const k=r.slice(0,3),s=REP[r],t=Math.max(2.4,s.length*.085);if(k=='ner'){const[x,y,z]=difY();ses('diafon',{x,y,z,v:.55,ref:3});ses(r,{rep:1,filtre:'diafon',x,y,z,v:1.6,ref:4,gec:.5});PAR.difT=T0+t+1;sonra(.5,()=>altyazi(s,'Diafon',t+1.2))}else if(k=='ann'){ses(r,{rep:1,filtre:'kaset',x:o.x,y:o.y,z:o.z,v:1.5,ref:3,gec:1.1});ses('l_cizirti',{x:o.x,y:o.y,z:o.z,v:.16,dongu:1,uz:t+3});sonra(1.1,()=>altyazi(s,'Anneannem',t+1.5))}
  else{ses(r,{rep:1,filtre:k=='kir'&&!o.duvar?'fisilti':o.duvar?'duvar':undefined,kes:900,hiz:k=='kir'?.86:1,x:o.x,y:o.y,z:o.z,v:k=='kir'?1.5:1,ref:1.6});if(!o.sessiz)altyazi(s,'',t)}}
function vurus(v=1){ses('gong',{v:.5*v,hiz:.42,yan:.5});alcal(.7*v);if(navigator.vibrate)try{navigator.vibrate([40,30,120])}catch{}}
function olayAl(m){const k=G?.kat||0,Y=k*H,b=m.p==ben||m.p===-1||m.p===undefined;
  switch(m.n){
  case'isik':ses('dugme',{x:m.x,y:(m.k??k)*H+1.2,z:m.z,v:1,ref:2});if(m.s){FL=.5;KORKU=Math.max(0,KORKU-.4)}break;
  case'sondu':ses('dugme',{x:-2.6,y:Y+1.2,z:0,v:1.1,hiz:.72,ref:3});ses('kahir',{v:.0});if(k<6)alcal(.5,2.2);KORKU=Math.min(1,KORKU+.25);break;
  case'kaset':ses('kasakoy',{x:m.x,y:Y+(m.y||.3),z:m.z,v:.9});konus(m.r,{x:m.x,y:Y+(m.y||.3),z:m.z});break;
  case'kutu':ses('kilit',{x:m.x,y:Y+.5,z:m.z,v:.8});orta('Sandığı aldınız.',2.5);sonra(3,()=>orta('Dış kapı kilitli.<br>Anahtarı biriniz görür, öteki alır.',5));break;
  case'anahtar':ses('kilit',{v:.6,hiz:1.3});orta('Anahtar sizde.',2.5);break;
  case'kilit':if(b){ses('kilit',{v:.7});ses('vur2',{v:.4});orta(m.s?'Kapı kilitli. Anahtar lazım.':'Önce sandığı alın.',2.5)}break;
  case'kapiac':KOLS={};ses('kilit',{x:-4,y:Y+1,z:2.6,v:.8});ses('gicir2',{x:-4,y:Y+1,z:2.6,v:1.2,ref:2,gec:.7});sonra(1.5,()=>orta('Merdiven karanlık.<br>Turuncu düğmeye basın.',4));break;
  case'dif':konus(m.r);break;
  case'buldu':{const g=GR.yanlis[m.id];ses('kemik',{x:m.x,y:Y+1,z:m.z,v:1.3,ref:2});vurus(m.p==ben?1:.6);if(m.p==ben&&g){BUL={id:m.id,t:.42};SOGU=1;KORKU=Math.min(1,KORKU+.3);if(m.id=='kadin'||m.id=='adam'||m.id[0]=='f'&&['fadam','fkadin'].includes(m.id)||m.id=='comelen')ses('ciglik',{x:m.x,y:Y+1.5,z:m.z,v:.5,hiz:.6})}sonra(1.4,()=>{if(G.yan.some(y=>!y.ok))orta('Biri daha var.',2)});break}
  case'acildi':orta('Merdiven açıldı. Aşağı inin.',3.5);ses('gurul',{v:.8,hiz:.8,yan:.6});ses('demir',{x:0,y:Y-1.5,z:-3.5,v:.7,ref:3});if(k<6&&Math.random()<.8)sonra(3.6,()=>konus(sec(['ner_d1','ner_d2','ner_d3'])));break;
  case'sen':if(b)orta('Sen görüyorsun. Ona kardeşin dokunmalı.',2.6);break;
  case'hayir':if(b){orta(m.kardes?'Bu gerçek kardeşin.':'Burada bir şey yok.',2);ses('vur2',{v:.5,hiz:.6});SOGU=.5}break;
  case'kat':KOLS={};orta(k==0?'Zemin kat':'Kat '+k,3);ses('gurul',{v:.5,hiz:.7});if(k==5)sonra(4,()=>orta('Işık sönerse kıpırdama.<br>Yan yanaysanız ELİNİ TUT.',5));if(k==2)sonra(9,()=>orta('Kardeşin iki tane.<br>Gerçek olan el sallayabilir.',5));if(k==1)sonra(9,()=>orta(G.kor==ben?'Sen karanlıktasın. Onu yalnız sen görüyorsun. Kardeşini uyar.':'Kiracı’yı göremezsin. “Dur” derse kıpırdama.',6));if(k==0){ses('demir',{x:6.9,y:1,z:1.2,v:1})}break;
  case'kirgel':ses('l_nefes2',{x:m.x,y:Y+1.8,z:m.z,v:.01});if(k!=1)ses('gicir',{x:m.x,y:Y+1,z:m.z,v:.5,hiz:.55,ref:2});break;
  case'kokla':if(m.p==ben||m.e){KORKU=1;ses('kahir',{x:G.kir.x,y:Y+1.7,z:G.kir.z,v:1.6,hiz:.55,ref:1.2});if(m.e&&k)sonra(1.5,()=>konus(sec(['kir_1','kir_4']),{x:G.kir.x,y:Y+1.7,z:G.kir.z}))}break;
  case'yakala':if(b){KILIT=T0+99;YAK=1.25;YAKI=m.iki;ses('ciglik',{v:1.2,hiz:.52});ses('keman',{v:.35,hiz:.5,uz:1.3});ses('kemik2',{v:1.2,gec:.9});vurus(1.3)}else{ses('ciglik',{x:oy(m.p).x,y:Y+1.5,z:oy(m.p).z,v:1.2,hiz:.8,ref:3});ses('kapan2',{x:6.9,y:Y+1,z:1.2,v:1.4,gec:1.2,ref:3});if(!m.iki)sonra(2.4,()=>{orta('Kardeşini 13 numaraya aldı.<br>Koridorun sonundaki kapıyı aç.',5)})}break;
  case'vur13':ses('vur',{x:BEN.tutsak?-3:6.95,y:BEN.tutsak?TUTY+1:Y+1.1,z:BEN.tutsak?8.35:1.2,v:1.3,ref:2.6});break;
  case'kurtul':ses('gicir2',{x:6.9,y:Y+1,z:1.2,v:1.2,ref:2});if(b){tutsakBirak();orta('Kardeşin seni çıkardı.',3)}else orta('Onu çıkardın. Elini bırakma.',3);break;
  case'bastan':tutsakBirak();YAK=0;KILIT=0;BEN.x=ben?-5.2:-4.6;BEN.z=1.2;BEN.y=G.kat*H;if(G.kat==1||G.kat<6)BEN.a=-Math.PI/2;PERDE(0);orta('Kat baştan.',3);break;
  case'kapivur':ses(m.s?'vur':'vur2',{x:m.x,y:Y+1.1,z:2.55,v:1.2,ref:2,filtre:'duvar',kes:1400});KOLT={x:m.x,t:1.2};break;
  case'zil':ses('zil',{x:m.x,y:Y+1.3,z:2.6,v:.7,ref:2.4});break;
  case'fis':if(b){const x=m.x??BEN.x+Math.sin(BEN.a)*.7,z=m.z??BEN.z+Math.cos(BEN.a)*.7,y=Y+(m.y??1.55);if(m.r=='gul')ses('cocuk',{x,y,z,v:.6,hiz:.82,ref:2.4});else konus(m.r,{x,y,z,duvar:m.duvar})}break;
  case'titre':TIT=1.5;ses('ampulkir',{x:-3.4,y:Y+2.5,z:1.2,v:.25});break;
  case'asansor':ASK=9;ses('asansor',{x:2.9,y:Y+1.2,z:-.9,v:1,ref:2.6,uz:12});break;
  case'ayak':if(b){const a=BEN.a;for(let i=0;i<6;i++)ses('adim'+(i%7),{x:BEN.x+Math.sin(a)*(4.4-i*.62),y:Y,z:BEN.z+Math.cos(a)*(1.2-i*.1),v:1.1,hiz:.8,gec:i*.52,ref:1.6})}break;
  case'golge':if(b)GOL=1;break;
  case'bas':if(b)BASD=7;break;
  case'kol':KOLT={x:m.x,t:2,kol:1};for(let i=0;i<4;i++)ses('kilit',{x:m.x,y:Y+1,z:2.5,v:.6,hiz:1.4,bas:.1+i*.2,uz:.32,gec:i*.42});break;
  case'kopya':if(b&&!kopyaCal(m.x,Y+1.5,m.z))olayAl({n:'fis',p:ben,r:'kir_2',x:m.x,z:m.z});break;
  case'kapi0':ses('demir',{x:6.9,y:1,z:1.2,v:1.3,ref:3});orta('Kapı açıldı. Ama yalnızca biriniz çıkabilir.',4.5);sonra(5,()=>orta('Ya biriniz çıkar…<br>ya da el ele tutuşup beklersiniz.',6));break;
  case'ayrildi':orta('Elini bıraktın.',3);vurus(.8);break;
  case'son':bitir(m);break;
  case'dolu':break}}
let GOL=0,BASD=0,BUL=null,YAK=0,YAKI=0,KOLT=null;const TUTY=60;
function tutsakAl(){BEN.tutsak=1;BEN.x=-1.1;BEN.z=8.6;BEN.y=TUTY;BEN.a=Math.PI;orta('13 numara.<br>Kapıya vur. Kardeşin seni duyabilir.',5);ses('l_fisilti',{v:.4,gir:3,uz:30,filtre:'fisilti'})}
function tutsakBirak(){if(!BEN.tutsak&&!YAK)return;BEN.tutsak=0;YAK=0;KILIT=0;BEN.x=6.1;BEN.z=1.2;BEN.y=G.kat*H;BEN.a=Math.PI/2;PERDE(0)}
const PERDE=(v,t=.6)=>{const p=$('#perde');p.style.transition=`opacity ${t}s`;p.style.opacity=v};
function bitir(m){if(BITTI)return;BITTI=1;const iyi=m.sn=='iyi',ciktim=m.p==ben,K=KAR.ad;
  const Y=(L,son)=>{const e=$('#yz');e.style.display='flex';let i=0;const f=()=>{if(i<L.length){e.innerHTML='<p>'+L[i++]+'</p>';setTimeout(f,4600)}else{e.style.display='none';son()}};f()};
  const kart=(b,s)=>{OYNA=false;$('#hud').classList.remove('ac');const e=$('#bitis');e.innerHTML=`<h1>${b}</h1><p style="max-width:520px">${s}</p><button class="ana" onclick="location.href=location.pathname">Ana ekrana dön</button><small>Üç ayrı son var.</small>`;e.classList.add('ac')};
  if(iyi){ISIKSON=1;ses('l_kalp',{v:.01});const z=()=>konus('coc_5',{x:0,y:1,z:-1.5});sonra(1,z);sonra(4.5,()=>konus('coc_6',{x:BEN.x+.5,y:1,z:BEN.z}));muzik('son',.6);sonra(8,()=>{PERDE(1,3)});setTimeout(()=>Y(['Sabah oldu. Diafon bir daha çalmadı.','Zilde iki isim yan yana duruyordu:<br><i>Müzeyyen &amp; Nermin</i>'],()=>kart('Bırakmadınız',`${BEN.ad} ve ${K}, 2 numaranın ışığı ilk kez söndü.`)),12500)}
  else if(ciktim){PERDE(1,1);ses('demir',{v:1});setTimeout(()=>Y(['Kapı arkandan kapandı.','Sokak bomboş. Dönüp baktın.<br>Zilde yeni bir isim vardı:',`<b style="color:#ffb36b">${K}</b>`],()=>kart('Çıktın',`${K} hâlâ içeride. Diafondan seni arıyor.`)),1500)}
  else{ses('demir',{x:6.9,y:1,z:1.2,v:1.4});ses('kapan',{x:6.9,y:1,z:1.2,v:1.2,gec:.8});G.isik=0;orta(K+' gitti.',4);sonra(4.5,()=>konus('kir_4',{x:BEN.x+Math.sin(BEN.a),y:1.6,z:BEN.z+Math.cos(BEN.a)}));sonra(8.5,()=>PERDE(1,.1));setTimeout(()=>Y(['Uzun zaman geçti.','Merdivenden sesler geliyor. İki kişi iniyor.','Diafonun düğmesine bastın.<br>“Alo? Kim var orada?”'],()=>kart('Kaldın',`Artık 2 numarada ${BEN.ad} oturuyor.`)),10500)}}
let BITTI=0,ISIKSON=0;
// ---------- ağ
AG.al=m=>{if(!m)return;switch(m.t){
  case'p':{const h=KAR;h.hx=m.x;h.hy=m.y;h.hz=m.z;h.a2=m.a;h.b=m.b;h.fen=m.f;h.el=m.e;h.hiz=m.v;h.tutsak=m.u;h.son=T0;if(h.ilk===undefined||Math.abs(m.y-h.y)>1.3||Math.hypot(m.x-h.x,m.z-h.z)>3){h.x=m.x;h.y=m.y;h.z=m.z;h.a=m.a;h.ilk=1}break}
  case'g':{const o=G;G=m.g;G.is0=T0;if(!o||o.kat!=G.kat||o.kapi!=G.kapi)KOLS={};break}
  case'o':if(G)olayAl(m);break;case'i':if(E())yap(m);break;case'sal':KAR.sal=2.2;break;
  case'kim':KAR.ad=String(m.ad).replace(/[<>&]/g,'').slice(0,12);KAR.kar=KARS.some(k=>k[0]==m.kar)?m.kar:'m07';KAR.hazir=m.hz;lobi();if(!m.c)AG.yolla({t:'kim',ad:BEN.ad,kar:BEN.kar,hz:BEN.hazir,c:1});break;
  case'dolu':hata('Bu odada zaten iki kişi var.');break;case'bas':G=m.g;oyunaGir();break}};
AG.acildi=()=>{AG.yolla({t:'kim',ad:BEN.ad,kar:BEN.kar,hz:BEN.hazir});lobi();if(OYNA){orta('Kardeşin geri geldi.',2.5);if(E())setTimeout(()=>AG.yolla({t:'bas',g:G}),600)}};
AG.koptu=()=>{lobi();if(OYNA&&!BITTI)orta('Kardeşinin bağlantısı koptu.<br>Aynı linkten girerse kaldığınız yerden devam edersiniz.',8)};
AG.hata=t=>{if(t=='unavailable-id'&&E()){KOD=kodYap();AG.kur(KOD,1);lobi();return}DURUM=t=='peer-unavailable'?'Oda bulunamadı. Kardeşin odayı açık tutuyor mu? Yeniden deniyorum…':'Bağlantı kurulamadı ('+t+'). İnterneti kontrol et.';lobi()};
let KOD='',DURUM='';const kodYap=()=>Array.from({length:4},()=>sec('ABCDEFGHKLMNPRSTUVYZ'.split(''))).join('');
function hata(s){$('#hata p').innerHTML=s;$('#hata').classList.add('ac')}
function lobi(){if(OYNA||!KOD)return;const e=$('#lobi');$('#menu').classList.remove('ac');e.classList.add('ac');const b=AG.bagli;e.innerHTML=(b?`<p style="font-size:18px;color:#efe6d2">${BEN.ad} ve ${KAR.ad}</p>`:E()?`<p>Kardeşin bu kodu girsin:</p><div class="k">${KOD}</div>`:`<p>${DURUM||KOD+' odasına bağlanıyor…'}</p>`)+
  `<div class="kural"><span><b>1.</b> Her katta yanlış bir şey var. Onu <b>yalnızca biriniz</b> görür.</span><span><b>2.</b> Gören söyler, <b>görmeyen dokunur</b>. Doğruysa merdiven açılır.</span><span><b>3.</b> Işık sönerse <b>kıpırdama</b>. Kardeşin yanındaysa <b>elini tut</b>.</span></div><div class="d">`+
  (b?`<button class="ana" id="lH">${BEN.hazir?'Kardeşin bekleniyor…':'Hazırım'}</button>`:E()?'<button class="ana" id="lD">Davet linki gönder</button>':'')+`<button id="lM">${AG.mik?'Mikrofon açık':'Ayrı evdeyiz: mikrofonu aç'}</button></div><small>${AG.mik?'Sesin kardeşine gider. Oyun kısa parçaları korku efekti olarak kullanabilir. Hiçbir yere kaydedilmez.':'Aynı odadaysanız mikrofona gerek yok. En iyisi: ikinizde de kulaklık.'}</small>`;
  const h=$('#lH');if(h)h.onclick=()=>{BEN.hazir=1;sesAc();AG.yolla({t:'kim',ad:BEN.ad,kar:BEN.kar,hz:1,c:1});lobi()};const d=$('#lD');if(d)d.onclick=async()=>{const u=location.origin+location.pathname+'?oda='+KOD;try{if(navigator.share){await navigator.share({title:'Elini Bırakma',text:'Işıkları kapat ve gel. Oda kodu: '+KOD,url:u});return}}catch{return}try{await navigator.clipboard.writeText(u);d.textContent='Link kopyalandı'}catch{d.textContent=u}};
  $('#lM').onclick=mik;if(E()&&BEN.hazir&&KAR.hazir&&b){basla();AG.yolla({t:'bas',g:G});oyunaGir()}}
async function mik(){sesAc();try{await AG.mikAc()}catch{DURUM='';alert('Mikrofona izin verilmedi. İstersen telefonla konuşarak oynayın.')}lobi()}
function gir(ev){const ad=$('#ad').value.trim().replace(/[<>&]/g,'')||(ev?'Abi':'Kardeş');BEN.ad=ad;dep.yaz('ad',ad);sesAc();tam();ben=ev?0:1;if(ev)KOD=kodYap();AG.ev=ev;if(window.Peer||location.search.includes('net=bc'))AG.kur(KOD,ev);lobi()}
const kapli=()=>Math.max(innerWidth,innerHeight)>=Math.max(screen.width,screen.height)-4&&Math.min(innerWidth,innerHeight)>=Math.min(screen.width,screen.height)-4;
// uygulama gibi açılmak tam ekran demek değil: üst çubuk hâlâ duruyor olabilir
const tamMi=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||matchMedia('(display-mode: fullscreen)').matches&&(kapli()||tamDn>2);
let tamIs=0,tamDn=0;async function tam(){try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}if(APP)screen.orientation?.lock?.('landscape')?.catch?.(()=>{});if(tamMi()||tamIs)return;tamIs=1;tamDn++;const e=document.documentElement;try{if(e.requestFullscreen)await e.requestFullscreen({navigationUI:'hide'});else e.webkitRequestFullscreen?.()}catch{}tamIs=0;try{await screen.orientation?.lock?.('landscape')}catch{}tamDur()}
function tamDur(){$('#bT').style.display=!fareOK&&!IOS&&!tamMi()?'block':'none';setTimeout(boyut,80);setTimeout(boyut,450)}
document.addEventListener('fullscreenchange',tamDur);document.addEventListener('webkitfullscreenchange',tamDur);
let YUKLE=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();YUKLE=e;$('#bY').style.display='block'});addEventListener('appinstalled',()=>{$('#bY').style.display='none';$('#dur').textContent='Yüklendi. Oyunu ana ekrandaki simgeden aç.'});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ac?.resume();if(OYNA)try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}}});
function oyunaGir(){if(OYNA)return;OYNA=true;$('#lobi').classList.remove('ac');$('#menu').classList.remove('ac');KOLS={};muzik('',0);
  ADAM=new Kisi(KAR.kar);KISILER.push(ADAM);SAHTE=new Kisi(KAR.kar);SAHTE.g.visible=false;KISILER.push(SAHTE);
  BEN.x=ben?-1.5:.7;BEN.z=5.6;BEN.y=G.kat*H;BEN.a=ben?-.7:.5;if(G.kat<6||G.kapi){BEN.x=-5;BEN.z=1.2;BEN.a=-Math.PI/2}BEN.fen=1;
  const isim=[E()?BEN.ad:KAR.ad,E()?KAR.ad:BEN.ad];PAR.isimler=isim;
  const Y=$('#yz');Y.style.display='flex';const L=G.kat==6&&!G.kapi?['Anneannenizin evi yarın boşaltılacak.','Bu gece gelip sandığını almanızı istemişti.<br>Saat 03.07.']:['Merdivendesiniz.'];let i=0;const f=()=>{if(i<L.length){Y.innerHTML='<p>'+L[i++]+'</p>';setTimeout(f,3600)}else{Y.style.display='none';$('#hud').classList.add('ac');PERDE(0,3)}};f()}
// ---------- kare
let SON=0,PZ=0,adimY=0,bob=0,ADK=0,fps=60,kalZ=0;const AK={x:0,y:18,z:0,t:0};
function kare(t){requestAnimationFrame(kare);let dt=Math.min(.05,(t-SON)/1000||.016);SON=t;T0+=dt;U.uT.value=T0%600;for(let i=ZM.length;i--;)if(T0>ZM[i][0])ZM.splice(i,1)[0][1]();
  if(ALT&&T0>ALT){$('#alt').style.opacity=0;ALT=0}if(ORT&&T0>ORT){$('#orta').style.opacity=0;ORT=0}
  fps+=((1/dt)-fps)*.03;if(OYNA&&AYAR.kal==1&&T0>12&&fps<40&&T0>kalZ){kalZ=T0+8;if(KALITE>.55){KALITE-=.15;boyut()}}
  if(OYNA)oyunKare(dt);else vitrin(dt);ciz()}
function vitrin(dt){U.uB.value=(Math.sin(T0*1.3)>-.93?1:.05)*(Math.random()<.02?.3:1);U.uM.value=1;U.uF.value=0;U.uKor.value=0;KAM.position.set(-6.2+Math.sin(T0*.1)*.3,18+1.5,1.35);KAM.rotation.set(-.05,-Math.PI/2+.12+Math.sin(T0*.13)*.05,0);gorunur(6,0,0);PAR.ampul.color.setRGB(U.uB.value,.85*U.uB.value,.6*U.uB.value);for(const h of PAR.ampulH)h.material.opacity=.5*U.uB.value;katKon(6)}
let _kk=-9;function katKon(k){if(_kk==k)return;_kk=k;GR.holS.position.y=k*H;GR.hol.forEach((g,i)=>g.position.y=(k+i-1)*H);PAR.yazi.forEach((m,i)=>{const n=k+i-1;m.position.y=n*H+1.78;m.material.map=(PAR.kt||={})[n]||=katYazi(n<=0?'Z':String(n));m.material.needsUpdate=true});PAR.no.forEach((m,i)=>{m.visible=k>0;m.position.y=k*H+1.94;m.material.map=(PAR.nt||={})[k+'_'+i]||=levha(String(Math.max(1,2*k-1+i)));m.material.needsUpdate=true});PAR.isim.forEach((m,i)=>{m.position.y=k*H+1.3;m.visible=k>0;const s=k==2&&PAR.isimler?PAR.isimler[i]:k==1&&i==1?'N. Aksoy':{6:['M. Aksoy','boş'],5:['Kaya','Demir'],4:['Yıldız','boş'],3:['—','Öztürk'],2:['boş','boş'],1:['Arslan','N. Aksoy']}[k]?.[i]||'';m.material.map=etiket(s);m.material.needsUpdate=true});PAR.dif.position.y=k*H+1.45}
function gorunur(k,dK,tuts){for(let i=0;i<7;i++)GR['d'+i].visible=!tuts&&Math.abs(i-k)<=1;GR.daire.visible=GR.daireS.visible=dK>-99;if(dK>-99){GR.daire.position.y=GR.daireS.position.y=dK*H}}
function oyunKare(dt){if(!G)return;const p=BEN,k=katOf(p.y);
  // hareket
  let mx=JOY.x+(TUS.KeyD?1:0)-(TUS.KeyA?1:0),mz=JOY.y+(TUS.KeyS?1:0)-(TUS.KeyW?1:0),l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l;l=1}if(l<.12)l=mx=mz=0;if(T0<KILIT)l=mx=mz=0;
  const yak=!KAR.tutsak&&!p.tutsak&&Math.abs(KAR.y-p.y)<1&&uzak(KAR,p)<1.95;p.el=elBas?1:0;elele=!!(p.el&&KAR.el&&yak);p.elele=elele;KAR.elele=elele;
  const hz=(elele?1.05:2.25),c=Math.cos(p.a),s=Math.sin(p.a),ox=p.x,oz=p.z,oy_=p.y;p.x+=(mx*c+mz*s)*hz*dt;p.z+=(-mx*s+mz*c)*hz*dt;
  const kk=p.tutsak?20:k;carp(p,kolAl(p.tutsak?20:k,p.tutsak));p.x=kis(p.x,-8.1,6.75);if(p.z<-.3&&Math.abs(ox)<1.62&&!(p.z>-2.35&&p.x<-3))p.x=kis(p.x,-1.37,1.37);p.z=kis(p.z,-4.36,10.7);
  const zy=p.tutsak?TUTY:zemin(p.x,p.z,p.y);p.y+=kis(zy-p.y,-4*dt,4*dt);
  // merdiven döngüsü
  if(!p.tutsak&&T0>KILIT){const K=G.kat,al=K*H-1.5,us=K*H+1.5;if(oy_>al&&p.y<=al+.001&&!G.acik&&p.z<-3.0){}
    if(p.z<-3&&Math.abs(p.y-al)<.02&&p.x>.05&&ox<=.05&&oy_<us){if(!G.acik||K==0){p.y+=H;dongKat++;if(dongKat==1)orta('Yine aynı kat.',2.5);if(K==5||K==6)ses('gurul',{v:.35,hiz:.6})}}
    else if(p.z<-3&&Math.abs(p.y-us)<.02&&p.x<-.05&&ox>=-.05){p.y-=H;ses('gurul',{v:.3,hiz:.6})}}
  p.hiz=Math.hypot(p.x-ox,p.z-oz)/dt;if(p.hiz>9)p.hiz=0;
  // adımlar
  ADK+=p.hiz*dt;const tah=p.tutsak||k==G.kat&&p.z>2.6&&p.x>-4.9;if(ADK>.74){ADK=0;adimY++;ses((tah?'tahta':'adim')+(Math.random()*(tah?5:7)|0),{v:elele?.16:.5,hiz:rnd(.93,1.07),yan:.5});if(!tah&&k<6&&Math.random()<.05)EKS=T0+.42}if(EKS&&T0>EKS){EKS=0;if(p.hiz<.3)ses('adim'+(Math.random()*7|0),{x:p.x+Math.sin(p.a)*2.4,y:p.y,z:p.z+Math.cos(p.a)*1.2,v:.9,hiz:.85})}
  bob+=p.hiz*dt*4.3;
  // kardeş
  const q=KAR;if(q.hx!==undefined){const e=1-Math.exp(-dt*11);q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;q.z+=(q.hz-q.z)*e;q.a+=ac180(q.a2-q.a)*e}if(q.sal>0)q.sal-=dt;if(p.sal>0)p.sal-=dt;
  PZ-=dt;if(PZ<0){PZ=.075;AG.yolla({t:'p',x:+p.x.toFixed(3),y:+p.y.toFixed(3),z:+p.z.toFixed(3),a:+p.a.toFixed(3),b:+p.b.toFixed(2),f:p.fen,e:p.el,v:+p.hiz.toFixed(2),u:p.tutsak})}
  if(E()){evSim(dt);GZ-=dt;if(GZ<0){GZ=.12;const K=G.kir;AG.yolla({t:'k',i:G.isik,m:K.m,x:K.x,z:K.z,a:K.a,v:K.v||0,b:G.bag||0})}}else if(G.isik>0)G.isik=Math.max(.01,G.isik-dt);
  // kasete / hedefe göre düğme
  HEDEF=hedefBul();const bd=$('#bD'),yz=HEDEF?HEDEF.n:'DOKUN';if(bd._y!=yz){bd._y=yz;bd.innerHTML=yz;bd.classList.toggle('oz',!!HEDEF)}const be=$('#bE');be.classList.toggle('on',elele);be.classList.toggle('ca',!elele&&yak&&(G.isik<=0||G.son==1||q.el));$('#bF').classList.toggle('on',!!p.fen);
  gorevYaz();$('#el').style.display=G.son==2?'block':'none';if(G.son==2)$('#el i').style.width=(G.bag||0)/25*100+'%';
  sahneKare(dt,k);sesKare(dt,k)}
let dongKat=0,EKS=0,GZ=0,gY='';
{const a=AG.al;AG.al=m=>{if(m?.t=='k'){if(!G||E())return;G.isik=m.i;G.bag=m.b;const K=G.kir;if(!K.m&&m.m||Math.hypot(K.x-m.x,K.z-m.z)>2.5){K.x=m.x;K.z=m.z}K.m=m.m;K.hx=m.x;K.hz=m.z;K.a=m.a;K.v=m.v;return}a(m)}}
function gorevYaz(){let b=G.kat==0?'Zemin kat':'Kat '+G.kat,s='';const n=G.yan.filter(y=>!y.ok).length;if(BEN.tutsak){b='13 numara';s='Kapıya vur. Kardeşin açmalı.'}else if(G.tut>=0)s='Kardeşin 13 numarada. Koridorun sonundaki kapıyı aç.';
  else if(G.kat==6&&!G.kapi)s=!G.sahne?'Salondaki kaseti dinleyin.':!G.kutu?'Yatak odasındaki sandığı alın.':!G.anahtar?(G.anG==ben?'Anahtarı sen görüyorsun. Kardeşine yerini tarif et.':'Kardeşin anahtarı görüyor. Tarif ettiği yere dokun.'):'Dış kapıyı açın.';
  else if(G.kat==0)s=G.son==0?'':G.son==1?'Biriniz çıksın ya da el ele tutuşun.':'Elini bırakma.';else if(G.acik)s='Merdivenden aşağı inin.';else s=(G.kat==3?'3 numaralı kapı açık. ':'')+'Yanlış olanı bulun. Kalan: '+n;const h=`<b>${b}</b>${s}`;if(h!=gY){gY=h;$('#gorev').innerHTML=h}}
let FB=1;const _f=V3();
function sahneKare(dt,k){const p=BEN,tut=p.tutsak,kor=G.kor==ben&&G.kat==k&&G.kat==1;katKon(tut?G.kat:k);
  const dK=tut?20:k==G.kat&&(k==6||k==3)?k:-99;gorunur(k,dK,tut);GR.holS.visible=!tut;GR.hol.forEach(g=>g.visible=!tut);PAR.yazi.forEach(m=>m.visible=!tut);PAR.dif.visible=!tut;
  // ışık
  let h=G.isik>0&&!kor?1:0;if(h&&G.isik<4)h=Math.sin(T0*31)*Math.sin(T0*17)>-.2?1:.35;if(TIT>0){TIT-=dt;h*=Math.random()<.45?.12:1}if(ISIKSON)h=1.25;FB+=(h-FB)*Math.min(1,dt*(h>FB?16:9));const b=FB;U.uB.value=b;U.uM.value=kor?1.1:tut?.55:ISIKSON?Math.min(3.2,U.uM.value+dt*.5):G.kat==0&&G.son?1.5:.85;U.uL.value=dK==6&&!G.kapi?.9+.06*Math.sin(T0*9)*Math.sin(T0*5.3):dK==6?.35*(Math.random()<.02?.2:1):0;U.uKor.value=kor?1:0;U.uSis.value=.05+(1-b)*.06;
  PAR.ampul.color.setRGB(b,.85*b,.62*b);for(const s of PAR.ampulH)s.material.opacity=.5*b;PAR.lam.color.setRGB(U.uL.value,.82*U.uL.value,.55*U.uL.value);for(const s of PAR.lamH)s.material.opacity=.45*U.uL.value;const du=.65+.35*Math.sin(T0*3);PAR.dugme.color.setRGB(1*du,.42*du,.08*du);for(const s of PAR.dugmeH)s.material.opacity=(b<.3?.85:.25)*du;PAR.difisik.color.setRGB(PAR.difT>T0?1:.12,0,0);
  if(ASK>0){ASK-=dt;const y=Math.sin(kis((9-ASK)/9,0,1)*Math.PI);PAR.asCam.color.setRGB(y*.95,y*.74,y*.42);PAR.asG=y>.86&&ASK>4.2}else PAR.asCam.color.setHex(0x050607);
  // yanlışlar
  for(const id in GR.yanlis)if(id!='kapi13')GR.yanlis[id].visible=false;GR.yan.position.y=G.kat*H;GR.yanlis.kapi13.parent.visible=G.tut>=0&&!tut&&G.kat>0;if(PAR.tvg)for(const g of PAR.tvg)g.visible=false;
  for(const y of G.yan){if(y.id=='sahte')continue;const o=GR.yanlis[y.id];const g=!tut&&(y.g==ben&&!y.ok||BUL&&BUL.id==y.id);o.visible=g;if(!g)continue;if(kor!=o.kr){o.kr=kor;o.traverse(q=>{if(q.isMesh&&q.material.uniforms){q.material=q._o||(q._o=q.material,q.material);if(kor){const u=q._o;q.material=q._k||(q._k=u.clone(),q._k.uniforms={...u.uniforms,uIsik:{value:.09}},q._k)}}})}if(y.id=='sallanan'||y.id=='fsallanan')o.rotation.x=Math.sin(T0*1.9)*.13;if(y.id=='htv'||y.id=='ftv'){const t=(PAR.tvs||={})[y.id]||=((PAR.tvg||=[]).push(PAR.tvs[y.id]=y.id=='htv'?PAR.tvEk(o,.40,.31,0,.29,.33):PAR.tvEk(o,.34,.26,-.05,.22,.26)),PAR.tvs[y.id]);t.visible=true}if((y.id=='mumlar'||y.id=='fmum')&&!o.hl){o.hl=[-.33,.02,.43].map((x,i)=>{const s=PAR.hl(0xff9a3a,.7/o.scale.x,.8);s.position.set(x/o.scale.x,[.62,.84,.5][i]/o.scale.x,0);o.add(s);return s})}if(o.hl)for(const s of o.hl)s.material.opacity=.55+.3*Math.random();
    // insan şekilleri, sen bakmayınca biraz döner
    if(['kadin','adam','comelen','fkadin','fadam','fcomelen'].includes(y.id)){const u=o.userData,dx=u.x-p.x,dz=u.z-p.z,d=Math.hypot(dx,dz),c=(dx*-Math.sin(p.a)+dz*-Math.cos(p.a))/d;if(c<.35&&d<5){o.dn=o.dn??o.rotation.y;const he=Math.atan2(-dx,-dz);o.rotation.y+=kis(ac180(he-o.rotation.y),-dt*.35,dt*.35)}}}
  if(BUL&&(BUL.t-=dt)<0)BUL=null;
  // kapılar
  for(const d of GR.kapiB){const ac_=(G.kat==6&&G.kapi||G.kat==3)&&Math.abs(d.parent.position.y-G.kat*H)<.1;d.userData.h=ac_?-1.75:0;d.userData.a+=(d.userData.h-d.userData.a)*Math.min(1,dt*2.2);d.rotation.y=d.userData.ry+d.userData.a}
  {const d=GR.kapiY;d.rotation.y=d.userData.ry+(tut?0:-1.5)}
  // kaset, anahtar, zemin kapısı
  MALZ();const ks=PAR.kasetM;ks.visible=!tut&&!G.kaset&&k==G.kat;if(ks.visible){const y=KASETY(k);ks.position.set(y.x,k*H+.02,y.z);ks.children[1].material.opacity=.35+.25*Math.sin(T0*4)}
  const an=PAR.anahtar;an.visible=k==6&&G.kutu&&!G.anahtar&&G.anG==ben;if(an.visible){const a=ANAHTAR[G.anY];an.position.set(a[0],18+a[1]+.06,a[2]);an.rotation.y=T0;}
  PAR.dkapi.visible=k==0&&!tut;if(PAR.dkapi.visible){PAR.dA=(PAR.dA||0)+(((G.son>=1?1:0)-(PAR.dA||0))*Math.min(1,dt*1.5));PAR.dkapi.children[0].rotation.y=-Math.PI/2-PAR.dA*1.15;PAR.dkapi.children[1].material.opacity=Math.min(1,PAR.dA*3)}
  // kamera
  let kx=0,ky=0;const el=elAnim>0?(elAnim-=dt*2.2):0;KAM.position.set(p.x,p.y+1.62+Math.sin(bob*2)*.018,p.z);KAM.rotation.set(p.b+Math.sin(T0*.7)*.004,p.a+Math.sin(T0*.53)*.004,Math.sin(bob)*.006);
  if(YAK>0){YAK-=dt;KIRg(p,YAK);if(YAK<=0){PERDE(1,.05);if(YAKI){}else sonra(1.6,()=>{tutsakAl();YAK=0;KILIT=0;PERDE(0,2)})}}
  // fener
  const f=p.fen&&!kor?1:0,tt=G.kir.m&&uzak(G.kir,p)<3.2&&k==G.kat?(Math.random()<.3?.4:.85):1;U.uF.value+=((f*(tut?2.0:3.1-1.9*FB)*tt)-U.uF.value)*.4;_f.set(.16,-.2,-.05).applyEuler(KAM.rotation).add(KAM.position);U.uFp.value.copy(_f);AK.d=(AK.d||V3());_f.set(Math.sin(T0*1.1)*.012+.0,-.04+Math.sin(bob*2)*.012,-1).applyEuler(KAM.rotation).normalize();AK.d.lerp(_f,Math.min(1,dt*14)).normalize();U.uFd.value.copy(AK.d);
  // kardeş
  const q=KAR,A=ADAM,gor=!q.tutsak&&!tut&&Math.abs(q.y-p.y)<4&&AG.bagli&&q.hx!==undefined;A.g.visible=gor;if(gor){A.g.position.set(q.x,q.y,q.z);A.g.rotation.y=q.a+Math.PI;const v=q.hiz;A.oyna(q.sal>0?'el':v>.35?'yuru':'bosta',v>.35?v/1.05:1);let hy=kis(-q.b*.6,-.5,.5),hz=0;if(BASD>0){BASD-=dt;hz=Math.PI*.92}A.ek={Head:[hy,hz],...(q.el?{'R UpperArm':[-.7,0,0]}:{})};A.isikAl();A.guncelle(dt)}
  U.uF2.value=gor&&q.fen?2.1-1.4*FB:0;if(gor){U.uF2p.value.set(q.x-Math.sin(q.a)*.35,q.y+1.35,q.z-Math.cos(q.a)*.35);U.uF2d.value.set(-Math.sin(q.a)*Math.cos(q.b),Math.sin(q.b)-.04,-Math.cos(q.a)*Math.cos(q.b)).normalize()}
  // sahte kardeş: 4 saniye geriden gelir
  if(G.kat==2&&k==2&&gor){IZ.push([T0,q.x,q.y,q.z,q.a,q.hiz]);while(IZ.length&&IZ[0][0]<T0-9)IZ.shift()}else IZ.length=0;const sh=G.yan.find(y=>y.id=='sahte'&&y.g==ben&&!y.ok),S=SAHTE;S.g.visible=!!sh&&k==2&&!tut;if(S.g.visible){const r=IZ.find(r=>r[0]>T0-4.2);let x=S.sx??-5.6,z=S.sz??1.7,a=S.sa??0,v=0;if(r&&Math.hypot(r[1]-q.x,r[3]-q.z)>1){const e=Math.min(1,dt*3);v=Math.hypot(r[1]-x,r[3]-z)>.1?1:0;const dx=r[1]-x,dz=r[3]-z,l=Math.hypot(dx,dz),m=Math.min(l,1.9*dt);if(l>.05&&Math.abs(r[2]-6)<.2){x+=dx/l*m;z+=dz/l*m;a+=ac180(Math.atan2(-dx,-dz)-a)*e}}else a+=ac180(Math.atan2(-(p.x-x),-(p.z-z))-a)*Math.min(1,dt*2);S.sx=x;S.sz=z;S.sa=a;S.g.position.set(x,6,z);S.g.rotation.y=a+Math.PI;S.oyna(v?'yuru':'bosta',1.3);S.ek={Head:[0,v?0:Math.sin(T0*.4)*.25]};S.isikAl();S.guncelle(dt)}
  kirKare(dt,k,kor,tut);golgeKare(dt,k);
  // ekran efektleri
  const K=G.kir,yk=K.m&&k==G.kat&&(G.kat!=1||kor)?kis(1-uzak(K,p)/5,0,1):0;KORKU+=((G.isik<=0&&k<6?.25:0)+yk*.7-KORKU)*dt*.8;KORKU=kis(KORKU,0,1);SOGU=Math.max(0,SOGU-dt*.5);const u=POST.material.uniforms;u.uKor.value=YAK>0?.45:KORKU;u.uSogu.value=SOGU;u.uBoz.value=YAK>0?.07+.5*(Math.random()<.08?1:0):yk>.7?(yk-.7)*.35:0;FL=Math.max(0,FL-dt*3);u.uRen.value.set(1+FL*.25,1+FL*.2,1+FL*.12);if(ISIKSON)u.uFlas.value=Math.min(.5,u.uFlas.value+dt*.03)}
function KIRg(p,t){const K=KIR;if(!K.k)return;K.g.visible=true;const a=p.a,m=.5+Math.max(0,t-1)*4;K.g.position.set(p.x-Math.sin(a)*m,p.y-.26+.03*Math.sin(T0*50),p.z-Math.cos(a)*m);K.g.rotation.y=a;K.ek={Head:[.1+Math.sin(T0*40)*.09,Math.sin(T0*33)*.16,.35],MJaw:[.5,0]};K.guncelle(0);K.is.value.set(.45,.45,.45);K.mt.uniforms.uIsik.value=t>1.1?.05:.42;p.b+=(.04-p.b)*.3;U.uF.value=2.6;KAM.position.x+=rnd(-.02,.02);KAM.position.y+=rnd(-.02,.02)}
function kirKare(dt,k,kor,tut){if(!KIR){KIR=new Kisi('bm2');KISILER.push(KIR);KIR.uz={'L Forearm':1.42,'R Forearm':1.42,'L Hand':1.62,'R Hand':1.62,Neck:1.7,Head:1.5,'L Calf':1.3,'R Calf':1.3,'L Foot':1.3,'R Foot':1.3,Spine1:1.2,Spine2:1.2};KIR.kal={Head:[.86,1.16,.9],'L Hand':[1.25,1.35,1.25],'R Hand':[1.25,1.35,1.25]};KIR.g.visible=false;KIR.oyna('zyuru',.8)}
  if(YAK>0)return;if(KIR.mt)KIR.mt.uniforms.uIsik.value=kor?.10:0;const K=G.kir,g=!!K.m&&k==G.kat&&!tut&&(G.kat!=1||kor||YAK>0);KIR.g.visible=g;if(!K.m)return;if(!E()&&K.hx!==undefined){const e=1-Math.exp(-dt*8);K.x+=(K.hx-K.x)*e;K.z+=(K.hz-K.z)*e}
  const o=KIR.g;o.position.set(K.x,G.kat*H+.245,K.z);o.rotation.y+=ac180((K.a||0)-o.rotation.y)*Math.min(1,dt*4);KIR.oyna(K.m==3||!(K.v>.15)?'zdur':'zyuru',K.m==3?.35:.85);const sr=Math.random()<.03;KIR.ek={Head:[K.m==3?.35:.12,sr?rnd(-.6,.6):Math.sin(T0*.7)*.2,K.m==3?.5+.1*Math.sin(T0*1.3):.18],Spine2:[K.m==3?.35:.15,0,0]};KIR.isikAl();if(kor)KIR.is.value.set(.5,.5,.5);KIR.guncelle(dt)
  KIRA=(KIRA||0)+(K.v||0)*dt;if(KIRA>.8){KIRA=0;if(!tut)ses('adim'+(Math.random()*7|0),{x:K.x,y:G.kat*H,z:K.z,v:1.25,hiz:.62,ref:2})}}
let KIRA=0;
function golgeKare(dt,k){if(!GOLGE){GOLGE=new Kisi('m03');GOLGE.g.visible=false;KISILER.push(GOLGE)}if(GOL&&!GOLGE.t0){GOL=0;if(k==G.kat&&!BEN.tutsak&&GOLGE.k){const s=BEN.x>0?-1:1;GOLGE.g.position.set(s*6.35,k*H,1.2);GOLGE.g.rotation.y=-s*Math.PI/2;GOLGE.t0=2.6;GOLGE.ek={Head:[.4,0]};GOLGE.guncelle(0)}}
  if(GOLGE.t0){const g=GOLGE.g.position,dx=g.x-BEN.x,dz=g.z-BEN.z,d=Math.hypot(dx,dz),c=(dx*-Math.sin(BEN.a)+dz*-Math.cos(BEN.a))/d;GOLGE.g.visible=true;GOLGE.isikAl();if(c>.86&&BEN.z<2.4){if(GOLGE.t0==2.6)GOLGE.t0=.75;if(!GOLGE.bn){GOLGE.bn=1;ses('keman',{v:.13,hiz:.35,uz:1.1,gir:.2})}}if(GOLGE.t0<2.6||d<3.2)GOLGE.t0-=dt;GOLGE.sn=(GOLGE.sn||0)+dt;if(GOLGE.t0<=0||GOLGE.sn>9){GOLGE.t0=0;GOLGE.sn=0;GOLGE.bn=0;GOLGE.g.visible=false;TIT=.25}}}
let _mz=0;function MALZ(){if(_mz)return;_mz=1;const ks=new THREE.Group(),y=BINA.yer.find(y=>y.m=='kaset');GR.daire.traverse(o=>{if(o.userData?.m=='kaset'&&!ks.children.length){const c=o.clone();c.position.set(0,0,0);ks.add(c)}});const hh=PAR.hl(0xff8a3a,.7,.4);hh.position.y=.12;ks.add(hh);SAHNE.add(ks);PAR.kasetM=ks;
  const a=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xe0a63a});const t=new THREE.Mesh(new THREE.TorusGeometry(.028,.008,8,18),m),b=new THREE.Mesh(new THREE.BoxGeometry(.011,.09,.008),m),d=new THREE.Mesh(new THREE.BoxGeometry(.03,.012,.008),m);b.position.y=-.07;d.position.set(.014,-.105,0);a.add(t,b,d);const h2=PAR.hl(0xffb040,.45,.7);a.add(h2);SAHNE.add(a);PAR.anahtar=a;
  const z=new THREE.Group();let src;GR.hol[1].traverse(o=>{if(o.userData?.m=='askapi')src=o});const pv=new THREE.Group(),kk=src.clone();kk.position.set(.46*1.12,0,0);kk.rotation.set(0,0,0);kk.scale.multiplyScalar(1.12);pv.add(kk);pv.position.set(6.93,0,.68);pv.rotation.y=-Math.PI/2;z.add(pv);const is=new THREE.Mesh(new THREE.PlaneGeometry(1.02,2.24),new THREE.MeshBasicMaterial({color:0x9fb4d8,transparent:true,opacity:0,map:pano(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a2436');g.addColorStop(.55,'#5f7698');g.addColorStop(.75,'#c8d2dc');g.addColorStop(1,'#39424d');c.fillStyle=g;c.fillRect(0,0,w,h)})}));is.position.set(6.985,1.13,1.2);is.rotation.y=-Math.PI/2;z.add(is);for(const[a,b,c,d]of[[.62,0,.7,2.32],[1.7,0,1.78,2.32],[.62,2.26,1.78,2.36]]){const q=new THREE.Mesh(new THREE.BoxGeometry(.1,d-b,c-a),mat('#ahsap',{isik:.02}));q.position.set(6.96,(b+d)/2,(a+c)/2);z.add(q)}SAHNE.add(z);PAR.dkapi=z}
function sesKare(dt,k){if(!ac)return;dinleyici(BEN.x,KAM.position.y,BEN.z,BEN.a,BEN.b);const K=G.kir,Y=k*H,sn=G.isik<=0&&k<6&&!BEN.tutsak,kr=G.kor==ben&&k==1;
  // otomat tik takı
  if(G.isik>0&&k<=6&&!BEN.tutsak&&(k<6||G.kapi||G.isik)){TK-=dt;if(TK<0){const h=G.isik<6;TK=h?.24:.5;TKn^=1;tik(-2.62,Y+1.18,.05,h?.5:.22,TKn)}}
  dongu('ampul','l_ampul',G.isik>0&&!BEN.tutsak?.10:0,{x:-3.4,y:Y+2.5,z:1.2});dongu('ruzgar','l_ruzgar',.16,{x:-7,y:Y+1.6,z:1.2,ref:3});dongu('drone','l_drone2',sn||kr||BEN.tutsak?.34:.10,{});dongu('drone2','l_drone',G.kat<=3?.16:.05,{hiz:.6});
  dongu('su','l_su',k==G.kat&&(k==6||k==3)||BEN.tutsak?.22:.05,{x:-6.8,y:(BEN.tutsak?TUTY:Y)+.4,z:7});dongu('buz','l_buz',k==G.kat&&(k==6)?.2:0,{x:-7.6,y:Y+.6,z:5});dongu('saat','l_saat',k==G.kat&&(k==6||k==3)?.5:G.yan.some(y=>y.id=='hsaat'&&y.g==ben&&!y.ok)&&k==G.kat?.6:0,k==6&&!G.kapi||k==3?{x:-2.6,y:Y+1.6,z:3}:{x:.55,y:Y+1.6,z:2.1});
  const tl=G.yan.find(y=>y.id=='telefon'&&y.g==ben&&!y.ok);TLF-=dt;if(tl&&k==G.kat&&TLF<0){TLF=11;ses('telefon',{x:1.9,y:Y+1.4,z:2.3,v:.8,ref:2})}
  const rd=G.yan.find(y=>(y.id=='radyo'||y.id=='htv'||y.id=='ftv')&&y.g==ben&&!y.ok);if(rd){const u=GR.yanlis[rd.id].userData;dongu('radyo',rd.id=='radyo'?'l_ninni':'l_cizirti',k==G.kat?(rd.id=='radyo'?.35:.2):0,{x:u.x,y:Y+.4,z:u.z,hiz:rd.id=='radyo'?.82:1})}else dongu('radyo','l_ninni',0);
  const kv=K.m&&k==G.kat&&!BEN.tutsak&&(k!=1||kr||1);dongu('nefes','l_nefes',kv?(k==1&&!kr?.5:1.5):0,{x:K.x,y:Y+1.8,z:K.z,ref:1.1,hiz:.62});dongu('kalp','l_kalp',KORKU>.3?(KORKU-.2)*.95:0,{hiz:.85+KORKU*.5});
  if(KS){const t=BEN.tutsak||KAR.tutsak,d=Math.hypot(KAR.x-BEN.x,KAR.y-BEN.y,KAR.z-BEN.z);KS.d.gain.setTargetAtTime(t?.6:1,ac.currentTime,.3);KS.y.gain.setTargetAtTime(t?.9:kis(d*.05,.06,.5),ac.currentTime,.3)}
  muzik(BITTI?mzS:sn&&K.m?'gerilim':'',.4)}
let TK=0,TKn=0,TLF=2;
// ---------- menü ve başlangıç
(async()=>{const q=new URLSearchParams(location.search).get('oda');$('#ad').value=dep.al('ad','');BEN.kar=dep.al('kar','m10');if(q){$('#kod').value=q.toUpperCase().slice(0,4);$('#dur').textContent='Kardeşinin odası hazır. Adını yaz, Katıl’a bas.'}
  const ks=$('#kars');for(const[k,n]of KARS){const b=document.createElement('button');b.textContent=n;b.className=k==BEN.kar?'se':'';b.onclick=()=>{BEN.kar=k;dep.yaz('kar',k);for(const c of ks.children)c.className=c==b?'se':''};ks.append(b)}
  $('#kur').onclick=()=>{if(HZ)gir(true)};$('#kat').onclick=()=>{const k=$('#kod').value.trim().toUpperCase();if(k.length!=4){$('#dur').textContent='4 harfli kodu yaz.';return}KOD=k;if(HZ)gir(false)};
  const say=()=>{$('#aSes').textContent='Oyun sesi: '+(SUS?'kapalı':'açık');$('#aMuz').textContent='Müzik: '+['kapalı','çok az','orta'][MZK];$('#aKal').textContent='Görüntü: '+(AYAR.kal?'yüksek':'hızlı');$('#aHas').textContent='Bakış hızı: '+['yavaş','orta','hızlı'][AYAR.has]};say();$('#aSes').onclick=()=>{SUS=!SUS;say()};$('#aMuz').onclick=()=>{MZK=(MZK+1)%3;try{localStorage['eb-muz']=MZK}catch{}say()};$('#aKal').onclick=()=>{AYAR.kal^=1;dep.yaz('kal',AYAR.kal);KALITE=AYAR.kal?1:.62;boyut();say()};$('#aHas').onclick=()=>{AYAR.has=(AYAR.has+1)%3;dep.yaz('has',AYAR.has);say()};$('#aTam').onclick=tam;$('#bT').onclick=tam;$('#bY').onclick=async()=>{if(!YUKLE)return;YUKLE.prompt();await YUKLE.userChoice.catch(()=>{});YUKLE=null;$('#bY').style.display='none'};$('#ilk').onclick=()=>{sesAc();$('#ilk').remove();$('#menu').classList.add('ac');tamDur()};if(fareOK||APP){$('#ilk').remove()}$('#aMik').onclick=mik;$('#aDon').onclick=()=>$('#ayar').classList.remove('ac');
  KALITE=AYAR.kal?1:.62;boyut();try{motorKur($('#c'))}catch(e){hata('Bu tarayıcı 3 boyutlu görüntüyü açamadı.<br>Linki Chrome ya da Safari’de aç.');return}
  $('#dur').dataset.e=$('#dur').textContent;$('#dur').textContent='Apartman yükleniyor…';if(!$('#ilk'))$('#menu').classList.add('ac');
  try{await yukle()}catch(e){console.error(e);hata('Oyun dosyaları inmedi. İnterneti kontrol edip sayfayı yenile.');return}
  const f=()=>{if(yuklenen<toplam){$('#dur').textContent=`Apartman yükleniyor… %${Math.round(yuklenen/toplam*100)}`;setTimeout(f,200)}else{HZ=1;$('#dur').innerHTML=$('#dur').dataset.e+(IOS&&!APP?'<br>iPhone’da tam ekran için: Paylaş → Ana Ekrana Ekle, sonra oyunu o simgeden aç.':'');PERDE(0,2.5);$('#perde').style.pointerEvents='none'}};f();requestAnimationFrame(kare);addEventListener('pointerdown',()=>{sesAc();if(!OYNA)muzik('giris',.55)},{once:true})})();
let HZ=0;
