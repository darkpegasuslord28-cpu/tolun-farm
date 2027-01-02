# 9001'de yerel PeerJS sunucusu ister (npm peer)
# online klasöründe: python3 -m http.server 8160
# ayrıca bağlantı sunucusu: npm i peer; node_modules/.bin/peerjs --host 127.0.0.1 --port 9001 --path /
import os;os.makedirs('/tmp/o',exist_ok=True)
from playwright.sync_api import sync_playwright
import sys
ARG=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
from PIL import Image
er=[]
ARG+=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']
UG='http://127.0.0.1:8160/gece-treni/index.html?net=bc'
def bek(g,e,n=400):
    for _ in range(n):
        if g.evaluate('('+e+')?1:0'):return True
        g.wait_for_timeout(250)
    print('OLMADI',e);return False
def sayfa(c,ad,u=UG):
    g=c.new_page();g.on('pageerror',lambda x:er.append(ad+' '+str(x)[:300]+(x.stack or '')[:400]));g.on('console',lambda m:er.append(ad+' '+m.text[:500]) if m.type=='error' else None);g.goto(u);bek(g,'window.HZ');g.evaluate('KALITE=.3;boyut();window._c=window._c||ciz;ciz=()=>{};0');print(ad,'acildi',flush=True);return g
def kolaj(L,y,w=800,h=400,s=2):
    W=Image.new('RGB',(w*s,h*((len(L)+s-1)//s)));
    for i,f in enumerate(L):W.paste(Image.open(f).convert('RGB').resize((w,h)),(i%s*w,i//s*h))
    W.save(y,quality=90)

V='http://127.0.0.1:8160/gece-treni/index.html'
def cek(g,y):
    g.evaluate('KALITE=.8;boyut();ciz=_c;0');g.wait_for_timeout(900);g.screenshot(path=y);g.evaluate('KALITE=.3;boyut();ciz=()=>{}')
with sync_playwright() as p:
    b=p.chromium.launch(args=ARG);S=[]
    for i in range(2):
        c=b.new_context(viewport={'width':740,'height':350},bypass_csp=True,permissions=['microphone'],has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605' if i else None);c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9001,path:'/',secure:false}");S.append(c)
    h=sayfa(S[0],'ev',V);h.fill('#ad','Oğulcan');h.click('#kur');h.wait_for_timeout(1500);k=sayfa(S[1],'konuk',V+'#'+h.evaluate('KOD'));k.fill('#ad','Taylan');k.click('#kat');bek(k,'BEN==1&&G',80)
    k.evaluate('window.e0=ac');h.click('#mk');k.click('#mk');h.wait_for_timeout(6500)
    D="(()=>{const q=Object.values(Mik.KS)[0];return [Mik.acik,ac.state,!!q,q&&q.st.active,q&&q.g.context===ac]})()"
    print('mik',h.evaluate(D),k.evaluate(D),'iPhone motoru yenilendi',k.evaluate('window.e0!==ac'))
    print('ayrı ayrı yenile');h.evaluate("sesYenile('deneme',1)");k.evaluate("sesYenile('deneme',1)");h.wait_for_timeout(7500);print(h.evaluate(D),k.evaluate(D))
    M="(()=>{SG.an.getFloatTimeDomainData(SG.b);return Math.max(...SG.b)>1e-5})()"
    h.click('#bs');bek(k,'Ek.rol');h.evaluate("for(const i in Ev.S.rol)Ev.S.rol[i]='yolcu';Ev.S.rol[1]='kostebek';Ev.S.tur={1:'taklitci'};Ev.S.rol[0]='dedektif';Ev.S.isler[0]=[[0,0],[1,0],[4,0],[11,0]];for(const q of G.p)Ev.ozelYolla(q.i);G.z0=saat()+300;G.bt=saat()+400000;Ev.S.olz=0;for(const a in Ev.S.cd)Ev.S.cd[a]=0;Ev.yay();Ev.cdY(1)")
    for g in(h,k): g.wait_for_timeout(1200);g.evaluate("pen()")
    h.wait_for_timeout(1500);print('tren sesi',h.evaluate(M),k.evaluate(M))
    # saat durmuş gibi: ses motorunu dışarıdan durdur
    h.evaluate("ac.onstatechange=null;ac.suspend()");h.wait_for_timeout(2500);print('uyandı',h.evaluate('ac.state'))
    def tasi(g,i,x,z,a=0): h.evaluate("([i,x,z])=>{Ev.P[i].x=x;Ev.P[i].z=z;Ev.P[i].zt=saat()}",[i,x,z]);g.evaluate("([x,z,a])=>{BN.x=x;BN.z=z;BN.a=a}",[x,z,a]);g.wait_for_timeout(450)
    tasi(h,0,8.9,-.1,2.6);print(h.evaluate("HED&&HED.n"));cek(h,'/tmp/o/y0.png');h.evaluate("basla_(HED)");h.wait_for_timeout(300);cek(h,'/tmp/o/y1.png')
    for _ in range(3): h.evaluate("Mini.ac.p=Mini.ac.hd+.05;$('.mb').dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}))")
    h.wait_for_timeout(400);print('zaman',h.evaluate("[G.isT,Ek.rol.is]"))
    h.wait_for_timeout(1300);tasi(h,0,17.85,0,0);h.evaluate("basla_(HED)");bek(h,"Mini.ac&&Mini.ac.g>2.6",60);cek(h,'/tmp/o/y2.png')
    for i in range(4): h.evaluate("(()=>{const a=Mini.ac;a.e.querySelector(`[data-l=\"${a.L[a.k]}\"]`).dispatchEvent(new PointerEvent('pointerdown',{}))})()")
    h.wait_for_timeout(1700);tasi(h,0,4.6,.4,3.14);h.evaluate("basla_(HED)");
    for _ in range(90):
        if not h.evaluate("Mini.ac?1:0"):break
        h.evaluate("Mini.ac&&(Mini.ac.bas=Mini.ac.v<Mini.ac.hd+.08?1:0)");h.wait_for_timeout(40)
    h.wait_for_timeout(400);print('sıra+basınç',h.evaluate("[G.isT,Ek.rol.is]"))
    # kumanda ve cızırtı
    tasi(h,0,14,0,1.57);tasi(k,1,12.6,0,-1.57);k.click('#bKu');k.wait_for_timeout(200);cek(k,'/tmp/o/y3.png');k.click('[data-ku=sis]');h.wait_for_timeout(700);print('cızırtı',h.evaluate("$('#alt').textContent"),h.evaluate('G.sis'));h.evaluate("G.sis={o:2,z:saat()+9000};Ev.yay()")
    # kılık: kukla Nalan
    h.evaluate("Ev.P[2].x=11.6;Ev.P[2].z=.1;Ev.S.bot[2]={yol:[],bek:99}");k.wait_for_timeout(700);k.evaluate("iste({f:'kilik',j:2})");h.wait_for_timeout(900);print('kılık',h.evaluate("[gorAd(oy(1)),Ek.gor[1].sk]"));h.wait_for_timeout(1500);cek(h,'/tmp/o/y4.png')
    h.evaluate("iste({f:'incele',j:1})");h.wait_for_timeout(300);print(h.evaluate("$('#alt').textContent"))
    h.evaluate("G.sis=null;G.ol={k:'tunel',z:saat()+20000};Ev.yay()");h.wait_for_timeout(3000);tasi(h,0,10,0,2.3);cek(h,'/tmp/o/y5.png')
    h.evaluate("G.ol=null;G.foto=['Yemekli vagon, durağa 92 saniye kala: Taylan (elleri yağlı).'];G.gelmeyen=['Taylan'];Ev.durak()");h.wait_for_timeout(5200);cek(h,'/tmp/o/y6.png')
    # fısıltı turu: eşin sesi açık, ötekilerin sesi kısık
    for ad_,r in(('eşi','[[[0,1]]]'),('tek','[[[0,-1],[1,-1]]]')):
        h.evaluate("G.dol={k:'fisilti',b:'Fırtına',s:'',z:saat(),sn:15,r:"+r+"};Ev.yay()");h.wait_for_timeout(2500);print('fısıltı',ad_,h.evaluate("Object.values(Mik.KS).map(q=>[+q.g.gain.value.toFixed(2),Math.round(q.f.frequency.value)])"),k.evaluate("Object.values(Mik.KS).map(q=>+q.g.gain.value.toFixed(2))"))
    h.click('#bA');h.wait_for_timeout(300);cek(h,'/tmp/o/y7.png');print('bitti',h.evaluate(D),k.evaluate(D),er[:6])
kolaj([f'/tmp/o/y{i}.png' for i in range(8)],'/tmp/o/y.jpg',800,378)
