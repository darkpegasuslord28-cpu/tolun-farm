// Bağlantı: PeerJS (telefonlar arası). ?net=bc aynı bilgisayarda deneme içindir.
const AG={kind:null,al:()=>{},sayi:0};
AG.kur=async()=>{const q=new URLSearchParams(location.search).get('net');if(q=='bc'){const c=new BroadcastChannel('szi');c.onmessage=e=>AG.al(e.data);AG.kind='bc';AG.yolla=m=>c.postMessage(m);AG.ac=()=>{};return}
  if(!window.Peer)return;AG.kind='peer';const con=new Set(),opt=window.PEER_OPT||{};let pr=null,ev=false;AG.con=con;
  const bag=c=>{c.on('open',()=>{con.add(c);AG.sayi=con.size;AG.acildi?.()});const k=()=>{con.delete(c);AG.sayi=con.size};c.on('close',k);c.on('error',k);c.on('data',m=>{if(!m||typeof m!='object')return;if(ev)for(const o of con)if(o!==c&&o.open)o.send(m);AG.al(m)})};
  AG.yolla=m=>{for(const c of con)if(c.open){if((m.t=='s'||m.t=='p')&&(c.dataChannel?.bufferedAmount||0)>120000)continue;c.send(m)}};
  AG.ac=(kod,h)=>{ev=h;pr?.destroy();pr=new Peer(h?'sonsiginak3-'+kod:undefined,opt);const ara=()=>{if(!con.size&&pr&&!pr.destroyed&&!pr.disconnected)bag(pr.connect('sonsiginak3-'+kod,{reliable:true}))};pr.on('open',()=>{if(!h){ara();setInterval(ara,6000)}});pr.on('connection',bag);pr.on('disconnected',()=>setTimeout(()=>{try{pr.destroyed||pr.reconnect()}catch{}},3000));pr.on('error',e=>AG.hata?.(e.type))}};
