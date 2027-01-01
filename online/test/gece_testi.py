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
with sync_playwright() as p:
    b=p.chromium.launch(args=ARG);L=[]
    c=b.new_context(viewport={'width':740,'height':350},has_touch=True,is_mobile=True,locale='tr-TR')
    h=sayfa(c,'ev');h.fill('#ad','Oğulcan');h.click('#kur');h.wait_for_timeout(500);k=h.evaluate('KOD');L=[h]
    for a in('Taylan','Damla'):
        g=sayfa(c,a,UG+'#'+k);g.fill('#ad',a);g.click('#kat');bek(g,'BEN>=0&&G');L.append(g)
    h.evaluate("KALITE=.3;boyut();window._c=window._c||ciz;ciz=()=>{}");[g.evaluate("KALITE=.3;boyut();window._c=window._c||ciz;ciz=()=>{}") for g in L]
    print(h.evaluate("G.p.map(p=>p.ad).join()"))
    # rolleri sabitle: Taylan köstebek
    h.evaluate("window._k=karistir;0")
    h.click('#bs');bek(L[1],'Ek.rol');h.evaluate("for(const i in Ev.S.rol)Ev.S.rol[i]='yolcu';Ev.S.rol[1]='kostebek';Ev.S.rol[0]='konduktor';Ev.S.rol[2]='hekim';for(const p of G.p)Ev.ozelYolla(p.i);G.z0=saat()+500;for(const k in Ev.S.cd)Ev.S.cd[k]=0;Ev.yay();Ev.cdY(1)")
    for g in L: g.wait_for_timeout(1000);g.evaluate("pen()")
    t,d=L[1],L[2];print([g.evaluate("[Ek.rol.r,evSaat()>G.z0]") for g in L])
    def tasi(g,i,x,z,a=0): h.evaluate("([i,x,z])=>{Ev.P[i].x=x;Ev.P[i].z=z;Ev.P[i].zt=saat()}",[i,x,z]);g.evaluate("([x,z,a])=>{BN.x=x;BN.z=z;BN.a=a}",[x,z,a]);g.wait_for_timeout(400)
    tasi(t,1,1.7,.3,3.14);print('hedef',t.evaluate("HED&&[HED.n,HED.bk]"))
    t.keyboard.down('KeyE');t.wait_for_timeout(3200);print('vana',h.evaluate("[Ev.S.vnz>0,Ev.S.log.map(l=>l.t)]"),t.evaluate("$('#alt').textContent"))
    bek(d,'G.vn',60);tasi(d,2,1.7,.3,3.14);print(d.evaluate("HED&&HED.n"));d.keyboard.down('KeyE');d.wait_for_timeout(2800);print('sıkıldı',d.evaluate("G.vn"),d.evaluate("oy(2).kir>evSaat()"))
    tasi(t,1,46.9,-.6,0);t.keyboard.up('KeyE');t.evaluate("Ek.cd={}");t.keyboard.down('KeyE');t.wait_for_timeout(2900);print('ışık',d.evaluate("G.lam"),h.evaluate("Ev.S.log.map(l=>l.t)"))
    tasi(d,2,24.5,-.1,3.14);tasi(t,1,24.9,.1,1.57);h.evaluate("G.lam=1;Ev.yay()");t.keyboard.up('KeyE');t.evaluate("Ek.cd={}");t.wait_for_timeout(400);print(t.evaluate("HED&&HED.n"));cek(t,'/tmp/o/w0.png');t.keyboard.down('KeyE');t.wait_for_timeout(2000);print('uyku',d.evaluate("[ben().uy>0,UY]"));d.wait_for_timeout(900);cek(d,'/tmp/o/w1.png')
    t.wait_for_timeout(600);cek(t,'/tmp/o/w2.png');tasi(h,0,24.2,.1,-2);h.wait_for_timeout(500);print(h.evaluate("HED&&HED.n"));cek(h,'/tmp/o/w3.png');h.keyboard.down('KeyE');h.wait_for_timeout(3600);print('uyandı',d.evaluate("ben().uy"))
    tasi(h,0,24.48,.95,0);h.keyboard.up('KeyE');h.wait_for_timeout(300);print(h.evaluate("[HED&&HED.n,Ek.ekH&&Ek.ekH.n]"));h.keyboard.down('KeyQ');h.wait_for_timeout(300);h.keyboard.press('KeyE');h.wait_for_timeout(300);print('kapı',h.evaluate("G.kp"),[round(h.evaluate(f"duy({a},{bb},G.kp)"),2) for a,bb in((4,5),(5,5),(2,4),(4,6))]);h.wait_for_timeout(1700);print(h.evaluate("$('#alt').textContent"));cek(h,'/tmp/o/w4.png')
    # konuk yenileme
    t.reload();bek(t,'window.HZ');t.click('#kat');bek(t,'BEN==1&&Ek.rol');t.evaluate("KALITE=.3;boyut();window._c=window._c||ciz;ciz=()=>{}");print('yenileme',t.evaluate("[BEN,Ek.rol.r,BN.x]"),h.evaluate("G.p.map(p=>p.ad+p.on).join()"))
    h.evaluate("G.bt=saat()+100");bek(d,"G.faz=='durak'");t.evaluate('pen()');d.wait_for_timeout(5000);cek(d,'/tmp/o/w5.png')
    for g in(h,d): g.evaluate("iste({f:'oy',j:1})")
    t.evaluate("iste({f:'oy',j:-1})");h.evaluate("for(const p of G.p)if(p.bot)G.oy[p.i]=1;Ev.yay()");bek(d,"G.faz=='sonuc'",60);d.wait_for_timeout(1500);cek(d,'/tmp/o/w6.png');bek(t,"G.faz=='son'",80);t.wait_for_timeout(500);cek(t,'/tmp/o/w7.png')
    h.evaluate("Ek.rol=null;Ev.basla()");bek(d,"G.faz=='etap'&&G.gn==2");d.wait_for_timeout(1500);print('2. gece',d.evaluate("[G.gn,Ek.rol.r,$('#pen').hidden]"))
    h.evaluate("Ev.bitir('hasar');G.bt=saat()");bek(d,"G.faz=='son'");h.click('#yl');d.wait_for_timeout(500);print('lobi',d.evaluate("[G.faz,G.p.length,$('#menu').hidden]"));h.click('[data-at="2"]');d.wait_for_timeout(600);print('atıldı',d.evaluate("$('#menu').textContent.slice(0,160)"));print(er[:6])
kolaj([f'/tmp/o/w{i}.png' for i in range(8)],'/tmp/o/w.jpg')
