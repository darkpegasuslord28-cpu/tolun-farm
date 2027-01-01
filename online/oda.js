// Oda: durum yalnız oda sahibinde tutulur, ötekiler gösterir ve istek yollar
const MAKS=8,OYUN={};   // OYUN[ad]={en az, bot, ev:{bas,ist,tik}, goster:{kur,guncelle,mesaj,kapat}}
let O=null,BEN=-1,FARK=0,ODA={anahtar:{},bag:{},cihaz:{}};   // O: herkesin gördüğü durum
const evim=()=>Ag.ev,evSaat=()=>saat()+FARK,oyuncu=i=>O?.p.find(p=>p.i==i),adi=i=>oyuncu(i)?.ad??'?',varMi=p=>p&&(p.on||p.bot);
const Oda={
  ac(kod,ad,a){BEN=0;FARK=0;ODA={anahtar:{},bag:{},cihaz:{}};O={kod,faz:'lobi',p:[{i:0,ad,a,hz:1,on:1,w:0,k:0}],sec:'sec',ku:null,o:'',g:null,no:1};this.evKur();this.yay()},
  // sayfayı yenileyen oda sahibi aynı odayı geri açar
  geri(){const s=otu.al('ev');if(!s||Date.now()-s.z>36e5)return false;BEN=0;FARK=0;O=s.O;ODA={anahtar:s.a,bag:{},cihaz:{}};O.faz='lobi';O.g=null;O.ku=null;for(const p of O.p)if(p.i)p.on=0;O.p=O.p.filter(p=>!p.bot);this.evKur();this.yay();return true},
  evKur(){clearInterval(this.iv);Ag.kur(O.kod,true,{acildi:()=>{App.durum('');this.yay()},dolu:n=>{App.durum(T('koptu'))},hata:()=>App.durum(T('koptu')),gitti:k=>{const i=ODA.bag[k];delete ODA.bag[k];if(i!==undefined&&!Object.values(ODA.bag).includes(i))this.ayril(i)},mesaj:(m,k)=>this.evMesaj(m,k)});
    this.evDongu()},
  evDongu(){clearInterval(this.iv);let son=saat();this.iv=setInterval(()=>{const z=saat(),dt=Math.min(1,(z-son)/1000);son=z;if(O.faz=='oyun')try{OYUN[O.o].ev.tik?.(dt)}catch(e){console.error(e);this.lobi()}
      if(O.faz=='sonuc'&&O.ku&&!O.ku.bit&&z>O.sz)this.kupaDevam();
      for(const k in ODA.bag)if(z-(ODA.cihaz[k]||0)>11000){const i=ODA.bag[k];delete ODA.bag[k];this.ayril(i)}if(z-(this.bz||0)>2500){this.bz=z;Ag.yolla({t:'nbz',z})}},100)},
  ayril(i){const p=oyuncu(i);if(!p)return;p.on=0;p.hz=0;if(O.faz=='oyun')OYUN[O.o].ev.ayril?.(i);this.yay();setTimeout(()=>{if(O&&evim()&&!oyuncu(i)?.on&&O.faz=='lobi'){O.p=O.p.filter(q=>q.i!=i||q.on);this.yay()}},25000)},
  evMesaj(m,k){ODA.cihaz[k]=saat();let i=ODA.bag[k];
    if(m.t=='gel'){const an=typeof m.an=='string'?m.an.slice(0,40):'';if(an.length<8)return;if(ODA.bag[k]!==undefined&&ODA.anahtar[an]!==ODA.bag[k])return;if(ODA.atilan?.[an]){Ag.yolla({t:'at'},k);Ag.at(k);return}
      i=ODA.anahtar[an];let p=i!==undefined&&oyuncu(i);if(!p){O.p=O.p.filter(q=>!q.bot||O.faz!='lobi');if(O.p.filter(q=>!q.bot).length>=MAKS){const e=O.p.find(q=>!q.on&&q.i);if(!e||O.faz!='lobi'){Ag.yolla({t:'dolu'},k);Ag.at(k);return}O.p=O.p.filter(q=>q!=e)}i=++O.no;ODA.anahtar[an]=i;p={i,ad:'',a:0,hz:0,on:1,w:0,k:0};O.p.push(p)}
      for(const q in ODA.bag)if(ODA.bag[q]==i&&q!=k)delete ODA.bag[q];ODA.bag[k]=i;p.on=1;p.ad=this.tekAd(adTemiz(m.ad)||'Pofu',i);p.a=num(m.a,0,KAR.length-1)|0;for(let q=0;q<KAR.length&&O.p.some(x=>x!=p&&x.a==p.a);q++)p.a=(p.a+1)%KAR.length;Ag.yolla({t:'sen',i},k);this.yay();if(O.faz=='oyun')OYUN[O.o].ev.dondu?.(i,x=>Ag.yolla({t:'ozel',m:x},k));Ses.c('gel');return}
    if(i===undefined){if(m.t!='bip')Ag.yolla({t:'kim'},k);return}this.istek(i,m)},
  tekAd(ad,i){let s=ad,n=2;while(O.p.some(p=>p.i!=i&&p.ad.toLowerCase()==s.toLowerCase()))s=ad.slice(0,11)+' '+n++;return s},
  istek(i,m){const p=oyuncu(i);if(!p)return;if(m.t=='hz'){p.hz=m.v?1:0;this.yay()}else if(m.t=='is'&&O.faz=='oyun')OYUN[O.o].ev.ist(i,m.m||{});else if(m.t=='em'){const z=saat();if(z-(p._e||0)<450)return;ODA.em=ODA.em||{};if(z-(ODA.em[i]||0)<450)return;ODA.em[i]=z;this.herkes({t:'em',i,e:num(m.e,0,7)|0})}else if(m.t=='cik'&&i){for(const k in ODA.bag)if(ODA.bag[k]==i)delete ODA.bag[k];if(O.faz=='lobi')O.p=O.p.filter(q=>q.i!=i);else this.ayril(i);this.yay()}},
  herkes(m){Ag.yolla(m);App.mesaj(m)},ozel(i,x){if(i==0){App.mesaj({t:'ozel',m:x});return}for(const k in ODA.bag)if(ODA.bag[k]==i)Ag.yolla({t:'ozel',m:x},k)},
  yay(){if(!O||!evim())return;O.z=saat();Ag.yolla({t:'d',o:O});otu.yaz('ev',{z:Date.now(),O,a:ODA.anahtar});App.guncelle()},
  // ---- oda sahibinin düğmeleri
  secim(s){if(O.faz!='lobi')return;O.sec=s;this.yay()},
  at(i){if(!i)return;ODA.atilan=ODA.atilan||{};for(const a in ODA.anahtar)if(ODA.anahtar[a]==i)ODA.atilan[a]=1;for(const k in ODA.bag)if(ODA.bag[k]==i){Ag.yolla({t:'at'},k);delete ODA.bag[k];Ag.at(k)}if(O.faz=='oyun')OYUN[O.o].ev.ayril?.(i);O.p=O.p.filter(p=>p.i!=i);this.yay()},
  basla(){if(O.faz!='lobi')return;if(O.sec=='kupa'){O.ku={s:['sec','plane','court'],n:0};for(const p of O.p)p.k=0;this.oyun(O.ku.s[0])}else{O.ku=null;this.oyun(O.sec)}},
  oyun(o){O.p=O.p.filter(p=>p.on&&!p.bot||p.bot&&O.ku&&O.ku.n);const g=OYUN[o];while(O.p.length<g.enAz){const ad=['Zizi','Momo','Tiko','Lumi'].find(n=>!O.p.some(p=>p.ad==n))||'Nino',a=KAR.findIndex((_,n)=>!O.p.some(p=>p.a==(n*3+4)%KAR.length));O.p.push({i:++O.no,ad:this.tekAd(ad,-1),a:(a*3+4)%KAR.length,bot:1,hz:1,on:1,w:0,k:0})}O.o=o;O.faz='oyun';Say(O.solo?'tek':'oyun');if(!O.solo&&!ODA.sayildi&&O.p.filter(p=>p.on&&!p.bot).length>1){ODA.sayildi=1;Say('grup')}O.g={an:++O.no};g.ev.bas();this.yay()},
  bitir(pu){if(O.faz!='oyun')return;const L=O.p.map(p=>({i:p.i,p:Math.round(pu[p.i]||0)})).sort((a,b)=>b.p-a.p),KP=[10,7,5,3,2,1,1,1];let s=0;L.forEach((x,n)=>{if(n&&x.p<L[n-1].p)s=n;x.s=s});
    for(const x of L){const p=oyuncu(x.i);if(!x.s&&x.p>0)p.w++;if(O.ku)p.k+=KP[x.s]||1}if(O.ku){O.ku.n++;O.ku.bit=O.ku.n>=O.ku.s.length;O.sz=saat()+11000;if(O.ku.bit){const m=Math.max(...O.p.map(p=>p.k));O.ku.sm=O.p.filter(p=>p.k==m).map(p=>p.i)}}O.faz='sonuc';O.son=L;O.g=null;this.yay()},
  kupaDevam(){if(O.faz=='sonuc'&&O.ku&&!O.ku.bit)this.oyun(O.ku.s[O.ku.n])},
  tekrar(){if(O.faz!='sonuc')return;if(O.ku&&!O.ku.bit)return this.kupaDevam();const s=O.ku?'kupa':O.o;O.faz='lobi';O.sec=s;this.basla()},
  lobi(){O.faz='lobi';O.g=null;O.ku=null;O.p=O.p.filter(p=>p.on&&!p.bot);for(const p of O.p)p.hz=p.i?0:1;this.yay()},
  // ---- katılan taraf
  katil(kod,ad,a){O=null;BEN=-1;FARK=-1e15;let an=otu.al('an'+kod);if(!an){an=rastKod(20);otu.yaz('an'+kod,an)}const gel=()=>{FARK=-1e15;this.sz=saat();Ag.yolla({t:'gel',an,ad,a})};clearInterval(this.iv);let yk=0,ilk=saat();
    Ag.kur(kod,false,{acildi:gel,yok:()=>{yk=1;App.durum(T('sahipBekle'));clearTimeout(this.yz);this.yz=setTimeout(()=>yk=0,9000)},hata:()=>App.durum(T('koptu')),koptu:()=>App.durum(T('koptu')),mesaj:m=>{this.sz=saat();
      if(m.t=='d'){if(!m.o||!Array.isArray(m.o.p))return;FARK=Math.max(FARK,m.o.z-saat());O=m.o;if(BEN>=0)App.durum('');App.guncelle()}else if(m.t=='nbz')FARK=Math.max(FARK,num(m.z,0,1e15)-saat());else if(m.t=='sen'){BEN=m.i;App.durum('');App.guncelle()}else if(m.t=='kim')gel();else if(m.t=='at'||m.t=='dolu'||m.t=='son'){this.birak();App.bitti(T(m.t=='at'?'atildin':m.t=='dolu'?'dolu':'kapandi'))}else App.mesaj(m)}});
    ilk=saat();this.iv=setInterval(()=>{if(Ag.acik)ilk=saat();else if(!yk&&saat()-ilk>16000)App.durum(T('agYok'));Ag.yolla({t:'bip'});if(Ag.acik&&saat()-this.sz>8500)App.durum(T('sahipBekle'));if(Ag.acik&&BEN<0&&O==null)gel()},2500)},
  iste(m){if(evim())this.istek(0,m);else Ag.yolla(m)},
  birak(){clearInterval(this.iv);if(evim()){Ag.yolla({t:'son'});otu.yaz('ev',null)}else Ag.yolla({t:'cik'});const n=Ag.no;O=null;BEN=-1;setTimeout(()=>{if(Ag.no==n)Ag.kapat()},250)}};
const yap=m=>Oda.iste({t:'is',m});
