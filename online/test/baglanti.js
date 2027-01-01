// Cihazın bağlantı yollarını tek tek dener. Sonuç yalnız ekranda görünür, hiçbir yere gönderilmez.
const yaz=(a,b)=>{const i=document.createElement('li');i.textContent=a+': '+b;document.getElementById('l').append(i)};
const ICE=peerjs.util.defaultConfig.iceServers;
async function dene(ad,cfg){const a=new RTCPeerConnection(cfg),b=new RTCPeerConnection(cfg),T={};
  a.onicecandidate=e=>{if(e.candidate){T[e.candidate.type]=(T[e.candidate.type]||0)+1;b.addIceCandidate(e.candidate).catch(()=>{})}};b.onicecandidate=e=>{if(e.candidate)a.addIceCandidate(e.candidate).catch(()=>{})};
  const k=a.createDataChannel('x'),ok=new Promise(r=>{k.onopen=()=>r(1);setTimeout(()=>r(0),14000)});
  await a.setLocalDescription(await a.createOffer());await b.setRemoteDescription(a.localDescription);await b.setLocalDescription(await b.createAnswer());await a.setRemoteDescription(b.localDescription);
  const s=await ok;yaz(ad,(s?'ÇALIŞIYOR':'OLMADI')+' '+JSON.stringify(T));a.close();b.close()}
const al=async(ad,u)=>{try{const r=await fetch(u);yaz(ad,r.status==200||r.status==404?'ÇALIŞIYOR':'OLMADI ('+r.status+')')}catch(e){yaz(ad,'OLMADI')}};
(async()=>{await dene('Cihazın kendi bağlantısı',{});await dene('İnternet üzerinden',{iceServers:ICE});await dene('Kapalı ağ yedeği',{iceServers:ICE,iceTransportPolicy:'relay'});
  await al('Sayaç','https://abacus.jasoncameron.dev/get/tolunonline/deneme');document.getElementById('s').textContent='Bitti.'})();
