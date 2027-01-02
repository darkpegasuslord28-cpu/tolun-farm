// Tek Kart kuralları. Yalnız oda sahibinin cihazında çalışır; kimin elinde ne olduğu herkese yayılan G içinde YOKTUR, el yalnız sahibine gider.
// kart no -> [renk, değer]   renk 0 kırmızı 1 sarı 2 yeşil 3 mavi 4 joker   değer 0-9, 10 pas, 11 yön, 12 +2, 13 joker, 14 +4
const DES=[];for(let r=0;r<4;r++){DES.push([r,0]);for(let v=1;v<13;v++)DES.push([r,v],[r,v])}for(let i=0;i<4;i++)DES.push([4,13],[4,14]);
const RAD=['Kırmızı','Sarı','Yeşil','Mavi'],kartPuan=c=>{const v=DES[c][1];return v<10?v:v<13?20:50};
// kart şu an atılabilir mi
function uyar(c,G,el){const[r,v]=DES[c],uv=DES[G.ust][1];if(G.ceza)return !!G.ay.bir&&(v==14||v==12&&uv==12);if(v==13)return true;if(v==14)return !!G.ay.dort||!el.some(x=>DES[x][0]==G.renk);return r==G.renk||v==uv}
const BOTAD=['Nar','Ayva','Çınar','Çini','Ceviz'],KARL=['m08','f08','m10','f09','m07','m05'],HEDEF=[0,200,500],SURE=[0,15,25,40];
const Ev={S:null,G:null,
 yeni(ad,kr,an){this.S={el:{},des:[],at:[],an:{0:an},k:{},say:1,bas:-1};this.G={faz:'lobi',elno:0,ay:{bir:dep.al('bir',0),dort:0,sure:25,hedef:200,...dep.al('ay',{})},bot:2,p:[{i:0,ad,kr,on:1,bot:0,pu:0,n:0}],ust:0,renk:0,yon:1,sira:0,ceza:0,cekti:0,des:0,kal:0};this.ev=[];this.botla()},
 // ---- oyuncular
 oy(i){return this.G.p.find(p=>p.i==i)},
 ak(){return this.G.p.filter(p=>!p.bek)},
 son(i,k=1){const L=this.ak(),a=L.findIndex(p=>p.i==i),n=L.length;return L[((a+this.G.yon*k)%n+n)%n].i},
 bosKr(k){const d=this.G.p.map(p=>p.kr);return !d.includes(k)?k:KARL.find(x=>!d.includes(x))||k},
 botla(){const G=this.G;if(G.faz=='oyun'||G.faz=='el')return;const ins=G.p.filter(p=>!p.bot).length;G.bot=clamp(G.bot,ins<2?1:0,6-ins);let b=G.p.filter(p=>p.bot);while(b.length>G.bot){const x=b.pop();G.p=G.p.filter(p=>p!=x)}while(b.length<G.bot){const ad=BOTAD.find(a=>!G.p.some(p=>p.ad==a));const q={i:this.S.say++,ad,kr:this.bosKr(KARL.find(k=>!G.p.some(p=>p.kr==k))||KARL[0]),on:1,bot:1,pu:0,n:0};G.p.push(q);b.push(q)}},
 katil(k,m){const S=this.S,G=this.G,an=String(m.an||'').slice(0,24),ad=adTemiz(m.ad)||'Misafir';if(an.length<8)return;let i=Object.keys(S.an).find(x=>S.an[x]==an&&this.oy(+x)),p;
  if(i!==undefined&&+i!=0){p=this.oy(+i);if(p.k&&p.k!=k)Ag.at(p.k)}
  else{if(G.p.filter(q=>!q.bot).length>=6){Ag.yolla({t:'dolu'},k);return}const oyn=G.faz=='oyun'||G.faz=='el',b=G.p.find(q=>q.bot);
   if(oyn&&b){p=b;p.bot=0;p.pu=0}else if(!oyn){p={i:S.say++,pu:0,n:0};const ins=G.p.filter(q=>!q.bot).length+1;G.bot=Math.min(G.bot,6-ins);if(G.bot>0&&ins>1)G.bot--;const ix=G.p.findIndex(q=>q.bot);ix<0?G.p.push(p):G.p.splice(ix,0,p)}else if(G.p.length<6){p={i:S.say++,pu:0,n:0,bek:1};G.p.push(p)}else{Ag.yolla({t:'dolu'},k);return}
   S.an[p.i]=an;p.kr='';p.kr=this.bosKr(KARL.includes(m.kr)?m.kr:KARL[0]);const ay=G.p.filter(q=>q!=p&&q.ad==ad).length;p.ad=ay?(ad.slice(0,12)+' '+(ay+1)):ad;p.bot=0}
  p.on=1;p.git=0;p.mk=0;S.k[k]=p.i;p.pid=k;this.botla();Ag.yolla({t:'ben',i:p.i},k);this.yay()},
 gitti(k,bil){const S=this.S,i=S?.k[k];if(i===undefined)return;delete S.k[k];const p=this.oy(i);if(!p||p.pid!=k)return;p.on=0;p.mk=0;p.pid=0;if(bil){p.git=1;if(this.G.faz=='lobi'||this.G.faz=='son')this.sil(i)}this.S.botZ=saat()+2500;this.yay()},
 sil(i){const G=this.G;G.p=G.p.filter(p=>p.i!=i);delete this.S.an[i];delete this.S.el[i];this.botla()},
 // oda sahibi birini çıkarır: oyun sürerken yerine bot oynar
 at(i){const p=this.oy(i);if(!i||!p||p.bot)return;const k=p.pid;if(k){Ag.yolla({t:'atildi'},k);delete this.S.k[k];Ag.at(k)}delete this.S.an[i];if(this.G.faz=='oyun'||this.G.faz=='el'){if(p.bek)this.sil(i);else Object.assign(p,{bot:1,on:1,pid:0,mk:0,ad:BOTAD.find(a=>!this.G.p.some(q=>q.ad==a))||'Bot',pu:0})}else this.sil(i);this.yay()},
 mesaj(m,k){const i=this.S?.k[k];if(m.t=='gir')return this.katil(k,m);if(i===undefined)return Ag.yolla({t:'kim'},k);if(m.t=='is')this.is(i,m);else if(m.t=='mk'){this.oy(i).mk=m.v?1:0;this.yay()}else if(m.t=='em')this.em(i,m.e);else if(m.t=='cik')this.gitti(k,1)},
 em(i,e){const p=this.oy(i);if(!p||!(e>=0&&e<8)||saat()-(p.ez||0)<700)return;this.ez=this.ez||{};if(saat()-(this.ez[i]||0)<700)return;this.ez[i]=saat();const m={t:'em',i,e:e|0};Ag.yolla(m);Ek.em(m)},
 // ---- yayın: herkese ortak durum, kişiye kendi eli
 yay(){const G=this.G,S=this.S,ev=this.ev;this.ev=[];G.kal=S.bt?Math.max(0,S.bt-saat()):0;G.des=S.des.length;for(const[k,i]of Object.entries(S.k))Ag.yolla({t:'d',g:G,el:S.el[i]||[],ev,c:S.cekK&&G.sira==i?S.cekK:0},k);Ek.al({g:JSON.parse(JSON.stringify(G)),el:[...(S.el[0]||[])],ev,c:G.sira==0?S.cekK:0});otu.yaz('ev',{kod:Ag.kod,G,S:{...S,k:{}},z:Date.now()})},
 olay(t,o={}){this.ev.push({t,...o});this.mes=(this.mes||0)+({dagit:1900,ac:700,at:620,cek:330+(o.k||0)*130,atla:500,yon:600,karil:500,yakala:900,bitti:1000}[t]||0)},
 zaman(){const S=this.S,G=this.G;S.hz=saat()+(this.mes||0);this.mes=0;S.bt=G.ay.sure?S.hz+G.ay.sure*1000:0;S.botZ=S.hz+700+Math.random()*900;if(G.p.some(p=>p.acik))S.botZ=Math.max(S.botZ,S.hz+1900)},
 // ---- el
 basla(yeni){const G=this.G,S=this.S;if(G.faz=='oyun')return;for(const p of [...G.p])if(!p.bot&&!p.on&&(p.git||yeni))this.sil(p.i);if(yeni||G.faz=='lobi'||G.faz=='son'){G.elno=0;for(const p of G.p)p.pu=0}G.faz='lobi';this.botla();for(const p of G.p)delete p.bek;if(G.p.length<2)return;
  G.faz='oyun';G.elno++;G.son=null;S.des=karistir(DES.map((_,i)=>i));S.at=[];S.el={};G.yon=1;G.ceza=0;G.cekti=0;S.cekK=0;for(const p of G.p){S.el[p.i]=S.des.splice(-7);p.n=7;p.tek=p.acik=0}
  const a=S.des.findLastIndex(c=>DES[c][1]<10);G.ust=S.des.splice(a,1)[0];G.renk=DES[G.ust][0];const L=G.p;S.bas=S.bas<0?Math.random()*L.length|0:(S.bas+1)%L.length;G.sira=L[S.bas%L.length].i;this.olay('dagit',{k:7});this.olay('ac',{c:G.ust});this.zaman();this.yay()},
 // desteden k kart; deste biterse atılanlar karılır
 ver(i,k,ce){const S=this.S,p=this.oy(i),L=[];for(let n=0;n<k;n++){if(!S.des.length){if(!S.at.length)break;S.des=karistir(S.at);S.at=[];this.olay('karil')}L.push(S.des.pop())}S.el[i].push(...L);p.n=S.el[i].length;p.tek=p.acik=0;if(L.length)this.olay('cek',{i,k:L.length,ce:ce?1:0});return L},
 gec(j){const G=this.G;G.sira=j;G.cekti=0;this.S.cekK=0;this.oy(j).tek=0;this.zaman()},
 is(i,m){const G=this.G,S=this.S,p=this.oy(i);if(!p||G.faz!='oyun'||p.bek)return;
  if(m.f=='tek'){if(p.acik){p.acik=0;this.olay('tek',{i});this.yay()}else if(G.sira==i&&p.n==2&&!p.tek){p.tek=1;this.yay()}return}
  if(m.f=='yak'){const q=G.p.find(x=>x.acik&&x.i!=i);if(!q)return;q.acik=0;this.olay('yakala',{i,j:q.i});this.ver(q.i,2,1);S.hz=Math.max(S.hz,saat())+1200;if(S.bt)S.bt+=1200;S.botZ=Math.max(S.botZ,S.hz+900);this.yay();return}
  if(G.sira!=i||saat()<S.hz-700)return;const el=S.el[i];
  if(m.f=='at'){const c=m.c,r=m.r;if(!Number.isInteger(c)||!el.includes(c)||G.cekti&&c!=S.cekK||!uyar(c,G,el))return;const[kr,v]=DES[c];if(kr==4&&!(r===0||r===1||r===2||r===3))return;
   for(const q of G.p)if(q.i!=i)q.acik=0;el.splice(el.indexOf(c),1);S.at.push(G.ust);G.ust=c;G.renk=kr==4?r:kr;p.n=el.length;this.olay('at',{i,c,r:G.renk});
   if(p.n==1){if(p.tek)this.olay('tek',{i});else{p.acik=1;this.yakPlan(i)}}p.tek=0;const j=this.son(i),iki=this.ak().length==2;
   if(v==12||v==14){const k=v==12?2:4;if(!p.n||!G.ay.bir){this.ver(j,G.ceza+k,1);G.ceza=0;if(p.n){this.olay('atla',{i:j});this.gec(this.son(i,2))}}else{G.ceza+=k;this.gec(j)}}
   else if(v==10||v==11&&iki){if(v==11){G.yon*=-1;this.olay('yon')}this.olay('atla',{i:j});this.gec(this.son(i,2))}
   else{if(v==11){G.yon*=-1;this.olay('yon')}this.gec(this.son(i))}
   if(!p.n)this.bitir(i);this.yay();return}
  if(m.f=='cek'){if(G.cekti)return;for(const q of G.p)if(q.i!=i)q.acik=0;if(G.ceza){this.ver(i,G.ceza,1);G.ceza=0;this.gec(this.son(i))}else{const[c]=this.ver(i,1);if(c!==undefined&&uyar(c,G,S.el[i])){G.cekti=1;S.cekK=c;this.zaman()}else this.gec(this.son(i))}this.yay();return}
  if(m.f=='pas'&&G.cekti){this.gec(this.son(i));this.yay()}},
 bitir(i){const G=this.G,S=this.S,p=this.oy(i);let t=0;const el={};for(const q of this.ak())if(q.i!=i){el[q.i]=S.el[q.i];for(const c of S.el[q.i])t+=kartPuan(c)}p.pu+=t;G.son={i,t,el};this.olay('bitti',{i});G.faz=!G.ay.hedef||p.pu>=G.ay.hedef?'son':'el';S.hz=saat()+this.mes;this.mes=0;S.bt=G.faz=='el'?S.hz+14000:0},
 // ---- botlar ve bağlantısı kopanlar
 yakPlan(i){const S=this.S,b=this.ak().filter(q=>q.bot&&q.i!=i);S.yak=b.length&&Math.random()<.6?{i,j:b[Math.random()*b.length|0].i,z:saat()+(this.mes||0)+1000+Math.random()*700}:null;const p=this.oy(i);S.tekZ=p.bot&&Math.random()<.4?{i,z:saat()+(this.mes||0)+700}:null},
 dus(i){const G=this.G,S=this.S,el=S.el[i],L=(G.cekti?[S.cekK]:el).filter(c=>uyar(c,G,el));if(!L.length)return{f:G.cekti?'pas':'cek'};const say=[0,0,0,0];for(const c of el)if(DES[c][0]<4)say[DES[c][0]]++;const teh=Math.min(...this.ak().filter(q=>q.i!=i).map(q=>q.n)),sn=this.oy(this.son(i)).n;
  const d=c=>{const[r,v]=DES[c];let s=r<4?say[r]*2+(v<10?v*.5:3):-6-(v==14?3:0);if(v>=10&&v!=13&&sn<=2)s+=v>=12?16:10;if(r==4&&teh<=2)s+=7;if(el.length<=2&&r==4)s+=6;return s+Math.random()*2};L.sort((a,b)=>d(b)-d(a));const r=say.indexOf(Math.max(...say));return{f:'at',c:L[0],r}},
 tik(){const S=this.S,G=this.G,z=saat();if(!S||!Ag.ev)return;if(G.faz=='el'&&z>S.bt)return this.basla();if(G.faz!='oyun')return;
  if(S.tekZ&&z>S.tekZ.z){const t=S.tekZ;S.tekZ=null;this.is(t.i,{f:'tek'})}if(S.yak&&z>S.yak.z){const y=S.yak;S.yak=null;if(this.oy(y.i)?.acik)this.is(y.j,{f:'yak'})}
  const p=this.oy(G.sira);if(!p||z<S.hz)return;const oto=p.bot||!p.on;
  if(oto?z>S.botZ:S.bt&&z>S.bt){const h=oto?this.dus(p.i):{f:G.cekti?'pas':'cek'};if(oto&&p.n==2&&h.f=='at'&&Math.random()<.85)p.tek=1;this.is(p.i,h)}
  else if(!oto&&G.ceza&&z>S.hz+1300&&!S.el[p.i].some(c=>uyar(c,G,S.el[p.i])))this.is(p.i,{f:'cek'})},
 ayar(k,v){const G=this.G;if(G.faz!='lobi'&&G.faz!='son')return;if(k=='bot')G.bot+=v;else G.ay[k]=v;dep.yaz('ay',G.ay);this.botla();this.yay()},
 geri(s){this.S=s.S;this.G=s.G;this.ev=[];for(const p of this.G.p)if(p.i&&!p.bot){p.on=0;p.pid=0;p.mk=0}this.S.yak=this.S.tekZ=null;const z=saat();this.S.hz=z+1500;this.S.botZ=z+6000;this.S.bt=this.G.faz=='oyun'&&this.G.ay.sure?z+this.G.ay.sure*1000:this.G.faz=='el'?z+14000:0}};
setInterval(()=>{try{Ev.tik()}catch(e){console.error(e)}},150);
