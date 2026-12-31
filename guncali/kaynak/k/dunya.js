// Günçalı (Dinar) köyü, Günçalı Kaya, ardıç ormanı, çorak arazi ve Güzelce Barajı
import*as T from'three';
import cim from'../v/cim.jpg';import toprak from'../v/toprak.jpg';import tas from'../v/tas.jpg';import siva from'../v/siva.jpg';import cati from'../v/cati.jpg';import metal from'../v/metal.jpg';import ahsap from'../v/ahsap.jpg';import beton from'../v/beton.jpg';import kabuk from'../v/kabuk.jpg';import kum from'../v/kum.jpg';
export const SU=9,YARI=500,N=501,AD=2;
export const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const gur=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(a,b),hs(a+1,b),u),mix(hs(a,b+1),hs(a+1,b+1),u),v)*2-1};
export const fbm=(x,y,o=4)=>{let s=0,g=.5;for(let i=0;i<o;i++){s+=g*gur(x,y);x=x*2.03+17.1;y=y*2.03+9.7;g*=.5}return s};
export function rast(t){return()=>{t|=0;t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296}}
const R=rast(6033),ar=(a,b)=>a+R()*(b-a),sec=a=>a[R()*a.length|0];
// ---------------------------------------------------------------- yerler
export const YOL=[[62,238],[34,182],[-8,115],[-18,72],[2,22],[20,-10],[10,-50],[-6,-88],[22,-124],[-10,-165]];
const CAD=[[-10,-165],[8,-184],[34,-206],[14,-236],[-22,-264],[-62,-296],[-104,-330],[-146,-372]];
const YOLLAR=[{p:YOL,g:7},{p:CAD,g:6},{p:[[-10,-165],[-56,-160],[-100,-150],[-150,-138],[-215,-120]],g:5},{p:[[34,-206],[80,-200],[136,-186],[196,-196]],g:5},
 {p:[[62,238],[112,262],[180,284],[180,455]],g:6.5},{p:[[62,238],[140,212],[230,150],[330,74]],g:5,t:1},{p:[[62,238],[-10,262],[-110,268],[-230,250],[-300,150],[-270,20],[-215,-120]],g:4,t:1},
 {p:[[136,-186],[196,-240],[206,-300],[176,-346],[146,-372],[116,-410]],g:4.5,t:1},{p:[[-215,-120],[-244,-150],[-284,-146],[-312,-124],[-330,-86],[-352,-46],[-386,-4],[-404,44]],g:2.6,t:1},{p:[[-404,44],[-370,96],[-300,150]],g:2.4,t:1},{p:[[180,455],[120,470],[-60,474],[-200,462]],g:4,t:1}];
const SOK=[[-40,-190],[-78,-226],[-120,-262]],SOK2=[[52,-236],[8,-276],[-40,-312],[-78,-346]],SOK3=[[84,-232],[44,-272],[4,-312]];
YOLLAR.push({p:SOK,g:3.6},{p:SOK2,g:3.6},{p:SOK3,g:3.4});
export const DERE=[[-162,-470],[-152,-390],[-146,-300],[-128,-215],[-118,-120],[-132,-20],[-150,70],[-140,160],[-96,235],[-70,300]];
export const YER={basla:[44,206],barikat:[4,18],koy:[-10,-235],meydan:[46,-216],kaya:[112,-414],depo:[338,66],baraj:[180,360],orman:[-290,60],cal:[-330,-82],pinar:[-408,50],gelin:[-250,-166]};
export const ADLAR=[['GÜNÇALI KÖYÜ',-10,-240],['GÜNÇALI KAYA',112,-414],['ÇAL TEPE',-330,-92],['SOĞUKPINAR',-405,62],['GELİNTAŞI',-240,-176],['KARASEKÜ',-300,165],['ZINDIKDERESİ',-138,20],['KİLİSE TEPE',-245,232],['ÇORAK ARAZİ',340,70],['GÜZELCE BARAJI',-70,372]];
export const BOMBA=[[176.5,312],[176.5,366],[176.5,424]],TELSIZ=[109,-417],SANDIK=[344,60];
// ---------------------------------------------------------------- yükseklik
function ham(x,z){let h=18+2.4*fbm(x*.011,z*.011,3);h+=ss(-130,-360,z)*18;
 const bo=Math.exp(-(((x+150+(z+400)*.12)/36)**2)),kz=ss(-306,-480,z+36*fbm(x*.01+3,1.7,2)),r=Math.hypot(x,z);
 h+=kz*(60+44*fbm(x*.009+9,z*.009,4))*(1-.93*bo)+kz*(1-bo)*9*(1-Math.abs(fbm(x*.03,z*.03,3))*3);
 h+=ss(-335,-640,x)*78*(1+.7*fbm(x*.007,z*.007+5,3))*(1-.5*kz)+ss(350,640,x)*(1-ss(60,130,Math.abs(z-370))*0)*66*(1+.7*fbm(x*.007+4,z*.007,3))*ss(40,150,Math.abs(z-370)+(x<200?999:0))+ss(478,720,z)*84*(1+.6*fbm(x*.006,z*.006+2,3));
 h+=54*Math.exp(-(((x+330)/82)**2)-(((z+85)/78)**2))*(1+.12*fbm(x*.03,z*.03,3));
 h+=ss(210,330,x)*ss(-160,-60,z)*ss(270,190,z)*5*fbm(x*.025,z*.025,4);
 if(r>560){h+=235*Math.exp(-(((x-360)/560)**2)-(((z+1250)/430)**2))+ss(700,2300,r)*130*(.75+1.1*fbm(x*.0016+2,z*.0016,4))}
 const e=Math.hypot((x+80)/265,(z-372)/80)+.16*fbm(x*.017,z*.017,3);let k=1-ss(.5,1.5,e),t=2;h=mix(h,t,k);
 const kx=ss(140,196,x)*(1-ss(.3,1.32,Math.abs(z-370)/64));h=mix(h,-3-ss(200,900,x)*6,kx);
 if(z>276&&z<470&&Math.abs(x-180)<44)h=Math.max(h,14.5-Math.max(0,Math.abs(x-180)-5)*.52);
 return h}
export const H=new Float32Array(N*N);
export function yuk(x,z){let a=(x+YARI)/AD,b=(z+YARI)/AD;if(a<0||b<0||a>=N-1||b>=N-1)return ham(x,z);const i=a|0,j=b|0;a-=i;b-=j;const o=j*N+i;return a+b<1?H[o]+(H[o+1]-H[o])*a+(H[o+N]-H[o])*b:H[o+N+1]+(H[o+N]-H[o+N+1])*(1-a)+(H[o+1]-H[o+N+1])*(1-b)}
export const normal=(x,z,v)=>v.set(yuk(x-1,z)-yuk(x+1,z),2,yuk(x,z-1)-yuk(x,z+1)).normalize();
function ornek(p,ad=3){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/ad));for(let k=0;k<n;k++){const t=k/n,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
const yolS=YOLLAR.map(y=>({...y,s:ornek(y.p)})),dereS=ornek(DERE);export const dereY=[];
export const yolUz=(x,z)=>{let m=1e9;for(const y of yolS)for(const p of y.s){const d=Math.hypot(p[0]-x,p[1]-z)-y.g/2;if(d<m)m=d}return m},dereUz=(x,z)=>{let m=1e9,k=0;dereS.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;k=i}});return[m,k]};
function serit(S,yy,ic,dis,f){const best=new Float32Array(N*N).fill(1e9),val=new Float32Array(N*N);S.forEach((p,s)=>{const i0=Math.floor((p[0]+YARI-dis)/AD),i1=Math.ceil((p[0]+YARI+dis)/AD),j0=Math.floor((p[1]+YARI-dis)/AD),j1=Math.ceil((p[1]+YARI+dis)/AD);for(let j=Math.max(0,j0);j<=Math.min(N-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(N-1,i1);i++){const d=Math.hypot(i*AD-YARI-p[0],j*AD-YARI-p[1]),o=j*N+i;if(d<best[o]){best[o]=d;val[o]=yy[s]}}});for(let o=0;o<N*N;o++)if(best[o]<dis)H[o]=f(H[o],val[o],best[o])}
const yumusat=(a,n)=>{for(let k=0;k<n;k++)a=a.map((v,i)=>(a[Math.max(0,i-1)]+v+a[Math.min(a.length-1,i+1)])/3);return a};
// ---------------------------------------------------------------- çarpışma
export const KUT=[];const HC=8,IZ=new Map(),iz=(i,j)=>i*4096+j;
export function engelEkle(x,z,y0,y1,hx,hz,yon=0,o={}){const k={x,z,y0,y1,hx,hz,c:Math.cos(yon),s:Math.sin(yon),...o,_t:0};KUT.push(k);const r=Math.abs(k.c)*hx+Math.abs(k.s)*hz,q=Math.abs(k.s)*hx+Math.abs(k.c)*hz;for(let i=Math.floor((x-r)/HC);i<=Math.floor((x+r)/HC);i++)for(let j=Math.floor((z-q)/HC);j<=Math.floor((z+q)/HC);j++){const h=iz(i+200,j+200);let a=IZ.get(h);if(!a)IZ.set(h,a=[]);a.push(k)}return k}
// yön: yerel x ekseni (c,-s), z ekseni (s,c) → üç.js rotation.y ile aynı
export function it(p,r,y0,y1){for(let tur=0;tur<2;tur++)for(let i=Math.floor((p.x-r)/HC);i<=Math.floor((p.x+r)/HC);i++)for(let j=Math.floor((p.z-r)/HC);j<=Math.floor((p.z+r)/HC);j++){const a=IZ.get(iz(i+200,j+200));if(a)for(const k of a){if(k.y1<=y0||k.y0>=y1)continue;const dx=p.x-k.x,dz=p.z-k.z;let u=dx*k.c-dz*k.s,v=dx*k.s+dz*k.c;const cu=clamp(u,-k.hx,k.hx),cv=clamp(v,-k.hz,k.hz);let nu=u-cu,nv=v-cv;const d=nu*nu+nv*nv;if(d>=r*r)continue;if(d>1e-8){const m=Math.sqrt(d);u=cu+nu/m*r;v=cv+nv/m*r}else{const a1=k.hx-Math.abs(u),a2=k.hz-Math.abs(v);if(a1<a2)u=Math.sign(u||1)*(k.hx+r);else v=Math.sign(v||1)*(k.hz+r)}p.x=k.x+u*k.c+v*k.s;p.z=k.z-u*k.s+v*k.c;p.vurdu=1}}return p}
export function zemin(x,z,y,adim=.55){let h=yuk(x,z);const a=IZ.get(iz(Math.floor(x/HC)+200,Math.floor(z/HC)+200));if(a)for(const k of a){if(k.y1<=h||k.y1>y+adim)continue;const dx=x-k.x,dz=z-k.z;if(Math.abs(dx*k.c-dz*k.s)<=k.hx+.1&&Math.abs(dx*k.s+dz*k.c)<=k.hz+.1)h=k.y1}return h}
let tik=0;
export function isin(ox,oy,oz,dx,dy,dz,max,ince){tik++;let en=max,ne=null;
 // arazi
 let t=0,py=oy-yuk(ox,oz);const ad=ince?1.2:2;while(t<en){const s=t+Math.max(ad,Math.min(8,py*.35)),y=oy+dy*s-yuk(ox+dx*s,oz+dz*s);if(y<0){let a=t,b=s;for(let i=0;i<8;i++){const m=(a+b)/2;if(oy+dy*m<yuk(ox+dx*m,oz+dz*m))b=m;else a=m}if(b<en){en=b;ne={yer:1}}break}t=s;py=y}
 // kutular (ızgara yürüyüşü)
 let i=Math.floor(ox/HC),j=Math.floor(oz/HC);const si=dx>0?1:-1,sj=dz>0?1:-1,ti=Math.abs(HC/(dx||1e-9)),tj=Math.abs(HC/(dz||1e-9));let mi=((dx>0?i+1:i)*HC-ox)/(dx||1e-9),mj=((dz>0?j+1:j)*HC-oz)/(dz||1e-9),g=0;
 while(g<en){const a=IZ.get(iz(i+200,j+200));if(a)for(const k of a){if(k._t==tik)continue;k._t=tik;if(k.gec)continue;const x=ox-k.x,z=oz-k.z,pu=x*k.c-z*k.s,pv=x*k.s+z*k.c,du=dx*k.c-dz*k.s,dv=dx*k.s+dz*k.c;let a0=-1e9,a1=1e9,ek=0,yn=0;
   const p=[pu,oy,pv],d=[du,dy,dv],l=[-k.hx,k.y0,-k.hz],m=[k.hx,k.y1,k.hz];let ok=1;for(let q=0;q<3;q++){if(Math.abs(d[q])<1e-9){if(p[q]<l[q]||p[q]>m[q]){ok=0;break}continue}let u=(l[q]-p[q])/d[q],v=(m[q]-p[q])/d[q],y=-1;if(u>v){const w=u;u=v;v=w;y=1}if(u>a0){a0=u;ek=q;yn=y}if(v<a1)a1=v;if(a0>a1){ok=0;break}}
   if(ok&&a0>0&&a0<en){en=a0;ne={k,n:ek==1?[0,yn,0]:ek==0?[k.c*yn,0,-k.s*yn]:[k.s*yn,0,k.c*yn]}}}
  if(mi<mj){g=mi;mi+=ti;i+=si}else{g=mj;mj+=tj;j+=sj}}
 if(!ne)return null;ne.t=en;ne.x=ox+dx*en;ne.y=oy+dy*en;ne.z=oz+dz*en;if(ne.yer){const v=normal(ne.x,ne.z,_v);ne.n=[v.x,v.y,v.z]}return ne}
const _v=new T.Vector3();
export const gorur=(a,ay,b,by)=>{const dx=b.x-a.x,dy=by-ay,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||1;return!isin(a.x,ay,a.z,dx/l,dy/l,dz/l,l-.3)};
// ---------------------------------------------------------------- doku dizisi
const KAT=['cim','toprak','tas','siva','cati','metal','ahsap','beton','duz','kabuk'],KS={cim,toprak,tas,siva,cati,metal,ahsap,beton,kabuk};export const L=Object.fromEntries(KAT.map((k,i)=>[k,i]));
export const resim=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
export const U={dizi:{value:null},ort:{value:[]},t:{value:0},gece:{value:0},renk:{value:null}};
async function dizi(){const S=256,D=new Uint8Array(S*S*4*KAT.length),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});for(let k=0;k<KAT.length;k++){if(KS[KAT[k]])g.drawImage(await resim(KS[KAT[k]]),0,0,S,S);else{g.fillStyle='#808080';g.fillRect(0,0,S,S)}const d=g.getImageData(0,0,S,S).data;D.set(d,k*S*S*4);let a=0,b=0,e=0;for(let i=0;i<d.length;i+=64){a+=(d[i]/255)**2.2;b+=(d[i+1]/255)**2.2;e+=(d[i+2]/255)**2.2}const n=d.length/64;U.ort.value.push(new T.Vector3(a/n,b/n,e/n))}
 const t=new T.DataArrayTexture(D,S,S,KAT.length);t.format=T.RGBAFormat;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.dizi.value=t}
export function yapiMal(ek={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,...ek});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{dizi:U.dizi,ort:U.ort,gece:U.gece});s.vertexShader='attribute vec4 ek;varying vec4 vE;varying vec2 vU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=ek;vU=uv;');
 s.fragmentShader='uniform highp sampler2DArray dizi;uniform vec3 ort['+KAT.length+'];uniform float gece;varying vec4 vE;varying vec2 vU;\n'+s.fragmentShader.replace('#include <map_fragment>','int kt=int(vE.x+.5);vec3 tx=texture(dizi,vec3(vU,float(kt))).rgb/ort[kt];tx=mix(vec3(dot(tx,vec3(.3,.55,.15))),tx,.4);diffuseColor.rgb*=min(tx,vec3(2.6));').replace('#include <roughnessmap_fragment>','float roughnessFactor=vE.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vE.w;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*0.+vec3(1.,.62,.28)*vE.z*gece*1.3;')};return m}
// ---------------------------------------------------------------- sabit yapı yazıcı (100 m'lik parçalar)
const PAR=new Map(),_c=new T.Color();const PX=100;
function par(x,z){const k=Math.floor(x/PX)+'_'+Math.floor(z/PX);let p=PAR.get(k);if(!p)PAR.set(k,p={p:[],n:[],u:[],c:[],e:[],i:[]});return p}
const OL=[.5,.45,.4,.5,.55,.45,.6,.4,1,.5];
export class Yapi{constructor(x,y,z,yon=0){this.x=x;this.y=y;this.z=z;this.yon=yon;this.c=Math.cos(yon);this.s=Math.sin(yon);this.P=par(x,z)}
 g(x,z){return[this.x+x*this.c+z*this.s,this.z-x*this.s+z*this.c]}
 yuz(pt,u,k,r,o={}){const P=this.P,b=P.p.length/3;_c.set(r);const j=o.oyna??0;if(j){const f=1+ar(-j,j);_c.multiplyScalar(f)}const A=pt[0],B=pt[1],C=pt[2];let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  pt.forEach((q,i)=>{const[w,z]=this.g(q[0],q[2]);P.p.push(w,this.y+q[1],z);P.n.push(nx*this.c+nz*this.s,ny,-nx*this.s+nz*this.c);P.u.push(u[i][0]*OL[k],u[i][1]*OL[k]);P.c.push(_c.r,_c.g,_c.b);P.e.push(k,o.r??.92,o.e||0,o.m||0)});for(let i=1;i<pt.length-1;i++)P.i.push(b,b+i,b+i+1)}
 kutu(k,r,x,y,z,sx,sy,sz,o={}){const a=sx/2,b=sy/2,c=sz/2,f=(p,q,w,h)=>this.yuz(p.map(v=>[v[0]+x,v[1]+y,v[2]+z]),[[0,0],[q,0],[q,w],[0,w]].map(v=>[v[0]+x*.37,v[1]+y*.31]),k,r,o);
  f([[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]],sx,sy);f([[a,-b,-c],[-a,-b,-c],[-a,b,-c],[a,b,-c]],sx,sy);f([[a,-b,c],[a,-b,-c],[a,b,-c],[a,b,c]],sz,sy);f([[-a,-b,-c],[-a,-b,c],[-a,b,c],[-a,b,-c]],sz,sy);f([[-a,b,c],[a,b,c],[a,b,-c],[-a,b,-c]],sx,sz);if(!o.alt0)f([[-a,-b,-c],[a,-b,-c],[a,-b,c],[-a,-b,c]],sx,sz);
  if(o.en!==0){const[w,q]=this.g(x,z);engelEkle(w,q,this.y+y-b,this.y+y+b,a,c,this.yon,{k})}return this}
 sil(k,r,x,y,z,ra,h,o={}){const n=o.n||10,rb=o.rb??ra;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=[[Math.cos(b)*ra,0,Math.sin(b)*ra],[Math.cos(a)*ra,0,Math.sin(a)*ra],[Math.cos(a)*rb,h,Math.sin(a)*rb],[Math.cos(b)*rb,h,Math.sin(b)*rb]],y2=v=>{let[X,Y,Z]=v;if(o.yat=='x')[X,Y,Z]=[Y-h/2,-X,Z];else if(o.yat=='z')[X,Y,Z]=[X,-Z,Y-h/2];return[X+x,Y+y,Z+z]};this.yuz(p.map(y2),[[i/n*ra*6,0],[(i+1)/n*ra*6,0],[(i+1)/n*ra*6,h],[i/n*ra*6,h]],k,r,o);if(!o.acik){this.yuz([[0,h,0],p[3],p[2]].map(y2),[[0,0],[.2,0],[.2,.2]],k,r,o);if(o.yat)this.yuz([[0,0,0],p[1],p[0]].map(y2),[[0,0],[.2,0],[.2,.2]],k,r,o)}}
  if(o.en){const[w,q]=this.g(x,z);engelEkle(w,q,this.y+y,this.y+y+h,ra,ra,0,{k})}return this}}
// ---------------------------------------------------------------- evler
export const EVLER=[],LOOT=[];
const DUV=['#e9e4d6','#efe6d2','#d9d3c6','#e2d2c0','#cfc6b4','#e8d9d6','#d6dbd6','#c9b79c'],KIR=['#a0644a','#aa6e50','#955a44','#a4735a'],KIRM=['#7f2c31','#74282c'],SAC=['#a9b2b8','#bcc4c8','#8f9aa2'];
function evYeri(x,z,yon,w,d,o={}){const r=Math.hypot(w,d)/2;for(const e of EVLER)if(Math.hypot(e.x-x,e.z-z)<(e.r+r)*.86)return 0;if(!o.zorla){const c=Math.cos(yon),s=Math.sin(yon);for(const[a,b]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]]){const X=x+a*w/2*c+b*d/2*s,Z=z-a*w/2*s+b*d/2*c;if(yolUz(X,Z)<1.3||dereUz(X,Z)[0]<8||Math.hypot(X-54,Z+222)<15)return 0}}
 EVLER.push({x,z,yon,w,d,r,kat:o.kat??(R()<.38?2:1),cati:o.cati??(R()<.6?'k':R()<.5?'m':'s'),duv:o.duv||sec(DUV),...o});return 1}
function evleriSec(){
 // fotoğraf ve videodaki belirgin evler: yol boyu
 const S=(x,z,yon,w,d,o)=>evYeri(x,z,yon,w,d,{zorla:1,...o});
 S(18,168,1.9,13,10,{kat:1,cati:'s',duv:'#e6e0d0'});S(-26,142,1.35,10,9,{kat:1,cati:'m',duv:'#ece4d4'});S(-44,170,1.5,11,9,{kat:2,cati:'m'});S(-62,96,1.2,10,9,{kat:2,cati:'k',duv:'#efe9dc'});
 S(-34,48,1.2,11,9,{kat:1,cati:'k'});S(-30,30,1.35,18,7,{kat:1,cati:'k',duv:'#ded5c2'});S(24,44,-1.35,9,9,{kat:1,cati:'s',duv:'#8d2b2b'});S(38,-22,-1.5,10,10,{kat:1,cati:'s',duv:'#eee7c9'});S(-14,-34,1.6,18,8,{kat:1,cati:'k'});S(-20,-54,1.4,11,8,{kat:1,cati:'m'});S(30,-72,-1.4,12,11,{kat:3,cati:'k',duv:'#e7dcc4'});S(33,-92,-1.4,14,8,{kat:1,cati:'k'});S(88,-60,-1.2,10,9,{kat:1,cati:'s'});S(-86,64,1.1,11,9,{kat:2,cati:'k'});
 // köy girişi (fotoğrafın önü)
 S(-34,-142,.05,11,10,{kat:1,cati:'k'});S(-46,-176,Math.PI,17,10,{kat:3,cati:'m',duv:'#f0ecdf'});S(-80,-170,Math.PI,11,10,{kat:2,cati:'k'});S(12,-160,2.45,15,11,{kat:2,cati:'k'});S(34,-150,2.45,14,10,{kat:2,cati:'m'});S(54,-164,2.6,12,12,{kat:4,cati:'m',duv:'#b9b6b0'});S(74,-222,-1.2,14,12,{kat:2,cati:'k',duv:'#e3c9c4'});S(96,-184,Math.PI,18,8,{kat:1,cati:'k',duv:'#d8c8ac'});S(-20,-200,1.9,11,10,{kat:2,cati:'m',duv:'#eef0ea'});S(-8,-222,2.1,11,9,{kat:1,cati:'s'});S(118,-206,0,9,8,{kat:1,cati:'s'});S(150,-172,3.0,11,8,{kat:1,cati:'k'});S(168,-206,.1,10,8,{kat:1,cati:'m'});
 // sık doku: sokaklara paralel sıralar
 for(const[pl,of]of[[CAD.slice(2),[-1,1]],[SOK2,[-1,1]],[SOK,[-1,1]],[SOK3,[-1,1]],[CAD.slice(2),[-2.6,2.6]],[SOK2,[2.6]],[SOK3,[2.7]],[SOK,[-2.6]]]){const s=ornek(pl,3);for(const f of of){let gec=ar(2,6);for(let i=1;i<s.length-1;i++){gec-=3;if(gec>0)continue;const a=s[i-1],b=s[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l,w=ar(8.5,12.5),d=ar(7.5,9.5),q=f*(5+d/2)+Math.sign(f)*(Math.abs(f)>1?ar(-1,2):ar(-.6,1.2)),x=s[i][0]+nx*q,z=s[i][1]+nz*q,yon=Math.atan2(-nx*Math.sign(f),-nz*Math.sign(f))+ar(-.07,.07);if(x<-118||z<-352||Math.hypot(x+45,z+128)<30)continue;if(evYeri(x,z,yon,w,d))gec=w+ar(1.2,3.4)}}}
 // dağınık çevre evleri
 for(let i=0;i<60&&EVLER.length<128;i++){const x=ar(60,215),z=ar(-285,-205);evYeri(x,z,ar(-.4,.4)+(R()<.5?0:3.14),ar(9,12),ar(8,9.5))}}
function duvar(Y,x0,z0,x1,z1,y0,h,k,r,ac){// ac: [[orta,gen,alt,üst]...]
 const uz=Math.hypot(x1-x0,z1-z0),yx=Math.abs(x1-x0)>Math.abs(z1-z0),K=(a,b,c,d)=>{if(b-a<.02||d-c<.02)return;const m=(a+b)/2/uz;Y.kutu(k,r,mix(x0,x1,m),(c+d)/2,mix(z0,z1,m),yx?b-a:.24,d-c,yx?.24:b-a)};let p=0;for(const[o,g,a,u]of ac.sort((q,w)=>q[0]-w[0])){K(p,o-g/2,y0,y0+h);K(o-g/2,o+g/2,y0,y0+a);K(o-g/2,o+g/2,y0+u,y0+h);if(a>.1){// pencere kasası + kırık cam
   const m=o/uz,X=mix(x0,x1,m),Z=mix(z0,z1,m),B={en:0};for(const[dx,dy,sx,sy]of[[0,a,g+.16,.09],[0,u,g+.16,.09],[-g/2,(a+u)/2,.08,u-a],[g/2,(a+u)/2,.08,u-a],[0,(a+u)/2,.05,u-a]])Y.kutu(L.duz,'#d8d4c8',X+(yx?dx:0),y0+dy,Z+(yx?0:dx),yx?sx:.3,sy,yx?.3:sx,B)}p=o+g/2}K(p,uz,y0,y0+h)}
function ev(e,no){const y=e.py,Y=new Yapi(e.x,y+.18,e.z,e.yon),w=e.w,d=e.d,a=w/2,b=d/2,h=2.75,k0=e.taş?L.tas:L.siva,r=e.duv,B={en:0};
 Y.kutu(L.beton,'#8f8b82',0,-1.6,0,w+.3,3.2,d+.3);Y.kutu(L.ahsap,'#7a5a3c',0,.012,0,w-.2,.02,d-.2,B);
 const kp=ar(-a*.45,a*.45);Y.kutu(L.beton,'#9a968c',kp,-.55,b+.75,1.7,.98,1.2);Y.kutu(L.beton,'#a09c92',kp,-.75,b+1.65,1.7,.98,.7);
 const pn=(o)=>[o,1.15,.95,2.1];
 duvar(Y,-a,b,a,b,0,h,k0,r,[[kp+a,1.15,0,2.15],...(kp>0?[pn(kp+a-w*.38)]:[pn(kp+a+w*.38)])]);duvar(Y,-a,-b,a,-b,0,h,k0,r,[pn(w*.27),pn(w*.73)]);duvar(Y,-a,-b,-a,b,0,h,k0,r,[pn(d*.5)]);duvar(Y,a,-b,a,b,0,h,k0,r,no%3?[pn(d*.5)]:[]);
 // açık kapı kanadı
 Y.kutu(L.ahsap,sec(['#6a4326','#4f5b46','#7c2f28']),kp-.6,1.05,b+.52,.06,2.1,1.05,B);
 // kat döşemesi ve üst katlar
 const T0=h+.11;Y.kutu(L.beton,'#c8c3b6',0,T0,0,w+.24,.22,d+.24);let top=h+.22;
 for(let q=1;q<e.kat;q++){Y.kutu(k0,r,0,top+1.35,0,w,2.7,d);for(const[X,Z,yz]of[[-w*.25,b,0],[w*.25,b,0],[-w*.25,-b,0],[w*.25,-b,0],[a,0,1],[-a,0,1]]){const is=R()<.16?1:0,W=yz?.12:1.3,D=yz?1.3:.12;Y.kutu(L.duz,'#e8e4d8',X,top+1.5,Z,W+(yz?0:.18),1.38,D+(yz?.18:0),B);Y.kutu(L.duz,is?'#8a6a3a':'#26323c',X,top+1.5,Z,W+(yz?.05:0),1.2,D+(yz?0:.05),{en:0,r:.25,e:is})}
  if(no%2||e.kat>2){Y.kutu(L.beton,'#d8d2c4',0,top+.02,b+.65,w*.55,.16,1.3,B);for(let x=-w*.27;x<=w*.271;x+=w*.54/8)Y.kutu(L.duz,'#7d2a2a',x,top+.55,b+1.27,.04,1,.04,B);Y.kutu(L.duz,'#7d2a2a',0,top+1.05,b+1.27,w*.55,.06,.06,B)}
  top+=2.7;if(q<e.kat-1){Y.kutu(L.beton,'#c8c3b6',0,top+.08,0,w+.2,.16,d+.2,B);top+=.16}}
 // çatı (kırma)
 const s=.55,A=a+s,C=b+s,ch=Math.min(A,C)*(e.cati=='s'?.34:.48),ky=e.cati=='k'?L.cati:L.metal,kr=e.cati=='k'?sec(KIR):e.cati=='m'?sec(KIRM):sec(SAC),uz=w>=d,m=uz?A-C*.85:0,n=uz?0:C-A*.85,O={r:e.cati=='k'?.9:.5,m:e.cati=='k'?0:.25,oyna:.05},y0=top+.02,y1=top+ch;
 const u=(g)=>[[0,0],[g,0],[g*.75,ch*2],[g*.25,ch*2]];if(uz){Y.yuz([[-A,y0,C],[A,y0,C],[m,y1,0],[-m,y1,0]],u(2*A),ky,kr,O);Y.yuz([[A,y0,-C],[-A,y0,-C],[-m,y1,0],[m,y1,0]],u(2*A),ky,kr,O);Y.yuz([[A,y0,C],[A,y0,-C],[m,y1,0]],[[0,0],[2*C,0],[C,ch*2]],ky,kr,O);Y.yuz([[-A,y0,-C],[-A,y0,C],[-m,y1,0]],[[0,0],[2*C,0],[C,ch*2]],ky,kr,O)}else{Y.yuz([[A,y0,C],[A,y0,-C],[0,y1,-n],[0,y1,n]],u(2*C),ky,kr,O);Y.yuz([[-A,y0,-C],[-A,y0,C],[0,y1,n],[0,y1,-n]],u(2*C),ky,kr,O);Y.yuz([[-A,y0,C],[A,y0,C],[0,y1,n]],[[0,0],[2*A,0],[A,ch*2]],ky,kr,O);Y.yuz([[A,y0,-C],[-A,y0,-C],[0,y1,-n]],[[0,0],[2*A,0],[A,ch*2]],ky,kr,O)}
 Y.yuz([[-A,y0,-C],[A,y0,-C],[A,y0,C],[-A,y0,C]],[[0,0],[A,0],[A,C],[0,C]],L.ahsap,'#9a8468');{const[q,z]=Y.g(0,0);engelEkle(q,z,Y.y+y0,Y.y+y0+ch*.5,a*.9,b*.9,e.yon,{k:ky})}
 Y.kutu(L.beton,'#a4988a',a*.4,top+ch*.8,-b*.3,.55,ch+.7,.55,B);
 if(no%3==0){const f=C*.5,yy=top+ch*.5+.35;for(const x of[-1.1,0]){Y.yuz([[x-.5,yy-.5,f+.7],[x+.5,yy-.5,f+.7],[x+.5,yy+.35,f-.2],[x-.5,yy+.35,f-.2]],[[0,0],[1,0],[1,1],[0,1]],L.duz,'#15233a',{r:.2})}Y.sil(L.duz,'#dfe3e4',-.55,yy+.55,f-.3,.24,1.9,{yat:'x'})}
 // iç: halı, soba, sedir, masa
 const ha=sec(['#7d1f22','#7a2f1f','#27406b']);Y.kutu(L.duz,ha,0,.03,-.3,w*.45,.02,d*.42,{en:0,r:1});Y.kutu(L.duz,'#d9b777',0,.036,-.3,w*.38,.02,d*.33,{en:0,r:1});Y.kutu(L.duz,ha,0,.042,-.3,w*.34,.02,d*.28,{en:0,r:1});
 Y.kutu(L.duz,sec(['#5a6b4a','#7a4a3a','#4a5a72']),-a+.62,.3,-b*.3,.85,.45,d*.5);Y.kutu(L.duz,'#c9b48c',-a+.3,.7,-b*.3,.2,.5,d*.5,B);
 Y.sil(L.metal,'#3b3532',a-.8,.1,-b+.8,.28,.85,{en:1,r:.6});Y.sil(L.metal,'#4a4541',a-.8,.95,-b+.8,.07,1.8,{n:7});
 Y.kutu(L.ahsap,'#8a6240',a*.35,.76,-b+1,1.3,.06,.8,B);for(const[p,q]of[[-.55,-.32],[.55,-.32],[-.55,.32],[.55,.32]])Y.kutu(L.ahsap,'#6d4c30',a*.35+p,.37,-b+1+q,.07,.74,.07,B);{const[q,z]=Y.g(a*.35,-b+1);engelEkle(q,z,Y.y,Y.y+.79,.65,.4,e.yon,{k:6})}
 if(no%2==0){const[q,z]=Y.g(-a+1.6,b-.7);Y.kutu(L.ahsap,'#4d5a34',-a+1.6,.25,b-.7,.9,.46,.5);Y.kutu(L.metal,'#2c331f',-a+1.6,.49,b-.7,.92,.05,.52,B);LOOT.push({x:q,y:Y.y+.5,z})}
 e.ic=Y.g(0,0);e.kap=Y.g(kp,b+2.6);e.yy=Y.y}
// ---------------------------------------------------------------- askeri ve köy eşyaları
export const TABELA=[];
function kumTorba(x,z,yon,uz,sira=3){const Y=new Yapi(x,yuk(x,z),z,yon);for(let s=0;s<sira;s++)for(let i=0;i<uz/.62;i++)Y.kutu(L.toprak,'#a8946a',-uz/2+.31+i*.62+(s%2?.2:0)+ar(-.03,.03),.1+s*.23,ar(-.05,.05),.6,.24,.38,{en:0,oyna:.12,r:1});engelEkle(x,z,Y.y-.5,Y.y+sira*.235,uz/2+.1,.24,yon,{k:1})}
function sandik(x,z,yon,s=1,r='#4d5a34'){const Y=new Yapi(x,zemin(x,z,yuk(x,z)+3,0)-.04,z,yon);Y.kutu(L.ahsap,r,0,.35*s,0,1.3*s,.7*s,.8*s);for(const q of[-.5,.5])Y.kutu(L.metal,'#23291a',q*s,.35*s,0,.08*s,.73*s,.83*s,{en:0,r:.6});Y.kutu(L.duz,'#d8c98a',0,.4*s,.405*s,.5*s,.14*s,.01,{en:0})}
function varil(x,z,r='#6d3a22'){const Y=new Yapi(x,yuk(x,z)-.03,z);Y.sil(L.metal,r,0,0,0,.29,.88,{en:1,n:12,r:.6,m:.2});for(const h of[.28,.58])Y.sil(L.metal,r,0,h,0,.305,.04,{n:12,acik:1})}
function cadir(x,z,yon,w=5,d=7){const Y=new Yapi(x,yuk(x,z),z,yon),a=w/2,b=d/2,r='#5a6240',o={r:1,oyna:.04};for(const s of[1,-1]){const q=[[s*a,-.4,s*b],[s*a,-.4,-s*b],[s*a*.72,1.6,-s*b],[s*a*.72,1.6,s*b]],e=[[s*a*.72,1.6,s*b],[s*a*.72,1.6,-s*b],[0,2.7,-s*b],[0,2.7,s*b]];for(const F of[q,e]){Y.yuz(F,[[0,0],[d,0],[d,1.6],[0,1.6]],L.siva,r,o);Y.yuz([...F].reverse(),[[0,0],[d,0],[d,1.6],[0,1.6]],L.siva,'#474d33',o)}const[X,Z]=Y.g(s*a*.88,0);engelEkle(X,Z,Y.y-1,Y.y+2,.25,b,yon,{k:3})}Y.yuz([[a,-.4,-b],[-a,-.4,-b],[-a*.72,1.6,-b],[0,2.7,-b],[a*.72,1.6,-b]],[[0,0],[w,0],[w,1.6],[w/2,2.7],[0,1.6]],L.siva,r,o);Y.yuz([[-a,-.4,-b],[a,-.4,-b],[a*.72,1.6,-b],[0,2.7,-b],[-a*.72,1.6,-b]],[[0,0],[w,0],[w,1.6],[w/2,2.7],[0,1.6]],L.siva,'#474d33',o);{const[X,Z]=Y.g(0,-b);engelEkle(X,Z,Y.y-1,Y.y+2.2,a*.85,.12,yon,{k:3})}Y.kutu(L.metal,'#6d7466',-a*.5,.3,-b*.4,.8,.5,2,{});Y.kutu(L.duz,'#6b6f58',-a*.5,.58,-b*.4,.75,.1,1.9,{en:0,r:1})}
function kule(x,z,yon){const y=yuk(x,z),Y=new Yapi(x,y,z,yon);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){Y.kutu(L.ahsap,'#6b5236',a*1.3,2.3,b*1.3,.18,5.4,.18)}Y.kutu(L.ahsap,'#7a6040',0,4.6,0,3.1,.14,3.1);for(const[a,b,w,d]of[[0,1.5,3.1,.1],[0,-1.5,3.1,.1],[1.5,0,.1,3.1],[-1.5,0,.1,3.1]])Y.kutu(L.ahsap,'#6b5236',a,5.15,b,w,.95,d);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])Y.kutu(L.ahsap,'#6b5236',a*1.4,6,b*1.4,.12,2.7,.12,{en:0});Y.kutu(L.metal,'#6f6a5c',0,7.35,0,3.7,.1,3.7,{en:0});for(let i=0;i<9;i++)Y.kutu(L.ahsap,'#5e482f',0,.5+i*.5,1.72,.7,.07,.07,{en:0});return y+4.67}
function kamyonet(x,z,yon,r){const Y=new Yapi(x,zemin(x,z,99)+.05,z,yon),B={en:0,r:.35,m:.3};Y.kutu(L.duz,r,0,.72,0,1.75,.5,4.7,B);Y.kutu(L.duz,r,0,1.02,1.75,1.7,.24,1.3,B);Y.kutu(L.duz,r,0,1.25,.35,1.66,.62,1.75,B);Y.kutu(L.duz,'#1c262d',0,1.33,.35,1.7,.4,1.45,{en:0,r:.12});Y.kutu(L.duz,'#1c262d',0,1.33,.36,1.4,.4,1.79,{en:0,r:.12});for(const s of[-.82,.82])Y.kutu(L.duz,r,s,1.08,-1.45,.08,.4,1.9,B);Y.kutu(L.duz,r,0,1.08,-2.36,1.7,.4,.08,B);Y.kutu(L.duz,'#222',0,.55,2.38,1.75,.2,.1,B);for(const s of[-.6,.6]){Y.kutu(L.duz,'#e8e4d0',s,.85,2.37,.34,.17,.05,{en:0,r:.1});Y.kutu(L.duz,'#a01616',s*1.25,.85,-2.4,.16,.2,.04,B)}for(const[a,b]of[[-.8,1.5],[.8,1.5],[-.8,-1.45],[.8,-1.45]]){Y.sil(L.duz,'#17181a',a,.36,b,.36,.24,{yat:'x',n:14,r:1});Y.sil(L.metal,'#8a8f92',a,.36,b,.19,.27,{yat:'x',n:8,r:.4,m:.6})}const[X,Z]=Y.g(0,0);engelEkle(X,Z,Y.y,Y.y+1.15,.86,2.35,yon,{k:5});{const[p,q]=Y.g(0,.35);engelEkle(p,q,Y.y+1,Y.y+1.58,.82,.9,yon,{k:5})}}
function traktor(x,z,yon,r='#a3231c'){const Y=new Yapi(x,yuk(x,z),z,yon),B={en:0,r:.4,m:.2};Y.kutu(L.duz,r,0,1.05,1,.62,.6,1.6,B);Y.kutu(L.duz,'#22252a',0,.8,.4,.5,.4,2.6,B);Y.kutu(L.duz,'#d9d5c4',0,1,1.82,.5,.45,.06,B);Y.kutu(L.duz,'#22252a',0,1.15,-.55,.5,.12,.5,B);Y.kutu(L.duz,'#22252a',0,1.45,-.8,.5,.55,.1,B);Y.sil(L.duz,'#222',.2,1.3,1.1,.035,.9,{n:6});for(const s of[-.72,.72]){Y.sil(L.duz,'#18191b',s,.78,-.6,.78,.4,{yat:'x',n:18,r:1});Y.sil(L.duz,'#d8a23a',s,.78,-.6,.4,.43,{yat:'x',n:12});Y.sil(L.duz,'#18191b',s*.85,.42,1.45,.42,.24,{yat:'x',n:14,r:1});Y.sil(L.duz,'#d8a23a',s*.85,.42,1.45,.22,.27,{yat:'x',n:10});Y.kutu(L.duz,r,s,1.62,-.6,.42,.06,1.2,B)}const[X,Z]=Y.g(0,.3);engelEkle(X,Z,Y.y,Y.y+1.4,.9,1.6,yon,{k:5})}
function direk(x,z,yon){const Y=new Yapi(x,yuk(x,z)-.5,z,yon);Y.sil(L.ahsap,'#7b6e5b',0,0,0,.14,8,{rb:.1,n:7});Y.kutu(L.ahsap,'#6d604e',0,7.6,0,1.7,.1,.1,{en:0});for(const a of[-.7,0,.7])Y.sil(L.duz,'#d6d9d2',a,7.65,0,.05,.16,{n:6});engelEkle(x,z,Y.y,Y.y+7,.13,.13,0,{k:6});return[x,Y.y+7.75,z,yon]}
const ELM=new T.IcosahedronGeometry(1,2);
export function kaya(x,z,s,r='#8d877a',gom=.3){const y=yuk(x,z),P=par(x,z),b=P.p.length/3,a=ELM.attributes.position,f=ar(0,99),sx=s*ar(.8,1.3),sy=s*ar(.55,.95),sz=s*ar(.8,1.3),yn=ar(0,6),g=new T.BufferGeometry(),p=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+.42*gur(X*1.4+f,Y*1.4+Z*1.9+f)+.16*gur(X*4+f,Z*4+Y*3);const c=Math.cos(yn),q=Math.sin(yn),u=X*k*sx,w=Z*k*sz;p[i*3]=x+u*c+w*q;p[i*3+1]=y+Y*k*sy+sy*(1-2*gom);p[i*3+2]=z-u*q+w*c}g.setAttribute('position',new T.BufferAttribute(p,3));g.computeVertexNormals();const n=g.attributes.normal.array;_c.set(r).multiplyScalar(ar(.85,1.12));for(let i=0;i<a.count;i++){P.p.push(p[i*3],p[i*3+1],p[i*3+2]);P.n.push(n[i*3],n[i*3+1],n[i*3+2]);const t=Math.abs(n[i*3+1])>.6;P.u.push((t?p[i*3]:p[i*3]+p[i*3+2])*.28,(t?p[i*3+2]:p[i*3+1])*.28);P.c.push(_c.r,_c.g,_c.b);P.e.push(L.tas,.97,0,0);P.i.push(b+i)}g.dispose();if(s>.45)engelEkle(x,z,y-1,y+sy*(2-2*gom)*.92,sx*.78,sz*.78,yn,{k:2})}
export const MEVZI=[];// [x,z] devriye noktaları: {ad, n:[...]}
function esyalar(){
 // köy girişi: barikat
 kumTorba(-4,14,.35,4.5);kumTorba(12,22,.35,4);kumTorba(4,7,-.2,3,2);sandik(14,17,.5);sandik(13.4,15.2,.9,.8);varil(-8,18);varil(-7.3,17.4,'#39506b');kamyonet(24,14,1.9,'#e7e5dd');
 // video: yoldaki kamyonet ve traktör
 kamyonet(-14,128,2.6,'#e9e9e4');traktor(-2,96,.4);traktor(66,-192,1.2,'#27508e');traktor(-94,-140,2);kamyonet(-32,-157,1.5,'#5d6a70');kamyonet(60,-206,.5,'#b9bdbd');
 // meydan
 kumTorba(38,-196,.5,4);kumTorba(58,-232,1.9,4);sandik(62,-216,.3);sandik(63,-214.6,.2);sandik(62.6,-215.4,.6,.7);varil(52,-207);varil(52.7,-207.5,'#39506b');cadir(48,-226,2.6,4.6,6);
 kumTorba(-28,-254,.9,3.4);kumTorba(-66,-288,.9,3.6);kumTorba(20,-250,-.7,3);
 // köy çeşmesi
 {const x=22,z=-196,Y=new Yapi(x,yuk(x,z),z,-.75);Y.kutu(L.tas,'#b3a68c',0,.9,0,2.4,2.4,.6);Y.kutu(L.tas,'#a69a80',0,.25,.8,2.6,.6,1.1);Y.kutu(L.duz,'#3f6f86',0,.56,.8,2.2,.01,.8,{en:0,r:.05});Y.sil(L.metal,'#777',0,1.05,.42,.04,.35,{yat:'z',n:6,m:.7,r:.3});CESME.push([x,z])}
 // Günçalı Kaya: telsiz karargâhı
 {const[x,z]=TELSIZ,Y=new Yapi(x,yuk(x,z),z,.3);Y.kutu(L.metal,'#4d5a3c',0,.8,0,1.5,1.5,.8);Y.kutu(L.duz,'#101a12',0,1.1,.41,1.1,.5,.03,{en:0,r:.2});for(let i=0;i<5;i++)Y.kutu(L.duz,i%2?'#d23b2a':'#7bc46a',-.45+i*.22,.65,.42,.08,.08,.03,{en:0,e:.6});
  const a=x+5,b=z-3,M=new Yapi(a,yuk(a,b),b);for(const[p,q]of[[.5,.5],[.5,-.5],[-.5,.5],[-.5,-.5]])for(let i=0;i<9;i++){const k=1-i*.09;M.kutu(L.metal,i%2?'#d8d4c8':'#b5382a',p*k,1+i*2,q*k,.09,2.05,.09,{en:0,m:.3,r:.5})}for(let i=0;i<9;i++){const k=1-i*.09;for(const s of[.5,-.5]){M.kutu(L.metal,'#999',0,2+i*2,s*k,k,.05,.05,{en:0});M.kutu(L.metal,'#999',s*k,2+i*2,0,.05,.05,k,{en:0})}}M.sil(L.duz,'#e0ddd2',.3,14,0,.8,.25,{yat:'z',n:14});engelEkle(a,b,M.y,M.y+18,.5,.5,0,{k:5})}
 cadir(101,-408,1.2,4.6,6);kumTorba(120,-404,-.7,4);kumTorba(106,-425,.2,4);sandik(114,-420,.4);varil(104,-414);
 // çorak arazi: mühimmat deposu
 cadir(328,56,.3,6,9);cadir(352,78,1.8,6,9);for(const[a,b]of[[340,58],[341.5,58.6],[343.2,58],[340.5,61],[342,62],[345,62.5],[346,59.6]])sandik(a,b,ar(-.2,.2),1.1);sandik(342.2,58.3,.1,1);sandik(341.2,61.4,.2,.9);for(let i=0;i<9;i++)varil(330+ar(-3,3),74+ar(-3,3),sec(['#6d3a22','#39506b','#4d5a34']));
 kumTorba(318,74,1.3,5);kumTorba(334,46,-.1,5);kumTorba(356,60,1.5,5);kumTorba(338,88,.1,5);MEVZI.kule1=[322,88,kule(322,88,.2)];kamyonet(350,46,.7,'#5a6248');kamyonet(312,60,2.8,'#6b6a52');
 // baraj: kontrol binası, korkuluk, su alma kulesi, bekçi kulesi
 {const x=166,z=274,y=yuk(x,z),Y=new Yapi(x,y,z,0);for(const[a,b,w,d]of[[0,-4,9,.3],[-4.4,0,.3,8],[4.4,-2.6,.3,2.9],[4.4,2.6,.3,2.9],[0,4,9,.3]])Y.kutu(L.beton,'#cfcabd',a,1.2,b,w,3.6,d);Y.kutu(L.beton,'#b9b4a7',0,3.1,0,9.6,.25,8.8);Y.kutu(L.beton,'#8f8b82',0,-.3,0,9,.7,8);Y.kutu(L.metal,'#59636a',-3.6,1,0,.9,1.9,5);for(let i=0;i<8;i++)Y.kutu(L.duz,i%3?'#7bc46a':'#d23b2a',-3.13,1.4,-2+i*.55,.02,.12,.12,{en:0,e:.7})}
 for(const s of[-4.2,4.2])for(let z=292;z<=448;z+=4){const x=180+s,y=yuk(x,z),Y=new Yapi(x,y,z);Y.kutu(L.beton,'#c9c4b6',0,.4,0,.25,.95,.25);Y.kutu(L.metal,'#c9b83a',0,.62,2,.06,.12,4,{en:0});Y.kutu(L.metal,'#c9b83a',0,.3,2,.05,.08,4,{en:0});engelEkle(x,z+2,y-.3,y+.75,.06,2,0,{gec:1})}
 {const Y=new Yapi(146,0,352);Y.kutu(L.beton,'#b8b3a6',0,6,0,5,17,5);Y.kutu(L.beton,'#a29d90',0,14.7,0,6,.4,6);Y.kutu(L.beton,'#cfcabd',0,16,0,3.4,2.4,3.4);Y.kutu(L.metal,'#7a8288',16,14.7,0,26,.25,1.8);for(const s of[-.9,.9])Y.kutu(L.metal,'#c9b83a',16,15.6,s,26,.07,.06,{en:0});for(let i=0;i<3;i++)Y.kutu(L.beton,'#a9a497',9+i*8,6,0,1,17,1)}
 // dolusavak
 {const Y=new Yapi(196,0,446);for(const s of[-5,5])Y.kutu(L.beton,'#c2bdaf',14,6,s,60,16,.6);for(let i=0;i<8;i++)Y.kutu(L.beton,'#aeaa9d',-12+i*7.5,12.5-i*2.1,0,7.6,1,9.6)}
 MEVZI.kule2=[190,284,kule(190,282,0)];kumTorba(180,300,0,5);kumTorba(180,338,0,4,2);kumTorba(180,392,0,4,2);kumTorba(180,440,0,5);sandik(177,330,1.5);sandik(183,398,1.6);sandik(172,284,.3);varil(160,284);varil(161,284.5);kamyonet(150,284,1.4,'#5a6248');cadir(140,268,.4,5,7);kumTorba(150,262,.4,4);
 // Soğukpınar: taş oluklu dağ pınarı
 {const[x,z]=YER.pinar,Y=new Yapi(x,yuk(x,z),z,1.7);Y.kutu(L.tas,'#8d8a7c',0,.9,-.3,3.4,2.6,.8,{oyna:.05});Y.kutu(L.tas,'#7f7c6e',0,2.3,-.3,2.5,.5,.9);Y.kutu(L.tas,'#7f7c6e',0,2.7,-.3,1.4,.4,.8);for(const a of[-.75,.75])Y.sil(L.ahsap,'#5a4a36',a,1.2,.3,.07,.7,{yat:'z',n:8});Y.kutu(L.tas,'#8d8a7c',0,.2,1.45,3.6,.7,.18);Y.kutu(L.tas,'#8d8a7c',0,.05,.8,3.6,.5,1.3);for(const a of[-1.75,1.75])Y.kutu(L.tas,'#8d8a7c',a,.2,.8,.18,.7,1.4);Y.kutu(L.duz,'#22566a',0,.42,.8,3.3,.02,1.2,{en:0,r:.04});for(const a of[-1.9,1.9])kaya(...Y.g(a*1.35,-.4),1.1,'#7f7c70',.35);kaya(...Y.g(0,-2),2,'#7f7c70',.4);kaya(...Y.g(-3.4,2.2),.42);kaya(...Y.g(3.2,2.6),.46);PIN.g=(a,b)=>Y.g(a,b);PIN.y=Y.y}
 // Gelintaşı'nın dibi, Kilise Tepe kalıntısı
 kaya(-252.5,-168,1.5,'#8a867a',.4);kaya(-247,-169,1.1,'#8a867a',.4);for(const[a,b]of[[-248,226],[-242,238],[-252,236],[-239,229]])kaya(a,b,.9,'#99907a',.4);for(const[a,b,c,w]of[[-245,224,0,6],[-238,231,1.57,5],[-250,240,.3,4]])new Yapi(a,yuk(a,b),b,c).kutu(L.tas,'#8f8773',0,.3,0,w,1.5,.7,{oyna:.1});
 // taş bahçe duvarları
 for(const[a,b,c,d]of[[-24,-150,-24,-134],[-46,-134,-24,-134],[-46,-150,-46,-134],[62,-182,110,-176],[84,-236,84,-250],[6,152,26,156]]){const l=Math.hypot(c-a,d-b),n=Math.ceil(l/3);for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(a,c,t),z=mix(b,d,t);if(yolUz(x,z)<.5)continue;new Yapi(x,yuk(x,z),z,-Math.atan2(d-b,c-a)).kutu(L.tas,'#a79c86',0,.3,0,l/n+.1,1.3,.4,{oyna:.08})}}
 // elektrik direkleri
 const s=ornek(YOL,3);let on=null;for(let i=4;i<s.length-2;i+=13){const p=s[i],q=s[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l,x=p[0]+nx*6,z=p[1]+nz*6;if(EVLER.some(e=>Math.hypot(e.x-x,e.z-z)<e.r+1))continue;const d=direk(x,z,Math.atan2(nx,nz)+1.57);if(on)TEL.push([on,d]);on=d}
 // kayalar
 for(let i=0;i<120;i++){const x=ar(225,460),z=ar(-60,245);if(yolUz(x,z)<3||Math.hypot(x-338,z-66)<32||yuk(x,z)<11)continue;kaya(x,z,ar(.4,2.6)*(R()<.12?1.7:1),'#a8946f')}
 for(let i=0;i<190;i++){const x=ar(-330,420),z=ar(-470,-318);if(yolUz(x,z)<3||dereUz(x,z)[0]<6||Math.hypot(x-112,z+414)<16)continue;kaya(x,z,ar(.6,3.4),'#8f8a80',.4)}
 for(let i=0;i<70;i++){const a=ar(0,6.28),x=-80+Math.cos(a)*ar(235,285),z=372+Math.sin(a)*ar(74,96),y=yuk(x,z);if(y<8||y>13||x>165)continue;kaya(x,z,ar(.3,1.2),'#9b9688')}
 for(let i=0;i<60;i++){const z=ar(290,450),s=R()<.5?-1:1,x=180+s*ar(8,22);if(yuk(x,z)>2)kaya(x,z,ar(.4,1),'#8a857b',.45)}
 for(let i=0;i<40;i++){const p=dereS[R()*dereS.length|0],x=p[0]+ar(-5,5),z=p[1]+ar(-4,4);kaya(x,z,ar(.25,.8),'#96917f')}}
export const TEL=[],CESME=[],PIN={};
// ---------------------------------------------------------------- ağaçlar
export const AGAC=[];// {t,x,y,z,s,r}
function agaclar(){const ek=(t,x,z,s,k=.22)=>{if(yolUz(x,z)<1.6||dereUz(x,z)[0]<3)return;const y=yuk(x,z);if(y<SU+.5||(Math.abs(x-180)<40&&z>280&&z<460))return;for(const e of EVLER)if(Math.hypot(e.x-x,e.z-z)<e.r+(t==4?.2:1.2))return;for(const[a,b,r]of[[4,16,16],[338,66,30],[112,-414,17],[48,-218,17],[166,276,16],[146,270,12],[-330,-82,9],[-408,50,8],[-250,-166,6],[-245,232,9]])if(Math.hypot(a-x,b-z)<r)return;AGAC.push({t,x,y:y-.15,z,s,r:ar(0,6.28)});if(k)engelEkle(x,z,y-1,y+4*s,k*s,k*s,0,{k:9})};
 // Çalbaba: anıt ardıç, sarıçam ve meşeler
 for(let i=0;i<330;i++){const q=ar(0,6.28),r=Math.sqrt(R())*98,x=-332+Math.cos(q)*r,z=-80+Math.sin(q)*r;ek(R()<.5?2:R()<.6?1:3,x,z,ar(1,1.75))}
 for(let i=0;i<70;i++){const x=ar(-440,-350),z=ar(-40,100);ek(R()<.6?2:1,x,z,ar(.9,1.5))}
 AGAC.push({t:1,x:-330,y:yuk(-330,-82)-.2,z:-82,s:1.75,r:1});engelEkle(-330,-82,yuk(-330,-82)-1,yuk(-330,-82)+9,.42,.42,0,{k:9});
 // 0 kavak 1 çam 2 ardıç 3 meyve/söğüt 4 çalı
 for(const p of dereS){if(p[1]<-380)continue;for(let k=0;k<3;k++)if(R()<.62)ek(R()<.78?0:3,p[0]+ar(-13,13),p[1]+ar(-3,3),ar(.75,1.2))}
 const kor=(cx,cz,a,b,n,t=0)=>{for(let i=0;i<n;i++){const q=ar(0,6.28),r=Math.sqrt(R());ek(t,cx+Math.cos(q)*r*a,cz+Math.sin(q)*r*b,ar(.8,1.2))}};
 kor(-46,-120,30,20,64);kor(-52,20,18,26,44);kor(-36,-78,16,20,36);kor(34,-108,11,8,14);kor(150,-225,20,14,14);kor(-104,-196,14,20,26);kor(100,-160,16,8,10);kor(-150,-190,18,26,22,3);
 for(let i=0;i<1500;i++){const x=ar(-485,-178),z=ar(-250,335),n=gur(x*.018,z*.018)+ss(-190,-260,x)*.7;if(n<ar(-.1,.75))continue;ek(R()<.5?1:2,x,z,ar(.7,1.25))}
 for(let i=0;i<240;i++){const x=ar(-470,450),z=ar(-490,-300);if(R()<.4+gur(x*.02,z*.02))ek(R()<.72?2:1,x,z,ar(.45,.95))}
 for(let i=0;i<130;i++)ek(R()<.6?2:4,ar(-420,140),ar(455,495),ar(.6,1));
 for(let i=0;i<170;i++){const e=sec(EVLER),q=ar(0,6.28);ek(R()<.7?3:4,e.x+Math.cos(q)*(e.r+ar(2,6)),e.z+Math.sin(q)*(e.r+ar(2,6)),ar(.5,.85),.14)}
 for(let i=0;i<5;i++)for(let j=0;j<9;j++)ek(3,62+j*6,28+i*6,ar(.4,.55),.12);
 for(let i=0;i<360;i++)ek(4,ar(-470,470),ar(-460,470),ar(.6,1.5),0);for(let i=0;i<220;i++)ek(4,ar(-470,-200),ar(-240,320),ar(.6,1.4),0);
 for(let i=0;i<16;i++)ek(1,ar(230,450),ar(-90,240),ar(.6,.9))}
// ---------------------------------------------------------------- renk haritası
export let RK=null,RKD=null;const RN=2048;
function boya(){const S=500,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),I=g.createImageData(S,S),D=I.data,q=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i*2-499,z=j*2-499,y=yuk(x,z),n=fbm(x*.03,z*.03,4),m=fbm(x*.008+7,z*.008,3),eg=Math.abs(yuk(x+2,z)-y)+Math.abs(yuk(x,z+2)-y);let r=renkBiyom(x,z,y,n,m);if(eg>1.7)r=q(r,[134,127,112],ss(1.7,3.2,eg));if(y<SU+1.6)r=q(r,[176,158,122],ss(SU+1.9,SU+.6,y));if(y<SU-.2)r=q(r,[78,82,66],ss(SU,SU-3,y));if(Math.abs(x-180)<40&&z>284&&z<458&&y>-1&&y<14.4)r=[132,127,117];const f=1+n*.22;const o=(j*S+i)*4;D[o]=r[0]*f;D[o+1]=r[1]*f;D[o+2]=r[2]*f;D[o+3]=255}
 g.putImageData(I,0,0);const C=RK=document.createElement('canvas');C.width=C.height=RN;const G=C.getContext('2d',{willReadFrequently:true});G.imageSmoothingQuality='high';G.drawImage(c,0,0,RN,RN);const k=RN/1000;G.setTransform(k,0,0,k,RN/2,RN/2);
 // tarlalar (videodaki yeşil / sürülmüş / sarı parseller)
 const T_=['#4f8336','#5b9140','#477a31','#86704e','#957d58','#7c6848','#5f8f3b','#8a8a45'];const pr=rast(31);
 for(let gz=-120;gz<232;gz+=34)for(let x=-128+pr()*20;x<228;){const w=34+pr()*48,h=31+pr()*3,cx=x+w/2,cz=gz+h/2;x+=w+1.5;if(cx<-112||(cx>40&&cz>195)||(cx>190&&cz<-40&&0))continue;const r=cx>40&&cx<110&&cz<-60&&cz>-110?'#b9ad3a':T_[pr()*T_.length|0];G.save();G.translate(cx,cz);G.rotate(.09*Math.sin(cx*.02)+.05);G.globalAlpha=.86;G.fillStyle=r;G.fillRect(-w/2,-h/2,w,h);G.globalAlpha=.16;G.strokeStyle=pr()<.5?'#1e2a10':'#e7dfa8';G.lineWidth=.45;for(let a=-h/2;a<h/2;a+=1.6){G.beginPath();G.moveTo(-w/2,a);G.lineTo(w/2,a);G.stroke()}G.restore()}
 G.save();G.globalAlpha=.8;G.fillStyle='#b4a83a';G.translate(118,-150);G.rotate(-.15);G.fillRect(-26,-16,60,26);G.restore();
 // dere boyu ve köy zemini
 const ciz=(s,w,r,a)=>{G.globalAlpha=a;G.strokeStyle=r;G.lineWidth=w;G.lineJoin=G.lineCap='round';G.beginPath();s.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.stroke()};
 for(let w=30;w>8;w-=6)ciz(dereS,w,'#4c6f33',.3);ciz(dereS,6,'#6b6350',.9);for(const e of EVLER){G.save();G.translate(e.x,e.z);G.rotate(-e.yon);for(let k=0;k<4;k++){G.globalAlpha=.24;G.fillStyle='#9d9178';const m=5-k*1.2;G.fillRect(-e.w/2-m,-e.d/2-m,e.w+2*m,e.d+2*m)}G.restore()}
 G.fillStyle='#bdb29a';for(let k=0;k<4;k++){G.globalAlpha=.4;G.beginPath();G.ellipse(48,-217,17-k*2,14-k*2,.4,0,7);G.fill()}
 for(const y of yolS){for(let k=3;k>=0;k--)ciz(y.s,y.g+k*1.1,y.t?'#927f5e':'#a39a84',.32);ciz(y.s,y.g*.92,y.t?'#a18d69':'#b7b0a0',.85);if(y.t){ciz(y.s,.9,'#7f8a50',.5)}else for(const o of[-1,1])ciz(y.s.map((p,i)=>{const q=y.s[Math.min(i+1,y.s.length-1)],l=y.s[Math.max(0,i-1)],dx=q[0]-l[0],dz=q[1]-l[1],n=Math.hypot(dx,dz)||1;return[p[0]-dz/n*o,p[1]+dx/n*o]}),.8,'#8f8776',.45)}
 G.globalAlpha=.12;for(let i=0;i<5200;i++){G.fillStyle=pr()<.5?'#2b3318':'#d9cfa4';G.beginPath();G.ellipse(pr()*1000-500,pr()*1000-500,.4+pr()*1.9,.4+pr()*1.4,pr()*3,0,7);G.fill()}
 G.globalAlpha=1;const e=document.createElement('canvas');e.width=e.height=1000;const E=e.getContext('2d',{willReadFrequently:true});E.drawImage(C,0,0,1000,1000);RKD=E.getImageData(0,0,1000,1000).data;const t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;U.renk.value=t}
export const renkAl=(x,z)=>{const i=clamp(x+500|0,0,999),j=clamp(z+500|0,0,999),o=(j*1000+i)*4;return[RKD[o],RKD[o+1],RKD[o+2]]};
function renkBiyom(x,z,y,n,m){const q=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];let r=q([92,122,58],[118,134,70],clamp(.5+n,0,1));r=q(r,[142,136,98],clamp(ss(34,58,y)*.75+m*.3,0,1));r=q(r,[92,92,58],ss(-190,-270,x+m*40)*ss(-330,-240,z)*.85);r=q(r,[186,161,116],ss(205,275,x+n*50)*ss(-160,-80,z)*ss(300,225,z));if(Math.hypot(x,z)>900)r=q(r,[88,100,66],ss(.05,.3,fbm(x*.003,z*.003,3))*.8);r=q(r,[62,78,50],Math.exp(-(((x-360)/620)**2)-(((z+1300)/480)**2))*ss(60,150,y)*.9);return r}
// ---------------------------------------------------------------- arazi ağı
function araziMal(dis){const m=new T.MeshStandardMaterial({roughness:1,metalness:0,vertexColors:!!dis});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{dizi:U.dizi,ort:U.ort,renk:U.renk});s.vertexShader='varying vec3 vW;varying vec3 vNn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNn=normal;');
 s.fragmentShader='uniform highp sampler2DArray dizi;uniform vec3 ort['+KAT.length+'];uniform sampler2D renk;varying vec3 vW;varying vec3 vNn;vec3 dt(vec2 u,int k){vec3 q=texture(dizi,vec3(u,float(k))).rgb/ort[k];return mix(vec3(dot(q,vec3(.3,.55,.15))),q,.22);}\n'+s.fragmentShader.replace('#include <map_fragment>',`${dis?'vec3 bz=vColor;':'vec3 bz=texture2D(renk,(vW.xz+500.)/1000.).rgb;'}
 float ye=clamp((bz.g-bz.r)*14.+.35,0.,1.),eg=smoothstep(.86,.68,normalize(vNn).y);vec3 a1=dt(vW.xz*.42,0)*mix(vec3(1.),dt(vW.xz*.061+.3,0),.45),b1=dt(vW.xz*.36,1)*mix(vec3(1.),dt(vW.xz*.052,1),.4);
 vec3 an=abs(normalize(vNn));vec3 kc=an.x>an.z?dt(vW.zy*.13,2):dt(vW.xy*.13,2);vec3 dd=mix(b1,a1,ye);dd=mix(dd,kc*1.05,eg);float uz=smoothstep(${dis?'0.,1.':'90.,260.'},length(vViewPosition));diffuseColor.rgb=bz*mix(clamp(dd,.25,2.2),vec3(1.),uz*.7);`).replace('#include <color_fragment>','')};return m}
export const PARCA=[];
function arazi(S){const m=araziMal(0),K=50,V=K+1,LD=[1,2,5],IX=LD.map(d=>{const a=[];for(let j=0;j<K;j+=d)for(let i=0;i<K;i+=d){const o=j*V+i,p=o+d,q=o+d*V,r=q+d;a.push(o,q,p,p,q,r)}// etek
  const E=[(i)=>i,(i)=>K*V+i,(i)=>i*V,(i)=>i*V+K];E.forEach((f,e)=>{for(let i=0;i<K;i+=d){const a0=f(i),a1=f(i+d),b0=V*V+e*V+i,b1=V*V+e*V+i+d;if(e==0||e==3)a.push(a0,a1,b0,a1,b1,b0);else a.push(a1,a0,b0,b1,a1,b0)}});return new T.BufferAttribute(new Uint16Array(a),1)});
 for(let cz=0;cz<10;cz++)for(let cx=0;cx<10;cx++){const n=V*V+4*V,p=new Float32Array(n*3),q=new Float32Array(n*3),f=(o,i,j,d)=>{const x=-500+(cx*K+i)*AD,z=-500+(cz*K+j)*AD,gi=cx*K+i,gj=cz*K+j,h=(a,b)=>H[clamp(b,0,N-1)*N+clamp(a,0,N-1)];p[o*3]=x;p[o*3+1]=h(gi,gj)-d;p[o*3+2]=z;_v.set(h(gi-1,gj)-h(gi+1,gj),4,h(gi,gj-1)-h(gi,gj+1)).normalize();q[o*3]=_v.x;q[o*3+1]=_v.y;q[o*3+2]=_v.z};for(let j=0;j<V;j++)for(let i=0;i<V;i++)f(j*V+i,i,j,0);for(let i=0;i<V;i++){f(V*V+i,i,0,5);f(V*V+V+i,i,K,5);f(V*V+2*V+i,0,i,5);f(V*V+3*V+i,K,i,5)}
  const P=new T.BufferAttribute(p,3),Q=new T.BufferAttribute(q,3),G=IX.map(ix=>{const g=new T.BufferGeometry();g.setAttribute('position',P);g.setAttribute('normal',Q);g.setIndex(ix);g.computeBoundingSphere();return g}),M=new T.Mesh(G[2],m);M.receiveShadow=true;S.add(M);PARCA.push({m:M,g:G,x:-450+cx*100,z:-450+cz*100})}
 // uzak dağlar
 {const st=60,n=101,p=[],c=[],ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i-50)*st,z=(j-50)*st,ic=Math.abs(x)<=480&&Math.abs(z)<=480,y=ham(x,z)-(ic?14:0),r=renkBiyom(x,z,y,fbm(x*.01,z*.01,3),fbm(x*.004,z*.004,2));p.push(x,y,z);_c.setRGB(r[0]/255,r[1]/255,r[2]/255,T.SRGBColorSpace);c.push(_c.r,_c.g,_c.b)}for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const x=(i-50)*st,z=(j-50)*st;if(x>=-480&&x+st<=480&&z>=-480&&z+st<=480)continue;const o=j*n+i;ix.push(o,o+n,o+1,o+1,o+n,o+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const M=new T.Mesh(g,araziMal(1));M.frustumCulled=false;S.add(M)}}
export function araziLod(x,z,k){for(const p of PARCA){const d=Math.max(Math.abs(p.x-x),Math.abs(p.z-z))-50;const g=p.g[d<55*k?0:d<170*k?1:2];if(p.m.geometry!==g)p.m.geometry=g}}
// ---------------------------------------------------------------- kur
export async function kurDunya(S,ilerle){ilerle('Arazi yükseltiliyor',.1);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=ham(-500+i*AD,-500+j*AD);await dizi();
 {let y=yumusat(dereS.map(p=>yuk(p[0],p[1])),10);for(let i=1;i<y.length;i++)y[i]=Math.min(y[i],y[i-1]);y=y.map(v=>Math.max(v-1.5,SU-1.4));serit(dereS,y,2,13,(h,v,d)=>d<2.4?v:mix(v,h,ss(2.4,11,d)));dereS.forEach((p,i)=>dereY.push(Math.max(y[i]+.65,SU+.02)))}
 for(const Y of yolS){const y=yumusat(Y.s.map(p=>yuk(p[0],p[1])),Y.t?6:14);serit(Y.s,y,3,Y.g/2+7,(h,v,d)=>mix(v,h,ss(Y.g/2+1,Y.g/2+7,d)))}
 ilerle('Evler kuruluyor',.35);await 0;evleriSec();
 for(const e of EVLER){const c=Math.cos(e.yon),s=Math.sin(e.yon);e.py=(yuk(e.x,e.z)+yuk(e.x+s*e.d*.6,e.z+c*e.d*.6)*2)/3}
 {const say=new Float32Array(N*N).fill(-1);for(const e of EVLER){const c=Math.cos(e.yon),s=Math.sin(e.yon),r=e.r+7;for(let j=Math.max(0,Math.floor((e.z+500-r)/2));j<=Math.min(N-1,(e.z+500+r)/2);j++)for(let i=Math.max(0,Math.floor((e.x+500-r)/2));i<=Math.min(N-1,(e.x+500+r)/2);i++){const dx=i*2-500-e.x,dz=j*2-500-e.z,u=Math.max(0,Math.abs(dx*c-dz*s)-e.w/2),v=Math.max(0,Math.abs(dx*s+dz*c)-e.d/2),d=Math.hypot(u,v),w=1-ss(2.2,7,d),o=j*N+i;if(w<=0)continue;if(w>=1)H[o]=say[o]>=1?Math.min(H[o],e.py):e.py;else if(say[o]<1&&w>say[o])H[o]=mix(H[o],e.py,w);say[o]=Math.max(say[o],w)}}}
 for(const[x,z,r]of[[48,-217,13],[338,66,24],[112,-414,12],[-330,-82,7],[-408,50,5],[166,274,8],[146,270,9]]){const y=yuk(x,z);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const d=Math.hypot(i*2-500-x,j*2-500-z);if(d<r+14){const o=j*N+i;H[o]=mix(y,H[o],ss(r*.75,r+12,d))}}}
 EVLER.forEach(ev);esyalar();ilerle('Tarlalar ve orman ekiliyor',.55);await new Promise(r=>setTimeout(r));agaclar();boya();ilerle('Baraj dolduruluyor',.7);await new Promise(r=>setTimeout(r));arazi(S);
 const ym=yapiMal();for(const P of PAR.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.u,2));g.setAttribute('color',new T.Float32BufferAttribute(P.c,3));g.setAttribute('ek',new T.Float32BufferAttribute(P.e,4));g.setIndex(P.i);const m=new T.Mesh(g,ym);m.castShadow=m.receiveShadow=true;S.add(m)}PAR.clear();
 // teller
 {const p=[];for(const[a,b]of TEL)for(const k of[-.7,0,.7]){const X=(q)=>[q[0]+Math.cos(q[3])*k,q[1],q[2]-Math.sin(q[3])*k],A=X(a),B=X(b);let o=A;for(let i=1;i<=8;i++){const t=i/8,n=[mix(A[0],B[0],t),mix(A[1],B[1],t)-Math.sin(t*Math.PI)*.9,mix(A[2],B[2],t)];p.push(...o,...n);o=n}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));S.add(new T.LineSegments(g,new T.LineBasicMaterial({color:'#1d1f1e'})))}
 // tabelalar
 const tab=(x,z,yon,yaz,w=3.4,h=1.9)=>{const c=document.createElement('canvas');c.width=1024;c.height=c.width*h/w|0;yaz(c.getContext('2d'),1024,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6})),y=zemin(x,z,99);m.position.set(x+Math.sin(yon)*.09,y+2.7,z+Math.cos(yon)*.09);m.rotation.y=yon;m.receiveShadow=true;S.add(m);const g=new T.Mesh(new T.BoxGeometry(w+.1,h+.1,.14),new T.MeshStandardMaterial({color:'#dfe0dc',roughness:.6}));g.position.set(x,y+2.7,z);g.rotation.y=yon;g.castShadow=true;S.add(g);const d=new T.Mesh(new T.CylinderGeometry(.09,.09,3,10),new T.MeshStandardMaterial({color:'#24262a'}));d.position.set(x,y+.9,z);d.castShadow=true;S.add(d);engelEkle(x,z,y,y+3.7,w/2,.09,yon)};
 tab(43.5,189,.42,(g,w,h)=>{g.fillStyle='#f4f4f1';g.fillRect(0,0,w,h);g.textAlign='center';const y=(s,b,Y,r)=>{g.fillStyle=r;g.font='900 '+b+'px Arial Black,Arial';g.fillText(s,w/2,Y,w*.94)};y('GÜNÇALI',165,170,'#233a86');y('(DİNAR)',96,275,'#c22a2a');y('KÖYÜNE',150,410,'#233a86');y('HOŞGELDİNİZ',128,530,'#c22a2a');g.fillStyle='#5aa33c';g.beginPath();g.arc(92,112,66,0,7);g.fill();g.fillStyle='#214e17';g.fillRect(85,112,14,46);g.beginPath();g.arc(92,95,36,0,7);g.fill()});
 tab(170,287.5,Math.PI*1.25,(g,w,h)=>{g.fillStyle='#1d5c93';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=14;g.strokeRect(22,22,w-44,h-44);g.fillStyle='#fff';g.textAlign='center';g.font='900 150px Arial Black,Arial';g.fillText('GÜZELCE',w/2,260,w*.86);g.fillText('BARAJI',w/2,430,w*.86)},2.6,1.5);
 return S}
export{dereS};
