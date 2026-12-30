// Derin Sohbet: kaybedeni yok. Sırayla bir soru seçilir, anlatılır, ötekiler "ben de" der.
const DRN=[`Bu aralar seni en çok ne mutlu ediyor?
Bir günün mükemmel geçse, sabahtan akşama ne olurdu?
Çocukken en sevdiğin yer neresiydi, orada ne hissederdin?
Hangi şarkı seni hemen eski bir ana götürüyor? O anı anlat.
İnsanların sende ilk fark etmediği ama bilmesini istediğin şey ne?
Küçükken ne olmak isterdin? O çocuk seni şimdi görse ne derdi?
Son zamanlarda içini ısıtan küçük bir şey anlat.
Hayatında “iyi ki” dediğin bir tesadüf ne?
Kendinle gurur duyduğun ama kimseye söylemediğin bir şey var mı?
En çok kimin yanında kendin olabiliyorsun, neden?
Sana verilen en güzel hediye neydi, neden unutmadın?
Seni tanımayan birine kendini üç anıyla anlatsan hangilerini seçerdin?
Zor bir günün sonunda seni ne toparlar?
Yıllardır vazgeçemediğin bir alışkanlığının hikâyesi ne?
Bir gün geri dönüp tekrar yaşamak istesen hangi günü seçerdin?
Sana en çok benzeyen kişi kim, hangi yönünle?
Bir yabancının sana yaptığı ve unutmadığın iyilik ne?
Evde hissettiğin yer neresi? Yer olmak zorunda değil.
Hangi huyunu ailenden aldın, seviyor musun?
Gelecek yılbaşında nerede, nasıl biri olmak isterdin?`,
`Son bir yılda en çok ne değişti sende?
Herkes güçlü sanıyor ama aslında zorlandığın şey ne?
Birine teşekkür etmek isteyip edemediğin oldu mu? Kime, ne için?
Seni yanlış anladıkları bir konu var mı? Doğrusu ne?
Bir arkadaşlıkta senin için olmazsa olmaz ne?
Üzgün olduğunda insanlardan ne beklersin, bunu söyleyebiliyor musun?
Hayatında seni en çok değiştiren kişi kim oldu?
Vazgeçtiğin ama hâlâ aklında olan bir hayalin var mı?
Birinden özür dilemek istesen bu kim olurdu?
Sevildiğini en çok ne zaman hissedersin?
Neyi yapmaktan korkuyorsun ama içten içe çok istiyorsun?
Kendine karşı en çok hangi konuda acımasızsın?
Yalnızlık sana iyi mi geliyor, ağır mı? Ne zaman hangisi?
On yıl önceki kendine tek cümle söyleyebilsen ne derdin?
Birinin sana söylediği ve hâlâ taşıdığın bir söz var mı?
Güvenmek senin için kolay mı? Ne zaman güvendiğini anlarsın?
Ailenden öğrendiğin ve bırakmak istediğin bir şey var mı?
Hangi kararın yanlış sanılıp doğru çıktı?
Başkaları için yaptığın ama kendin için yapmadığın şey ne?
İçinde kalan bir vedayı tamamlayabilsen ne söylerdin?
Aşkta en çok neyi yanlış yapıyorsun sence?
Ne olursa olsun kaybetmek istemediğin şey ne?`,
`Bu masadan birine bugüne kadar söylemediğin bir teşekkürü şimdi et.
Masadaki birinin sana iyi geldiği bir anı anlat.
Masadan birinde hayran olduğun ve sende olmasını istediğin özellik ne?
Bu masadakilerin senin hakkında bilmesini istediğin tek şey ne?
Aramızdan biriyle daha çok vakit geçirsen, ne yapmak isterdin?
Masadan birine bir şey sor: gerçekten merak ettiğin ama hiç sormadığın bir şey.
Bizimle en çok güldüğün an hangisiydi?
Zor bir gecende aramızdan kimi arardın, neden?
Masadan birinin değerini bilmediği bir yönünü ona söyle.
Bu arkadaşlıkta sana en iyi gelen şey ne?
Şu an gerçekten nasılsın? “İyiyim” demeden anlat.
Bize daha önce anlatmadığın küçük bir gerçeğini anlat.
Biz senin için neyi daha çok yapsak iyi gelirdi?
Beş yıl sonra bu masadakilerle nasıl bir anımız olsun isterdin?
Masadan birinin hayatında gurur duyduğun bir şeyi söyle.
Birimizi ilk tanıdığında ne düşünmüştün, şimdi ne düşünüyorsun?
Bir cümleyi tamamla: “Sizinleyken kendimi …”
Bugün buradan ayrılırken herkesin aklında kalmasını istediğin söz ne?`].map(s=>s.split('\n'));
KATEGORI.drn=['YAKINLIK','Derin Sohbet'];
KURAL.drn={l:['Sırası gelen iki sorudan birini seçer ve anlatır. İstemezse geçer, cezası yok.','Dinleyenler aynı şeyi hissettiyse “Ben de”ye basar.','Sorular tur ilerledikçe derinleşir. Sonunda herkes gizlice birini seçer: iki kişi birbirini seçtiyse ikisi de görür.'],k:'Kaybeden yok, mum sönmez.'};
SOH.push('drn');MASA.push('drn');
{const _o=oyOlur;oyOlur=g=>g=='drn'?CAN().length>=2:_o(g);
// iki seçimde bir mutlaka masada dursun
const _s=secBas;secBas=function(kr){_s(kr);if(G?.kart&&G.tur%2==0&&!G.kart.includes('drn')){const i=G.kart.findIndex(k=>SOH.includes(k));if(i>=0){G.kart[i]='drn';yolla()}}}}
OYUN.drn={bas(){K.sn=karis(CAN());K.sag=[];G.o={n:0,x:{},say:CAN().length<4?CAN().length*2:Math.min(6,CAN().length)};this.yeni()},
  iki(){const o=G.o,t=Math.min(2,Math.floor((o.n-1)*3/o.say));return desteden('drn'+t,DRN[t],2)},
  yeni(){const o=G.o;o.n++;K.sn=K.sn.filter(canli);if(!K.sn.length)K.sn=karis(CAN());o.h=o.k=K.sn.pop();o.l=this.iki();o.q='';o.f=0;o.ok=[];o.ac=null;K.bt={};for(let i=0;i<G.p.length;i++)K.bt[i]=rnd(3,6);sesli(25);olay('sohsoz',{i:o.h,k:'drn'});yolla()},
  sor(s){const o=G.o;o.q=o.l[s]||o.l[0];o.f=1;K.bt={};for(let i=0;i<G.p.length;i++)K.bt[i]=i==o.h?9:rnd(3,8);sesli(110);olay('soru',{});yolla()},
  sonraki(){const o=G.o;if(o.n<o.say)return this.yeni();o.f=2;o.k=-1;oyBasla(3,8,30);olay('soru',{});yolla()},
  yap(i,m){const o=G.o;if(o.ac)return;if(o.f==0&&i==o.h){if(m.f=='oy2'&&o.l[m.s])this.sor(m.s);else if(m.f=='gec')this.sonraki()}
    else if(o.f==1){if(i==o.h&&(m.f=='bt'||m.f=='gec'))this.sonraki();else if(m.f=='yp'&&i!=o.h&&!o.ok.includes(i)){o.ok.push(i);olay('bende',{i});yolla()}}
    else if(o.f==2&&m.f=='oy2'&&m.s!=i&&canli(m.s))oyAl(i,m.s,CAN())},
  kare(dt){K.ani=60;const o=G.o,A=CAN();if(o.ac){if(G.z<=0){G.kayL=[];K.cz=-1;sonrasi()}return}
    if(!canli(o.h)&&o.f<2){this.sonraki();return}
    if(o.f==0){oyBot(o.h,dt,()=>this.sor(R9(2)));if(G.o.f==0&&G.z<=0)this.sor(0);return}
    if(o.f==1){for(const i of A)if(i!=o.h&&!o.ok.includes(i))oyBot(i,dt,()=>{K.bt[i]=99;if(Math.random()<.5)this.yap(i,{f:'yp'})});oyBot(o.h,dt,()=>this.sonraki());if(G.o.f==1&&G.o===o&&o.k==o.h&&G.z<=0)this.sonraki();return}
    for(const i of A)oyBot(i,dt,()=>this.yap(i,{f:'oy2',s:sec(A.filter(j=>j!=i))}));if(!herk(A))return;const e=[];for(const a of A){cipli(a,3);const b=K.c[a];if(b>a&&K.c[b]===a)e.push([a,b]);gizli(a,{k:'drs',z:A.filter(j=>K.c[j]===a).length})}o.ac={e};sure(8,'b');olay('sohson',{i:-1,v:0,s:e.length?'Birbirini seçenler var.':'Güzel bir sohbetti.'});yolla()}};
{const _p=yeniPanel;yeniPanel=function(g,o,ad,ol){if(g.oyun!='drn')return _p(g,o,ad,ol);const be=o.h==ben,v=o.ok?.includes(ben),kc=s=>`<div class="kt" style="font-size:14px;padding:5px 12px">${s}</div>`,q=s=>`<div class="kt sohq">${s}</div>`;
  if(o.ac)return[o.ac.e.length?o.ac.e.map(([a,b])=>`${ad(a)} ❤️ ${ad(b)}`).join(' &nbsp; '):'Bu gece biraz daha yakınsınız',(!ol&&GZ.drs?q(`${GZ.drs} kişi bu gece sana daha yakın hissetti.`):'')+kc('Kaybeden yok. Herkese 3 altın.')];
  if(o.f==2)return['Bu gece kime daha yakın hissettin?',(ol?'':`<div class="se" ${CAN().length>5?'style="grid-template-columns:repeat(4,1fr)"':''}>${CAN().filter(i=>i!=ben).map(i=>`<button data-o2="${i}" class="${v&&GZ.o2==i?'bn':''}" ${v?'disabled':''}>${ad(i)}</button>`).join('')}</div>`)+kc('Gizli. Yalnız iki kişi birbirini seçerse görünür.')];
  if(!o.f)return[be?'Bir soru seç':`${ad(o.h)} soru seçiyor`,be?`<div class="se" style="grid-template-columns:1fr 1fr">${o.l.map((s,n)=>`<button data-o2="${n}" style="font-size:15px;line-height:1.3;height:auto;min-height:64px;padding:8px 10px;white-space:normal">${s}</button>`).join('')}</div><div class="st"><button data-gc="1">Geç</button></div>`:kc(`${o.n}/${o.say}`)];
  return[be?'Acele yok, anlat':`${ad(o.h)} anlatıyor. Dinle`,q(o.q)+(be?`<div class="st"><button data-bt="1">Bitirdim</button><button data-gc="1">Geç</button></div>`:`<div class="st"><button data-yp="1" class="${v?'bn':''}" ${v?'disabled':''}>🤍 Ben de</button></div>`)+(o.ok.length?kc('Ben de: '+o.ok.map(ad).join(', ')):'')]}}
{const _o=olayAl;olayAl=function(m){if(G&&m.n=='bende'){if(G.o?.h==ben){ses('can',{v:.5});try{navigator.vibrate?.(30)}catch{}}return}_o(m)}}
// Derin sohbet bölünmesin: şaka, gösteri ve düzenbazlık durur
{const _s=sakaYap;sakaYap=function(...a){if(oyunMu('drn'))return;return _s(...a)};const _a=aletYap;aletYap=function(i,m){if(oyunMu('drn')){if(!oto(i))olay('yazi',{s:'Derin sohbette şaka yok.'});return}return _a(i,m)};const _v=sovYap;sovYap=function(...a){if(oyunMu('drn'))return;return _v(...a)}}
// doğruluk kartlarında da üçte biri derin gelir
{const _c=cezaYap;cezaYap=function(i,m){const f=G.cz?.f;_c(i,m);const c=G.cz;if(!f&&c?.f==1&&m.f=='dog'&&c.s?.length>2&&Math.random()<.6){c.s[0]=desteden('drnk',DRN.flat())[0];c.s=karis(c.s);yolla()}}}
Object.assign(OYAD,{drn:'derin',lad:'laf dalas',avk:'mahkeme|avukat',itf:'itiraf',dol:'bosluk doldur|boslugu doldur',sic:'sicak sandalye',bnz:'neye benz|benzetme',tkl:'taklit',giz:'gizli gorev|lafi araya'});
