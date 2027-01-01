// Cihazın bağlantı yollarını tek tek dener. Sonuç yalnız ekranda görünür, hiçbir yere gönderilmez.
const yaz=(a,b)=>{const i=document.createElement('li');i.textContent=a+': '+b;document.getElementById('l').append(i)};
const ICE=peerjs.util.defaultConfig.iceServers;
async function dene(ad,cfg){const a=new RTCPeerConnection(cfg),b=new RTCPeerConnection(cfg),T={};
  a.onicecandidate=e=>{if(e.candidate){T[e.candidate.type]=(T[e.candidate.type]||0)+1;b.addIceCandidate(e.candidate).catch(()=>{})}};b.onicecandidate=e=>{if(e.candidate)a.addIceCandidate(e.candidate).catch(()=>{})};
  const k=a.createDataChannel('x'),ok=new Promise(r=>{k.onopen=()=>r(1);setTimeout(()=>r(0),14000)});
  await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);
  const s=await ok;yaz(ad,(s?'ÇALIŞIYOR':'OLMADI')+' '+JSON.stringify(T));a.close();b.close()}
const ws=(ad,u,p)=>new Promise(r=>{let s;const b=x=>{yaz(ad,x);try{s.close()}catch{}r()};try{s=new WebSocket(u,p);s.onopen=()=>b('ÇALIŞIYOR');s.onerror=()=>b('OLMADI');setTimeout(()=>b('ZAMAN AŞIMI'),9000)}catch(e){b('HATA')}});
const al=async(ad,u)=>{try{const r=await fetch(u);yaz(ad,r.status+' '+(await r.text()).slice(0,80))}catch(e){yaz(ad,'OLMADI')}};
(async()=>{await dene('Aynı cihazda doğrudan',{});await dene('Adres sunucusuyla',{iceServers:ICE});await dene('Yalnız aktarma sunucusu',{iceServers:ICE,iceTransportPolicy:'relay'});
  await ws('Yedek kanal 1','wss://broker.emqx.io:8084/mqtt','mqtt');await ws('Yedek kanal 2','wss://broker.hivemq.com:8884/mqtt','mqtt');await ws('Yedek kanal 3','wss://test.mosquitto.org:8081/mqtt','mqtt');
  await al('Sayaç','https://abacus.jasoncameron.dev/get/tolunonline/deneme');document.getElementById('s').textContent='Bitti.'})();
