# Çalıştır: online klasöründe `python3 -m http.server 8160`, sonra bu dosya. Resimler /tmp/o klasörüne.
import os;os.makedirs('/tmp/o',exist_ok=True)
from playwright.sync_api import sync_playwright
ARG=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
U='http://127.0.0.1:8160/index.html?net=bc&dil=tr'
from PIL import Image
def bek(g,e):
    for _ in range(300):
        if g.evaluate(e+'?1:0'):return
        g.wait_for_timeout(300)
    raise Exception(e)
er=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARG);c=b.new_context(viewport={'width':390,'height':780},locale='tr-TR',has_touch=True,is_mobile=True)
    def ac(ad,kod=''):
        g=c.new_page();g.on('pageerror',lambda x:er.append(ad+' '+str(x)[:300]+(x.stack or '')[:500]));g.on('console',lambda m:er.append(ad+' '+m.text[:300]+str(m.location)) if m.type=='error' else None);g.goto(U+(('#'+kod) if kod else ''));return g
    def gir(g,ad): g.fill('#ad',ad);g.click('#pen .an.bu');g.wait_for_timeout(900)
    dr=lambda:[g.evaluate("[O&&O.faz,O&&O.o,O&&O.p.map(p=>p.ad+(p.on?'':'-')+(p.bot?'b':'')+p.a).join(),App.ek,$('#du').textContent]") for g in L]
    h=ac('ev');h.click('.hero [data-a=kur]');gir(h,'Oğulcan');kod=h.evaluate('O.kod')
    k=ac('k1',kod);gir(k,'<b>Tay</b>');m=ac('k2',kod);m.set_viewport_size({'width':844,'height':390});gir(m,'Damla');L=[h,k,m];print('oda',dr())
    h.click('[data-sec=plane]');h.click('[data-a=basla]')
    for g in L:bek(g,"window.Sahne&&OYUN.plane.goster.s")
    h.wait_for_timeout(5000);print('ucak',dr(),k.evaluate("JSON.stringify(O.g).slice(0,160)"))
    k.screenshot(path='/tmp/o/p1.png');m.screenshot(path='/tmp/o/p2.png')
    # sürükleme
    k.evaluate("""()=>{const c=$('#sa canvas').parentNode,f=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));window.sb=OYUN.plane.goster.s.P.tx;f('pointerdown',200,500);f('pointermove',260,470);f('pointerup',260,470)}""");print('surukle',k.evaluate('[sb,OYUN.plane.goster.s.P.tx]'))
    # konuk yeniler
    k.reload();k.wait_for_timeout(3500);print('konuk yeniledi',dr())
    # oda sahibi yeniler
    h.reload();h.wait_for_timeout(5000);print('ev yeniledi',dr())
    h.click('[data-a=basla]');h.wait_for_timeout(9000);h.evaluate('Oda.bitir({0:420,%d:610,%d:280})'%tuple(h.evaluate('O.p.slice(1).map(p=>p.i)')));bek(h,"O.faz=='sonuc'");h.wait_for_timeout(1200);print('bitti',dr(),h.evaluate('JSON.stringify(O.son)'));h.screenshot(path='/tmp/o/p3.png');m.screenshot(path='/tmp/o/p4.png')
    h.click('[data-a=lobi]');h.wait_for_timeout(600)
    k.click('[data-em="0"]');h.wait_for_timeout(500);h.screenshot(path='/tmp/o/p5.png')
    h.click('[data-at="%d"]'%h.evaluate("O.p[2].i"));m.wait_for_timeout(700);print('atildi',dr());m.screenshot(path='/tmp/o/p6.png')
    # kupa
    h.click('[data-sec=kupa]');h.click('[data-a=basla]');h.wait_for_timeout(1500);print('kupa',dr(),h.evaluate('JSON.stringify(O.ku)'))
    for t in range(3):
        for g in (h,k): g.wait_for_timeout(1000)
        h.evaluate("Oda.bitir(Object.fromEntries(O.p.map((p,i)=>[p.i,300-i*40])))");h.wait_for_timeout(900);print(t,h.evaluate('JSON.stringify(O.ku)'),dr());h.screenshot(path=f'/tmp/o/q{t}.png')
        if t<2:h.click('[data-a=tekrar]');h.wait_for_timeout(1500)
    k.click('[data-a=cik]');h.wait_for_timeout(800);print('cikti',h.evaluate("O.p.map(p=>p.ad+p.on).join()"),k.url)
    print(er[:8])
ims=['p1','p2','p3','p4','p5','p6','q0','q2'];W=Image.new('RGB',(1900,1100),'#888');x=y=0
for i,n in enumerate(ims):
    I=Image.open(f'/tmp/o/{n}.png').convert('RGB');I=I.resize((int(I.width*540/I.height),540)) if I.height>I.width else I.resize((600,277))
    if x+I.width>1900:x=0;y+=550
    W.paste(I,(x,y));x+=I.width+8
W.save('/tmp/o/p.jpg')
