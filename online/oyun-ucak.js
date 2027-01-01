// Kâğıt Uçak: herkes aynı rotada, arkadaşlarının uçağı yanında. Rota tek bir sayıdan doğar
const UC_SURE=60,UC_ADIM=26,UC_RY=2.3;
const ROTA=to=>{const f=[];const r=tohum(to);for(let i=0;i<6;i++)f.push([.05+r()*.11,r()*6.28]);const px=k=>(Math.sin(k*f[0][0]*2+f[0][1])*.6+Math.sin(k*f[1][0]*4+f[1][1])*.4)*7.2*Math.min(1,k/5),py=k=>2.2+(Math.sin(k*f[2][0]*2.2+f[2][1])*.6+Math.sin(k*f[3][0]*4.4+f[3][1])*.4)*3.6*Math.min(1,k/5);
  return{px,py,parca(k){const q=tohum(to+k*104729),x=px(k),y=py(k),o={h:null,e:[]};if(k>1&&q()<.82)o.h=[x,y,q()<.12?1:0];if(k>4){const n=k<14?1:k<40?2:3;for(let i=0;i<n;i++)if(q()<.72){const y1=(q()<.5?-1:1),u=3.3+q()*6,ex=x+y1*u;if(Math.abs(ex)<12)o.e.push(q()<.62?{t:0,x:ex,y:-1+q()*7+y*.25,z:q()*12-6,g:1.5+q()*.9}:{t:1,x:ex,y:clamp(y+(q()-.5)*6,-1,7),z:q()*12-6,g:1.25})}}return o}}};
OYUN.plane={enAz:2,ev:{
  bas(){const g=O.g;g.to=O.gun||Math.random()*1e9|0;g.z0=saat()+4200;g.bt=g.z0+UC_SURE*1000;g.f='uc';this.d={};this.bz=0;this.rt=ROTA(g.to);for(const p of O.p)if(p.bot)this.d[p.i]={x:0,y:2,d:0,s:0,r:0,hz:.72+Math.random()*.2}},
  ist(i,m){const e=this.d[i]||{d:0,s:0};this.d[i]={x:num(m.x,-12,12),y:num(m.y,-4,9),d:num(m.d,e.d,Math.max(e.d,(saat()-O.g.z0)/1000*75+20),e.d),s:num(m.s,e.s,Math.max(e.s,(saat()-O.g.z0)/1000*90+60),e.s)|0,r:num(m.r,-2,2),b:m.b?1:0}},
  ayril(){},tik(dt){const g=O.g,z=saat();if(z>g.z0)for(const p of O.p)if(p.bot&&z<g.bt){const b=this.d[p.i],k=b.d/UC_ADIM+.6,t=(z-g.z0)/1000;b.d+=dt*(31+Math.min(16,t*.35))*b.hz;b.x+=(this.rt.px(k)+Math.sin(t*.9+p.i)*2.4-b.x)*.12;b.y+=(this.rt.py(k)+Math.cos(t*.7+p.i)*1.6-b.y)*.12;const s=b.d/3+Math.floor(b.d/UC_ADIM)*9*b.hz;b.s=s|0}
    if(z-this.bz>115){this.bz=z;Oda.herkes({t:'uc',hafif:1,d:this.d})}
    if(z>g.bt+1300){const pu={};for(const p of O.p)pu[p.i]=this.d[p.i]?.s||0;Oda.bitir(pu)}}},
 goster:{kur(el){el.className='uk';this.s=Sahne(el)},kapat(){this.s?.kapat();this.s=null},guncelle(g){this.s?.basla(g)},mesaj(){},uc(d){this.s?.otekiler(d)}}};
