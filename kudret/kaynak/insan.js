// İnsan iskeleti, poz hesaplayıcı, kahraman kostümü (gölgelendirici + zırh + pelerin)
import*as T from'three';import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
let J,KL={},GOV={};
export async function insanYukle(kok='v/'){const[j,b]=await Promise.all([fetch(kok+'insan.json').then(r=>r.json()),fetch(kok+'insan.bin').then(r=>r.arrayBuffer())]);J=j;const A=(C,[o,n])=>new C(b,o,n);
 for(const k in J.klip){const c=J.klip[k];KL[k]={n:c.n,d:c.d,l:c.dongu,q:A(Int16Array,c.q),p:A(Float32Array,c.p)};if(k=='uc'||k=='suzul'||k=='asili'){const P=KL[k].p;let m=0;for(let i=2;i<P.length;i+=3)m+=P[i]/c.n;for(let i=2;i<P.length;i+=3)P[i]+=1-m}}
 for(const g of['erkek','kadin']){const G=J[g],p=A(Float32Array,G.p),jn=A(Uint8Array,G.j),w=A(Uint8Array,G.w),m=A(Uint8Array,G.m),ib=A(Float32Array,G.ib),n=p.length/3;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(A(Int8Array,G.n),4,true));geo.setAttribute('skinIndex',new T.BufferAttribute(jn,4));geo.setAttribute('skinWeight',new T.BufferAttribute(w,4,true));geo.setIndex(new T.BufferAttribute(A(Uint16Array,G.i),1));
  const ters=G.kemik.map((_,i)=>new T.Matrix4().fromArray(ib,i*16)),dun=ters.map(x=>x.clone().invert()),yer=dun.map(x=>new T.Vector3().setFromMatrixPosition(x)),id=a=>G.kemik.findIndex(k=>k.ad==a);
  const bol=new Float32Array(n*4),v=new T.Vector3();const S={};for(const y of'lr'){S[y]={k:[yer[id('upperarm_'+y)],yer[id('lowerarm_'+y)],yer[id('hand_'+y)]],b:[yer[id('thigh_'+y)],yer[id('calf_'+y)],yer[id('foot_'+y)]]}}
  const par=(z,v)=>{const a=z[0].distanceTo(z[1]),b=z[1].distanceTo(z[2]);const u1=v.clone().sub(z[0]).dot(z[1].clone().sub(z[0]).normalize()),u2=v.clone().sub(z[1]).dot(z[2].clone().sub(z[1]).normalize());return u2>0?(a+u2)/(a+b):Math.min(u1,a)/(a+b)};
  for(let i=0;i<n;i++){v.fromArray(p,i*3);let bi=0;for(let k=1;k<4;k++)if(w[i*4+k]>w[i*4+bi])bi=k;const ad=G.kemik[jn[i*4+bi]].ad,y=ad.endsWith('_l')?'l':'r';let kol=-.3,bac=-.3,kaf=0;if(/upperarm|lowerarm|hand|index|middle|ring|pinky|thumb/.test(ad))kol=par(S[y].k,v);if(/thigh|calf|foot|ball/.test(ad))bac=/foot|ball/.test(ad)?Math.max(1,par(S[y].b,v)):par(S[y].b,v);if(/Head/.test(ad))kaf=1;bol.set([kol,bac,kaf,m[i]],i*4)}
  geo.setAttribute('bol',new T.BufferAttribute(bol,4));geo.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2);
  GOV[g]={geo,ters,yer,dun,kemik:G.kemik,id}}return{KL,GOV}}
export const klipler=KL,govdeler=GOV;
// ---- kostüm malzemesi
const KOD=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(h21(n+g),h21(n+g+7.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec3(a,b,b-a);}
float hexk(vec2 p){p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;p=abs(fract(p)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
`;
export function kostum(o){const u={c1:{value:new T.Color(o.r[0])},c2:{value:new T.Color(o.r[1])},c3:{value:new T.Color(o.r[2])},cE:{value:new T.Color(o.r[3])},guc:{value:1},des:{value:o.des||0},amb:{value:o.amb},goz:{value:new T.Vector4(...(o.goz||[.036,.016,.3,1]))},kes:{value:new T.Vector4(...(o.kes||[.6,.58,.17,1]))},sis:{value:new T.Vector4(...(o.kas||[0,0,0,0]))},zar:{value:0},zrk:{value:new T.Color(1,1,1)},kafaY:{value:o.kafaY||1.68}};
 const m=new T.MeshStandardMaterial({roughness:o.pur??.5,metalness:o.met??.25,transparent:false});m.userData.u=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 bol;varying vec4 vb;varying vec3 vp;varying vec3 vq;uniform vec4 sis;\n'+s.vertexShader.replace('#include <begin_vertex>',`vb=bol;vp=position;vq=normal;float st=bol.x>-.1?1.:0.;float sl=bol.y>-.1?1.:0.;float gv=(1.-st)*(1.-sl)*(1.-bol.z);float omz=gv*smoothstep(1.05,1.4,position.y);vec3 transformed=position+normal*(sis.x*st*(1.-smoothstep(.85,1.,bol.x))+sis.y*omz+sis.z*sl*(1.-smoothstep(.9,1.,bol.y))+sis.w*gv*(1.-omz));`);
 s.fragmentShader='uniform vec3 c1,c2,c3,cE,zrk;uniform float guc,zar,kafaY;uniform int des;uniform vec4 goz,kes;uniform sampler2D amb;varying vec4 vb;varying vec3 vp;varying vec3 vq;vec3 kE;float kR,kM;\n'+KOD+s.fragmentShader.replace('#include <color_fragment>',`
 float ax=abs(vp.x);vec3 n0=normalize(vq);float kol=step(-.1,vb.x),bac=step(-.1,vb.y),kaf=step(.5,vb.z),gov=(1.-kol)*(1.-bac)*(1.-kaf);
 vec2 uvd=gov>.5||kaf>.5?vec2(atan(vp.x,vp.z)*.16,vp.y):(kol>.5?vec2(atan(n0.y,n0.z)*.05,vb.x*.55):vec2(atan(n0.x,n0.z)*.075,vb.y*.83));
 vec3 c=c1;kE=vec3(0.);kR=roughness;kM=metalness;float yan=smoothstep(.004,-.004,(.075+max(0.,vp.y-1.12)*.42)-ax);
 if(gov>.5){c=mix(c1,c2,yan);float kn=smoothstep(.0055,.0025,abs(ax-(.075+max(0.,vp.y-1.12)*.42)));kE+=cE*kn*.9*kes.w;if(abs(vp.y-1.0)<.028){c=c3;kM=.7;kR=.3;}}
 if(kol>.5){c=vb.x>kes.x?c3:(vb.x<kes.z?c2:c1);float e=smoothstep(.012,.005,abs(vb.x-kes.x));kE+=cE*e*1.2;}
 if(bac>.5){c=vb.y>kes.y?c3:(ax>.13&&vb.y<kes.y-.05?c2:c1);float e=smoothstep(.01,.004,abs(vb.y-kes.y));kE+=cE*e*1.2;}
 if(kaf>.5)c=c2;
 if(vb.w>.5&&kaf<.5){c=mix(c,c3*.35,.85);kR=.75;kM=.1;}
 float D=0.;if(des==1){D=1.-smoothstep(.0,.16,hexk(uvd*34.));c*=1.-.45*D;kE+=cE*D*.06;}
 else if(des==2){vec3 v=voro(uvd*13.);D=smoothstep(.075,.0,v.z)*(.35+.8*h21(floor(uvd*5.)));c*=.55+.6*v.x;kE+=cE*D*1.25;kR=.9;}
 else if(des==3){vec2 q=uvd*vec2(26.,34.);q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-vec2(.5,.0);float d=length(f*vec2(1.,.8));c*=.6+.55*smoothstep(.75,.2,d);kR=.32+.4*d;}
 else if(des==4){vec2 q=uvd*22.;vec2 f=fract(q);float r=h21(floor(q));D=r<.5?smoothstep(.09,.03,abs(f.x-.5)):smoothstep(.09,.03,abs(f.y-.5));D*=step(.35,h21(floor(q)+3.));kE+=cE*D*.35;c*=.85;}
 else if(des==5){vec3 v=voro(uvd*11.);float t=h21(floor(vec2(v.x*7.,v.y*5.)));c=mix(c,vec3(1.),smoothstep(.07,.0,v.z)*.5)*(.75+.5*t);kR=.12+.2*t;kM=.1;}
 else if(des==6){float w=sin(uvd.x*95.+sin(uvd.y*28.)*2.4);c*=.72+.35*smoothstep(-.6,.8,w);kR=.85;float s=smoothstep(.95,1.,w);kE+=cE*s*.3;}
 else if(des==7){float d=length(vec2(ax,vp.y-1.33));float w=smoothstep(.86,1.,sin(d*120.));if(gov>.5)kE+=cE*w*.5;}
 else if(des==8){vec2 f=fract(uvd*vec2(9.,12.));float e=max(smoothstep(.06,.02,f.x),smoothstep(.06,.02,f.y));c*=1.-.6*e;kM=.85;kR=.35;float p=length(f-.12);if(p<.05)c*=1.6;}
 else if(des==9){float t=step(0.,vp.x);vec3 a=mix(vec3(.02),vec3(.9),t);c=(kol>.5&&vb.x>kes.x)||(bac>.5&&vb.y>kes.y)?mix(vec3(.9),vec3(.02),t):a;kE+=cE*smoothstep(.006,.002,ax)*(1.-kol)*(1.-bac);}
 else if(des==10){vec2 q=uvd*60.;float h=h21(floor(q));float s2=step(.93,h)*smoothstep(.35,.05,length(fract(q)-.5));kE+=mix(cE,vec3(1.),.5)*s2*1.6;c+=cE*.12*smoothstep(.3,.9,sin(uvd.x*14.+uvd.y*9.)*.5+.5);}
 float mk=vq.z>.2&&gov>.5?1.:0.;vec2 au=vec2(vp.x/.17+.5,(vp.y-1.33)/.17+.5);if(mk>.5&&au.x>0.&&au.x<1.&&au.y>0.&&au.y<1.){float a=texture2D(amb,au).a;c=mix(c,cE*.6,a);kE+=cE*a*1.1;}
 if(kaf>.5&&vq.z>.05&&goz.w>.0){vec2 e=vec2(ax-goz.x,vp.y-kafaY);e.y-=e.x*goz.z;float d=length(e*vec2(1.,goz.x/goz.y*.8));float g=smoothstep(goz.x*.62,goz.x*.5,d);c=mix(c,vec3(0.),smoothstep(goz.x*.85,goz.x*.7,d));kE+=(cE*.7+.5)*g*2.4*goz.w;}
 kE*=guc;diffuseColor.rgb=c*zrk;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=kR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=kM;').replace('#include <emissivemap_fragment>','float fr=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=kE+cE*fr*(.18+zar);').replace('#include <roughnessmap_pars_fragment>','').replace('#include <metalnessmap_pars_fragment>','')};
 return m}
export function amblem(ciz){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=g.strokeStyle='#fff';g.lineWidth=11;g.lineJoin=g.lineCap='round';g.translate(64,64);ciz(g);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
// ---- zırh: kemiğe sabit parçalar; tek ağ
const bas=new T.Matrix4(),_q=new T.Quaternion(),_v=new T.Vector3(),_s=new T.Vector3();
export const G={kutu:(x,y,z)=>new T.BoxGeometry(x,y,z),kure:(r,a=14,b=10,...k)=>new T.SphereGeometry(r,a,b,...k),koni:(r,h,n=8)=>new T.ConeGeometry(r,h,n),sil:(a,b,h,n=12,ac)=>new T.CylinderGeometry(a,b,h,n,1,!!ac),hal:(r,t,n=20,a=Math.PI*2)=>new T.TorusGeometry(r,t,8,n,a),sek:(p,d,b=.006)=>{const s=new T.Shape(p.map(q=>new T.Vector2(q[0],q[1])));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1});g.translate(0,0,-d/2);return g},elm:(r,k=0)=>new T.IcosahedronGeometry(r,k)};
// parca: {g:geo, k:kemik, p:[x,y,z] bağıl (gövde uzayı), r:[..], s:olçek, c:renk, m:metal, e:ışıma}
export function zirh(gv,liste){const B=GOV[gv],gs=[];for(const p of liste){let g=p.g.index?p.g.toNonIndexed():p.g.clone();g.deleteAttribute('uv');let i=B.id(p.k);if(i<0)i=B.id(p.k.slice(0,-2));const y=B.yer[i];_q.setFromEuler(new T.Euler(...(p.r||[0,0,0])));const s=p.s||1;bas.compose(_v.set(y.x+p.p[0],y.y+p.p[1],y.z+p.p[2]),_q,Array.isArray(s)?_s.set(...s):_s.set(s,s,s));g.applyMatrix4(bas);if(Array.isArray(s)&&s[0]*s[1]*s[2]<0){const a=g.attributes.position.array,n=g.attributes.normal.array;for(let k=0;k<a.length;k+=9)for(let z=0;z<3;z++){let t=a[k+3+z];a[k+3+z]=a[k+6+z];a[k+6+z]=t;t=n[k+3+z];n[k+3+z]=n[k+6+z];n[k+6+z]=t}}
  const n=g.attributes.position.count,c=new T.Color(p.c),C=new Float32Array(n*3),E=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Float32Array(n*4);for(let k=0;k<n;k++){C.set([c.r,c.g,c.b],k*3);E.set([p.e||0,p.m??.6,p.pr??.35],k*3);I[k*4]=i;W[k*4]=1}
  g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('ek',new T.BufferAttribute(E,3));g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));gs.push(g)}
 if(!gs.length)return null;const r=mergeGeometries(gs);r.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2);return r}
let zm;export const zirhMal=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});const u={zar:{value:0},zrk:{value:new T.Color(1,1,1)}};m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec3 ek;varying vec3 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=ek;');s.fragmentShader='varying vec3 vE;uniform float zar;uniform vec3 zrk;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vE.z;diffuseColor.rgb*=zrk;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vE.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor*(vE.x*1.8+zar*.5);')};return m};
// ---- pelerin
class Pelerin{constructor(renk,ic,uz=1,gen=1){this.S=7;this.K=5;this.uz=uz;this.gen=gen;const g=new T.PlaneGeometry(1,1,this.K-1,this.S-1);g.attributes.position.usage=T.DynamicDrawUsage;this.geo=g;this.m=new T.Mesh(g,new T.MeshStandardMaterial({color:renk,emissive:ic,emissiveIntensity:.25,side:T.DoubleSide,roughness:.75}));this.m.frustumCulled=false;this.m.castShadow=true;this.n=[];for(let i=0;i<this.S;i++)this.n.push(new T.Vector3());this.o=this.n.map(()=>new T.Vector3());this.ilk=1}
 gun(M,dt,t,ol){const a=new T.Vector3(0,1.31,0).applyMatrix4(M),X=new T.Vector3().setFromMatrixColumn(M,0).normalize(),geri=new T.Vector3().setFromMatrixColumn(M,2).normalize();const yuk=new T.Vector3().setFromMatrixColumn(M,1).normalize();const dl=.185*this.uz*ol;const ust=a.clone().addScaledVector(yuk,.13*ol).addScaledVector(geri,-.125*ol);
  if(this.ilk||ust.distanceTo(this.n[0])>4){this.ilk=0;this.n.forEach((p,i)=>{p.copy(ust);p.y-=dl*i;this.o[i].copy(p)})}
  this.n[0].copy(ust);const d2=Math.min(dt,.033);for(let i=1;i<this.S;i++){const p=this.n[i],o=this.o[i];const vx=(p.x-o.x)*.93,vy=(p.y-o.y)*.93,vz=(p.z-o.z)*.93;o.copy(p);p.x+=vx+Math.sin(t*2.3+i*.7)*.0025;p.y+=vy-9*d2*d2*1.4;p.z+=vz+Math.cos(t*1.9+i*.8)*.0025}
  for(let k=0;k<3;k++)for(let i=1;i<this.S;i++){const p=this.n[i],q=this.n[i-1];const d=p.clone().sub(q),l=d.length()||1;p.copy(q).addScaledVector(d,dl/l);const f=p.clone().sub(a).dot(geri);const mn=-(.13+.02*i)*ol;if(f>mn)p.addScaledVector(geri,mn-f)}
  const P=this.geo.attributes.position;for(let i=0;i<this.S;i++){const w=(.2+.055*i)*this.gen*ol;for(let k=0;k<this.K;k++){const u=k/(this.K-1)*2-1;const kv=(1-u*u)*-.05*ol*(1+i*.25)+Math.sin(u*5+i*.9+t*2.6)*.012*i*ol;P.setXYZ(i*this.K+k,this.n[i].x+X.x*u*w+geri.x*(kv+.045*ol),this.n[i].y+X.y*u*w+(i==0?-Math.abs(u)*.02:0),this.n[i].z+X.z*u*w+geri.z*(kv+.045*ol))}}
  P.needsUpdate=true;this.geo.computeVertexNormals()}}
// ---- beden
const UST=/spine|neck|Head|clav|arm|hand/;
export class Beden{constructor(h,ops={}){const gv=h.gv||'erkek',B=GOV[gv];this.B=B;this.h=h;this.kok=new T.Group();this.ic=new T.Group();this.kok.add(this.ic);const ol=h.boy||1;this.ic.scale.setScalar(ol);
  this.kem=B.kemik.map(k=>{const b=new T.Bone();b.name=k.ad;b.position.fromArray(k.t);b.quaternion.fromArray(k.r);return b});B.kemik.forEach((k,i)=>{k.ust>=0?this.kem[k.ust].add(this.kem[i]):this.ic.add(this.kem[i])});this.isk=new T.Skeleton(this.kem,B.ters);this.id={};B.kemik.forEach((k,i)=>this.id[k.ad]=i);
  this.kb=J.kb.map(n=>this.kem[this.id[n]]);this.ust=J.kb.map(n=>UST.test(n)?1:0);this.par=[];for(const n in J.el.yumruk){this.par.push([this.kem[this.id[n]],new T.Quaternion(...J.el.yumruk[n]),new T.Quaternion(...(J.el.acik[n]||J.el.yumruk[n])),new T.Quaternion(...(J.el.rahat[n]||J.el.yumruk[n]))])}
  const kY=B.yer[B.id('Head')].y+.095;this.mal=kostum({...h.kos,kafaY:kY+(h.kos.gozY||0)});const m=new T.SkinnedMesh(B.geo,this.mal);m.bind(this.isk,new T.Matrix4());m.frustumCulled=false;m.castShadow=true;this.ic.add(m);this.ag=[m];
  const zl=h.zirh?h.zirh(gv):[];if(zl.length){const z=new T.SkinnedMesh(h._z||(h._z=zirh(gv,zl)),this.zm=zirhMal());z.bind(this.isk,new T.Matrix4());z.frustumCulled=false;z.castShadow=true;this.ic.add(z);this.ag.push(z)}
  if(h.pel){this.pel=new Pelerin(...h.pel);if(ops.sahne)ops.sahne.add(this.pel.m)}
  this.q=J.kb.map(()=>new T.Quaternion());this.pv=new T.Vector3();this.a={k:'gard',t:0};this.b=null;this.kar=1;this.ey=null;this.el=0;this.egim=0;this.yalpa=0;this.t=Math.random()*9;this.ol=ol}
 // temel hareket
 oyna(k,hiz=1,gec=.16){if(this.a.k==k){this.a.h=hiz;return}this.b=this.a;this.a={k,t:0,h:hiz};if(KL[k].l&&this.b&&KL[this.b.k].l)this.a.t=(this.b.t/KL[this.b.k].d%1)*KL[k].d;this.kar=0;this.gec=gec}
 // eylem: {k, h:hız, bas, son, ust:yalnız üst beden}
 eylem(k,o={}){const c=KL[k];if(!c)return;this.ey={k,t:(o.bas||0)*c.d,son:(o.son||1)*c.d,h:o.h||1,ust:o.ust?1:0,w:0,cik:0,tut:o.tut||0};return(this.ey.son-this.ey.t)/this.ey.h}
 dur(){this.ey=null}
 orn(k,t,q,pv){const c=KL[k],nb=q.length;let f=c.l?((t/c.d)%1+1)%1*(c.n-1):Math.min(1,Math.max(0,t/c.d))*(c.n-1);const i=Math.min(c.n-2,Math.floor(f)),u=f-i,A=c.q;const o0=i*nb*4,o1=o0+nb*4;for(let b=0;b<nb;b++){const p=o0+b*4,r=o1+b*4;let ax=A[p],ay=A[p+1],az=A[p+2],aw=A[p+3],bx=A[r],by=A[r+1],bz=A[r+2],bw=A[r+3];const s=ax*bx+ay*by+az*bz+aw*bw<0?-u:u,v=1-u;q[b].set(ax*v+bx*s,ay*v+by*s,az*v+bz*s,aw*v+bw*s).normalize()}const P=c.p;pv.set(P[i*3]*(1-u)+P[i*3+3]*u,P[i*3+1]*(1-u)+P[i*3+4]*u,P[i*3+2]*(1-u)+P[i*3+5]*u)}
 gun(dt){this.t+=dt;const a=this.a;a.t+=dt*(a.h??1);this.orn(a.k,a.t,this.q,this.pv);if(this.b&&this.kar<1){this.kar+=dt/this.gec;const k=Math.min(1,this.kar);if(k<1){this.b.t+=dt*(this.b.h??1);this.orn(this.b.k,this.b.t,q2(this),pv2);for(let i=0;i<this.q.length;i++)this.q[i].slerp(Q2[i],1-k);this.pv.lerp(pv2,1-k)}else this.b=null}
  const e=this.ey;if(e){e.t+=dt*e.h;if(e.t>=e.son){if(!e.tut)e.cik=1;e.t=e.son}e.w=e.cik?e.w-dt*6:Math.min(1,e.w+dt*13);if(e.w<=0&&e.cik)this.ey=null;else{this.orn(e.k,e.t,q2(this),pv2);for(let i=0;i<this.q.length;i++){const w=e.ust&&!this.ust[i]?0:e.w;if(w>0)this.q[i].slerp(Q2[i],w)}if(!e.ust)this.pv.lerp(pv2,e.w)}}
  for(let i=0;i<this.kb.length;i++)this.kb[i].quaternion.copy(this.q[i]);const pl=this.kem[this.id.pelvis];pl.position.copy(this.pv);
  if(this.nefes){const s=this.kem[this.id.spine_02];s.rotateX(Math.sin(this.t*2.2)*.02)}
  if(this.bak){const s=this.kem[this.id.spine_02],h=this.kem[this.id.Head];s.rotateX(this.bak*.35);h.rotateX(this.bak*.3)}
  const hd=this.el;for(const[k,y,ac,r]of this.par){if(hd>=0)k.quaternion.slerpQuaternions(r,y,hd);else k.quaternion.slerpQuaternions(r,ac,-hd)}
  this.ic.rotation.set(this.egim,0,this.yalpa);
  if(this.pel){this.kok.updateMatrixWorld(true);this.pel.gun(_pm.multiplyMatrices(this.kem[this.id.spine_03].matrixWorld,this.B.ters[this.id.spine_03]),dt,this.t,this.ol*this.kok.scale.x)}}
 kemikYer(ad,v){this.kok.updateMatrixWorld(true);return v.setFromMatrixPosition(this.kem[this.id[ad]].matrixWorld)}
 renk(r,p){for(const m of[this.mal,this.zm])if(m)m.userData.u.zrk.value.set(r)}
 parla(x){this.mal.userData.u.zar.value=x;if(this.zm)this.zm.userData.u.zar.value=x}
 saydam(x){for(const m of[this.mal,this.zm,this.pel?.m.material])if(m){m.transparent=x<1;m.opacity=x;m.depthWrite=x>.4}for(const g of this.ag)g.castShadow=x>.6;if(this.pel)this.pel.m.castShadow=x>.6}
 goster(b){this.kok.visible=b;if(this.pel)this.pel.m.visible=b}
 sil(){this.kok.removeFromParent();this.mal.dispose();this.zm?.dispose();this.isk.dispose();if(this.pel){this.pel.m.removeFromParent();this.pel.geo.dispose();this.pel.m.material.dispose()}}}
const _pm=new T.Matrix4(),Q2=[],pv2=new T.Vector3();const q2=b=>{while(Q2.length<b.q.length)Q2.push(new T.Quaternion());Q2.length=b.q.length;return Q2};
