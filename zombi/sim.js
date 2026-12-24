// Odayı kuran telefon: zombiler, çeteler, olaylar, hikâye
const GUN=900;
const ZK=[{n:'Yürüyen',c:46,h:.95,d:9,s:1},{n:'Koşan',c:36,h:4.1,d:8,s:1},{n:'İri',c:230,h:.85,d:22,s:1.16},{n:'Öğürücü',c:52,h:1.1,d:10,s:1.02},{n:'Çığırtkan',c:40,h:1.6,d:7,s:.96},{n:'Kasap',c:1300,h:1.9,d:34,s:1.38}];
const CETE=[{v:'marti',n:'Kara Martılar',r:'#3a5a78',m:'m10',rel:-10,ip:'Alaycı kaçakçılar. Paraya ve şakaya zaafları var.'},{v:'yumruk',n:'Demir Yumruk',r:'#b0502c',m:'cm1',rel:-35,ip:'Kabadayı hurdacılar. Gözünü korkutana saygı duyarlar.'},{v:'sessiz',n:'Sessizler',r:'#6a5a80',m:'m18',rel:-60,ip:'Zombilere tapan maskeli tarikat. Yumuşamazlar.'},{v:'vapur',n:'Son Vapur',r:'#2c7a72',m:'pm3',rel:20,ip:'Eski denizciler. Saygılı konuşanı severler.'},{v:'gece',n:'Gece Tayfası',r:'#c89a28',m:'sec',rel:-25,ip:'Motorlu serseriler. Güldüreni bırakırlar.'}];
const ZM=['m02','m05','m08','f08','bm2','mm4','m07','f09'],AN=['bosta','yuru','kos','zyuru','zyuru2','zkos','zkos2','zdur','zvur','nisan','nisany','nisank','vurus','ol','konus','comel','kahkaha','kizgin'];
let S=null,host=false,eid=0;const ENT=new Map();
const gun=()=>1+Math.floor(S.t/GUN),faz=()=>S.t%GUN/GUN,gece=()=>{const p=faz();return p<.56?0:p<.65?(p-.56)/.09:p<.93?1:1-(p-.93)/.07},kan=()=>gun()%4==0&&faz()>.6&&faz()<.95;
const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const gecer=b=>b==0||b>0&&(!BL[b].h||BL[b].stair||BL[b].tuzak||BL[b].h<.3);
const basar=(x,k,z)=>{if(k==0)return true;const b=W.at(x,k-1,z);return b>0&&(BL[b].full||BL[b].stair||BL[b].h==1)};
/* yol haritası: oyunculardan dışa doğru */
let AK=new Map();const nk=(x,k,z)=>(z*24000+x)*40+k;
function yolHarita(ps){const M=new Map(),B=[[]];for(const p of ps){let k=Math.max(0,Math.floor(p.y+.1));const x=Math.floor(p.x),z=Math.floor(p.z);while(k>0&&!basar(x,k,z))k--;const n=nk(x,k,z);M.set(n,0);B[0].push([x,k,z])}
  for(let d=0;d<30&&d<B.length;d++){const l=B[d];if(!l)continue;for(const[x,k,z]of l){if(M.get(nk(x,k,z))<d)continue;for(const[a,b]of DIRS){const X=x+a,Z=z+b;for(let q=k-1;q<=k+3;q++){if(q<0||q>=H-2)continue;const c=W.at(X,q,Z);if(c<0)break;let co=1;const c2=W.at(X,q+1,Z),mb=(v,qq)=>v>0&&!gecer(v)&&(BL[v].kapi==1||W.mods.has(bkey(X,qq,Z)));if(!gecer(c)){if(mb(c,q))co+=5;else continue}if(!gecer(c2)){if(mb(c2,q+1))co+=5;else continue}if(!basar(X,q,Z))continue;if(q<k){const s=BL[c]?.stair||BL[W.at(x,k-1,z)]?.stair||BL[W.at(X,q,Z)]?.stair;if(!s)continue}const n=nk(X,q,Z),e=M.get(n);if(e===undefined||e>d+co){M.set(n,d+co);(B[d+co]??=[]).push([X,q,Z])}}}}}AK=M}
function yeni(o){const e={i:++eid%60000,vy:0,yer:1,h:'bosta',a:Math.random()*6.3,cd:0,al:0,ad:0,...o};ENT.set(e.i,e);return e}
function zombi(x,y,z,k,o={}){const K=ZK[k],hp=K.c*(1+.08*(gun()-1));return yeni({t:'z',k,x,y,z,hp,mh:hp,m:k==5?0:Math.random()*ZM.length|0,sc:K.s,yn:Math.random()<.5,...o})}
const zK=()=>{const r=Math.random(),n=gece(),g=gun();return r<.11+g*.02+n*.13?1:r<.17+g*.025+n*.2&&g>1?3:r<.21+g*.03+n*.24&&(g>1||n)?2:r<.24+g*.03+n*.28&&g>2?4:0};
function bosYer(x,z,a,b,ic){for(let t=0;t<16;t++){const an=Math.random()*6.3,d=a+Math.random()*(b-a),X=Math.floor(x+Math.cos(an)*d),Z=Math.floor(z+Math.sin(an)*d);if(!W.tile(X,Z)||W.gr(X,Z)==5||W.own(X,Z)==2)continue;const tp=W.top(X,Z);if(!!tp!=!!ic)continue;const k=ic?(Math.random()*Math.ceil(tp/4)|0)*4:0;if(W.at(X,k,Z)==0&&W.at(X,k+1,Z)==0&&basar(X,k,Z)&&Math.hypot(X-S.b.x,Z-S.b.z)>26)return[X+.5,k,Z+.5]}return null}
const oyuncular=()=>[P,...DIG.values()];
const olay=(o,to)=>{if(to==null||to!==P.id)if(DIG.size)AG.yolla?.({t:'v',to,...o});if(to==null||to===P.id)olayAl(o)};
function blokKoy(x,k,z,id,r=0){W.set(x,k,z,id,r);if(DIG.size)AG.yolla?.({t:'b',x,k,z,id,r})}
const HASAR=new Map();
function blokVur(x,k,z,d){const b=W.at(x,k,z);if(b<=0||BL[b].s>90)return;const q=bkey(x,k,z),h=(HASAR.get(q)??BL[b].s*28)-d;olay({v:'bv',x,k,z});if(h<=0){HASAR.delete(q);blokKir(x,k,z,b)}else HASAR.set(q,h)}
function blokKir(x,k,z,b){blokKoy(x,k,z,0);if(BL[b].varil)patlat(x+.5,k+.4,z+.5,4.5,140,0);S.kut.delete(bkey(x,k,z));if(BL[b].k=='yatakb'||BL[b].k=='yataka')for(const[a,c]of DIRS){const e=W.at(x+a,k,z+c);if(e==BI.yataka||e==BI.yatakb){blokKoy(x+a,k,z+c,0);break}}}
function patlat(x,y,z,r,d,by){olay({v:'patla',x,y,z,r});for(const e of[...ENT.values()]){const q=Math.hypot(e.x-x,e.y+.8-y,e.z-z);if(q<r)vur(e,d*(1-q/r*.7),(e.x-x)/q*5,(e.z-z)/q*5,by)}for(let k=-1;k<=2;k++)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){if(i*i+j*j+k*k>5)continue;const X=Math.floor(x)+i,Y=Math.floor(y)+k,Z=Math.floor(z)+j,b=W.at(X,Y,Z);if(b>0&&BL[b].s<7&&Y>=0){if(BL[b].varil&&(i||j||k)){blokKoy(X,Y,Z,0);setTimeout(()=>patlat(X+.5,Y+.4,Z+.5,4.5,140,by),180)}else if(BL[b].s<90)blokKoy(X,Y,Z,0)}}gurultu(x,z,60)}
function gurultu(x,z,r){for(const e of ENT.values())if(e.t=='z'&&Math.hypot(e.x-x,e.z-z)<r){e.al=Math.max(e.al,9);e.uy=0}}
function vur(e,d,kx,kz,by){if(e.hp<=0)return;e.hp-=d;e.al=14;e.uy=0;if(e.k!=5&&e.k!=2)yuru(e,Math.max(-.5,Math.min(.5,kx*.1)),Math.max(-.5,Math.min(.5,kz*.1)),0,.26,1.5);
  if(e.t=='n'&&by){const o=oyuncular().find(p=>p.id===by);if(o&&!e.dost){if(e.f>=0&&!e.kiz){S.rel[e.f]-=12;AG.yolla?.({t:'r',rel:S.rel})}for(const q of ENT.values())if(q.t=='n'&&!q.dost&&q.f===e.f&&uz(q,e)<30)q.kiz=1;e.kiz=1}if(e.hp>0&&Math.random()<.45)konus(e,'vur')}
  if(e.hp<=0){e.hp=0;e.h='ol';e.olu=5;olay({v:'oldu',i:e.i,by,x:e.x,y:e.y,z:e.z,k:e.t=='z'?e.k:9,f:e.f});if(e.t=='n'){konus(e,'ol');if(e.f>=0&&e.f<5&&by){S.rel[e.f]-=6}dus(e.x,e.y,e.z,'m9',8);if(Math.random()<.5)dus(e.x+.4,e.y,e.z,'para',5+Math.random()*20|0);if(Math.random()<.35)dus(e.x-.4,e.y,e.z,['bandaj','konserve','m556','yag'][Math.random()*4|0],e.x%2>1?2:1)}
    else if(e.k==5){for(const[a,n]of[['celik',5],['m556',40],['ilkyardim',2],['nisanci',1]])dus(e.x+Math.random()*2-1,e.y,e.z+Math.random()*2-1,a,n);olay({v:'yaz',m:'Kasap devrildi! Ganimeti toplayın.'})}else if(Math.random()<.22){const l=[['bez',1],['para',6],['m9',5],['konserve',1],['hurda',2],['derim',1],['pil',1],['fisek',2]];dus(e.x,e.y,e.z,...l[Math.random()*l.length|0])}}}
function dus(x,y,z,k,n){if(S.yer.size>40)S.yer.delete(S.yer.keys().next().value);const i=++S.di;const o={i,x,y,z,k,n};S.yer.set(i,o);if(DIG.size)AG.yolla?.({t:'y',o})}
const sesi=e=>e.f==5?'yabanci':CETE[e.f]?.v;
function konus(e,k){const v=sesi(e);if(v&&SES[v]?.[k])olay({v:'laf',i:e.i,s:v,k});e.sus=6}
function yagma(tab,kat,l=0){const L=YG[tab]||YG.cop,tot=L.reduce((s,q)=>s+q[1],0),o={};const n=(tab=='yardim'||tab=='hazine'||tab=='us'?5:2)+(Math.random()<l*.16?1:0)+(Math.random()<l*.1?1:0);for(let i=0;i<n;i++){let r=Math.random()*tot;for(const q of L)if((r-=q[1])<0){if(q[0]!='bos')o[q[0]]=(o[q[0]]||0)+q[2]+(Math.random()*(q[3]-q[2]+1)|0);break}}return o}
/* insan */
function insan(f,x,z,o={}){const c=CETE[f];return yeni({t:'n',f,x,y:0,z,hp:f==2?90:110,mh:110,ex:x,ez:z,sil:f==1?'pompali':f==2?'pala':f==0?'tabanca':f==3?'tufek':f==4?'smg':'tabanca',n:'',sc:.97+Math.random()*.07,sus:0,...o})}
const dusman=e=>!e.dost&&(e.kiz||e.f<5&&S.rel[e.f]<-25);
/* oyuncudan gelen istekler */
function istek(id,m){const p=oyuncular().find(q=>q.id===id);if(!p)return;const a=m.a;
  if(a=='vur'){const e=ENT.get(m.i);if(e)vur(e,Math.min(400,Math.max(0,+m.d||0)),+m.x||0,+m.z||0,id)}
  else if(a=='ses')gurultu(m.x,m.z,Math.min(80,m.r));
  else if(a=='koy'){if(W.at(m.x,m.k,m.z)==0&&BL[m.b]){let tk=0;if(BL[m.b].h)for(const e of[...oyuncular(),...ENT.values()])if(!(e.hp<=0)&&e.x>m.x-.3&&e.x<m.x+1.3&&e.z>m.z-.3&&e.z<m.z+1.3&&e.y<m.k+1&&e.y+1.7>m.k)tk=1;if(tk&&!BL[m.b].tuzak){olay({v:'geri',id:m.b},id);return}blokKoy(m.x,m.k,m.z,m.b,m.r);if(BL[m.b].ekin)S.ek.set(bkey(m.x,m.k,m.z),S.t+240);if(BL[m.b].k=='bayrak'){S.bay.push({x:m.x,z:m.z,id,c:p.k});AG.yolla?.({t:'bay',l:S.bay});olay({v:'yaz',m:p.n+' kendi bölgesini ilan etti!'})}}else olay({v:'geri',id:m.b},id)}
  else if(a=='kir'){const b=W.at(m.x,m.k,m.z);if(b>0&&BL[b].s<90){if(BL[b].k=='bayrak')bayrakAl(p,m.x,m.z);blokKir(m.x,m.k,m.z,b);gurultu(m.x,m.z,16)}}
  else if(a=='kapi'){const b=W.at(m.x,m.k,m.z),q={kapi:'kapia',kapia:'kapi',dkapi:'dkapia',dkapia:'dkapi'}[BL[b]?.k];if(q){blokKoy(m.x,m.k,m.z,BI[q],W.rot(m.x,m.k,m.z));olay({v:'kapi',x:m.x,z:m.z});gurultu(m.x,m.z,9)}}
  else if(a=='ac'){const q=bkey(m.x,m.k,m.z),b=W.at(m.x,m.k,m.z);let c=S.kut.get(q);if(!c&&b>0&&(BL[b].l||BL[b].depo)){c=BL[b].depo?{}:yagma(BL[b].l,0,m.l|0);if(BL[b].l=='yatak'&&Math.random()<.04)c.hharita=1;S.kut.set(q,c);if(!BL[b].depo)olay({v:'acik',q})}if(c)olay({v:'kutu',q,c,x:m.x,k:m.k,z:m.z},id)}
  else if(a=='al'){const c=S.kut.get(m.q);if(c){for(const k of m.k?[m.k]:Object.keys(c))if(c[k]){olay({v:'ver',k,n:c[k]},id);delete c[k]}olay({v:'kutu',q:m.q,c},id)}}
  else if(a=='yat'){const c=S.kut.get(m.q);if(c&&IT[m.k]&&m.n>0){c[m.k]=(c[m.k]||0)+m.n;olay({v:'kutu',q:m.q,c},id)}}
  else if(a=='yer'){const o=S.yer.get(m.i);if(o){S.yer.delete(m.i);AG.yolla?.({t:'yy',i:m.i});olay({v:'ver',k:o.k,n:o.n},id)}}
  else if(a=='at')dus(m.x,m.y,m.z,m.k,m.n);
  else if(a=='firlat'){olay({v:'firlat',x:m.x,y:m.y,z:m.z,X:m.X,Y:m.Y,Z:m.Z,k:m.k});setTimeout(()=>{if(m.k=='bomba')patlat(m.X,m.Y+.3,m.Z,6,190,id);else if(m.k=='ates'){S.yan.push({x:m.X,y:m.Y,z:m.Z,t:9,by:id});olay({v:'yangin',x:m.X,y:m.Y,z:m.Z})}else{gurultu(m.X,m.Z,50);S.yem={x:m.X,y:m.Y,z:m.Z,t:14};olay({v:'yem',x:m.X,y:m.Y,z:m.Z})}},m.k=='bomba'?1500:700)}
  else if(a=='kaldir')olay({v:'kalk'},m.kim);
  else if(a=='gorev'){if(!(S.q&m.b)){S.q|=m.b;olay({v:'gorev',q:S.q,b:m.b})}}
  else if(a=='telsiz'){if(S.q==7&&!S.as){S.as=1;S.ft=150;olay({v:'asama',as:1,ft:150});gurultu(p.x,p.z,120)}}
  else if(a=='uyu'){p.uyk=S.t;if(oyuncular().every(q=>S.t-(q.uyk??-99)<25)&&!kan()){S.t=(Math.floor(S.t/GUN)+1)*GUN+20;olay({v:'saat',t:S.t});olay({v:'yaz',m:'Sabah oldu. Yeni gün başladı.'})}else olay({v:'yaz',m:kan()?'Kan gecesinde uyunmaz!':'Diğer oyuncunun da yatması gerekiyor.'},id)}
  else if(a=='kazi'){let y=null;for(let i=0;i<30&&!y;i++)y=bosYer(p.x,p.z,60,95,0);if(y){const[X,,Z]=y.map(Math.floor);blokKoy(X,0,Z,BI.hazine);olay({v:'hazine',x:X,z:Z},id)}}
  else if(a=='npc')npcIs(p,ENT.get(m.i),m)}
function bayrakAl(p,x,z){const i=W.kamp.findIndex(c=>!c.s&&c.x==x&&c.z==z);if(i>=0&&S.sahip[i]==null){S.sahip[i]=p.id;const f=W.kamp[i].f;S.rel[f]-=25;AG.yolla?.({t:'r',rel:S.rel});olay({v:'isgal',i,ad:p.n,f});const e=[...ENT.values()].find(e=>e.f===f)||{f,i:0};konus(e,'isgal');setTimeout(()=>{blokKoy(x,0,z,BI.bayrak);S.bay.push({x,z,id:p.id,c:p.k,ka:i});AG.yolla?.({t:'bay',l:S.bay})},600)}S.bay=S.bay.filter(b=>b.x!=x||b.z!=z)}
function npcIs(p,e,m){if(!e||e.hp<=0)return;const o=m.o,dil=(m.dil||0)*.08,r=Math.random();
  if(o=='laf'){const k=m.k,f=e.f,z=[{kibir:-6,mizah:9,tehdit:-4,baris:5},{kibir:3,mizah:-4,tehdit:6,baris:1},{kibir:-6,mizah:-6,tehdit:-6,baris:-2},{kibir:-8,mizah:5,tehdit:-9,baris:12},{kibir:-3,mizah:11,tehdit:-4,baris:4}][f];setTimeout(()=>{if(e.hp<=0)return;konus(e,'c_'+k);e.bk=p.id;if(!z)return;let d=z[k]+(r<.25+dil?5:r>.8?-6:0);S.rel[f]=Math.max(-100,Math.min(100,S.rel[f]+d));AG.yolla?.({t:'r',rel:S.rel});if(k=='tehdit'&&r<.22+dil+(f==1?.12:0)){for(const q of ENT.values())if(q.t=='n'&&q.f===f&&uz(q,e)<18&&!q.dost){q.kac=9;q.kiz=0}dus(e.x,e.y,e.z,'para',12);olay({v:'yaz',m:'Gözleri korktu, kaçıyorlar!'})}else if(d>0&&r<.45+dil&&(k=='mizah'||k=='baris')){for(const q of ENT.values())if(q.t=='n'&&q.f===f&&uz(q,e)<25)q.kiz=0;if(S.rel[f]<-25){S.rel[f]=-24;AG.yolla?.({t:'r',rel:S.rel})}olay({v:'yaz',m:'Silahlarını indirdiler.'})}else if(d<0&&r>.45)e.kiz=1;olay({v:'kahkaha',i:e.i,h:k=='mizah'&&d>0?'kahkaha':d<0?'kizgin':'konus'});e.hz=1.6},1500+(k=='baris'?900:400))}
  else if(o=='katil'){if(e.f==5||S.rel[e.f]>45){if([...ENT.values()].filter(q=>q.dost).length>=3)return olay({v:'yaz',m:'En fazla 3 yoldaşın olabilir.'},p.id);e.dost=p.id;e.kiz=0;konus(e,e.f==5?'katil':'dost');olay({v:'yaz',m:(e.n||'Yeni yoldaş')+' size katıldı!'})}else olay({v:'yaz',m:'Sana henüz güvenmiyorlar.'},p.id)}
  else if(o=='bekle')e.bekle=!e.bekle;else if(o=='git'){e.dost=null;e.kac=20}else if(o=='kiz'){e.kiz=1}
  else if(o=='rel'){S.rel[e.f]=Math.max(-100,Math.min(100,S.rel[e.f]+m.d));if(m.d>0)konus(e,'dost');AG.yolla?.({t:'r',rel:S.rel})}
  else if(o=='pusu'){konus(e,'pusu');e.kiz=1;for(let i=0;i<3;i++){const y=bosYer(p.x,p.z,14,24,0);if(y)insan(4,y[0],y[2],{kiz:1})}}
  else if(o=='bitti')e.kac=25}
/* ana döngü */
let sT=0,yT=0,tT=0,bT=0,gT=60;
function sim(dt){
  const ps=oyuncular(),ay=ps.filter(p=>!p.bay),n=gece(),g=gun();
  for(const p of ps){const tx=p.x>>6,tz=p.z>>6;let y=0;for(let j=-1;j<2&&!y;j++)for(let i=-1;i<2&&!y;i++)if(!W.tiles.has((tz+j)*1000+tx+i)&&W.get(tx+i,tz+j))y=1}
  if(S.rg!=g){if(S.rg)gunBasi();S.rg=g}
  // doğuş
  let z=0,al=0;for(const e of ENT.values())if(e.t=='z'){z++;if(e.al>0)al++}
  const guv=p=>Math.hypot(p.x-S.b.x,p.z-S.b.z)<24||S.bay.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<22);
  const ist=S.as==1?30:Math.min(kan()?32:26,(8+g*1.4+ps.length*3)*(1+n*.65)*(kan()?1.5:1));
  sT-=dt;if(sT<0){sT=S.as==1?.6:.8;if(z<ist){const p=ps[Math.random()*ps.length|0],sak=guv(p)&&!kan()&&S.as!=1;if(!sak||Math.random()<.25){const ic=S.as!=1&&!kan()&&Math.random()<.55,y=bosYer(p.x,p.z,ic?9:26,ic?46:58,ic);if(y&&ps.every(q=>Math.hypot(q.x-y[0],q.z-y[2])>(ic?8:22))&&(ic||!gorus(p.x,p.y+1.6,p.z,y[0],y[1]+1.4,y[2])||Math.hypot(p.x-y[0],p.z-y[2])>45)){let k=zK();if((kan()||S.as==1&&S.ft<80)&&S.ks!=g+S.as*1000){k=5;S.ks=g+S.as*1000;olay({v:'yaz',m:'Yer sarsılıyor… KASAP geliyor!',k:1})}zombi(y[0],y[1],y[2],k,{uy:ic?1:0,al:S.as==1||kan()?99:0})}}}}
  if(S.as==1){const b=W.kule;if(ps.some(p=>!p.bay&&Math.hypot(p.x-b.x,p.z-b.z)<34)){S.ft-=dt;if(S.ft<=0){S.as=2;for(const e of ENT.values())if(e.t=='z'){e.hp=0;e.h='ol';e.olu=4}olay({v:'asama',as:2,ft:0})}}}
  // çeteler: yakındaki üslerde nöbetçi
  tT-=dt;if(tT<0){tT=1.5;W.kamp.forEach((c,i)=>{if(c.s)return;const d=Math.min(...ps.map(p=>Math.hypot(p.x-c.x,p.z-c.z)));if(d<75&&S.sahip[i]==null&&S.nob[i]!=g){S.nob[i]=g;for(let q=0;q<5;q++){const a=q*1.26,x=c.x+.5+Math.cos(a)*(4+q),zz=c.z+.5+Math.sin(a)*(4+q);if(!carp(x,0,zz,.3,1.7))insan(c.f,x,zz,{ka:i})}}
      if(S.sahip[i]!=null&&S.gel[i]!=g){S.gel[i]=g;const l=[];for(let j=-10;j<=10;j++)for(let q=-10;q<=10;q++)if(W.at(c.x+q,0,c.z+j)==BI.ussandik)l.push(bkey(c.x+q,0,c.z+j));for(const q of l)S.kut.set(q,yagma('us'))}});
    for(const[q,t]of S.ek)if(S.t>t){const[x,k,zz]=unkey(q);if(W.at(x,k,zz)==BI.ekin0)blokKoy(x,k,zz,BI.ekin1);S.ek.delete(q)}}
  // sürpriz olaylar
  gT-=dt;if(gT<0){gT=95+Math.random()*90;surpriz(ps)}
  if(S.yem&&(S.yem.t-=dt)<0)S.yem=null;for(let i=S.yan.length;i--;){const f=S.yan[i];if((f.t-=dt)<0)S.yan.splice(i,1);else for(const e of ENT.values())if(Math.hypot(e.x-f.x,e.z-f.z)<2.6&&Math.abs(e.y-f.y)<2)vur(e,34*dt,0,0,f.by)}
  yT-=dt;if(yT<0){yT=.4;yolHarita([...ay.map(p=>p),...(S.yem?[S.yem]:[])])}
  const arr=[...ENT.values()];
  for(const e of arr){if(e.olu>0){if((e.olu-=dt)<=0)ENT.delete(e.i);continue}let en=1e9;for(const p of ps)en=Math.min(en,uz(p,e));if(en>95&&!e.dost){ENT.delete(e.i);if(e.ka!=null&&en>95)S.nob[e.ka]=0;continue}if(!W.tile(Math.floor(e.x),Math.floor(e.z)))continue;e.cd-=dt;e.al=Math.max(0,e.al-dt);e.takil=0;e.hz=Math.max(0,(e.hz||0)-dt);e.sus=Math.max(0,(e.sus||0)-dt);e.t=='z'?zAdim(e,dt,ay,arr,n):nAdim(e,dt,ps,arr);
    const b=W.at(Math.floor(e.x),Math.floor(e.y+.1),Math.floor(e.z));if(b>0&&(BL[b].tuzak||BL[b].mayin)&&(e.t=='z'||dusman(e))){if(BL[b].mayin){const[x,k,z]=[Math.floor(e.x),Math.floor(e.y+.1),Math.floor(e.z)];blokKoy(x,k,z,0);patlat(x+.5,k+.2,z+.5,4,160,0)}else{vur(e,26*dt,0,0,0);if(Math.random()<dt*1.2)blokVur(Math.floor(e.x),Math.floor(e.y+.1),Math.floor(e.z),9)}}}
  // taretler
  bT-=dt;if(bT<0){bT=.45;for(const[q,v]of W.mods)if(v>>2==BI.taret){const[x,k,z]=unkey(q);if(!ps.some(p=>Math.hypot(p.x-x,p.z-z)<60))continue;let b=null,bd=20;for(const e of arr)if(e.hp>0&&(e.t=='z'||dusman(e))){const d=Math.hypot(e.x-x,e.z-z);if(d<bd&&gorus(x+.5,k+1.1,z+.5,e.x,e.y+1.2,e.z)){bd=d;b=e}}if(b){olay({v:'iz',x:x+.5,y:k+.8,z:z+.5,X:b.x,Y:b.y+1.1,Z:b.z,s:'smg'});vur(b,17,0,0,0)}}}
}
function gunBasi(){olay({v:'yaz',m:gun()+'. gün. Dolaplar yeniden dolmuş olabilir.'});for(const q of[...S.kut.keys()]){const[x,k,z]=unkey(q),b=W.at(x,k,z);if(!(b>0&&BL[b].depo)&&Math.random()<.45){S.kut.delete(q);olay({v:'kapat',q})}}if(gun()%4==0)olay({v:'yaz',m:'Bu gece KAN GECESİ. Üssünü güçlendir!',k:1})}
function surpriz(ps){const p=ps[Math.random()*ps.length|0],r=Math.random(),n=gece();if(p.bay)return;
  if(r<.3){const y=bosYer(p.x,p.z,22,36,0);if(y&&![...ENT.values()].some(e=>e.f==5&&!e.dost)){const e=insan(5,y[0],y[2],{rol:['tuccar','yarali','pusu','harita','katil'][Math.random()*5|0],mm:'m07',n:'Yabancı',yk:p.id});olay({v:'yaz',m:'Uzakta maskeli biri sizi izliyor…'})}}
  else if(r<.5){for(let i=0;i<20;i++){const y=bosYer(p.x,p.z,50,85,0);if(y){const[x,,z]=y.map(Math.floor);blokKoy(x,0,z,BI.yardim);S.ad={x,z};olay({v:'yardim',x,z});break}}}
  else if(r<.68&&gun()>1){const f=[0,1,2,3,4].filter(f=>S.rel[f]<-25);if(f.length){const q=f[Math.random()*f.length|0];let e;for(let i=0;i<2+Math.min(3,gun());i++){const y=bosYer(p.x,p.z,30,45,0);if(y)e=insan(q,y[0],y[2],{kiz:1,av:p.id})}if(e){olay({v:'yaz',m:CETE[q].n+' baskına geldi!',k:1});setTimeout(()=>konus(e,'baskin'),900)}}}
  else if(r<.82){for(let i=0;i<7;i++){const y=bosYer(p.x,p.z,34,56,0);if(y)zombi(y[0],0,y[2],i%3?0:1,{al:40})}olay({v:'suru'})}
  else olay({v:'urperti',s:Math.random()*4|0})}
function zAdim(e,dt,ay,arr,n){const K=ZK[e.k];let tg=null,bd=1e9;for(const p of ay){if(p.konus)continue;const d=uz(p,e)+Math.abs(p.y-e.y)*1.5;if(d<bd){bd=d;tg=p}}for(const q of arr)if(q.t=='n'&&q.hp>0&&q.f!=2){const d=uz(q,e);if(d<bd&&d<9){bd=d;tg=q}}if(S.yem){const d=uz(S.yem,e);if(d<40){bd=d;tg=S.yem}}
  const duy=e.al>0?70:e.uy?(tg?.kos?8:4.5):13+n*13;let vx=0,vz=0,sp=0;
  if(tg&&bd<duy&&(e.al>0||bd<6||gorus(e.x,e.y+1.5,e.z,tg.x,tg.y+1.3,tg.z)||n>.5&&bd<14)){if(e.al<=0){olay({v:'gordu',i:e.i,k:e.k,x:e.x,z:e.z});if(e.k==4){gurultu(e.x,e.z,48);olay({v:'ciglik',x:e.x,z:e.z})}}e.al=Math.max(e.al,7);e.uy=0;
    let gx=tg.x,gz=tg.z;const yuk=Math.abs(tg.y-e.y);const x=Math.floor(e.x),z=Math.floor(e.z);let k=Math.max(0,Math.floor(e.y+.2));const c0=AK.get(nk(x,k,z))??AK.get(nk(x,k+1,z));
    if(c0!=null&&c0>1){let bf=c0;for(const[a,b]of DIRS)for(let q=k+1;q>=Math.max(0,k-3);q--){const c=AK.get(nk(x+a,q,z+b));if(c!=null&&c<bf){bf=c;gx=x+a+.5;gz=z+b+.5}}}
    const d=Math.hypot(gx-e.x,gz-e.z)||1;vx=(gx-e.x)/d;vz=(gz-e.z)/d;sp=K.h*(1+n*.18)*(e.k==0&&n>.5?1.7:1);
    if(e.k==3&&bd<17&&bd>4&&e.cd<0&&gorus(e.x,e.y+1.5,e.z,tg.x,tg.y+1.2,tg.z)){e.cd=3.2;e.hz=.7;e.h='zvur';olay({v:'kus',x:e.x,y:e.y+1.5,z:e.z,X:tg.x,Y:tg.y+.4,Z:tg.z})}
    if(bd<1.35*K.s+(e.k==5?.5:0)&&yuk<1.6){sp=0;e.a=Math.atan2(tg.x-e.x,tg.z-e.z);if(e.cd<0){e.cd=e.k==1?.9:1.25;e.hz=.75;e.h='zvur';const v=tg;setTimeout(()=>{if(e.hp<=0)return;if(v.id&&uz(v,e)<2+(e.k==5?.8:0))olay({v:'hasar',d:K.d+gun()*.7,x:e.x,z:e.z,z_:1},v.id);else if(v.t=='n')vur(v,K.d,0,0,0)},330)}}
    if(e.takip==null||Math.random()<dt*.12)e.takip=1;
  }else if(!e.uy){if(!e.w||Math.random()<dt*.22)e.w=[Math.random()*6.3,Math.random()<.55];if(e.w[1]){vx=Math.sin(e.w[0]);vz=Math.cos(e.w[0]);sp=.55}}
  for(const o of arr)if(o!==e&&o.hp>0){const dx=e.x-o.x,dz=e.z-o.z,d=dx*dx+dz*dz;if(d<.42&&d>.001&&Math.abs(o.y-e.y)<1){const q=Math.sqrt(d);vx+=dx/q*.6;vz+=dz/q*.6;if(!sp)sp=.4}}
  if(e.hz>0&&e.h=='zvur')sp=0;if(sp&&(vx||vz))e.a+=Math.atan2(Math.sin(Math.atan2(vx,vz)-e.a),Math.cos(Math.atan2(vx,vz)-e.a))*Math.min(1,dt*7);const ox=e.x,oz=e.z;yuru(e,vx*sp*dt,vz*sp*dt,dt,.27*Math.min(1.3,K.s),1.65);
  e.g=(e.g||0)*.9+Math.hypot(e.x-ox,e.z-oz)/dt*.1;if(e.takil&&e.al>0&&e.cd<0){const x=Math.floor(e.x+Math.sin(e.a)*.75),z=Math.floor(e.z+Math.cos(e.a)*.75),k=Math.floor(e.y+.1);for(const q of[k,k+1]){const b=W.at(x,q,z);if(b>0&&BL[b].h&&(BL[b].kapi==1||BL[b].cam||W.mods.has(bkey(x,q,z)))){e.cd=1.1;e.hz=.6;e.h='zvur';blokVur(x,q,z,K.d*1.3);break}}}
  if(!(e.hz>0&&e.h=='zvur'))e.h=sp<.1||e.g<.12?'zdur':sp>2.4?(e.yn?'zkos':'zkos2'):(e.yn?'zyuru':'zyuru2');e.hiz=e.h.startsWith('zk')?sp/4.3:e.h.startsWith('zy')?Math.max(.7,sp/.85):1}
function nAdim(e,dt,ps,arr){const ds=dusman(e),w=IT[e.sil].si,mn=w.m?1.9:e.sil=='pompali'?13:30;let tg=null,bd=e.kiz||e.dost?38:28;
  if(e.kac>0){e.kac-=dt;let y=null,d0=1e9;for(const p of ps){const d=uz(p,e);if(d<d0){d0=d;y=p}}const a=Math.atan2(e.x-y.x,e.z-y.z)+Math.sin(e.i+S.t*.6)*.6;e.a=a;yuru(e,Math.sin(a)*4.6*dt,Math.cos(a)*4.6*dt,dt);e.h='kos';e.hiz=1.5;if(d0>55||e.kac<=0&&e.f==5)ENT.delete(e.i);return}
  for(const q of arr)if(q!==e&&q.hp>0&&(q.t=='z'?e.f!=2:q.t=='n'&&(e.dost?dusman(q):ds&&q.dost))){const d=uz(q,e);if(d<bd&&(q.t!='z'||d<18)&&gorus(e.x,e.y+1.5,e.z,q.x,q.y+1.2,q.z)){bd=d;tg=q}}
  if(ds)for(const p of ps){if(p.bay)continue;const d=uz(p,e);if(d<bd+4&&(e.av||gorus(e.x,e.y+1.5,e.z,p.x,p.y+1.4,p.z))){bd=d;tg=p}}
  if(tg&&tg.id&&!e.sel&&!e.sus){e.sel=1;if(!arr.some(q=>q!==e&&q.f===e.f&&q.sus>2))konus(e,Math.random()<.5?'sel1':'sel2')}
  let gx=null,gz=null,sp=0;const lider=e.dost&&ps.find(p=>p.id===e.dost);
  if(tg){const gr=gorus(e.x,e.y+1.5,e.z,tg.x,tg.y+1.2,tg.z);e.hed=Math.atan2(tg.x-e.x,tg.z-e.z);if(bd>mn*.75||!gr){gx=tg.x;gz=tg.z;sp=w.m?4.4:3}else if(!w.m){const a=e.hed+(e.i%2?1.57:-1.57);gx=e.x+Math.sin(a)*3;gz=e.z+Math.cos(a)*3;sp=Math.sin(S.t*.9+e.i)>.2?1.3:0}
    if(gr&&bd<mn&&e.cd<0&&!(e.hz>0&&e.h=='kahkaha')){e.cd=w.m?.9:e.sil=='smg'?.35+Math.random()*.6:1+Math.random()*.9;if(w.m){e.h='vurus';e.hz=.5;if(tg.id)olay({v:'hasar',d:15,x:e.x,z:e.z},tg.id);else vur(tg,30,0,0,e.dost||0)}else{const is=Math.random()<Math.max(.13,.62-bd*.018)-(tg.kos?.12:0);olay({v:'iz',x:e.x+Math.sin(e.hed)*.5,y:e.y+1.4,z:e.z+Math.cos(e.hed)*.5,X:tg.x+(is?0:Math.random()*2-1),Y:tg.y+(is?1.1:Math.random()*2.4),Z:tg.z+(is?0:Math.random()*2-1),s:e.sil,i:e.i});gurultu(e.x,e.z,26);if(is){if(tg.id)olay({v:'hasar',d:e.sil=='pompali'?17:e.sil=='tufek'?12:8,x:e.x,z:e.z,m_:1},tg.id);else vur(tg,e.dost?26:20,0,0,e.dost||0)}}if(tg.id&&!e.sus&&Math.random()<.08)konus(e,Math.random()<.5?'sel1':'sel2')}}
  else if(lider){const d=uz(lider,e);if(!e.bekle&&d>3.4){gx=lider.x;gz=lider.z;sp=d>8?5:2.4;if(d>45){e.x=lider.x;e.y=lider.y;e.z=lider.z}}e.hed=null}
  else{e.hed=null;if(e.f==5){const p=ps.find(p=>p.id===e.yk)||ps[0],d=uz(p,e);if(d>5&&!e.bul){gx=p.x;gz=p.z;sp=1.4}else{e.bul=1;e.a=Math.atan2(p.x-e.x,p.z-e.z);if(!e.sel){e.sel=1;konus(e,e.rol=='yarali'?'yarali':e.rol=='tuccar'?'tuccar':'selam')}}}else{const d0=Math.min(...ps.map(p=>uz(p,e)));if(d0<7){const p=ps.reduce((a,b)=>uz(a,e)<uz(b,e)?a:b);e.a=Math.atan2(p.x-e.x,p.z-e.z);if(!e.sel){e.sel=1;konus(e,'dost')}}else{if(!e.w||Math.random()<dt*.15)e.w=[e.ex+Math.random()*12-6,e.ez+Math.random()*12-6];if(Math.hypot(e.w[0]-e.x,e.w[1]-e.z)>1){gx=e.w[0];gz=e.w[1];sp=1.05}}}}
  const ox=e.x,oz=e.z;if(sp&&gx!=null){const a=Math.atan2(gx-e.x,gz-e.z)+(e.don||0);yuru(e,Math.sin(a)*sp*dt,Math.cos(a)*sp*dt,dt);if(e.takil){if(!e.don||Math.random()<dt*1.5)e.don=(Math.random()<.5?1:-1)*(.8+Math.random());if(e.yer&&Math.random()<dt*2)e.vy=6.4}else if(Math.random()<dt*1.5)e.don=0;if(e.hed==null)e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,dt*8)}else yuru(e,0,0,dt);
  if(e.hed!=null)e.a+=Math.atan2(Math.sin(e.hed-e.a),Math.cos(e.hed-e.a))*Math.min(1,dt*9);const v=Math.hypot(e.x-ox,e.z-oz)/dt;if(e.hz>0)return;const si=!w.m;e.h=e.rol=='yarali'&&!e.dost?'comel':v<.25?(tg&&si?'nisan':'bosta'):v>2.7?(tg&&si?'nisank':'kos'):(tg&&si?'nisany':'yuru');e.hiz=v>2.7?v/2.9:v>.25?Math.max(.7,v/1.05):1}
