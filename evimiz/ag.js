// Evimiz: ortak araçlar, ağ ve mikrofon
const $=(s,e=document)=>e.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),
saat=()=>performance.now(),num=(x,a,b,v=0)=>typeof x=='number'&&isFinite(x)?clamp(x,a,b):v,
tohum=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
karistir=(L,r=Math.random)=>{L=[...L];for(let i=L.length;i-->1;){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},
rastKod=(n,a='ABCDEFGHJKMNPQRSTUVWXYZ23456789')=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>a[x%a.length]).join(''),
dep={al(k,v){try{const x=localStorage.getItem('ev-'+k);return x===null?v:JSON.parse(x)}catch{return v}},yaz(k,v){try{localStorage.setItem('ev-'+k,JSON.stringify(v))}catch{}}},
otu={al(k){try{return JSON.parse(sessionStorage.getItem('ev-'+k))}catch{return null}},yaz(k,v){try{v==null?sessionStorage.removeItem('ev-'+k):sessionStorage.setItem('ev-'+k,JSON.stringify(v))}catch{}}},
adTemiz=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
// ---------- ağ: oda sahibi merkez, herkes ona bağlanır. ?net=bc yalnız aynı cihazda deneme içindir
const Ag={ev:false,kod:'',cs:new Map(),acik:false,peer:null,bc:null,no:0,
  kur(kod,ev,ol){this.kapat();this.kod=kod;this.ev=ev;this.ol=ol;const no=++this.no;this.say=new Map();
    if(new URLSearchParams(location.search).get('net')=='bc'){const id=this.id=ev?'H':'m'+rastKod(6),b=this.bc=new BroadcastChannel('evimiz-'+kod);b.onmessage=e=>{const{k,h,m}=e.data;if(h!=id)return;if(ev&&!this.cs.has(k))this.cs.set(k,{bc:k});if(!ev&&!this.acik){this.acik=true;ol.acildi?.()}this.gelen(k,m)};if(ev){this.acik=true;setTimeout(()=>ol.acildi?.())}else{const d=()=>{if(this.no==no&&!this.acik){b.postMessage({k:id,h:'H',m:{t:'bip'}});setTimeout(d,500)}};d()}return}
    const P='tolunev1-',p=this.peer=new Peer(ev?P+kod:undefined,window.PEER_OPT||{});let bekle=0;
    const bagla=c=>{let bitti=0;const bit=()=>{if(bitti++)return;if(ev){if(this.cs.get(c.peer)===c){this.cs.delete(c.peer);ol.gitti?.(c.peer)}}else if(this.c===c){this.c=null;this.acik=false;ol.koptu?.()}};
      c.on('open',()=>{if(this.no!=no)return c.close();if(ev){if(this.cs.size>=4)return c.close();this.cs.set(c.peer,c)}else{if(this.acik)return c.close();this.c=c;this.acik=true;ol.acildi?.()}});
      c.on('close',bit);c.on('error',bit);c.on('data',m=>{if(this.no==no)this.gelen(c.peer,m)});c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')bit()})};
    const ara=()=>{if(this.no==no&&!ev&&!this.acik&&p.open&&!p.disconnected)bagla(p.connect(P+kod,{reliable:true}))};this.ara=ara;
    p.on('call',c=>Mik.gelen(c));p.on('open',id=>{if(this.no!=no)return;this.id=id;if(ev){this.acik=true;ol.acildi?.()}else ara()});p.on('connection',c=>ev?bagla(c):c.close());
    p.on('disconnected',()=>setTimeout(()=>{if(this.no==no&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500));
    p.on('error',e=>{if(this.no!=no)return;if(e.type=='peer-unavailable')ol.yok?.();else if(e.type=='unavailable-id'){if(ol.dolu?.(++bekle)!==false)setTimeout(()=>this.no==no&&this.kur(kod,ev,ol),3500)}else if(p.destroyed||['network','server-error','socket-error','socket-closed','browser-incompatible'].includes(e.type))ol.hata?.(e.type)});
    clearInterval(this.iv);this.iv=setInterval(ara,4000)},
  // her cihazın mesajı sayılır: aşırı mesaj ve bozuk veri düşer
  gelen(k,m){if(!m||typeof m!='object'||typeof m.t!='string')return;if(this.ev){const s=this.say.get(k)||{n:0,z:0},z=saat();if(z-s.z>1000){s.z=z;s.n=0}this.say.set(k,s);if(++s.n>70)return}this.ol.mesaj?.(m,k)},
  yolla(m,k){if(this.bc){this.ev?(k?[k]:[...this.cs.keys()]).forEach(h=>this.bc?.postMessage({k:'H',h,m})):this.bc.postMessage({k:this.id,h:'H',m});return}
    const L=this.ev?(k?[this.cs.get(k)]:[...this.cs.values()]):[this.c];for(const c of L)if(c?.open&&!(m.hafif&&(c.dataChannel?.bufferedAmount||0)>40000))try{c.send(m)}catch{}},
  at(k){const c=this.cs.get(k);this.cs.delete(k);if(c?.close)setTimeout(()=>c.close(),300)},
  kapat(){this.no++;clearInterval(this.iv);try{this.bc?.close();this.peer?.destroy()}catch{}this.bc=this.peer=this.c=null;this.cs.clear();this.acik=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;const p=Ag.peer;if(p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}setTimeout(()=>Ag.ara?.(),400)});

// ---------- mikrofon: herkes herkesle; ses odadakilere doğrudan gider, kaydedilmez
const SDPA={sdpTransform:s=>s.replace(/(a=fmtp:\d+ [^\r\n]*useinbandfec=1[^\r\n]*)/g,'$1;maxaveragebitrate=24000;usedtx=1')};
const Mik={acik:false,sus:false,hata:'',cag:[],ara:{},bek:{},liste:[],KS:{},
 async ac_(yn){this.hata='';sesAc();if(!navigator.mediaDevices?.getUserMedia){this.hata='Bu tarayıcı mikrofonu desteklemiyor. Linki Chrome ya da Safari’de aç.';return false}this.z=saat();try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}const kul=dep.al('kulaklik',0);let h;try{h=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!kul,noiseSuppression:!kul,autoGainControl:true}})}catch(e){this.hata=e.name=='NotAllowedError'?'Mikrofona izin verilmedi. Adres çubuğundaki kilit simgesinden izin ver, sonra tekrar dokun.':e.name=='NotFoundError'?'Mikrofon bulunamadı.':'Mikrofon açılamadı. Başka bir uygulama (arama gibi) kullanıyor olabilir.';return false}
  this.kapat_(1);this.z=saat();/* iPhone mikrofonu açınca eski ses motoru susar: yenisi kurulur */if(IOS&&!yn)sesKur();ac.resume?.().catch(()=>{});this.ham=h;const s=ac.createMediaStreamSource(h),g=ac.createGain(),an=ac.createAnalyser(),d=ac.createMediaStreamDestination();an.fftSize=256;s.connect(g);g.connect(an);g.connect(d);Object.assign(this,{s,g,an,akis:d.stream,b:new Uint8Array(256),acik:true,sus:false,ara:{}});h.getAudioTracks()[0].addEventListener('ended',()=>{if(this.ham===h){this.acik=false;this.degisti?.()}});h.getAudioTracks()[0].addEventListener('unmute',()=>ac?.resume?.().catch(()=>{}));dep.yaz('mik',1);this.cagir();this.degisti?.();return true},
 kapat_(yari){try{this.ham?.getTracks().forEach(t=>t.stop());this.s?.disconnect()}catch{}this.acik=false;if(!yari){this.akis=null;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}for(const c of this.cag)try{c.close()}catch{}this.cag=[];this.ara={}}},
 cevir(){if(!this.acik)return;this.sus=!this.sus;this.g.gain.setTargetAtTime(this.sus?0:1,ac.currentTime,.02);this.degisti?.()},
 sev(k){const q=k?this.KS[k]:this;if(!q?.an||!k&&(!this.acik||this.sus))return 0;q.an.getByteTimeDomainData(q.b);let m=0;for(const v of q.b)m=Math.max(m,Math.abs(v-128));return Math.min(1,m/60)},
 cagir(){const p=Ag.peer;if(!this.akis||!p||p.destroyed)return;for(const id of this.liste){if(!id||id==Ag.id||this.ara[id])continue;if(Ag.id>id&&!this.bek[id]){this.bek[id]=1;setTimeout(()=>this.cagir(),2600);continue}this.ara[id]=1;try{const c=p.call(id,this.akis,SDPA);if(!c){delete this.ara[id];continue}c._ben=1;c._mik=this.akis;this.cag.push(c);c.on('stream',s=>this.geldi(id,s));const k=()=>{delete this.ara[id]};c.on('close',k);c.on('error',k)}catch{delete this.ara[id]}}},
 gelen(c){if(c.metadata?.film)return filmGelen(c);if(!this.liste.includes(c.peer)){c.close();return}const vr=this.cag.some(q=>q._ben&&q.peer==c.peer&&q._mik===this.akis&&q.open);c.answer(vr?undefined:this.akis||undefined,SDPA);if(this.akis&&!vr){this.ara[c.peer]=1;const k=()=>{delete this.ara[c.peer]};c.on('close',k);c.on('error',k)}this.cag.push(c);c.on('stream',s=>this.geldi(c.peer,s))},
 geldi(id,st){if(!ac||!st.getAudioTracks().length||this.KS[id]?.st===st)return;try{this.KS[id]?.g.disconnect()}catch{}const a=new Audio();a.srcObject=st;a.muted=true;a.play().catch(()=>{});const s=ac.createMediaStreamSource(st),f=ac.createBiquadFilter(),g=ac.createGain(),p=pan3(0,1.5,0,{ref:2.4,rol:.9,hafif:1}),an=ac.createAnalyser();f.type='lowpass';f.frequency.value=16000;g.gain.value=0;an.fftSize=256;s.connect(an);s.connect(f);f.connect(g);g.connect(p);p.connect(KONUS);this.KS[id]={a,s,f,g,p,an,st,b:new Uint8Array(256)}},
 // v: duyulma 0-1, k: duvar arkası süzgeci
 yer(id,x,z,v,k){const q=this.KS[id];if(!q||saat()-(q.z||0)<100)return;q.z=saat();const t=ac.currentTime;q.g.gain.setTargetAtTime(v*2*(SEV.kisi?.[id]??1),t,.12);q.f.frequency.setTargetAtTime(k,t,.12);if(q.p.positionX){q.p.positionX.setTargetAtTime(x,t,.06);q.p.positionZ.setTargetAtTime(z,t,.06)}}};
setInterval(()=>Mik.cagir(),5000);
