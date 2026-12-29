// Sakin ses: tiz ve yüksek efektler kısık, üst üste binme yok. Ayar bu telefonda durur.
const YUMS=new Set('cinlama ampulkir ciglik kadeh can bozuk cizik kadehtik zincir parke1 l_gece l_drone2 vinc zarsalla misina olta l_saat yaprak0'.split(' ')),
SESK={cinlama:.12,ampulkir:.25,ciglik:.25,kadeh:.32,can:.3,bozuk:.3,keman:.4,cizik:.28,tokat:.4,gong:.42,buyukcan:.35,karga:.35,monitor:.25,fitil:.5,kapicarp:.4,yay:.5,demir:.4,zincir:.45,alkis:.4,osur0:.35,osur1:.35,osur2:.35,cocuk:.4,radyo:.4,kopek:.4,vinc:.3,kadehtik:.4,oksur:.4,gemidudu:.4,tramp:.5,zarsalla:.5,baykus:.5,kurt:.5,ruzgarus:.5,sap:.6,salter:.55,dugme:.5,l_saat:.35,l_gece:.3,l_makine:.4,l_marti:.5,l_kurbaga:.5,l_drone2:.6,kahir:.6};
let EFK=dep.al('efk',0);
{const _s=ses,CAL=[],SONS={},BOS={dur(){},v(){},yer(){},h:{}};ses=function(ad,o={}){if(ad.startsWith('../')||ad=='hiclik'&&!o.v)return _s(ad,o);if(o.rep)return _s(ad,{...o,v:(o.v??1)*.8});
  const k=(SESK[ad]??1)*(EFK?1.25:.72);if(!o.dongu){const t=performance.now()+(o.gec||0)*1000,L=(SONS[ad]||[]).filter(x=>Math.abs(t-x)<1500);if(L.some(x=>Math.abs(t-x)<90)||L.length>3){o.bitti&&setTimeout(o.bitti,60);return BOS}L.push(t);SONS[ad]=L;while(CAL.length&&CAL[0]<t-900)CAL.shift();if(CAL.length>9&&!['patla','vur','l_fisilti','l_fisilti2'].includes(ad)){o.bitti&&setTimeout(o.bitti,60);return BOS}CAL.push(t)}
  const h=_s(ad,{...o,v:(o.v??1)*k}),v=h.v;return{...h,h:h.h,v:(x,q)=>v(x*k,q)}};
const _m=muzik;muzik=function(n,v=.5){_m(n,n=='zafer'?v*.6:v*.8)};
const _a=ayarCiz;ayarCiz=function(){_a();if(AT!='ses')return;const e=$('#ayi'),s=satir('Efektler',dug('Sakin',()=>{EFK=0;dep.yaz('efk',0);ayarCiz()},!EFK),dug('Normal',()=>{EFK=1;dep.yaz('efk',1);ayarCiz()},EFK));e.insertBefore(s,e.children[1]||null)}}
