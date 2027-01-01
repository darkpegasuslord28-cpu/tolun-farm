// Gece Treni: çizim. Işıklar odasının duvarını aşmaz, ay ışığı pencereden düşer, dışarısı gerçekten akar.
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),TEX={},M={},KN=1.42,TV=2.42;
const U={uT:{value:0},uYol:{value:0},uHiz:{value:1},uAy:{value:1},uIst:{value:0},uSis:{value:0},uTun:{value:0},
 uLp:{value:Array.from({length:8},()=>V3(0,-50,0))},uLc:{value:Array.from({length:8},()=>V3(0,0,0))},uLa:{value:Array.from({length:8},()=>V3())},uLb:{value:Array.from({length:8},()=>V3())},uAr:{value:Array.from({length:7},()=>V3(0,0,0))}};
const ORTAK=`
uniform sampler2D map,nrm;uniform float uT,uYol,uAy,uSis,uRf,uIsik,uTun;uniform vec3 uRenk,uLp[8],uLc[8],uLa[8],uLb[8],uAr[7];
varying vec3 vP,vN;varying vec2 vU;
vec3 bump(vec3 n,vec3 t){vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(vU),d=dFdy(vU);vec3 p=cross(b,n),q=cross(n,a);vec3 T=p*c.x+q*d.x,B=p*c.y+q*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(T*m*t.x-B*m*t.y+n*t.z);}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,d=max(dot(n,h),0.);d=d*d*(a*a-1.)+1.;return a*a/(3.14*d*d+1e-4)*max(dot(n,l),0.)*.25/(max(dot(l,h),.1)+.05);}
float h1(float x){return fract(sin(x*91.7)*4375.5);}
float gn(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
float ayDus(vec3 p,vec3 n){if(p.x<6.9||p.x>38.1)return 0.;if(p.x>22.55&&p.x<37.05&&p.z<.44)return 0.;const vec3 L=vec3(.28,.55,.787);float t=(1.42-p.z)/L.z;vec3 q=p+L*t;float m=mod(q.x-(p.x<21.5?7.9:22.9),p.x<21.5?2.3:1.8);float w=p.x<21.5?1.5:1.1;
 float a=smoothstep(.0,.05,m)*(1.-smoothstep(w-.05,w,m))*smoothstep(.92,.97,q.y)*(1.-smoothstep(1.86,1.92,q.y));float g=.25+.75*smoothstep(.35,.62,gn(q.x*.9+uYol*.22)*.6+gn(q.x*2.3+uYol*.5+7.)*.4);return a*g*max(dot(n,L),0.);}
void main(){vec4 A=texture2D(map,vU);
#ifdef DELIK
if(A.a<.45)discard;
#endif
vec3 ng=normalize(vN);
#ifdef CIFT
if(!gl_FrontFacing)ng=-ng;
#endif
vec3 t=texture2D(nrm,vU).xyz;float r=uRf>0.?uRf:clamp(t.z,.12,1.);vec3 n=ng;
#ifndef DUZ
vec3 q=vec3(t.xy*2.-1.,0.);q.z=sqrt(max(.05,1.-dot(q.xy,q.xy)));n=bump(ng,q);
#else
r=uRf>0.?uRf:.7;
#endif
vec3 alb=pow(A.rgb,vec3(2.2))*uRenk,v=normalize(cameraPosition-vP),c=vec3(0.);
for(int i=0;i<8;i++){vec3 d=uLp[i]-vP;float l2=dot(d,d);vec3 s=vec3(.28,.05,.04),k=smoothstep(uLa[i]-s,uLa[i],vP)*(1.-smoothstep(uLb[i],uLb[i]+s,vP));float w=k.x*k.y*k.z;if(w<.004)continue;vec3 l=d*inversesqrt(l2);w/=(.10+l2);
 c+=uLc[i]*w*(alb*(max(dot(n,l),0.)*.86+.14)+min(ggx(n,v,l,r),6.)*.30);}
float am=0.;for(int i=0;i<7;i++)am+=uAr[i].z*smoothstep(uAr[i].x-.1,uAr[i].x+.1,vP.x)*(1.-smoothstep(uAr[i].y-.1,uAr[i].y+.1,vP.x));
c+=alb*am*vec3(1.,.80,.58)*(.62+.38*n.y);c+=alb*vec3(.010,.016,.030)*(1.+uAy);
float ay=ayDus(vP,n)*uAy*(1.-uTun);c+=ay*vec3(.50,.68,1.)*(alb*1.5+ggx(n,v,vec3(.28,.55,.787),r)*.25);
float dx=max(0.,1.42-abs(vP.z)),dy=max(0.,min(vP.y,2.45-vP.y));float ao=(1.-.45*exp(-dx*7.)*(1.-abs(ng.z)))*(1.-.5*exp(-dy*6.)*(1.-abs(ng.y)));
if(vP.x>22.6&&vP.x<37.)ao*=1.-.4*exp(-abs(vP.z-.435)*9.)*(1.-abs(ng.z));c*=ao;
c+=alb*uIsik;float d=length(cameraPosition-vP);c=mix(c,vec3(.10,.10,.11),uSis*(1.-exp(-d*.55)));
c*=1.45;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`;
const VS_V=`varying vec3 vP,vN;varying vec2 vU;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;
const VS_K=`attribute vec4 kb,kw;uniform mat4 K[23];uniform vec3 uIs;varying vec3 vP,vN;varying vec2 vU;void main(){mat4 m=K[int(kb.x+.5)]*kw.x+K[int(kb.y+.5)]*kw.y+K[int(kb.z+.5)]*kw.z+K[int(kb.w+.5)]*kw.w;vec4 p=modelMatrix*(m*vec4(position,1.));vP=p.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*normal));vU=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;
let R,SAHNE,KAM,RT,POST,PK,HAR,BEYAZ,DUZN,yuklenen=0,toplam=0;const KISILER=[],yukleyici=new THREE.TextureLoader();
function doku(y){if(TEX[y])return TEX[y];toplam++;const t=yukleyici.load(y+'.webp',()=>yuklenen++,undefined,()=>yuklenen++);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return TEX[y]=t}
// '#pirinc' gibi adlar düz renk, ötekiler doku
const RENKM={pirinc:[.46,.29,.10,.30],siyah:[.016,.016,.018,.42],koyu:[.045,.03,.022,.5],krem:[.72,.62,.44,.85],ortu:[.80,.76,.66,.9],kirmizi:[.42,.03,.025,.4],komur:[.012,.012,.014,.55],cam:[.02,.025,.03,.12],bakir:[.30,.115,.06,.34],gri:[.14,.14,.15,.5],yatak:[.56,.53,.46,.95],battaniye:[.10,.045,.04,.95]};
function mat(y,o={}){const k=y+JSON.stringify(o);if(M[k]&&!o.tek)return M[k];const d=y[0]=='#',q=d&&RENKM[y.slice(1)];
  const m=new THREE.ShaderMaterial({uniforms:{...U,map:{value:d?BEYAZ:doku(y)},nrm:{value:d||o.duz?DUZN:doku(y+'n')},uRenk:{value:V3(...(o.renk||(d?q:[1,1,1])))},uRf:{value:o.rf||(d?q[3]:0)},uIsik:{value:o.isik||0},...(o.u||{})},vertexShader:o.vs||VS_V,fragmentShader:ORTAK,side:o.cift||o.delik?THREE.DoubleSide:THREE.FrontSide});
  m.defines={};if(o.delik)m.defines.DELIK=1;if(o.cift||o.delik)m.defines.CIFT=1;if(d||o.duz)m.defines.DUZ=1;if(!o.tek)M[k]=m;return m}
function pano(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
// ---------- karakterler
const KG={};async function karYukle(id){if(KG[id])return KG[id];return KG[id]=(async()=>{const[j,b]=await Promise.all([fetch(`kar/${id}.json`).then(r=>r.json()),fetch(`kar/${id}.bin`).then(r=>r.arrayBuffer())]);const geo=new THREE.BufferGeometry(),n=j.nv,a=new Int16Array(b,0,n*11),i8=new Int8Array(b,0,n*22),u8=new Uint8Array(b,0,n*22),u6=new Uint16Array(b,0,n*11);const P=new Float32Array(n*3),N=new Float32Array(n*3),T=new Float32Array(n*2),B=new Uint8Array(n*4),W=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=a[i*11+k]/8000;N[i*3+k]=i8[i*22+6+k]/127}T[i*2]=u6[i*11+5]/65535;T[i*2+1]=u6[i*11+6]/65535;for(let k=0;k<4;k++){B[i*4+k]=u8[i*22+14+k];W[i*4+k]=u8[i*22+18+k]}}
  geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('uv',new THREE.BufferAttribute(T,2));geo.setAttribute('kb',new THREE.BufferAttribute(B,4));geo.setAttribute('kw',new THREE.BufferAttribute(W,4,true));geo.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(n*22)),1));
  return{geo,rest:j.rest.map(r=>({q:new THREE.Quaternion(r[0],r[1],r[2],r[3]).invert(),p:V3(r[4],r[5],r[6])}))}})()}
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=V3(),_m=new THREE.Matrix4(),_e=new THREE.Euler();
class Kisi{constructor(id){this.id=id;this.g=new THREE.Group();this.K=Array.from({length:23},()=>new THREE.Matrix4());this.D=Array.from({length:23},()=>new THREE.Quaternion());this.P=Array.from({length:23},()=>V3());this.t=0;this.an='bosta';this.ek={};this.boy=null;this.hazir=karYukle(id).then(k=>{this.k=k;this.is={value:V3(.3,.3,.3)};this.mt=mat('kar/'+id,{duz:1,delik:1,tek:1,vs:VS_K,u:{K:{value:this.K},uIs:this.is}});this.ms=new THREE.Mesh(k.geo,this.mt);this.ms.frustumCulled=false;this.g.add(this.ms);
    this.dm=new THREE.ShaderMaterial({uniforms:{K:{value:this.K}},vertexShader:'attribute vec4 kb,kw;uniform mat4 K[23];void main(){mat4 m=K[int(kb.x+.5)]*kw.x+K[int(kb.y+.5)]*kw.y+K[int(kb.z+.5)]*kw.z+K[int(kb.w+.5)]*kw.w;gl_Position=projectionMatrix*modelViewMatrix*(m*vec4(position,1.));}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false,side:THREE.DoubleSide});this.guncelle(0)});SAHNE.add(this.g)}
  oyna(a,hiz=1){if(a!=this.an){this.once={an:this.an,t:this.t,w:1};this.an=a;this.t=0}this.hiz=hiz}
  kare(an,t){const c=HAR.c[an],f=(t*15)%c.n,i=f|0;return[c,i,(i+1)%c.n,f-i]}
  guncelle(dt){if(!this.k)return;this.t+=dt*(this.hiz||1);if(this.once&&(this.once.w-=dt*5)<=0)this.once=null;const B=HAR.B,[c,i,j,w]=this.kare(this.an,this.t),R=this.k.rest,o1=c.o+i*92,o2=c.o+j*92,o=this.once&&this.kare(this.once.an,this.once.t),pt=c.o+c.n*92+i*3;
    for(let b=0;b<23;b++){_q.set(B[o1+b*4],B[o1+b*4+1],B[o1+b*4+2],B[o1+b*4+3]).normalize();_q2.set(B[o2+b*4],B[o2+b*4+1],B[o2+b*4+2],B[o2+b*4+3]).normalize();_q.slerp(_q2,w);if(o){const s=o[0].o+o[1]*92+b*4;_q2.set(B[s],B[s+1],B[s+2],B[s+3]).normalize();_q.slerp(_q2,this.once.w)}
      const D=this.D[b].copy(_q).multiply(R[b].q);const e=this.ek[HAR.k[b]];if(e)D.premultiply(_q2.setFromEuler(_e.set(e[0],e[1],e[2]||0)));
      const pp=HAR.p[b],P=this.P[b];if(pp<0)P.set(B[pt]/8000,B[pt+1]/8000*R[0].p.y/.895,B[pt+2]/8000);else{_v.copy(R[b].p).sub(R[pp].p);const u=this.uz&&this.uz[HAR.k[b]];if(u)_v.multiplyScalar(u);P.copy(_v.applyQuaternion(this.D[pp])).add(this.P[pp])}
      const m=this.K[b].makeRotationFromQuaternion(D);const u=this.kal&&this.kal[HAR.k[b]];if(u)m.scale(_v.set(...u));_v.copy(R[b].p).applyMatrix4(m);m.setPosition(P.x-_v.x,P.y-_v.y,P.z-_v.z)}}}
// ---------- kurulum
let KALITE=1,DON=false,GEN=1,YUK=1;
function motorKur(cv){R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;R.autoClear=false;SAHNE=new THREE.Scene();SAHNE.background=new THREE.Color(0);KAM=new THREE.PerspectiveCamera(66,1.8,.05,120);KAM.rotation.order='YXZ';
  const px=(r,g,b)=>{const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t};BEYAZ=px(255,255,255);DUZN=px(128,128,190);
  PK=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:null},uT:U.uT,uKor:{value:0},uKar:{value:0},uBoz:{value:0},uFlas:{value:0},uSogu:{value:0},uRen:{value:V3(1,1,1)},uAs:{value:1.8}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform float uT,uKor,uKar,uBoz,uFlas,uSogu,uAs;uniform vec3 uRen;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=v-.5;float r=dot(c,c);vec2 u=v+c*r*(.05+uKor*.10);u.x+=uBoz*(h(vec2(floor(v.y*70.),floor(uT*20.)))-.5)*.09;u+=uKor*.006*vec2(sin(uT*7.+v.y*9.),cos(uT*6.+v.x*8.));float a=.0022+uKor*.010+uBoz*.014;vec3 k=vec3(texture2D(t,u+c*a*2.).r,texture2D(t,u).g,texture2D(t,u-c*a*2.).b);
 vec3 b=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*.785+.3;vec2 o=vec2(cos(an),sin(an)*uAs)*(.008+.010*mod(float(i),2.));vec3 s=texture2D(t,u+o).rgb;b+=max(s-.55,0.);}k+=b*.16;
 float g=dot(k,vec3(.3,.59,.11));k=mix(k,vec3(g)*vec3(.62,.82,1.05),uSogu*.8);k*=uRen;float n=h(v*vec2(913.,517.)+fract(uT*7.3));k+=(n-.5)*(.045+.05*uKor+.12*uBoz)*(1.2-g);k*=1.-smoothstep(.12,.62,r)*(.75+uKor*.5);k=mix(k,vec3(.92,.95,1.),uFlas);k*=1.-uKar;gl_FragColor=vec4(k,1.);}`}));
  boyut()}
function boyut(){const w=innerWidth,h=innerHeight;DON=h>w;GEN=DON?h:w;YUK=DON?w:h;const k=document.getElementById('kok');k.style.width=GEN+'px';k.style.height=YUK+'px';k.style.transform=DON?`translate(${w}px,0) rotate(90deg)`:'none';if(!R)return;const dpr=Math.min(devicePixelRatio||1,2),olc=Math.min(1,(900*KALITE)/YUK/dpr*1.0);R.setPixelRatio(dpr);R.setSize(GEN,YUK,false);R.domElement.style.width=GEN+'px';R.domElement.style.height=YUK+'px';const W=Math.round(GEN*dpr*olc),Q=Math.round(YUK*dpr*olc);RT?.dispose();RT=new THREE.WebGLRenderTarget(W,Q,{samples:KALITE>.8?4:0});POST.material.uniforms.t.value=RT.texture;POST.material.uniforms.uAs.value=GEN/YUK;KAM.aspect=GEN/YUK;KAM.fov=66;KAM.updateProjectionMatrix()}
addEventListener('resize',()=>setTimeout(boyut,60));
function ciz(){R.setRenderTarget(RT);R.clear();R.render(SAHNE,KAM);R.setRenderTarget(null);R.render(POST,PK)}
