# online klasöründe: python3 -m http.server 8160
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

def cek(g,y):
    g.evaluate('KALITE=.7;boyut();ciz=_c;0');g.wait_for_timeout(900);g.screenshot(path=y);g.evaluate('KALITE=.3;boyut();ciz=()=>{}')
# üç durağın görünümü, peron bekçisi, fısıltı turları, sefer defteri
with sync_playwright() as p:
    b=p.chromium.launch(args=ARG);c=b.new_context(viewport={'width':740,'height':350},has_touch=True,is_mobile=True,locale='tr-TR')
    h=sayfa(c,'ev');h.fill('#ad','Oğulcan');h.click('#kur');h.wait_for_timeout(500);k=h.evaluate('KOD');L=[h]
    for a in('Taylan','Damla'):
        g=sayfa(c,a,UG+'#'+k);g.fill('#ad',a);g.click('#kat');bek(g,'BEN>=0&&G');L.append(g)
    h.click('#bs');bek(L[1],'Ek.rol');h.evaluate("Ev.S.rol={0:'yolcu',1:'kostebek',2:'hekim'};for(const p of G.p)Ev.S.rol[p.i]||='yolcu';Ev.S.tur={1:'taklitci'};Kukla.hepsi=()=>{};Kukla.oy=()=>-1;G.z0=saat();0")
    for g in L:g.wait_for_timeout(1200);g.evaluate('pen()')
    def gor(ad,g):
        g.evaluate("sesAc();BN.a=Math.PI+.25;BN.b=0;0");cek(g,f'/tmp/o/{ad}.png')
    for et in range(3):
        bek(h,f"G.faz=='etap'&&G.et=={et}",120);h.evaluate("Ev.S.olz=0;G.z0=saat()-1;const q=Ev.P;q[0].x=2;q[0].z=0;q[1].x=44;q[1].z=0;q[2].x=24.5;q[2].z=-.2;oy(1).kk={j:2,z:saat()+3e4};G.kp=[0,1,1,1];Ev.S.isler[2][0][1]=9;Ev.S.olz=0;G.bt=saat();Ev.tik();0")
        for g in L:bek(g,f"G.faz=='durak'&&G.et=={et}",40)
        print(et,h.evaluate("G.dol.b+' | '+G.dol.s"));L[2].wait_for_timeout(6000)
        if et==1:
            print('tur süresi',h.evaluate("Math.round((G.bt-G.z0)/1000)"));h.evaluate("window._s=saat;G.dol.z=saat();Ev.yay()")
            for t in range(3):
                h.evaluate(f"G.dol.z=saat()-{t}*15000-300;Ev.yay()");L[1].wait_for_timeout(900);print('tur',t+1,[g.evaluate("[fisEs(BEN,evSaat()),$('#fis').textContent,$('#orta').textContent.slice(0,40)]") for g in L])
                if t==0:gor('f1',L[1])
            h.evaluate("G.dol.z=saat()-46000;Ev.yay()");L[1].wait_for_timeout(700);print('bitti',[g.evaluate("[fisEs(BEN,evSaat())===undefined,$('#orta').textContent.slice(0,20)]") for g in L])
        g=L[2];g.evaluate("$('#orta').style.opacity=0");gor(f'd{et}',g);g.evaluate("$('#hud').style.visibility='hidden';window._o=oyun;oyun=d=>{_o(d);for(const i in Ek.gor)gizle(Ek.gor[i]);KAM.position.set(10.9,1.36,.72);KAM.rotation.set(-.06,Math.PI+.12,0)};0");gor(f'p{et}',g);g.evaluate("$('#hud').style.visibility='';oyun=_o;0");print('görünen',g.evaluate("IST.v.map(v=>v.visible)"))
        g.evaluate("document.fullscreenElement&&document.exitFullscreen()");g.wait_for_timeout(400);g.set_viewport_size({'width':1280,'height':720});g.wait_for_timeout(300);gor(f'm{et}',g);g.set_viewport_size({'width':740,'height':350})
        g.evaluate("for(let n=0;n<3;n++)durakSes(n)")
        for q in L:q.evaluate("iste({f:'oy',j:-1})")
        h.evaluate("for(const p of G.p)if(p.bot)G.oy[p.i]=-1;G.bt=saat()+300");bek(g,"G.faz=='sonuc'",60);g.wait_for_timeout(300);h.evaluate("G.bt=saat()")
    bek(h,"G.faz=='son'",60);print('hata',er[:6])
