// Gece Treni: kurallar. Kararları hep oda sahibinin cihazı verir; roller yalnız sahibine gider
const KARS=[['m07','Koyu ceketli'],['f08','Gri tişörtlü'],['m10','Kırmızı montlu'],['f09','Örgülü'],['m08','Mavi gömlekli'],['m05','Sakallı']],MAKS=8,
DURAK=['Karaçam','Kuzgun Geçidi','Akdere'],SURE={uzun:240,kisa:150},KONUS_SN=130;
const ROL={kostebek:{ad:'Köstebek',a:'Treni yoldan çıkar: kazanı boşalt, ışığı kes, yolcuları uyut. Üç arıza olursa ya da son istasyona yakalanmadan varırsan kazanırsın.'},
 konduktor:{ad:'Kondüktör',a:'Her etapta bir kez, bir kapının önünde defterine bak: oradan son kimler geçmiş görürsün.'},makinist:{ad:'Makinist',a:'Her etapta bir kez kazanı dinle: vanaya en son ne zaman dokunulduğunu anlarsın.'},hekim:{ad:'Hekim',a:'Uyutulan yolcuyu hemen uyandırırsın. Ne kadar önce uyutulduğunu da anlarsın.'},telgrafci:{ad:'Telgrafçı',a:'Gecede bir kez 1 numaradaki makineyle merkeze sor: köstebek olmayan birinin adını öğrenirsin.'},yolcu:{ad:'Yolcu',a:'Özel yeteneğin yok. Gözün ve kulağın var.'}};
const GIZ={bulus:x=>`${x} ile bir kompartımanda, kapı kapalıyken 20 saniye baş başa kal.`,paket:(x,n)=>`Paketini ${n} numaranın masasına bırak. O sırada odada kimse olmasın.`,suphe:x=>`Bu gece ${x} en az bir oy alsın.`,yalniz:()=>'Bagajda 25 saniye tek başına kal.',izle:x=>`${x} ile aynı odada toplam 60 saniye geçir.`};
// duyma: aynı oda 1, açık kapı .5, kapalı kapı .1; vagonlar arası hep kapalı
function duy(a,b,kp){if(a==b)return 1;let U={[a]:1},q=[a];while(q.length){const c=q.shift();for(const[x,y]of KENAR){const n=x==c?y:y==c?x:-1;if(n<0)continue;const k=Math.max(x,y),e=k>=5&&k<=8?(kp[k-5]?.55:.09):.30,v=U[c]*e;if(v>(U[n]||0)+1e-6){U[n]=v;q.push(n)}}}return U[b]||0}
const YUVA=i=>{const m=[10.95,13.25][i>>2&1],s=i&1?1:-1,y=i&2?1:-1;return{x:m+y*.70,z:s*1.04,a:y>0?Math.PI/2:-Math.PI/2}};   // durakta oturulan yerler
const NOK={komur:[2.55,-.30],vana:[1.62,.72],sigorta:[46.9,-.85],telgraf:[24.48,-.80],paket:n=>[KAPX(4+n),-.80]};
let G=null,BEN=-1;const Ev={S:null,P:{},k:{},bag:{},no:0};
const oy=i=>G?.p.find(p=>p.i==i),ad=i=>oy(i)?.ad||'?',evim=()=>Ag.ev;
Ev.yeni=(a,kr)=>{G={faz:'lobi',gn:0,et:0,p:[{i:0,ad:a,kr,on:1,pu:0,pid:Ag.id}],kz:1,hs:0,lam:1,vn:0,kp:[1,1,1,1],kisa:dep.al('kisa',0),z:0};BEN=0;Ev.S={};Ev.P={};Ev.k={};Ev.bag={};Ev.no=0};
Ev.yay=()=>{if(!G)return;G.z=saat();Ag.yolla({t:'g',g:G});Ek.durum()};
Ev.oz=(i,m)=>{if(i==0)return Ek.ozel(m);for(const k in Ev.bag)if(Ev.bag[k]==i)Ag.yolla({t:'oz',m},k)};
Ev.olay=m=>{Ag.yolla({t:'ol',m});Ek.olay(m)};
Ev.mesaj=(m,k)=>{let i=Ev.bag[k];
 if(m.t=='gel'){const an=typeof m.an=='string'?m.an.slice(0,40):'';if(an.length<8||i!==undefined&&Ev.k[an]!==i||Ev.at_?.[an])return;i=Ev.k[an];let p=i!==undefined&&oy(i);if(!p){if(G.p.filter(q=>!q.bot).length>=MAKS||G.faz!='lobi'&&G.faz!='son'){Ag.yolla({t:'dolu',s:G.faz=='lobi'?'dolu':'basladi'},k);return}i=++Ev.no;Ev.k[an]=i;p={i,ad:'',kr:'m07',on:1,pu:0};G.p.push(p)}for(const q in Ev.bag)if(Ev.bag[q]==i)delete Ev.bag[q];Ev.bag[k]=i;p.on=1;let a=p.ad||adTemiz(m.ad)||'Yolcu',n=2,s=a;while(G.p.some(q=>q!==p&&q.ad==s))s=a.slice(0,11)+' '+n++;p.ad=s;p.kr=KARS.some(q=>q[0]==m.kr)?m.kr:'m07';p.pid=typeof m.pid=='string'?m.pid.slice(0,60):'';Ag.yolla({t:'sen',i},k);Ev.ozelYolla(i);Ev.yay();return}
 if(i===undefined){if(m.t!='bip')Ag.yolla({t:'kim'},k);return}const p=oy(i);if(!p)return;
 if(m.t=='k'){Ev.konum(i,m)}else if(m.t=='i')Ev.iste(i,m);else if(m.t=='mk'){p.mk=m.v?1:0;Ev.yay()}else if(m.t=='cik'){p.on=0;if(G.faz=='lobi')G.p=G.p.filter(q=>q!=p);Ev.yay()}};
Ev.gitti=k=>{const i=Ev.bag[k];delete Ev.bag[k];const p=oy(i);if(p){p.on=0;Ev.yay()}};
Ev.konum=(i,m)=>{const p=oy(i),e=Ev.P[i];if(!p||G.faz!='etap'||p.uy||!e)return;const x=num(m.x,-1,49,e.x),z=num(m.z,-1.5,1.5,e.z),d=Math.hypot(x-e.x,z-e.z),t=(saat()-(e.zt||0))/1000;if(d>1.2+t*5)return;if(p.kil>0&&x<39.2)return;e.x=x;e.z=z;e.a=num(m.a,-1e4,1e4);e.b=num(m.b,-2,2);e.v=num(m.v,0,5);e.zt=saat()};
const rs=L=>L[Math.random()*L.length|0],rs2=(a,b)=>a+Math.random()*(b-a);
Ev.basla=()=>{G.p=G.p.filter(p=>p.on||p.bot);const B=['Nalan','Rıza','Şakir','Melahat','Kenan'];while(G.p.length<5){const a='Kukla '+B.find(b=>!G.p.some(p=>p.ad=='Kukla '+b));G.p.push({i:++Ev.no,ad:a,kr:'m07',on:1,pu:0,bot:1})}
 const kul=new Set();for(const p of[...G.p.filter(p=>!p.bot),...G.p.filter(p=>p.bot)]){if(kul.has(p.kr))p.kr=(KARS.find(k=>!kul.has(k[0]))||rs(KARS))[0];kul.add(p.kr)}
 G.gn++;G.et=0;G.hs=0;G.kp=[1,1,1,1];G.oy={};G.tel='';G.son=null;const S=Ev.S={rol:{},giz:{},log:[],kul:{},cd:{},bot:{}};const L=karistir(G.p.map(p=>p.i)),n=G.p.length>=7?2:1;L.slice(0,n).forEach(i=>S.rol[i]='kostebek');const R=karistir(['konduktor','makinist','hekim','telgrafci']);L.slice(n).forEach((i,q)=>S.rol[i]=R[q]||'yolcu');
 for(const p of G.p){const x=rs(G.p.filter(q=>q!=p)),t=rs(['bulus','paket','suphe','yalniz','izle']);S.giz[p.i]={t,x:x.i,n:1+(Math.random()*4|0),s:0,ok:0};p.uy=0;p.kil=0;p.kir=0;p.yag=0}
 Ev.etap()};
Ev.ozelYolla=i=>{const S=Ev.S;if(!S?.rol||!S.rol[i])return;const g=S.giz[i];Ev.oz(i,{k:'rol',r:S.rol[i],es:S.rol[i]=='kostebek'?G.p.filter(p=>p.i!=i&&S.rol[p.i]=='kostebek').map(p=>p.ad):[],g:GIZ[g.t](ad(g.x),g.n),gt:g.t,gn:g.n,ok:g.ok,kul:S.kul[i]||{}})};
Ev.etap=()=>{const S=Ev.S;G.faz='etap';G.z0=saat()+(G.et?3000:9000);G.bt=G.z0+SURE[G.kisa?'kisa':'uzun']*1000;G.kz=1;G.vn=0;G.lam=1;G.oy={};S.log=[];S.oda={};S.sayac={};S.cd={vana:G.z0+20000,sigorta:G.z0+30000,uyut:G.z0+25000};S.gec=[];for(const i in S.kul)if(S.rol[i]!='telgrafci')S.kul[i]={};
 G.p.forEach((p,n)=>{p.uy=0;p.kir=p.yag=0;const y=p.kil?{x:43.2,z:0}:{x:9.8+n*1.25,z:n%2?.16:-.16};Ev.P[p.i]={x:y.x,z:y.z,a:n%2?1.57:-1.57,b:0,v:0,zt:saat()};if(p.kil)p.kil=G.z0+45000;S.bot[p.i]={yol:[],bek:rs2(3,9)}});
 Ev.olay({k:'etap',n:G.et});Ev.yay();Ev.konumYay(1);for(const p of G.p)Ev.ozelYolla(p.i)};
Ev.konumYay=(f)=>{const L=G.p.map(p=>{const e=Ev.P[p.i];return e?[p.i,+e.x.toFixed(2),+e.z.toFixed(2),+(e.a||0).toFixed(2),+(e.b||0).toFixed(2),+(e.v||0).toFixed(1)]:0}).filter(Boolean);Ag.yolla({t:'ko',L,kz:+G.kz.toFixed(3),f,hafif:!f});Ek.konumlar(L,f)};
const oda_=i=>{const e=Ev.P[i];return e?odaNo(e.x,e.z):-1},yakin=(i,n,r)=>{const e=Ev.P[i];return e&&Math.hypot(e.x-n[0],e.z-n[1])<r};
Ev.iz=(i,t)=>Ev.S.log.push({i,t,o:oda_(i),z:saat()});
// bir yolcunun isteği; kuklalar da aynı kapıdan geçer
Ev.iste=(i,m)=>{const p=oy(i),S=Ev.S,t=saat(),e=Ev.P[i];if(!p)return;
 if(m.f=='oy'&&G.faz=='durak'){if(m.j!==-1&&!oy(m.j)||m.j===i)return;G.oy[i]=m.j;Ev.yay();return}
 if(G.faz!='etap'||t<G.z0||p.uy||!e)return;const kos=S.rol[i]=='kostebek',kul=S.kul[i]||={};
 if(m.f=='komur'&&yakin(i,NOK.komur,1.6)){if(t<(kul._k||0))return;kul._k=t+1500;G.kz=Math.min(1,G.kz+.20);p.kir=t+70000;Ev.iz(i,'komur');Ev.olay({k:'komur',i});Ev.yay()}
 else if(m.f=='vana'&&yakin(i,NOK.vana,1.6)){if(G.vn){G.vn=0;p.kir=t+70000;Ev.iz(i,'sikti');Ev.olay({k:'vanatamam',i});Ev.yay()}else if(kos&&t>S.cd.vana){S.cd.vana=t+50000;S.vz=t;p.kir=t+70000;Ev.iz(i,'vana');Ev.oz(i,{k:'not',s:'Vana gevşedi. Birazdan buhar kaçırmaya başlayacak, uzaklaş.'});Ev.cdY(i);S.vnz=t+8000}}
 else if(m.f=='sigorta'&&yakin(i,NOK.sigorta,1.6)){if(!G.lam){G.lam=1;p.yag=t+70000;Ev.iz(i,'takti');Ev.olay({k:'isik',v:1});Ev.yay()}else if(kos&&t>S.cd.sigorta){S.cd.sigorta=t+75000;G.lam=0;S.lz=t+35000;p.yag=t+70000;Ev.iz(i,'sigorta');Ev.cdY(i);Ev.olay({k:'isik',v:0});Ev.yay()}}
 else if(m.f=='uyut'&&kos&&t>S.cd.uyut){const q=oy(m.j),d=Ev.P[m.j];if(!q||q.uy||q.kil||S.rol[q.i]=='kostebek'||!d||Math.hypot(d.x-e.x,d.z-e.z)>1.7)return;S.cd.uyut=t+55000;q.uy=t;Ev.iz(i,'uyut');Ev.cdY(i);Ev.olay({k:'uyku',i:q.i});Ev.yay()}
 else if(m.f=='uyandir'){const q=oy(m.j),d=Ev.P[m.j];if(!q?.uy||!d||Math.hypot(d.x-e.x,d.z-e.z)>1.9)return;if(S.rol[i]=='hekim')Ev.oz(i,{k:'not',s:`${q.ad} ${Math.round((t-q.uy)/1000)} saniye önce uyutulmuş.`});q.uy=0;d.zt=t;Ev.iz(i,'uyandir');Ev.olay({k:'uyandi',i:q.i,j:i});Ev.yay()}
 else if(m.f=='kapi'){const n=num(m.n,0,3)|0;if(Math.hypot(e.x-KAPX(5+n),e.z-BZ)>1.8)return;G.kp[n]^=1;Ev.yay()}
 else if(m.f=='defter'&&S.rol[i]=='konduktor'&&!kul.y){const k=KAPI.filter(k=>Math.hypot(k.x-e.x,k.z-e.z)<1.7).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];if(!k)return;kul.y=1;const L=S.gec.filter(g=>Math.abs(g.x-k.x)<1.01&&!!g.o==!!k.o&&g.i!=i).slice(-4).reverse();Ev.oz(i,{k:'not',s:L.length?'Bu kapıdan son geçenler: '+L.map(g=>`${ad(g.i)} (${Math.round((t-g.z)/1000)} sn önce)`).join(', ')+'.':'Defter boş. Bu etapta buradan senden başka kimse geçmemiş.',uz:1});Ev.ozelYolla(i)}
 else if(m.f=='dinle'&&S.rol[i]=='makinist'&&!kul.y&&yakin(i,NOK.vana,2)){kul.y=1;const d=S.vz&&S.vz>G.z0?Math.round((t-S.vz)/1000):-1;Ev.oz(i,{k:'not',s:d<0?'Vana temiz. Bu etapta kimse kurcalamamış.':`Vana ${d} saniye önce kurcalanmış.`,uz:1});Ev.ozelYolla(i)}
 else if(m.f=='telgraf'&&S.rol[i]=='telgrafci'&&!kul.y&&yakin(i,NOK.telgraf,1.8)){const L=G.p.filter(q=>q.i!=i&&S.rol[q.i]!='kostebek');kul.y=1;Ev.oz(i,{k:'not',s:`Merkezden cevap: “${rs(L).ad} temiz.” Sana inanacaklar mı?`,uz:1});Ev.ozelYolla(i)}
 else if(m.f=='paket'){const g=S.giz[i];if(g.t=='paket'&&!g.ok&&yakin(i,NOK.paket(g.n),1.8)&&oda_(i)==4+g.n&&!G.p.some(q=>q.i!=i&&oda_(q.i)==4+g.n))Ev.gizOk(i)}};
Ev.cdY=i=>{const S=Ev.S,t=saat();for(const p of G.p)if(S.rol[p.i]=='kostebek')Ev.oz(p.i,{k:'cd',v:Object.fromEntries(Object.entries(S.cd).map(([a,z])=>[a,Math.max(0,z-t)]))})};
Ev.gizOk=i=>{const g=Ev.S.giz[i];if(g.ok)return;g.ok=1;oy(i).pu+=2;Ev.oz(i,{k:'not',s:'Gizli işini tamamladın. +2 puan, kimse bilmiyor.'});Ev.ozelYolla(i)};
Ev.hasar=s=>{G.hs++;Ev.olay({k:'hasar',s,n:G.hs});if(G.hs>=3)Ev.bitir('hasar');else Ev.yay()};
let evZ=0,evK=0;
Ev.tik=()=>{if(!G||!evim())return;const t=saat(),dt=Math.min(.5,(t-evZ)/1000);evZ=t;const S=Ev.S;
 if(G.faz=='etap'){if(t>G.z0){G.kz=Math.max(0,G.kz-dt*(.0062+(G.vn?.030:0)));if(S.vnz&&t>S.vnz){S.vnz=0;G.vn=1;Ev.olay({k:'buhar'});Ev.yay()}if(G.kz<=0){G.kz=.5;G.vn=0;Ev.hasar('Kazan söndü, tren kara saplandı.');if(G.faz!='etap')return}
   if(!G.lam&&t>S.lz){G.lam=1;Ev.olay({k:'isik',v:1});Ev.yay()}
   for(const p of G.p)if(p.kil&&t>p.kil){p.kil=0;Ev.yay()}
   // kim nerede, hangi kapıdan geçti, gizli işler
   for(const p of G.p){const o=oda_(p.i),e=S.oda[p.i];if(e!==undefined&&e!=o){const k=Math.max(e,o),x=k>=5&&k<=8&&(e==4||o==4)?{x:KAPX(k),o:k}:{x:Ev.P[p.i].x,o:0};S.gec.push({i:p.i,x:x.o?x.x:KAPI.filter(q=>q.oto).sort((a,b)=>Math.abs(a.x-x.x)-Math.abs(b.x-x.x))[0].x,o:x.o,z:t})}S.oda[p.i]=o;const c=S.sayac[p.i]||={};c[o]=(c[o]||0)+dt;const g=S.giz[p.i];if(!g.ok&&!p.uy){const B=G.p.filter(q=>q!=p&&oda_(q.i)==o).map(q=>q.i);if(g.t=='bulus')g.s=o>=5&&o<=8&&!G.kp[o-5]&&B.length==1&&B[0]==g.x?g.s+dt:0;else if(g.t=='yalniz')g.s=o==10&&!B.length?g.s+dt:0;else if(g.t=='izle'&&B.includes(g.x))g.s+=dt;if(g.s>({bulus:20,yalniz:25,izle:60})[g.t])Ev.gizOk(p.i)}}
   Kukla.hepsi(dt,t);if(t>G.bt){Ev.durak();return}}
  if(t-evK>100){evK=t;Ev.konumYay()}}
 else if(G.faz=='durak'){const H=G.p.filter(p=>p.on||p.bot);for(const p of H)if(p.bot&&G.oy[p.i]===undefined&&t>G.z0+8000+p.i%5*4000&&Math.random()<dt*.25)Ev.iste(p.i,{f:'oy',j:Kukla.oy(p.i)});if(!S.er&&H.every(p=>G.oy[p.i]!==undefined)){S.er=1;G.bt=Math.min(G.bt,t+5000);Ev.yay()}if(t>G.bt)Ev.say()}
 else if(G.faz=='sonuc'&&t>G.bt){if(G.son)Ev.sonEk();else{G.et++;Ev.etap()}}};
setInterval(()=>Ev.tik(),50);setInterval(()=>{if(G&&evim())Ag.yolla({t:'nb',z:saat()})},2000);
Ev.durak=()=>{const S=Ev.S,uy=G.p.filter(p=>p.uy);G.vn=0;G.lam=1;S.vnz=0;S.er=0;S.uyH=uy.map(p=>p.i);G.faz='durak';G.z0=saat();G.bt=G.z0+KONUS_SN*1000;G.oy={};G.tel=Ev.telgraf();G.soz=Kukla.soz();if(uy.length){G.uyudu=uy.map(p=>p.ad);for(const p of uy)p.uy=0}else G.uyudu=null;
 G.p.forEach((p,n)=>{p.kil=0;const y=YUVA(n);Ev.P[p.i]={...y,b:0,v:0}});Ev.olay({k:'durak',n:G.et});Ev.yay();Ev.konumYay(1);if(uy.length)Ev.hasar(uy.map(p=>p.ad).join(', ')+(uy.length>1?' istasyona uyuyarak vardı.':' istasyona uyuyarak vardı.'))};
Ev.telgraf=()=>{const S=Ev.S,K=G.p.filter(p=>S.rol[p.i]=='kostebek'),k=rs(K),o=K.length>1?'Köstebeklerden biri':'Köstebek',c=S.sayac[k.i]||{},L=[];
 const gir=S.gec.filter(g=>g.i==k.i&&Math.abs(g.x-6)<.6&&!g.o).length;L.push(`${o} bu etapta kazan dairesinin kapısından ${gir?Math.ceil(gir/2)+' kez geçti':'hiç geçmedi'}.`);
 const en=Object.entries(c).filter(([a])=>![1,3,9].includes(+a)).sort((a,b)=>b[1]-a[1])[0];if(en)L.push(`${o} bu etapta en çok şurada kaldı: ${ODALAR[en[0]].ad}${en[0]>=5&&en[0]<=8?' kompartıman':''}.`);
 const X=rs(G.p.filter(p=>p!=k));if(G.et>0)L.push(`${o}, ${X.ad} DEĞİL.`.replace(/DEĞİL/,S.rol[X.i]=='kostebek'?'olabilir':'değil'));return rs(L)};
Ev.say=()=>{const S=Ev.S,c={};for(const p of G.p){const j=G.oy[p.i];if(j>=0&&j!==undefined)c[j]=(c[j]||0)+1}for(const p of G.p){const g=S.giz[p.i];if(g.t=='suphe'&&!g.ok&&c[g.x])Ev.gizOk(p.i)}
 const L=Object.entries(c).sort((a,b)=>b[1]-a[1]),bir=L.length&&(!L[1]||L[1][1]<L[0][1])&&L[0][1]*2>=G.p.filter(p=>p.on||p.bot).length?+L[0][0]:-1;G.faz='sonuc';G.z0=saat();G.bt=G.z0+9000;G.hukum={i:bir,c,oy:{...G.oy},k:bir>=0&&S.rol[bir]=='kostebek'?1:0};
 if(bir>=0){if(G.hukum.k){for(const p of G.p)if(S.rol[p.i]!='kostebek'&&G.oy[p.i]==bir)p.pu++;const kl=G.p.filter(p=>S.rol[p.i]=='kostebek'&&p.i!=bir);if(!kl.length||1)G.son={k:'yakalandi'}}else oy(bir).kil=1}
 if(!G.son&&G.et>=2)G.son={k:'vardi'};if(G.son)Ev.puan();Ev.olay({k:'hukum'});Ev.yay()};
Ev.puan=()=>{const S=Ev.S,y=G.son.k=='yakalandi';for(const p of G.p){const k=S.rol[p.i]=='kostebek';p.pu+=y?(k?0:3):(k?5:0)}G.son.rol=G.p.map(p=>[p.i,S.rol[p.i],GIZ[S.giz[p.i].t](ad(S.giz[p.i].x),S.giz[p.i].n),S.giz[p.i].ok])};
Ev.bitir=k=>{G.son={k};G.faz='sonuc';G.hukum=null;G.z0=saat();G.bt=G.z0+5000;Ev.puan();Ev.yay()};
Ev.sonEk=()=>{G.faz='son';for(const p of G.p){p.uy=0;p.kil=0}Ev.yay()};
Ev.at=i=>{const p=oy(i);if(!p||!i)return;for(const a in Ev.k)if(Ev.k[a]==i)(Ev.at_||={})[a]=1;for(const k in Ev.bag)if(Ev.bag[k]==i){Ag.yolla({t:'atildi'},k);Ag.at(k);delete Ev.bag[k]}G.p=G.p.filter(q=>q!=p);Ev.yay()};
// ---------- kuklalar: eksik yolcuların yerine dolaşır, kömür atar, tanıklık eder; köstebek çıkarsa yalan söyler
const Kukla={yol(a,x,z){const Y=[],o=odaNo(a.x,a.z),h=odaNo(x,z),k=i=>i>=5&&i<=8;if(o==h){if(h==2&&Math.abs(a.z)>.3)Y.push([a.x,0]);if(h==2)Y.push([x,0]);Y.push([x,z]);return Y}if(k(o))Y.push([KAPX(o),0],[KAPX(o),.93]);let cx=k(o)?KAPX(o):a.x;const hx=k(h)?KAPX(h):x,ileri=hx>cx;const S=[[6.5,0],[7.5,0],[20.7,0],[21.5,0],[22.3,.1],[22.6,.93],[37.2,.93],[37.7,.1],[38.5,0],[39.4,0]];if(o==2)Y.push([a.x,0]);for(const s of ileri?S:[...S].reverse())if(ileri?s[0]>cx+.05&&s[0]<hx-.05:s[0]<cx-.05&&s[0]>hx+.05)Y.push(s);if(k(h))Y.push([hx,.93],[hx,.1]);else if(h==4)Y.push([x,.93]);Y.push([x,z]);return Y},
 hepsi(dt,t){for(const p of G.p){if(!p.bot&&p.on)continue;const e=Ev.P[p.i],b=Ev.S.bot[p.i]||={yol:[],bek:2};e.v=0;e.zt=t;if(p.uy)continue;if(p.kil){e.a+=dt*.3;continue}
  if(b.yol.length){const[x,z]=b.yol[0],dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),h=1.35;const n=odaNo(x,z),o=odaNo(e.x,e.z);if(n!=o&&(n>=5&&n<=8||o>=5&&o<=8)){const q=Math.max(n==4?0:n,o==4?0:o)-5;if(q>=0&&q<4&&!G.kp[q]){G.kp[q]=1;Ev.yay()}}if(d<h*dt+.03){e.x=x;e.z=z;b.yol.shift()}else{e.x+=dx/d*h*dt;e.z+=dz/d*h*dt;e.a=Math.atan2(-dx,-dz);e.v=h}continue}
  if((b.bek-=dt)>0){if(Math.random()<dt*.3)b.da=rs2(-2,2);e.a+=(b.da||0)*dt*.4;continue}if(b.is){const s=b.is;b.is=0;b.bek=rs2(1.5,4);Ev.iste(p.i,s);continue}this.karar(p,e,b,t)}},
 git(b,e,x,z,is,bek){b.yol=this.yol(e,x,z);b.is=is;b.bek=bek},
 karar(p,e,b,t){const S=Ev.S,kos=S.rol[p.i]=='kostebek',o=odaNo(e.x,e.z),uy=G.p.find(q=>q.uy&&odaNo(Ev.P[q.i].x,Ev.P[q.i].z)==o);if(uy&&!kos){const d=Ev.P[uy.i];return this.git(b,e,d.x+.5,d.z*.5,{f:'uyandir',j:uy.i},3)}
  if(kos&&t>G.z0+20000){const Y=G.p.filter(q=>q!=p&&!q.uy&&!q.kil&&odaNo(Ev.P[q.i].x,Ev.P[q.i].z)==o);if(Y.length==1&&t>S.cd.uyut&&S.rol[Y[0].i]!='kostebek'){const d=Ev.P[Y[0].i];if(Math.hypot(d.x-e.x,d.z-e.z)<1.5){b.bek=2;return Ev.iste(p.i,{f:'uyut',j:Y[0].i})}if(Math.random()<.7)return this.git(b,e,d.x+.4,o==2?0:d.z,{f:'uyut',j:Y[0].i},.3)}if(t>S.cd.vana&&!G.vn&&Math.random()<.5)return this.git(b,e,1.62+rs2(0,.3),.7,{f:'vana'},2.5);if(t>S.cd.sigorta&&G.lam&&Math.random()<.4)return this.git(b,e,46.8,-.8,{f:'sigorta'},2.5)}
  if(G.vn&&Math.random()<(kos?.1:.5))return this.git(b,e,1.62,.7,{f:'vana'},1.8);if(!G.lam&&!kos&&Math.random()<.5)return this.git(b,e,46.8,-.8,{f:'sigorta'},3);
  if(G.kz<.62&&Math.random()<.55)return this.git(b,e,2.5+rs2(-.3,.4),-.28,{f:'komur'},2.2);
  const h=rs([[9+Math.random()*11,0],[9+Math.random()*11,0],[23.5+Math.random()*13,.95],[3.5,rs2(-.2,.6)],[41+Math.random()*4,rs2(-.3,.3)],[KAPX(5+(Math.random()*4|0)),-.35]]);this.git(b,e,h[0],h[1],0,rs2(4,13))},
 soz(){const S=Ev.S,C={};for(const p of G.p)if(p.bot){const kos=S.rol[p.i]=='kostebek',c=Object.entries(S.sayac[p.i]||{}).filter(([a])=>![1,3,9].includes(+a)).sort((a,b)=>b[1]-a[1]);const o=kos?rs([2,4,2]):+(c[0]?.[0]??2);let s=rs(['En çok {} dolaştım.','Çoğunlukla {} oyalandım.','Beni {} görenler vardır.']).replace('{}',{0:'kazan dairesinde',2:'yemekli vagonda',4:'koridorda',10:'bagajda'}[o]||`${o-4} numarada`);
   const g=S.log.filter(l=>l.i!=p.i&&['komur','vana','sigorta','sikti'].includes(l.t));if(S.uyH?.includes(p.i))s+=' Sonra biri beni uyuttu, yüzünü göremedim.';else if(kos){const x=rs(G.p.filter(q=>q!=p&&S.rol[q.i]!='kostebek'));s+=` ${x.ad} bagajdan çıkarken telaşlıydı, benden söylemesi.`}else if(g.length&&Math.random()<.75){const l=rs(g);s+=` ${ad(l.i)} yanımdan geçti, elleri ${l.t=='sigorta'?'yağlıydı':'kömürlüydü'}.`}C[p.i]=s}return C},
 oy(i){const S=Ev.S,kos=S.rol[i]=='kostebek',L=G.p.filter(p=>p.i!=i&&(!kos||S.rol[p.i]!='kostebek'));const v={};for(const q in G.oy)if(G.oy[q]>=0)v[G.oy[q]]=(v[G.oy[q]]||0)+1;const c=L.map(p=>[p.i,Math.random()*2+(v[p.i]||0)*.8+(!kos&&S.rol[p.i]=='kostebek'?.12+G.et*.28:0)]).sort((a,b)=>b[1]-a[1]);return Math.random()<.14?-1:c[0][0]}};
