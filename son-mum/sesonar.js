// Ses sağlığı: biten sesleri söker, birikmeyi önler, takılan ses motorunu oyundan çıkmadan yeniler
const BUS=n=>{if(n)n._bus=1;return n};
{const AN=AudioNode.prototype,bagla=AN.connect;AN.connect=function(h,...a){if(h instanceof AudioNode){(this._out||=[]).push(h);h._in=(h._in||0)+1}return bagla.call(this,h,...a)};
 const sok=n=>{const L=n._out||[];n._out=[];try{n.disconnect()}catch{}for(const h of L){h._in--;if(!h._bus&&h._in<=0&&!(h instanceof AudioDestinationNode))sok(h)}};
 for(const C of[window.AudioScheduledSourceNode||window.AudioBufferSourceNode,window.AudioBufferSourceNode,window.OscillatorNode]){if(!C||!Object.prototype.hasOwnProperty.call(C.prototype,'start'))continue;const b=C.prototype.start;C.prototype.start=function(...a){if(!this._iz){this._iz=1;this.addEventListener('ended',()=>setTimeout(()=>sok(this),30))}return b.apply(this,a)}}
 // aynı hedefi her karede yeniden yazmak bazı telefonlarda zamanla sesi boğuyor
 const P=AudioParam.prototype,hed=P.setTargetAtTime,ipt=P.cancelScheduledValues,dg=Object.getOwnPropertyDescriptor(P,'value');P.setTargetAtTime=function(v,t,k){if(!Number.isFinite(v)||!Number.isFinite(t))return this;if(this._hv!==undefined&&Math.abs(this._hv-v)<=Math.max(2e-4,Math.abs(v)*.004))return this;this._hv=v;if((this._hn=(this._hn||0)+1)>240){this._hn=0;try{ipt.call(this,0)}catch{}}return hed.call(this,v,t,k)};
 for(const f of['setValueAtTime','linearRampToValueAtTime','exponentialRampToValueAtTime','cancelScheduledValues','setValueCurveAtTime']){const e=P[f];if(e)P[f]=function(...a){this._hv=undefined;if(f!='cancelScheduledValues'&&typeof a[0]=='number'&&!Number.isFinite(a[0]))return this;return e.apply(this,a)}}
 if(dg?.set)Object.defineProperty(P,'value',{...dg,set(v){this._hv=undefined;if(Number.isFinite(v))dg.set.call(this,v)}})}
const SG={son:-1e9,ct:0,ds:0,ss:0,mk:0,an:null,b:null,is:0,n:0,neden:''};
const _sesAc=sesAc;sesAc=function(){const yeni=!ac;_sesAc();if(yeni){for(const n of[ana,kuru,yanki,LP.ana])BUS(n);for(const n of yanki._out||[])BUS(n);SG.an=BUS(ac.createAnalyser());SG.an.fftSize=1024;SG.b=new Float32Array(1024);const li=BUS(ac.createDynamicsCompressor());li.threshold.value=-6;li.knee.value=3;li.ratio.value=20;li.attack.value=.001;li.release.value=.12;const la=BUS(ac.createGain());la.gain.value=.8;LP.ana.disconnect();LP.ana.connect(li).connect(la).connect(ac.destination);la.connect(SG.an);SG.ct=0;ac.onstatechange=()=>{if(ac&&ac.state!='running'&&!document.hidden)ac.resume?.().catch(()=>{})}}};
const _sesYolu=sesYolu;sesYolu=function(){const y=_sesYolu();BUS(y);BUS(KSG);return y};
async function sesYenile(neden='',elle){if(!ac||SG.is||!elle&&performance.now()-SG.son<45000)return;SG.is=1;SG.son=performance.now();SG.n++;SG.neden=neden;console.info('ses yenilendi:',neden);const eski=ac,mik=MIK.acik,yol=Object.keys(KS).map(id=>[id,KS[id].st]);
  try{for(const k in LP){try{LP[k].s?.dur(.05)}catch{}delete LP[k]}for(const k in MZ)if(k[0]!='_'){try{MZ[k].a.pause();MZ[k].a.src=''}catch{}delete MZ[k]}for(const id in KS){try{KS[id].a.srcObject=null}catch{}delete KS[id]}
    SRK=null;_sy=null;KSG=null;M5.an=null;KWK=null;try{KL.dg?.disconnect()}catch{}KL.g=KL.dg=null;SZ.h=null;SZ.b=0;SZ.q=null;KISIK=false;kisZ=0;if(typeof tvSifir=='function')tvSifir();
    ac=null;sesAc();ac.resume?.().catch(()=>{});for(const[id,st]of yol)if(st?.active)sesGeldi(id,st);if(mzS)muzik(mzS,MZ._v);if(mik)await AG.mikAc()}catch(e){console.warn('ses yenileme',e)}
  try{await eski.close()}catch{}SG.is=0}
// nabız: durmuşsa uyandır, uyanmıyorsa ya da susmuşsa yenile
setInterval(()=>{if(!ac||SG.is||document.hidden||!OYNA)return;
  if(ac.state!='running'){SG.ds++;ac.resume?.().catch(()=>{});if(SG.ds==3)orta('Ses için ekrana bir kez dokun',2);return}
  // iPhone mikrofonu susturup geri vermediyse yeniden al
  {const t=MIK.acik&&MIK.ham?.getAudioTracks()[0];if(t&&(t.muted||t.readyState=='ended')){if(++SG.mk>=6){SG.mk=0;sesYenile('mikrofon sustu')}}else SG.mk=0}
  if(SG.ds>=3)SG.ds=0;if(ac.currentTime===SG.ct){if(++SG.ss>=4){SG.ss=0;sesYenile('saat durdu')}return}SG.ct=ac.currentTime;
  if(!SG.an||SUS||SEV.oyun<.05){SG.ss=0;return}SG.an.getFloatTimeDomainData(SG.b);let m=0,x=0;for(const v of SG.b){if(!(v===v)||Math.abs(v)>1e4)x=1;m=Math.max(m,Math.abs(v))}
  if(x){sesYenile('bozuk sinyal');return}SG.ss=szMesgul()&&SZ.h?.s&&SZ.b-szSimdi()>.4&&m<1e-5?SG.ss+1:0;if(SG.ss>=5){SG.ss=0;sesYenile('ses çıkmıyor')}},500);
for(const o of['touchend','click'])addEventListener(o,()=>{if(ac&&ac.state!='running'){if(SG.ds>12){SG.ds=0;sesYenile('uyanmadı',1)}else ac.resume?.().catch(()=>{})}},{capture:true,passive:true});
addEventListener('pageshow',()=>ac?.resume?.().catch(()=>{}));addEventListener('focus',()=>ac?.resume?.().catch(()=>{}));
// kulaklık takılıp çıkınca, arama bitince
let SGZ=0;try{navigator.mediaDevices?.addEventListener('devicechange',()=>{clearTimeout(SGZ);SGZ=setTimeout(()=>{if(!ac||!OYNA||document.hidden)return;ac.resume?.().catch(()=>{});if(IOS)sesYenile('ses çıkışı değişti')},1500)})}catch{}
const _mikAc=AG.mikAc;AG.mikAc=async()=>{try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}const r=await _mikAc();if(r){const t=MIK.ham.getAudioTracks()[0];t.addEventListener('unmute',()=>{if(MIK.ham?.getAudioTracks()[0]!==t)return;ac?.resume?.().catch(()=>{});if(IOS&&t._sus)sesYenile('mikrofon geri geldi');t._sus=0});t.addEventListener('mute',()=>{t._sus=1})}return r};
const _ayar7=ayarCiz;ayarCiz=function(){_ayar7();if(AT!='ses')return;const e=$('#ayi');e.prepend(satir('Ses giderse',dug('🔊 Sesi düzelt',async()=>{await sesYenile('elle',1);ses('can',{v:.6});ayarCiz()},true)))};
