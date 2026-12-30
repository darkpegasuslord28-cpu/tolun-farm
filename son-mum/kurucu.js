// Oda kurucusunun yetkileri, sade ve gerilimli akış, üstten saha kamerası
// ================= YETKİLER (oda kurucusunda durur, herkese G.izn ile gider)
const IZB={ton:0,ses:1.5,tv:0,saka:1,baskin:1,es:0,vr:0,cil:0,b18:0,bey:1,alet:1,sec:0,ger:1,dinl:1,sat:1,spor:0},izAl=()=>({...IZB,...dep.al('izin3',{})});
// 30 Aralık: şakalar yeniden açık; eski kayıtta kapalı kalmışsa bir kez açılır
if(!dep.al('iz30',0)){dep.yaz('iz30',1);const z=dep.al('izin3',null);if(z){delete z.alet;delete z.saka;dep.yaz('izin3',z)}}
if(!dep.al('iz31',0)){dep.yaz('iz31',1);const z=dep.al('izin3',null);if(z&&z.ses!=2){delete z.ses;dep.yaz('izin3',z)}}
function IZ(k){return(G?.izn??izAl())[k]??IZB[k]}
const SOVT={tv:'tv',dans:'tv',halay:'tv',akros:'tv',sarki:'tv',foto:'tv',kos:'tv',boo:'baskin',korku:'baskin',cinbas:'baskin',laf:'laf',durt:'laf',otur:'laf'},sovTur=k=>SOVT[k]||'saka';
// oyun oynanırken sus: yalnız kural ve sonuç sesi
const OYNK=()=>!!G&&['tanit','oyun','ceza','ada','yan'].includes(G.faz),SUSK=()=>IZ('ses')==0||(G?.sov??1)==0||IZ('ses')==1&&OYNK();
// son saniyelerde biri konuştuysa araya girme
let SONK=-99;setInterval(()=>{if(!OYNA||!G||!E())return;for(let i=0;i<G.p.length;i++)if(insan(i)&&G.p[i].mk==1&&(i==0?(mikGecer()?mikSeviye():0):konusuyor(G.p[i].id))>.12){SONK=simdi();break}},200);
const araVar=(s=4)=>simdi()-SONK>s;
{const _mb=macBasla;macBasla=function(...a){_mb(...a);G.izn=izAl();G.sov=IZ('ses')==0?0:Math.max(1,G.sov||0);K.svz=rnd(40,70);yolla()};
const _sov=sovYap;sovYap=function(k,o){const t=sovTur(k);if(t=='laf'?SUSK()||OYNK()&&IZ('ses')<2:!IZ(t)||OYNK())return;_sov(k,o)};
const _ss=sovSim;sovSim=function(dt){if(SUSK()||OYNK()&&IZ('ses')<2||!araVar())return;_ss(dt)};
const _sy=sakaYap;sakaYap=function(){if(IZ('saka'))_sy()};
const _al=aletYap;aletYap=function(i,m){if(!IZ('alet')){if(!oto(i))olay('yazi',{s:'Oda kurucusu şakaları kapattı.'});return}if(oto(i)&&!IZ('saka'))return;_al(i,m)};
const _fs=favSim;favSim=function(dt){if(!IZ('es')){if(G.fav!=null){G.fav=null;yolla()}return}if(OYNK()||!araVar(2))return;_fs(dt)};
const _fd=favDe;favDe=function(...a){if(IZ('es')&&IZ('ses')&&!OYNK())_fd(...a)};
const _fi=favItiraz;favItiraz=function(...a){return!OYNK()&&IZ('es')?_fi(...a):false};
const _sp=surpSec;surpSec=function(g){if(IZ('vr'))_sp(g);else{G.vr='';G.klp=null}};
const _bh=bahis;bahis=function(g){if(IZ('b18'))_bh(g);else G.bh18=''};
const _bs=beyinSim;beyinSim=function(dt){if(SUSK()||OYNK()&&IZ('ses')<2||!araVar(6))return;_bs(dt)};
const _gr=gurultu;gurultu=function(dt){if(IZ('ses')==2)_gr(dt);else YN.tk=null};
const _gs=gosteri;gosteri=function(k){const t=sovTur(k);if(!IZ(t)||OYNK())return;_gs(k)};
const _cv=cevap;cevap=function(i,k,o={}){
  if(k=='dinle'&&(IZ('ses')<2||!araVar(10)))return false;
  if({sarki:1,dans:1,tv:1,korkut:1}[k]&&!IZ(k=='korkut'?'baskin':'tv')){olay('yazi',{s:'Oda kurucusu bunu kapattı.'});return true}
  if(SUSK()){if(IZ('ses')==1&&['efendim','selam','genel'].includes(k)&&YN.sst!=G.tur){YN.sst=G.tur;olay('yazi',{s:'Yönetici oyun sırasında susar. Arada cevap verir.'})}if(k=='not')olay('yazi',{s:'📝 Not alındı.'});return true}
  if(IZ('ses')==1.5&&G.faz=='oyun'&&k!='not'&&['akil','dyn','mil','tah','yab','kod','fis','der','gul'].some(oyunMu)){olay('yazi',{s:'Yönetici bu oyunda susar. Biter bitmez sorun.'});return true}
  return _cv(i,k,o)};
const _sz=sozYay;sozYay=async function(o,gec){return _sz(o,()=>SUSK()||gec?.())};
const _ac=oyAc;oyAc=function(i,d){if(IZ('sec')&&!(i==0)){olay('yazi',{s:'Oyunu oda kurucusu değiştirir.'});return}_ac(i,d)};
// oyunu kurucu seçsin
const _so=secOy;secOy=function(dt){if(IZ('sec')&&G.oyk&&insan(0)&&!G.cark){const v=G.oyk[0];for(const i of CAN())if(i)delete G.oyk[i];delete G.oyk.y;K.byo=9;for(const i in K.bs2)K.bs2[i]=99;if(v!==undefined)for(const i of CAN())G.oyk[i]=v}_so(dt)}}
// her telefonda son kapı: kapalı olan hiçbir şey ekrana ve sese çıkmaz
{const _ko=konus;konus=function(r,o={}){const p=szOnc(r);if(!o.ger){if(!IZ('tv')&&/^s_(tv|akr|dans)/.test(r))return;if(IZ('ses')==0&&p<4)return;if(IZ('ses')==1&&OYNK()&&(p==1&&!/^s_(hain|kurb|ml)/.test(r)||/^s_(y_|fv|fav)/.test(r)))return}_ko(r,o)};
const _oa=olayAl;olayAl=function(m){if(G&&m.n=='sov'){const t=sovTur(m.k);if(m.k!='konfeti'&&(t=='laf'?SUSK():!IZ(t)))return}
  if(G&&m.n=='ani'&&!IZ('baskin'))return;if(G&&m.n=='yzk'&&SUSK())return;
  if(m.n=='durdur_'){hepKes();if(!m.s)orta('Oda kurucusu her şeyi durdurdu.',2);return}
  if(m.n=='ger_'){gerCal(m);return}if(m.n=='son_'){sonAn(m);return}_oa(m)}}
function hepKes(){szKes();SZ.q=null;try{SRK?.dur(.2)}catch{}SRK=null;SVK=null;KOR_=0;TERSZ=0;KUCZ=0;CMB=0;for(const q of['#tvs','#sakaE'])$(q)?.classList.remove('ac');$('#c').classList.remove('ters','ayna','sar');for(const i in SESE)delete SESE[i];KAFA={}}
function izYaz(k,v,cok){const z={...izAl(),[k]:v};dep.yaz('izin3',z);if(G&&E()&&OYNA){G.izn=z;if(k=='ses'){G.sov=v?Math.max(1,G.sov||0):0;dep.yaz('sov2',Math.max(1,G.sov))}if(k=='tv'&&!v&&G.arz)G.arz=null;if(k=='vr'&&!v){G.vr='';G.klp=null}if(!v&&!cok)olay('durdur_',{s:1});yolla()}}
{const _ay=ayarCiz;ayarCiz=function(){const kr=E()||!KOD;$('#aKur').style.display=kr?'':'none';if(AT=='kur'&&!kr)AT='ses';_ay();if(AT!='kur')return;const e=$('#ayi'),y=()=>ayarCiz(),ik=(ad,k)=>satir(ad,dug('Açık',()=>{izYaz(k,1);y()},IZ(k)),dug('Kapalı',()=>{izYaz(k,0);y()},!IZ(k))),mc=OYNA&&G;
  if(mc)e.append(satir('Şimdi',dug('🛑 Her şeyi sustur',()=>{G.arz=null;olay('durdur_',{});yolla();$('#ayar').classList.remove('ac')},1),dug(DUR?'Devam et':'Duraklat',()=>{DUR=!DUR;olay('yazi',{s:DUR?'Oyun duraklatıldı.':'Oyun devam ediyor.'});y()}),dug('Beklemeyi geç',()=>{iste({f:'atla'});$('#ayar').classList.remove('ac')})),satir('Oyunu değiştir',dug(KRL?'Kapat':'Listeden aç',()=>{KRL^=1;y()})));
  if(mc&&KRL){const d=document.createElement('div');d.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:6px';for(const k of Object.keys(KATEGORI))if(oyOlur(k))d.append(dug(KATEGORI[k][1],()=>{KRL=0;YN.deg={g:k,h:'',t:simdi()+.3};olay('yazi',{s:`Oda kurucusu seçti: ${KATEGORI[k][1]}`});$('#ayar').classList.remove('ac')}));e.append(d)}
  const by=BY.k?(!IZ('bey')?'Kapalı. Yalnız hazır ve kısa sözler söyler.':BY.hata?'Açık ama takıldı: '+BY.hata:'Açık, çalışıyor.'):'Bu telefonda anahtar yok, o yüzden kendisi düşünüp cevap veremez.';
  e.append(satir('🧠 Yönetici’nin beyni',...(BY.k?[dug('Açık',()=>{izYaz('bey',1);BY.bek=0;y()},IZ('bey')),dug('Kapalı',()=>{izYaz('bey',0,1);BY.no=(BY.no||0)+1;y()},!IZ('bey'))]:[dug('Anahtar ekle',()=>beyinAc(),1)])),not(by+(OYNA&&G&&!kulakIzin()&&IZ('dinl')?' Kalabalıkta mikrofondan dinlemez, 🗣️ düğmesinden yazın.':'')));
  e.append(satir('Hava',dug('🕯️ Ciddi, gerilim',()=>{for(const k in IZB)izYaz(k,IZB[k],1);y()},!IZ('ton')),dug('🎉 Eğlence',()=>{const v={ton:1,tv:1,saka:1,es:1,vr:1,cil:1,b18:1,alet:1};for(const k in v)izYaz(k,v[k],1);y()},IZ('ton'))),satir('Yönetici konuşması',...[['Hiç',0],['Yalnız arada',1],['Çağırınca',1.5],['Her zaman',2]].map(([s,i])=>dug(s,()=>{izYaz('ses',i);y()},((G?.sov??1)==0?0:IZ('ses'))==i))),not('“Çağırınca”: oyun sırasında yalnız “yönetici” derseniz cevap verir, aralarda kendisi de konuşur. “Yalnız arada”: oyun başlayınca tamamen susar.'),
  ik('Gerilim fısıltısı','ger'),ik('TV, reklam, dans, şarkı','tv'),ik('Ekran şakaları','saka'),ik('Korku baskınları','baskin'),ik('Eş seçme, kayırma','es'),ik('Sürpriz kurallı turlar','vr'),ik('Çılgın turlar (koca kafa, disko)','cil'),satir('Yönetici sesle dinlesin',dug('Kapalı',()=>{izYaz('dinl',0,1);y()},!IZ('dinl')),dug('4 kişiye kadar',()=>{izYaz('dinl',1);y()},IZ('dinl')==1),dug('Hep',()=>{izYaz('dinl',2);y()},IZ('dinl')==2)),ik('Yönetici adınızla sataşsın','sat'),ik('Spor ve koşturmalı eski oyunlar','spor'),ik('+18 kaybeden görevi','b18'),ik('Oyuncular birbirine şaka alsın','alet'),
  satir('Oyunu kim seçer',dug('Hep birlikte',()=>{izYaz('sec',0);y()},!IZ('sec')),dug('Yalnız ben',()=>{izYaz('sec',1);y()},IZ('sec'))),not('Ayarlar bu telefonda saklanır, sonraki maçta da geçerli olur. Birini odadan çıkarmak için Oda sekmesine bak.'))}}
let KRL=0;
// ================= TAKINTI KIRICI: aynı sözcüğü durmadan kullanamaz
const DOLGU=new Set('bana beni sana seni bunu şunu onun bizi sizi için gibi kadar daha sonra önce şimdi değil var yok ama veya çünkü böyle şöyle kendi hepiniz hepsi biri birisi mumun mumunu mumlar oyun oyunu masada masadan'.split(' ')),
kokler=s=>[...new Set((String(s||'').toLocaleLowerCase('tr').match(/[a-zçğıöşüâ]{4,}/g)||[]).filter(w=>!DOLGU.has(w)).map(w=>w.slice(0,5)))];
function yasakSoz(){const n={},S={};for(const s of BY.son.slice(-12))for(const w of String(s).toLocaleLowerCase('tr').match(/[a-zçğıöşüâ]{4,}/g)||[]){const k=w.slice(0,5);if(DOLGU.has(w))continue;n[k]=(n[k]||0)+1;S[k]=w}return Object.keys(n).filter(k=>n[k]>1&&!G?.p.some(p=>sade(p.ad).startsWith(sade(k)))).map(k=>S[k]).slice(0,14)}
function takinti(t,s){const y=new Set(yasakSoz().map(w=>w.slice(0,5))),so=new Set(kokler(s));const kc=x=>String(x||'').toLocaleLowerCase('tr');if(/isviçre/.test(kc(t))&&!/isviçre/.test(kc(s)))return true;const say=k=>BY.son.slice(-12).filter(x=>kokler(x).includes(k)).length;if([...y].some(k=>!so.has(k)&&kokler(t).includes(k)&&say(k)>2))return true;const L=kokler(t).filter(k=>y.has(k)&&!so.has(k));return L.length>=2}
// eski takıntıyı defterden de sil
if(!dep.al('dft2',0)){dep.yaz('dft2',1);DFT.son=DFT.son.filter(x=>!/[iİ]sviçre/i.test(x));DFT.huy='';dep.yaz('dft',DFT)}
// ================= GERİLİM: oyun içinde en çok bir kez, alçak sesle; asıl odak kazanmak
const GERL=['s_ger1','s_ger2','s_ger3','s_ger4','s_ger5','s_ger6','s_ger7','s_ger8','s_ger9','s_ger10','ev_arka'];
function gerCal(m){ses('hiclik',{v:.25,hiz:.5});KORKU=Math.max(KORKU,.55);if(m.w)TIT=.8;sonra(.5,()=>konus(m.r,{ger:1,fis:1,v:1.25,...(m.ad?{alt:`${tmz(m.ad)}… ${REP[m.r]||''}`}:{}),x:m.i==ben?undefined:rnd(-2,2)}));vurus(.35)}
function sonAn(m){const b=m.l.includes(ben);if(REPV(m.r))sonra(.4,()=>konus(m.r,{ger:1}));vurus(.6);KORKU=Math.max(KORKU,b?.8:.35);orta(m.k=='iki'?`⚔️ FİNAL<br><span style="font-size:.6em">${m.l.map(i=>tmz(AD(i))).join(' – ')}: biriniz kazanacak.</span>`:b?'🕯️ SON MUMUN<br><span style="font-size:.6em">Bunu kaybedersen oyun biter.</span>':`🕯️ ${m.l.map(i=>tmz(AD(i))).join(', ')} son mumunda`,3.4)}
function gerSim(dt){if(G.faz=='tanit'&&K.snt!=G.tur&&!G.sln){K.snt=G.tur;K.grt=undefined;const A=CAN(),L=A.filter(i=>G.p[i].mum==1);if(A.length==2&&!K.fnl){K.fnl=1;sonra(4.2,()=>G&&olay('son_',{k:'iki',l:A,r:'s_kzn3'}))}else if(L.length&&L.length!=K.snl&&G.tur>1&&A.some(i=>G.p[i].mum>1)){K.snl=L.length;sonra(4.2,()=>G&&olay('son_',{k:'mum',l:L,r:L.length>1?'s_kzn2':'s_kzn4'}))}}
  if(!IZ('ger')||IZ('ses')==0||G.faz!='oyun'||G.o?.ac||oyunMu('gul')||oyunMu('der')||oyunMu('fis')||sahada())return;if(K.gro!=G.tur+G.oyun){K.gro=G.tur+G.oyun;K.grt=Math.random()<.65?rnd(9,24):null}if(K.grt==null)return;K.grt-=dt;if(K.grt<0&&araVar(1.6)&&!szMesgul()){K.grt=null;const L=GERL.filter(REPV);if(L.length)olay('ger_',{r:desteden('ger',L)[0],i:sec(CAN()),w:Math.random()<.5?1:0})}}
{const _s=sim;sim=function(dt){if(G&&!G.arz)gerSim(dt);_s(dt)}}
// sıralama: üstteki isimlerde önde olan taç, son mumundaki kırmızı
{const st=document.createElement('style');st.textContent='.kis.onde::before{content:"👑";font-size:14px;margin-right:2px}.kis.teh{background:rgba(120,14,8,.78)!important;animation:teh 1.3s infinite alternate}@keyframes teh{to{background:rgba(60,8,6,.78)}}#ayar .tb button{padding:0 4px}';document.head.append(st);
setInterval(()=>{if(!OYNA||!G)return;if(!IZ('tv')&&$('#tvs').classList.contains('ac'))$('#tvs').classList.remove('ac');const M=G.p.map(p=>p.mum>0?p.mum:0),mx=Math.max(...M),tek=M.filter(x=>x==mx).length==1;for(const e of document.querySelectorAll('.kis')){const i=+e.dataset.i;e.classList.toggle('onde',tek&&M[i]==mx);e.classList.toggle('teh',M[i]==1&&G.faz!='bitti')}},500)}
{const _e=evKare;evKare=function(dt){_e(dt);if(UCM()&&EV?.g)EV.g.visible=false}}
// ================= SAHA KAMERASI: yandan ve yukarıdan; takımın hep sağa hücum eder
function UCM(){return sahada()&&YERI_=='saha'&&!!G?.o&&!oluyum()}
function UCA(){return(oyunda('fut')||oyunda('vol'))&&G.o.tk?.[ben]?Math.PI:0}
{const _g=geziKamera,H={x:0,y:9,z:9,on:0};let IZM=null;geziKamera=function(dt){_g(dt);const u=UCM();if(IZM)IZM.visible=u;if(!u){H.on=0;return}
  const s=UCA()?-1:1,t=(TOPM[0]?.visible&&!oyunda('yak'))?TOPM[0].position:null,yk=oyunda('sum'),tx=yk?0:kis(t?BEN.x*.55+t.x*.45:BEN.x*.8,-7.5,7.5),tz=yk?0:kis(BEN.z*.35,-2.2,2.2),X=tx,Y=yk?7.4:oyunda('vol')?7.8:7.6,Z=tz+s*(yk?6.8:oyunda('vol')?8:7.2),q=H.on?1-Math.exp(-dt*4):1;H.on=1;H.x+=(X-H.x)*q;H.y+=(Y-H.y)*q;H.z+=(Z-H.z)*q;H.s=s;
  KAM.position.set(H.x,H.y,H.z);KAM.rotation.set(-Math.atan2(H.y-.6,Math.abs(H.z-tz)),s>0?0:Math.PI,0,'YXZ');BEN.fen=0;
  if(!IZM){IZM=new THREE.Group();const m=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthWrite:false}),a=new THREE.Mesh(new THREE.RingGeometry(.44,.56,32),m(0xffe14a)),k=new THREE.Mesh(new THREE.CircleGeometry(.2,3),m(0xffe14a));a.rotation.x=k.rotation.x=-Math.PI/2;k.rotation.z=Math.PI/2;k.position.z=-.78;IZM.add(a,k);SAHNE.add(IZM)}
  IZM.position.set(BEN.x,.025,BEN.z);IZM.rotation.y=BEN.a}}
