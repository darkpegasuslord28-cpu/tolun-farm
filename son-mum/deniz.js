// Deniz manzaralı oda: duvarları kaplayan büyük camlar. Dışarısı tek bir gölgelendiricide çizilir, doku inmez.
const CAMD={m:null,g:null,fl:0,ft:8};
{const VS='varying vec3 w;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
FS=`precision highp float;uniform float uT,uG,uF,uY;varying vec3 w;varying vec2 v;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
const vec3 GN=vec3(-.62,.045,-.78),AY=vec3(.93,.165,.30);
vec3 yan(vec3 d){float y=max(d.y,0.),g=max(dot(normalize(d.xz),normalize(GN.xz)),0.),a=max(dot(d,normalize(AY)),0.);
 vec3 c=mix(vec3(.21,.28,.42),vec3(.03,.055,.15),pow(y,.45));c=mix(c,vec3(.055,.085,.15)*(1.-.75*y),uG*.65);g*=g;
 return c*.86+mix(vec3(1.,.50,.16),vec3(.70,.22,.20),smoothstep(0.,.22,y))*g*g*exp(-y*6.5)*(1.-uG*.85)*.62+vec3(.30,.36,.46)*pow(a,18.)*.22+vec3(.4,.48,.7)*uF*.4;}
vec3 gok(vec3 d){float y=max(d.y,0.),g=max(dot(normalize(d.xz),normalize(GN.xz)),0.),a=max(dot(d,normalize(AY)),0.);
 vec3 c=mix(vec3(.21,.28,.42),vec3(.03,.055,.15),pow(y,.45));c=mix(c,vec3(.055,.085,.15)*(1.-.75*y),uG*.65);
 vec3 s=mix(vec3(1.,.50,.16),vec3(.70,.22,.20),smoothstep(0.,.22,y));c+=s*pow(g,3.)*exp(-y*6.5)*(1.-uG*.85)*.68;
 vec2 q=d.xz/(y+.16);float b=n(q*1.1+uT*.012)*.6+n(q*2.7-uT*.01)*.4,k=smoothstep(.42,.78,b)*smoothstep(.0,.12,y);
 c=mix(c,vec3(.05,.06,.10)+s*pow(g,2.)*.42*(1.-uG*.8)*exp(-y*2.5)+vec3(.30,.36,.46)*pow(a,14.)*.5,k*.72);
 vec2 e=floor(vec2(atan(d.x,d.z)*110.,d.y*130.));c+=step(.9945,h(e))*(1.-k)*smoothstep(.12,.4,y)*(.35+.4*sin(uT*2.+h(e+3.)*40.)*.5)*(.35+.65*uG);
 c+=vec3(.95,.93,.82)*smoothstep(.99895,.99930,a)*(.66+.25*n(d.zy*70.))+vec3(.30,.36,.46)*(pow(a,220.)*.55+pow(a,18.)*.20);
 c+=vec3(.55,.65,.95)*uF*(.25+.8*k)*(.4+g);return c;}
void main(){vec3 d=normalize(w-cameraPosition),c;float fr=0.;
 if(d.y>-.004){c=gok(d);}
 else{float t=13./-d.y;vec2 p=cameraPosition.xz+d.xz*t;float u=exp(-t*.0065),T=uT*.55;
  vec2 q=p*.11;float a=n(q+vec2(T*.5,T*.2)),b=n(q*2.6+vec2(-T*.6,T*.7)),k=n(q*7.+vec2(T,-T*.8));
  vec2 g=vec2(a-.5+(b-.5)*.7+(k-.5)*.5*u,n(q+vec2(9.,-T*.45))-.5+(n(q*2.6+vec2(5.,T*.6))-.5)*.7);
  vec3 N=normalize(vec3(g.x*(.16+.34*u),1.,g.y*(.16+.34*u))),r=reflect(d,N);r.y=abs(r.y)+.012;
  float f=.04+.96*pow(1.-max(dot(-d,N),0.),5.);vec3 s=yan(normalize(r));
  c=mix(vec3(.010,.035,.055)+vec3(.0,.03,.035)*a,s,clamp(f*1.05+.10,0.,1.));
  float m=pow(max(dot(normalize(r),normalize(AY)),0.),160.);c+=vec3(.95,.93,.80)*m*.9;
  float kp=smoothstep(.70,.86,a*.55+b*.45)*smoothstep(.35,.7,k);c+=vec3(.42,.48,.55)*kp*u*.55*(1.-.5*uG);
  float ky=length(p*vec2(1.,1.)),kn=smoothstep(27.,19.,ky+6.*n(p*.25+T*.6)+2.5*sin(uT*.5));c=mix(c,vec3(.55,.60,.66)*(.35+.65*n(p*1.3+T)),kn*.6);
  c=mix(yan(normalize(vec3(d.x,.002,d.z))),c,exp(-t*.0011));}
 // uzak burun, deniz feneri, geçen tekne
 float az=atan(d.x,d.z),b1=az-.62,bu=.030*smoothstep(.34,.05,abs(b1))*(.7+.5*n(vec2(az*22.,3.)))+.012*smoothstep(.10,.0,abs(b1+.03));
 if(bu>.0025&&d.y>-.004&&d.y<bu)c=mix(c,vec3(.018,.024,.040)+c*.12,.93);
 float fe=max(0.,abs(b1+.03)-.0022),fy=step(.0,d.y)*step(d.y,bu+.022);c=mix(c,vec3(.03,.035,.05),step(fe,0.)*fy);
 vec2 fp=vec2(b1+.03,d.y-bu*.0-.058);float don=pow(max(cos(uT*.8),0.),22.);c+=vec3(1.,.86,.55)*(exp(-dot(fp,fp)*26000.)*1.2+don*exp(-dot(fp,fp)*420.)*.55);
 float te=mod(uT*.004+.3,1.6)-.8;vec2 tp=vec2(az+2.35-te,d.y-.006);c+=vec3(1.,.72,.36)*exp(-dot(tp,tp)*42000.)+vec3(.9,.2,.1)*exp(-dot(tp-vec2(.006,.004),tp-vec2(.006,.004))*90000.);
 // cam: hafif yansıma ve süzülen damlalar
 vec2 z=vec2(v.x*uY*7.,v.y*6.),i=floor(z);float o=h(i+7.);vec2 l=fract(z)-vec2(.3+.4*h(i),fract(.9-uT*(.02+.05*o)+o));float dm=smoothstep(.05,.02,length(l*vec2(1.,.62)))*step(.62,o);c=mix(c,c.bgr*1.25+.05,dm*.55);
 c+=vec3(.20,.10,.05)*.10*(1.-v.y);
 gl_FragColor=vec4(pow(max(c,0.),vec3(1./1.7)),1.);}`;
const U1={uT:U.uT,uG:{value:.1},uF:{value:0}};CAMD.U=U1;
const cam=(x,y,z,a,w,h2)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h2),new THREE.ShaderMaterial({uniforms:{...U1,uY:{value:w/h2}},vertexShader:VS,fragmentShader:FS}));m.position.set(x,y,z);m.rotation.y=a;return m};
CAMD.kur=function(){if(CAMD.g||!KON||!GR.oda?.oyun)return;const g=CAMD.g=new THREE.Group();KON.add(g);
  // eski tablo ve dolaplar camın önünden kalkar
  const at=o=>{const y=o.userData;return y.m=='konsol'||y.m=='bust'||y.m=='kitap'||y.m=='dolap'||/^cerceve/.test(y.m)&&Math.abs(y.x)<3.9&&y.z>-3.5||y.m=='bitki'};
  GR.oda.oyun=GR.oda.oyun.filter(o=>{if(!at(o))return true;o.visible=false;return false});
  const ah=mat('#ahsap',{isik:.10}),kl=(w,h2,d,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h2,d),ah);b.position.set(x,y,z);return b};
  // [x,z,yön,en,alt,üst,dikme]
  for(const[x,z,a,w,y0,y1,k]of[[-3.785,-1.22,Math.PI/2,4.15,.32,2.62,3],[3.785,-1.22,-Math.PI/2,4.15,.32,2.62,3],[2.38,3.31,Math.PI,2.5,.32,2.62,2],[-2.38,3.31,Math.PI,2.5,.32,2.62,2],[-2.22,-3.385,0,2.9,.32,2.62,2],[2.22,-3.385,0,2.9,.32,2.62,2]]){
    const s=new THREE.Group(),h2=y1-y0,o=(y0+y1)/2;s.position.set(x,0,z);s.rotation.y=a;s.add(cam(0,o,0,0,w,h2));
    s.add(kl(w+.14,.09,.10,0,y0-.03,.03),kl(w+.14,.09,.08,0,y1+.03,.03),kl(.08,h2+.1,.08,-w/2-.03,o,.03),kl(.08,h2+.1,.08,w/2+.03,o,.03),kl(w+.22,.035,.2,0,y0+.02,.09));
    for(let i=1;i<k;i++)s.add(kl(.045,h2,.05,-w/2+w*i/k,o,.02));s.add(kl(w,.035,.045,0,y1-.52,.02));g.add(s)}
  // camlardan içeri vuran soğuk ışık
  const im=pano(64,128,c=>{const q=c.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(120,160,230,.55)');q.addColorStop(1,'rgba(120,160,230,0)');c.fillStyle=q;c.beginPath();c.moveTo(10,0);c.lineTo(54,0);c.lineTo(64,128);c.lineTo(0,128);c.fill()});
  CAMD.is=[];for(const[x,z,a,r]of[[-3.0,-1.2,Math.PI/2,0xff9a62],[3.0,-1.2,-Math.PI/2,0x9fc0ff],[2.3,2.6,Math.PI,0x9fb4e8],[-2.3,2.6,Math.PI,0xffa878]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(a%Math.PI?3.8:2.2,1.5),new THREE.MeshBasicMaterial({map:im,color:r,transparent:true,opacity:.20,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.set(-Math.PI/2,0,a+Math.PI,'YXZ');m.rotation.set(-Math.PI/2,0,0);const q=new THREE.Group();q.rotation.y=a;q.position.set(x,.265,z);m.rotation.z=0;q.add(m);g.add(q);CAMD.is.push(m)}};
CAMD.kare=function(dt){if(!CAMD.g)return CAMD.kur();dongu('camdeniz','l_deniz',OYNA&&YERI_=='konak'?.10:0,{});if(YERI_!='konak')return;const t=G?.tur||0;U1.uG.value+=(kis(t/9,0,1)-U1.uG.value)*Math.min(1,dt*.3);
  if((CAMD.ft-=dt)<0){CAMD.ft=rnd(16,42);CAMD.fl=1;if(OYNA)sonra(rnd(.8,2.4),()=>YERI_=='konak'&&ses('gurul',{v:.3,hiz:.7}))}
  CAMD.fl=Math.max(0,CAMD.fl-dt*1.6);const f=CAMD.fl;U1.uF.value=f>0?f*(.5+.5*Math.sin(f*38)):0;for(let i=0;i<4;i++)CAMD.is[i].material.opacity=.13+(i==0||i==3?.10*(1-U1.uG.value):.05)+U1.uF.value*.35};
const _e=evKare;evKare=function(dt){_e(dt);try{CAMD.kare(dt)}catch(e){if(!CAMD.h){CAMD.h=1;sorunYaz('deniz',e)}}}
}
