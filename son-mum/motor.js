// Son Mum — çizim motoru: pişmiş ışık haritaları + telefon feneri + korku efektleri
const H=3,TEX={},M={},V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const U={uB:{value:1},uM:{value:1},uL:{value:1},uSc:{value:V3(1,1,1)},uLM:{value:null},uF:{value:0},uFp:{value:V3()},uFd:{value:V3(0,0,-1)},uSM:{value:null},uSV:{value:new THREE.Matrix4()},uF2:{value:0},uF2p:{value:V3()},uF2d:{value:V3(0,0,-1)},uY:{value:0},uKor:{value:0},uSis:{value:.055},uKol:{value:0},uT:{value:0},uLb:{value:[]}};
const ORTAK=`
uniform sampler2D map,nrm,uLM,uSM;uniform float uB,uM,uL,uF,uF2,uY,uKor,uSis,uKol,uIsik;uniform vec3 uLb[8];uniform vec3 uSc,uFp,uFd,uF2p,uF2d,uRenk;uniform mat4 uSV;
varying vec3 vP,vN;varying vec2 vU;varying vec3 vI,vT;
vec3 bump(vec3 n,vec3 t){vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(vU),d=dFdy(vU);vec3 p=cross(b,n),q=cross(n,a);vec3 T=p*c.x+q*d.x,B=p*c.y+q*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(T*m*t.x-B*m*t.y+n*t.z);}
float golge(vec3 p){vec4 s=uSV*vec4(p,1.);vec3 q=s.xyz/s.w*.5+.5;if(s.w<0.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float r=0.,e=1./768.;for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-.6:.6,i<2?-.6:.6)*e;float z=texture2D(uSM,q.xy+o).r*2.-1.;r+=3.84/(16.12-z*15.88)>s.w-.035-.012*s.w?1.:0.;}return r*.25;}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,d=max(dot(n,h),0.);d=d*d*(a*a-1.)+1.;return a*a/(3.14*d*d+1e-4)*max(dot(n,l),0.)*.25/(max(dot(l,h),.1)+.05);}
vec3 fener(vec3 P,vec3 D,vec3 n,vec3 v,float r,vec3 alb,float s){vec3 l=P-vP;float d=length(l);l/=d;float c=dot(-l,D);float k=smoothstep(.80,.94,c)*(.55+.45*smoothstep(.93,.99,c))+.05*smoothstep(.3,.8,c);k*=s/(1.35+d*d*.15)*min(1.,.22+d*.42);return vec3(1.,.95,.86)*k*(alb*max(dot(n,l),0.)+ggx(n,v,l,r)*.22);}
void main(){vec4 A=texture2D(map,vU);
#ifdef DELIK
if(A.a<.45)discard;
#endif
vec3 ng=normalize(vN);
#ifdef CIFT
if(!gl_FrontFacing)ng=-ng;
#endif
vec3 t=texture2D(nrm,vU).xyz;float r=clamp(t.z,.12,1.);vec3 q=vec3(t.xy*2.-1.,0.);q.z=sqrt(max(.05,1.-dot(q.xy,q.xy)));
#ifdef DUZ
vec3 n=ng;r=.75;
#else
vec3 n=bump(ng,q);
#endif
vec3 alb=pow(A.rgb,vec3(2.2))*vT*uRenk;vec3 lm=vI*vI*uSc;vec3 v=normalize(cameraPosition-vP);
vec3 lb=vec3(0.,1.98,0.)-vP;vec3 le=uLb[0]-vP;for(int i=1;i<8;i++){vec3 e=uLb[i]-vP;if(dot(e,e)<dot(le,le))le=e;}le=normalize(le);
float bd=length(lb);lb/=bd;float gb=mix(1.,clamp(dot(n,lb)/max(dot(ng,lb),.3),.35,1.7),.75),gle=mix(1.,clamp(dot(n,le)/max(dot(ng,le),.3),.35,1.7),.75),gm=1.;
vec3 cB=vec3(1.,.74,.44),cM=vec3(.40,.58,.92),cL=vec3(1.,.62,.32);
vec3 c=alb*(lm.r*uB*gb*cB*1.0+lm.g*uM*gm*cM*1.25+lm.b*uL*gle*cL*1.15+vec3(.0016,.002,.003));
c+=cB*uB*ggx(n,v,lb,r)*min(lm.r,1.2)*.5;c+=cL*uL*ggx(n,v,le,r)*min(lm.b,1.)*.4;
if(uF>.001)c+=fener(uFp,uFd,n,v,r,alb,uF*golge(vP+ng*.02));
if(uF2>.001)c+=fener(uF2p,uF2d,n,v,r,alb,uF2);
c+=alb*uIsik;c+=alb*uKor*vec3(.13,.11,.12)*(.6+.4*n.y);
float d=length(cameraPosition-vP);c*=exp(-uSis*max(0.,d-1.5)*(1.6-uB));
c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.,.25,.2),uKor*.75);
c*=1.35;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`;
const VS_LM=`attribute vec2 lmk;attribute vec3 tint;varying vec3 vP,vN,vI,vT;varying vec2 vU;varying vec2 vL;
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;vP=p.xyz;vN=normal;vU=uv;vL=lmk;vT=pow(tint,vec3(1.6));vI=vec3(0.);gl_Position=projectionMatrix*viewMatrix*p;}`;
const VS_V=`attribute vec3 isik;varying vec3 vP,vN,vI,vT;varying vec2 vU;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;vI=isik;vT=vec3(1.);gl_Position=projectionMatrix*viewMatrix*p;}`;
const VS_K=`attribute vec4 kb,kw;uniform mat4 K[23];uniform vec3 uIs;varying vec3 vP,vN,vI,vT;varying vec2 vU;void main(){mat4 m=K[int(kb.x+.5)]*kw.x+K[int(kb.y+.5)]*kw.y+K[int(kb.z+.5)]*kw.z+K[int(kb.w+.5)]*kw.w;vec4 p=modelMatrix*(m*vec4(position,1.));vP=p.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*normal));vU=uv;vI=uIs*(.72+.28*vN.y);vT=vec3(1.);gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS_LM=ORTAK.replace('varying vec3 vI,vT;','varying vec3 vI,vT;varying vec2 vL;').replace('vI*vI*uSc','pow(texture2D(uLM,vL).rgb,vec3(2.))*uSc');
let R,SAHNE,KAM,RT,POST,PK,SMRT,SMK,YAZ,BINA,DOKU_BOS,DOKU_DUZ,HAR;const GR={},DEP=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});
const yukleyici=new THREE.TextureLoader();let yuklenen=0,toplam=0;
function doku(yol,tekrar){if(TEX[yol])return TEX[yol];toplam++;const t=yukleyici.load(yol+'.webp',()=>yuklenen++,undefined,()=>yuklenen++);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return TEX[yol]=t}
function mat(yol,o={}){const k=yol+JSON.stringify(o);if(M[k])return M[k];const duz=o.duz||yol[0]=='#';let a=yol,b=yol+'n',renk=o.renk||[1,1,1],isik=o.isik||0;
  if(yol.startsWith('m/ayna'))renk=[.09,.10,.11];const OZ={'#ahsap':['m/_ahsap',[.52,.31,.20]],'#kece':['m/_kece',[.36,.27,.30]],'#yesilcam':['m/_tavan',[.05,.20,.12]],'#beyaz':['m/_tavan',[1.3,1.2,1]],'#siyah':['m/_tavan',[.02,.02,.02]],'#demir':['m/_metal',[.35,.35,.38]],'#pirinc':['m/_metal',[1.05,.66,.24]],'#boya':['m/_duvar',[.18,.27,.27]],'#celik':['m/_tavan',[.45,.46,.48]]};if(OZ[yol]){a=OZ[yol][0];b=a+'n';renk=OZ[yol][1].map((v,i)=>v*renk[i])}
  const m=new THREE.ShaderMaterial({uniforms:{...U,map:{value:doku(a)},nrm:{value:o.duz?DOKU_DUZ:doku(b)},uRenk:{value:V3(...renk)},uIsik:{value:isik},...(o.u||{})},vertexShader:o.vs||VS_V,fragmentShader:o.fs||ORTAK,side:o.delik?THREE.DoubleSide:THREE.FrontSide,extensions:{derivatives:true}});
  m.defines={};if(o.delik){m.defines.DELIK=1;m.defines.CIFT=1}if(o.duz)m.defines.DUZ=1;if(o.daire)m.defines.DAIRE=1;if(!o.tek)M[k]=m;return m}
async function yukle(cb){
  const [j,b,hj,hb]=await Promise.all([fetch('bina.json').then(r=>r.json()),fetch('bina.bin').then(r=>r.arrayBuffer()),fetch('kar/hareket.json').then(r=>r.json()),fetch('kar/hareket.bin').then(r=>r.arrayBuffer())]);
  BINA=j;U.uSc.value.set(...j.sc);U.uLM.value=doku('isik');U.uLM.value.wrapS=U.uLM.value.wrapT=THREE.ClampToEdgeWrapping;U.uLM.value.generateMipmaps=false;U.uLM.value.minFilter=THREE.LinearFilter;
  HAR={k:hj.k,p:hj.p,c:{},B:new Int16Array(hb)};let o=0;for(const[n,c,s]of hj.c){HAR.c[n]={o,n:c,s};o+=c*95}
  // zemin ışığını okumak için ışık haritasını sakla
  const im=new Image();im.src='isik.webp';await im.decode();const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);HAR.px=cx.getImageData(0,0,1024,1024).data;HAR.zm=[];
  const s=j.sabit.ev,n=s.n,F=new Float32Array(b,s.o,n*8),I8=new Int8Array(b,s.o,n*32),U6=new Uint16Array(b,s.o,n*16),ib=new THREE.InterleavedBuffer(F,8),by=new THREE.InterleavedBuffer(I8,32),ub=new THREE.InterleavedBuffer(new Uint8Array(b,s.o,n*32),32),us=new THREE.InterleavedBuffer(U6,16);
  for(let i=0;i<n;i+=4)if(I8[i*32+13]>100&&Math.abs(F[i*8+1])<.01){const X=[0,1,2,3].map(k=>F[(i+k)*8]),Z=[0,1,2,3].map(k=>F[(i+k)*8+2]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z);if((x1-x0)*(z1-z0)>3){const L=k=>[U6[(i+k)*16+12]/65535*1024,U6[(i+k)*16+13]/65535*1024];HAR.zm.push({x0,x1,z0,z1,y:0,p:[X[0],Z[0]],a:L(0),b:L(1),d:L(3),ax:X[1]-X[0],az:Z[3]-Z[0]})}}
  for(const[mi,bas,say]of s.gr){const geo=new THREE.BufferGeometry(),q0=bas/6,nq=say/6,ix=new Uint16Array(say);for(let i=0;i<nq;i++){const v=(q0+i)*4;ix.set([v,v+1,v+2,v,v+2,v+3],i*6)}geo.setIndex(new THREE.BufferAttribute(ix,1));geo.setAttribute('position',new THREE.InterleavedBufferAttribute(ib,3,0));geo.setAttribute('normal',new THREE.InterleavedBufferAttribute(by,3,12,true));geo.setAttribute('uv',new THREE.InterleavedBufferAttribute(ib,2,4));geo.setAttribute('lmk',new THREE.InterleavedBufferAttribute(us,2,12,true));geo.setAttribute('tint',new THREE.InterleavedBufferAttribute(ub,3,28,true));const ms=new THREE.Mesh(geo,mat('m/_'+j.mat[mi],{vs:VS_LM,fs:FS_LM,lm:1}));ms.frustumCulled=false;SAHNE.add(ms)}
  U.uLb.value=[0,1,2,3,4,5,6,7].map(i=>V3(...j.lamba[i%j.lamba.length]));
  const G={};for(const n in j.model){const m=j.model[n];G[n]={p:new THREE.InterleavedBuffer(new Int16Array(b,m.o,m.n*10),10),n:new THREE.InterleavedBuffer(new Int8Array(b,m.o,m.n*20),20),u:new THREE.InterleavedBuffer(new Float32Array(b,m.o,m.n*5),5),m}}
  const ekle=(y,g)=>{const q=G[y.m],m=q.m,o=new THREE.Group();let t=0;const L=new THREE.BufferAttribute(new Uint8Array(b,y.l,m.n*4),4,true);let s=0;for(const c of m.mats)s+=c[1]*3;const IX=new Uint16Array(b,m.io,s);
    for(const[yol,say,del]of m.mats){const geo=new THREE.BufferGeometry();geo.setIndex(new THREE.BufferAttribute(IX.subarray(t*3,(t+say)*3),1));t+=say;geo.setAttribute('position',new THREE.InterleavedBufferAttribute(q.p,3,0,true));geo.setAttribute('normal',new THREE.InterleavedBufferAttribute(q.n,3,8,true));geo.setAttribute('uv',new THREE.InterleavedBufferAttribute(q.u,2,3));geo.setAttribute('isik',L);geo.boundingSphere=new THREE.Sphere(V3(0,0,0),1.75);const ms=new THREE.Mesh(geo,mat(yol,{delik:del,duz:yol.startsWith('kar/')?1:0}));o.add(ms)}
    const sc=m.sc*y.s;o.scale.setScalar(sc);o.position.set(y.x,y.y,y.z);o.rotation.set(y.rx*Math.PI/180,y.ry*Math.PI/180,0,'YXZ');o.userData=y;g.add(o);return o};
  GR.ev=new THREE.Group();SAHNE.add(GR.ev);GR.san=[];GR.nes={};GR.man=[];for(const y of j.yer){const o=ekle(y,GR.ev);if(y.k=='sandalye')GR.san.push(o);else if(y.k=='nesne'){o.visible=false;GR.nes[y.id]=o}else if(y.k=='manken')GR.man.push(o);else if(y.k!='sabit'){o.visible=false;GR[y.id]=o}else if(y.m=='sallanan')GR.sallanan=o}
  GR.oda={};for(const o of GR.ev.children){const y=o.userData;if(y.k=='sabit')(GR.oda[ODA(y.x,y.z)]||=[]).push(o)}
  parlak();cb?.()}
// ---- parlayan parçalar, yazılar
function pano(w,h,f,tk={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const ODA=(x,z)=>z>-3.5?(x>3.9?'kut':x<-3.9?'beb':'oyun'):z>-5.3?'kor':x<-3.1?'mut':x<1.3?'kil':'muz',GORUR={oyun:'oyun kor kut beb',kut:'kut oyun kor',beb:'beb oyun kor',kor:'kor oyun kut beb mut kil muz',mut:'mut kil kor',kil:'kil mut muz kor',muz:'muz kil kor'};
const PAR={};
function parlak(){const bas=(r,o={})=>new THREE.MeshBasicMaterial({color:r,...o});PAR.bas=bas;
  const hale=pano(128,128,(c)=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.42)');g.addColorStop(.5,'rgba(255,255,255,.09)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});PAR.hale=hale;
  const hl=(r,s,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:hale,color:r,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o}));m.scale.setScalar(s);return m};PAR.hl=hl;
  const alevT=pano(64,128,(c)=>{const g=c.createRadialGradient(32,88,2,32,70,54);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.3,'rgba(255,196,96,.95)');g.addColorStop(.62,'rgba(255,110,24,.45)');g.addColorStop(1,'rgba(255,60,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(32,4);c.bezierCurveTo(44,44,58,66,54,92);c.bezierCurveTo(50,120,14,120,10,92);c.bezierCurveTo(6,66,20,44,32,4);c.fill()});
  PAR.alev=(s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:alevT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));m.scale.set(s*.5,s,1);m.center.set(.5,.12);return m};
  PAR.ay=new THREE.ShaderMaterial({uniforms:{uM:U.uM,uT:U.uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uM,uT;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){vec2 p=v*vec2(6.,8.);float k=.42+.05*sin(p.x*5.+3.*sin(p.y*3.1))*sin(p.y*6.)+.6*exp(-9.*dot(v-vec2(.66,.72),v-vec2(.66,.72)))+.12*v.y;float dal=smoothstep(.02,.0,abs(v.x-.25-.12*sin(v.y*5.+.2*sin(uT*.6)))-.02*(1.-v.y))+smoothstep(.015,.0,abs(v.y-.55-.4*(v.x-.2)-.05*sin(v.x*14.))-.008)*step(.22,v.x);k*=1.-.75*clamp(dal,0.,1.);vec2 s=vec2(floor(v.x*46.),0.);float r=fract(v.y*1.4+uT*(.09+.13*h(s))+h(s+7.));k+=.14*smoothstep(.93,1.,r)*step(.72,h(s+3.));gl_FragColor=vec4(pow(vec3(.12,.19,.32)*k*(.15+.85*uM),vec3(1./1.7)),1.);}',side:THREE.DoubleSide});
  for(const[ax,c,s,m,y,w,h]of BINA.pen){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),PAR.ay);if(ax=='x')p.position.set(m,y,c);else{p.position.set(c,y,m);p.rotation.y=Math.PI/2}SAHNE.add(p)}
  PAR.ampul=bas(0xffe0a8);const kure=new THREE.SphereGeometry(.055,14,10),a=new THREE.Mesh(kure,PAR.ampul);a.position.set(0,2.0,0);SAHNE.add(a);const h=hl(0xffb060,1.25,.4);h.position.set(0,1.97,0);SAHNE.add(h);PAR.ampulH=h;
  // masa üstündeki ışık huzmesi
  const kn=new THREE.Mesh(new THREE.CylinderGeometry(.38,1.25,1.2,40,1,true),new THREE.ShaderMaterial({uniforms:{uB:U.uB,uT:U.uT},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float uB,uT;varying vec2 v;varying float f;void main(){float d=.8+.2*sin(v.x*40.+uT*.4)*sin(v.x*23.-uT*.3);gl_FragColor=vec4(vec3(1.,.72,.42)*.085*uB*pow(f,1.5)*v.y*v.y*d,1.);}'}));kn.position.set(0,1.36,0);SAHNE.add(kn);
  const kb=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.8,6),bas(0x0a0908));kb.position.set(0,2.62,0);SAHNE.add(kb);
  PAR.lam=bas(0xffcf8a);PAR.lamH=[];const tel=new THREE.CylinderGeometry(.005,.005,.5,6);for(const[x,y,z]of BINA.lamba){const a=new THREE.Mesh(kure,PAR.lam);a.position.set(x,y,z);a.scale.setScalar(1.2);SAHNE.add(a);const t=new THREE.Mesh(tel,kb.material);t.position.set(x,y+.28,z);SAHNE.add(t);const h=hl(0xffa850,1.1,.4);h.position.set(x,y,z);SAHNE.add(h);PAR.lamH.push(h)}
  // şömine ateşi
  PAR.ates=[];for(let i=0;i<9;i++){const s=PAR.alev(rn(.3,.55));s.position.set(-.34+i*.085,.05,3.13+(i%3)*.04);SAHNE.add(s);PAR.ates.push(s)}const od=bas(0x1a0d07);for(let i=0;i<4;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.7,8),od);o.rotation.z=Math.PI/2;o.rotation.y=(i-1.5)*.25;o.position.set(0,.08+(i>1?.08:0),3.08+i%2*.12);SAHNE.add(o)}PAR.atesH=hl(0xff6a20,1.7,.35);PAR.atesH.position.set(0,.4,3.0);SAHNE.add(PAR.atesH);
  PAR.kar=new THREE.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT;varying vec2 v;void main(){gl_FragColor=vec4(0.);}'})}
const rn=(a,b)=>a+Math.random()*(b-a);
// ---- karakterler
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
      const m=this.K[b].makeRotationFromQuaternion(D);const u=this.kal&&this.kal[HAR.k[b]];if(u)m.scale(_v.set(...u));_v.copy(R[b].p).applyMatrix4(m);m.setPosition(P.x-_v.x,P.y-_v.y,P.z-_v.z)}}
  isikAl(){if(this.is)zeminIsik(this.g.position.x,this.g.position.y,this.g.position.z,this.is.value)}}
function zeminIsik(x,y,z,v){const yy=y-Math.round(y/H)*H;let b=null,bd=1.2;for(const q of HAR.zm){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)continue;const d=Math.min(Math.abs(q.y-yy),Math.abs(q.y-yy-H),Math.abs(q.y-yy+H));if(d<bd){bd=d;b=q}}if(!b)return v;const u=(x-b.p[0])/b.ax,w=(z-b.p[1])/b.az,X=Math.round(b.a[0]+(b.b[0]-b.a[0])*u),Y=Math.round(b.a[1]+(b.d[1]-b.a[1])*w),i=(Math.min(1023,Math.max(0,Y))*1024+Math.min(1023,Math.max(0,X)))*4,p=HAR.px;v.lerp(_v.set(p[i]/255*1.1,p[i+1]/255*1.1,p[i+2]/255*1.1),.25);return v}
// ---- kurulum ve çizim
let KALITE=1;
function motorKur(cv){R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;R.autoClear=false;SAHNE=new THREE.Scene();SAHNE.background=new THREE.Color(0);KAM=new THREE.PerspectiveCamera(72,1.8,.04,40);KAM.rotation.order='YXZ';
  const px=(r,g,b)=>{const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1);t.needsUpdate=true;return t};DOKU_BOS=px(255,255,255);DOKU_DUZ=px(128,128,190);
  const dt=new THREE.DepthTexture(768,768,THREE.UnsignedIntType);dt.minFilter=dt.magFilter=THREE.NearestFilter;SMRT=new THREE.WebGLRenderTarget(768,768,{depthTexture:dt});U.uSM.value=dt;SMK=new THREE.PerspectiveCamera(48,1,.12,16);
  PK=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:null},uT:U.uT,uKor:{value:0},uKar:{value:0},uBoz:{value:0},uFlas:{value:0},uSogu:{value:0},uRen:{value:V3(1,1,1)},uAs:{value:1.8}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform float uT,uKor,uKar,uBoz,uFlas,uSogu,uAs;uniform vec3 uRen;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=v-.5;float r=dot(c,c);vec2 u=v+c*r*(.05+uKor*.10);u.x+=uBoz*(h(vec2(floor(v.y*70.),floor(uT*20.)))-.5)*.09;u+=uKor*.006*vec2(sin(uT*7.+v.y*9.),cos(uT*6.+v.x*8.));float a=.0022+uKor*.010+uBoz*.014;vec3 k=vec3(texture2D(t,u+c*a*2.).r,texture2D(t,u).g,texture2D(t,u-c*a*2.).b);
 vec3 b=vec3(0.);for(int i=0;i<8;i++){float an=float(i)*.785+.3;vec2 o=vec2(cos(an),sin(an)*uAs)*(.008+.010*mod(float(i),2.));vec3 s=texture2D(t,u+o).rgb;b+=max(s-.55,0.);}k+=b*.16;
 float g=dot(k,vec3(.3,.59,.11));k=mix(k,vec3(g)*vec3(.62,.82,1.05),uSogu*.8);k*=uRen;float n=h(v*vec2(913.,517.)+fract(uT*7.3));k+=(n-.5)*(.045+.05*uKor+.12*uBoz)*(1.2-g);k*=1.-smoothstep(.12,.62,r)*(.75+uKor*.5);k=mix(k,vec3(.92,.95,1.),uFlas);k*=1.-uKar;gl_FragColor=vec4(k,1.);}`}));
  boyut()}
let DON=false,GEN=1,YUK=1;
function boyut(){const w=innerWidth,h=innerHeight;DON=h>w;GEN=DON?h:w;YUK=DON?w:h;const k=document.getElementById('kok');k.style.width=GEN+'px';k.style.height=YUK+'px';k.style.transform=DON?`translate(${w}px,0) rotate(90deg)`:'none';if(!R)return;const dpr=Math.min(devicePixelRatio||1,2),olc=Math.min(1,(900*KALITE)/YUK/dpr*1.0);R.setPixelRatio(dpr);R.setSize(GEN,YUK,false);R.domElement.style.width=GEN+'px';R.domElement.style.height=YUK+'px';const W=Math.round(GEN*dpr*olc),Q=Math.round(YUK*dpr*olc);RT?.dispose();RT=new THREE.WebGLRenderTarget(W,Q,{samples:KALITE>.8?4:0});POST.material.uniforms.t.value=RT.texture;POST.material.uniforms.uAs.value=GEN/YUK;KAM.aspect=GEN/YUK;KAM.fov=66;KAM.updateProjectionMatrix()}
addEventListener('resize',()=>setTimeout(boyut,60));
const KISILER=[];let smS=0;const GIZLI=[];
function ciz(){if(U.uF.value>.01&&(smS++%2==0||KALITE>.9)){const f=U.uFp.value;SMK.position.copy(f);SMK.lookAt(_v.copy(f).add(U.uFd.value));SMK.updateMatrixWorld();SMK.updateProjectionMatrix();U.uSV.value.multiplyMatrices(SMK.projectionMatrix,SMK.matrixWorldInverse);for(const k of KISILER)if(k.ms){k.ms.material=k.dm}
    const sp=[];SAHNE.traverse(o=>{if(o.isSprite&&o.visible){o.visible=false;sp.push(o)}else if(o.isMesh&&o.material!==DEP&&!KISILER.some(k=>k.ms===o)){o._m=o.material;if(o.material.isShaderMaterial&&!o.isInstancedMesh){if(o.material.defines?.DELIK){if(o.visible){o.visible=false;sp.push(o)}}else o.material=DEP}}});
    // sabit bina gölgesi: örneklenmiş ağ da aynı derinlik malzemesiyle
    SAHNE.traverse(o=>{if(o.isInstancedMesh)o.material=DEP});
    R.setRenderTarget(SMRT);R.clear();const bg=SAHNE.background;SAHNE.background=null;R.render(SAHNE,SMK);SAHNE.background=bg;SAHNE.traverse(o=>{if(o._m){o.material=o._m;o._m=null}});for(const o of sp)o.visible=true;for(const k of KISILER)if(k.ms)k.ms.material=k.mt}
  R.setRenderTarget(RT);R.clear();R.render(SAHNE,KAM);R.setRenderTarget(null);R.render(POST,PK)}
