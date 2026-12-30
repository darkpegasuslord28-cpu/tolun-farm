// Oda kurucusunun mum ve altın yetkisi
YERAD.mahzen='Yeraltı mahzeni';
// ================= KURUCU: mum ve altın
{let kd=0;const say=(i,t,d)=>{olay('yazi',{s:`Oda kurucusu: ${tmz(AD(i))} ${t}`});yolla();ayarCiz();void d};
const mumla=(i,d)=>{const p=G.p[i];if(d>0){if(p.mum>=3)return orta('En çok 3 mum olur.',1.6);const olu=!(p.mum>0);p.mum=Math.max(0,p.mum)+1;G.mumMax=Math.max(G.mumMax,3);say(i,olu?'oyuna geri döndü.':'+1 mum aldı.')}else{if(!(p.mum>0))return;if(p.mum==1&&(!['sec','mola'].includes(G.faz)||CAN().length<3))return orta('Son mumunu yalnız oyun seçilirken ve 3 kişi varken silebilirsin.',2.8);p.mum--;say(i,p.mum?'−1 mum.':'elendi.')}};
const _a=ayarCiz;ayarCiz=function(){_a();if(AT!='kur'||!OYNA||!G||!E())return;const e=$('#ayi'),f=document.createElement('div');f.style.cssText='display:flex;flex-direction:column;gap:6px';f.append(satir('Mum ve altın',dug(kd?'Kapat':'Oyuncuları yönet',()=>{kd^=1;ayarCiz()},kd)));
  if(kd)G.p.forEach((p,i)=>{const c=p.cip??5,al=n=>()=>{cipli(i,n);say(i,`${n>0?'+':'−'}${Math.abs(n)} altın.`)};f.append(satir(`${tmz(p.ad)}  ·  ${Math.max(0,p.mum)} mum  ·  ${c} altın`,dug('🕯️ −',()=>mumla(i,-1)),dug('🕯️ +',()=>mumla(i,1)),dug('🪙 −10',al(-10)),dug('🪙 +10',al(10)),dug('🪙 +50',al(50))))});
  e.insertBefore(f,e.children[2]||null)}}
