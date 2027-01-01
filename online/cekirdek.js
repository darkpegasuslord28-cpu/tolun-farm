// Ortak araçlar, karakterler, ses ve ağ
const $=(s,e=document)=>e.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),
saat=()=>performance.now(),num=(x,a,b,v=0)=>typeof x=='number'&&isFinite(x)?clamp(x,a,b):v,
tohum=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
karistir=(L,r=Math.random)=>{L=[...L];for(let i=L.length;i-->1;){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},
rastKod=(n,a='ABCDEFGHJKMNPQRSTUVWXYZ23456789')=>[...crypto.getRandomValues(new Uint32Array(n))].map(x=>a[x%a.length]).join(''),
dep={al(k,v){try{const x=localStorage.getItem('to-'+k);return x===null?v:JSON.parse(x)}catch{return v}},yaz(k,v){try{localStorage.setItem('to-'+k,JSON.stringify(v))}catch{}}},
otu={al(k){try{return JSON.parse(sessionStorage.getItem('to-'+k))}catch{return null}},yaz(k,v){try{v==null?sessionStorage.removeItem('to-'+k):sessionStorage.setItem('to-'+k,JSON.stringify(v))}catch{}}},
adTemiz=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
// ---------- karakterler: kesme kâğıt yüzler, hepsi bizim çizimimiz
const KRENK=['#F2622E','#1C7C74','#FFB53E','#E58FA0','#4E86C6','#8BB04A','#B5533C','#F4E3C8','#5B4B8A','#3AA0A8'],
KAR=[[0,0,0],[1,1,1],[2,2,2],[3,3,0],[4,4,3],[0,5,4],[1,6,2],[2,7,1],[3,8,3],[4,9,4]];
function karakter(a,c='kar'){const[g,r,y]=KAR[num(a,0,KAR.length-1)|0],R=KRENK[r],k='#16302F',ak=r==7?'#16302F':'#FFF9EE';
  const govde=['<rect x="14" y="18" width="72" height="68" rx="26"/>','<path d="M50 12c26 0 38 22 38 44S72 88 50 88 12 78 12 56 24 12 50 12z"/>','<path d="M50 10 90 40 76 88H24L10 40z" stroke="'+R+'" stroke-width="10" stroke-linejoin="round" transform="translate(5 6) scale(.9)"/>','<path d="M16 88V46a34 34 0 0 1 68 0v42l-11-9-11.5 9L50 79l-11.5 9L27 79z"/>','<path d="M20 30 32 14 44 24h12l12-10 12 16c6 8 8 17 8 27 0 20-16 31-38 31S12 77 12 57c0-10 2-19 8-27z"/>'][g];
  const yuz=['<circle cx="37" cy="48" r="5.5"/><circle cx="63" cy="48" r="5.5"/><path d="M38 64q12 11 24 0" fill="none" stroke="'+k+'" stroke-width="5" stroke-linecap="round"/>','<path d="M30 48q7-8 14 0M56 48q7-8 14 0" fill="none" stroke="'+k+'" stroke-width="5" stroke-linecap="round"/><path d="M38 61h24q-2 13-12 13T38 61z"/>','<circle cx="36" cy="47" r="10" fill="'+ak+'"/><circle cx="64" cy="47" r="10" fill="'+ak+'"/><circle cx="38" cy="48" r="5"/><circle cx="62" cy="48" r="5"/><path d="M42 68h16" stroke="'+k+'" stroke-width="5" stroke-linecap="round"/>','<circle cx="50" cy="46" r="14" fill="'+ak+'"/><circle cx="51" cy="47" r="7"/><path d="M39 69q11 8 22 0" fill="none" stroke="'+k+'" stroke-width="5" stroke-linecap="round"/>','<rect x="24" y="40" width="23" height="15" rx="6"/><rect x="53" y="40" width="23" height="15" rx="6"/><path d="M44 46h12" stroke="'+k+'" stroke-width="4"/><path d="M42 68q10 5 17-3" fill="none" stroke="'+k+'" stroke-width="5" stroke-linecap="round"/>'][y];
  return`<svg class="${c}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${R}">${govde}</g><g fill="${k}">${yuz}</g></svg>`}
// ---------- ses: hazır dosya yok, kısa yumuşak tonlar
const Ses={a:null,ac:dep.al('ses',1),uyan(){if(!this.ac)return;try{this.a||=new(window.AudioContext||webkitAudioContext)();if(this.a.state=='suspended')this.a.resume()}catch{}},
  n(f,d=.12,v=.10,t=0,tip='triangle',f2){const a=this.a;if(!a||!this.ac||document.hidden)return;const o=a.createOscillator(),g=a.createGain(),z=a.currentTime+t;o.type=tip;o.frequency.setValueAtTime(f,z);if(f2)o.frequency.exponentialRampToValueAtTime(f2,z+d);g.gain.setValueAtTime(.0001,z);g.gain.linearRampToValueAtTime(v,z+.008);g.gain.exponentialRampToValueAtTime(.0002,z+d);o.connect(g).connect(a.destination);o.start(z);o.stop(z+d+.03)},
  c(k){({tik:()=>this.n(620,.05,.05),iyi:()=>{this.n(660,.1,.08);this.n(990,.16,.08,.07)},kotu:()=>this.n(220,.22,.09,0,'triangle',130),say:()=>this.n(440,.09,.07),basla:()=>this.n(880,.25,.09),gel:()=>{this.n(523,.1,.07);this.n(784,.14,.07,.09)},zafer:()=>[523,659,784,1047].forEach((f,i)=>this.n(f,.3,.08,i*.11)),halka:()=>this.n(780,.14,.06,0,'sine',1180),carp:()=>this.n(150,.25,.12,0,'triangle',70)})[k]?.()}};
// ---------- ağ: oda sahibi merkez, herkes ona bağlanır. ?net=bc yalnız aynı cihazda deneme içindir
const Ag={ev:false,kod:'',cs:new Map(),acik:false,peer:null,bc:null,no:0,
  kur(kod,ev,ol){this.kapat();this.kod=kod;this.ev=ev;this.ol=ol;const no=++this.no;this.say=new Map();
    if(new URLSearchParams(location.search).get('net')=='bc'){const id=this.id=ev?'H':'m'+rastKod(6),b=this.bc=new BroadcastChannel('tolun-'+kod);b.onmessage=e=>{const{k,h,m}=e.data;if(h!=id)return;if(ev&&!this.cs.has(k))this.cs.set(k,{bc:k});if(!ev&&!this.acik){this.acik=true;ol.acildi?.()}this.gelen(k,m)};if(ev){this.acik=true;setTimeout(()=>ol.acildi?.())}else{const d=()=>{if(this.no==no&&!this.acik){b.postMessage({k:id,h:'H',m:{t:'bip'}});setTimeout(d,500)}};d()}return}
    const P='tolunonline1-',p=this.peer=new Peer(ev?P+kod:undefined,window.PEER_OPT||{});let bekle=0;
    const bagla=c=>{let bitti=0;const bit=()=>{if(bitti++)return;if(ev){if(this.cs.get(c.peer)===c){this.cs.delete(c.peer);ol.gitti?.(c.peer)}}else if(this.c===c){this.c=null;this.acik=false;ol.koptu?.()}};
      c.on('open',()=>{if(this.no!=no)return c.close();if(ev){if(this.cs.size>=14)return c.close();this.cs.set(c.peer,c)}else{if(this.acik)return c.close();this.c=c;this.acik=true;ol.acildi?.()}});
      c.on('close',bit);c.on('error',bit);c.on('data',m=>{if(this.no==no)this.gelen(c.peer,m)});c.on('iceStateChanged',s=>{if(s=='failed'||s=='closed')bit()})};
    const ara=()=>{if(this.no==no&&!ev&&!this.acik&&p.open&&!p.disconnected)bagla(p.connect(P+kod,{reliable:true}))};this.ara=ara;
    p.on('open',()=>{if(this.no!=no)return;if(ev){this.acik=true;ol.acildi?.()}else ara()});p.on('connection',c=>ev?bagla(c):c.close());
    p.on('disconnected',()=>setTimeout(()=>{if(this.no==no&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},1500));
    p.on('error',e=>{if(this.no!=no)return;if(e.type=='peer-unavailable')ol.yok?.();else if(e.type=='unavailable-id'){if(ol.dolu?.(++bekle)!==false)setTimeout(()=>this.no==no&&this.kur(kod,ev,ol),3500)}else if(p.destroyed||['network','server-error','socket-error','socket-closed','browser-incompatible'].includes(e.type))ol.hata?.(e.type)});
    clearInterval(this.iv);this.iv=setInterval(ara,4000)},
  // her cihazın mesajı sayılır: aşırı mesaj ve bozuk veri düşer
  gelen(k,m){if(!m||typeof m!='object'||typeof m.t!='string')return;if(this.ev){const s=this.say.get(k)||{n:0,z:0},z=saat();if(z-s.z>1000){s.z=z;s.n=0}this.say.set(k,s);if(++s.n>45)return}this.ol.mesaj?.(m,k)},
  yolla(m,k){if(this.bc){this.ev?(k?[k]:[...this.cs.keys()]).forEach(h=>this.bc?.postMessage({k:'H',h,m})):this.bc.postMessage({k:this.id,h:'H',m});return}
    const L=this.ev?(k?[this.cs.get(k)]:[...this.cs.values()]):[this.c];for(const c of L)if(c?.open&&!(m.hafif&&(c.dataChannel?.bufferedAmount||0)>40000))try{c.send(m)}catch{}},
  at(k){const c=this.cs.get(k);this.cs.delete(k);if(c?.close)setTimeout(()=>c.close(),300)},
  kapat(){this.no++;clearInterval(this.iv);try{this.bc?.close();this.peer?.destroy()}catch{}this.bc=this.peer=this.c=null;this.cs.clear();this.acik=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;const p=Ag.peer;if(p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}setTimeout(()=>Ag.ara?.(),400)});
