# Çalıştır: online klasöründe `python3 -m http.server 8160`, sonra bu dosya. Resimler /tmp/o klasörüne.
import os;os.makedirs('/tmp/o',exist_ok=True)
from playwright.sync_api import sync_playwright
ARG=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
U='http://127.0.0.1:8160/index.html?net=bc&dil=tr'
from PIL import Image
er=[]
def bek(g,e,n=300):
    for _ in range(n):
        if g.evaluate('('+e+')?1:0'):return True
        g.wait_for_timeout(300)
    return False
with sync_playwright() as p:
    b=p.chromium.launch(args=ARG)
    def ac(c,ad,u):
        g=c.new_page();g.on('pageerror',lambda x:er.append(ad+' '+str(x)[:300]+(x.stack or '')[:500]));g.on('console',lambda m:er.append(ad+' '+m.text[:300]) if m.type=='error' else None);g.goto(u);return g
    # diller: taşma kontrolü
    c=b.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True,locale='fr-FR');g=ac(c,'dil',U)
    TAS="""()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&!e.closest('.heroG,.sz,.mk,svg,.kf,#sa canvas,.kp')&&(r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!='hidden'&&getComputedStyle(e).display!='inline'&&e.tagName!='SELECT')}).slice(0,4).map(e=>e.className+':'+e.textContent.slice(0,30))"""
    print('oto',g.evaluate('Dil.k'))
    for i in range(6):
        g.evaluate(f"Dil.sec(DILLER[{i}][0]);App.ana()");r=[g.evaluate(TAS)];g.screenshot(path=f'/tmp/o/l{i}.png')
        for a in ('gizli','gonder'): g.evaluate(f"App.is1.{a}()");r.append(g.evaluate(TAS));(i==2 or i==0) and g.screenshot(path=f'/tmp/o/{a}{i}.png');g.evaluate('App.penKapat()')
        g.evaluate("App.is={t:'kur'};App.girisTamam('Deneme')");g.wait_for_timeout(200);r.append(g.evaluate(TAS));g.screenshot(path=f'/tmp/o/m{i}.png')
        g.evaluate("Oda.secim('court');Oda.basla()");g.wait_for_timeout(700);r.append(g.evaluate(TAS));g.screenshot(path=f'/tmp/o/n{i}.png')
        g.evaluate("Oda.bitir(Object.fromEntries(O.p.map((p,i)=>[p.i,300-i*40])))");g.wait_for_timeout(500);r.append(g.evaluate(TAS));g.evaluate('App.cik()');print(g.evaluate('DILLER[%d][0]'%i),r)
    # günün uçuşu sonuna kadar
    g.evaluate("Dil.sec('tr')");g.evaluate('App.ana()');g.click('[data-a=gunun]');print('gun',bek(g,"O&&O.faz=='sonuc'"),g.evaluate('JSON.stringify(O.son)'));g.wait_for_timeout(700);g.screenshot(path='/tmp/o/gs.png');g.set_viewport_size({'width':780,'height':360});g.wait_for_timeout(300);g.screenshot(path='/tmp/o/gs2.png');g.set_viewport_size({'width':360,'height':740});g.click('[data-a=cik]');g.wait_for_timeout(200);print('ana',g.evaluate("$('.gr')&&$('.gr').textContent"))
    for o in('sec','court'):
        g.click(f'.o-{o} [data-a=solo]');print(o,bek(g,"O&&O.faz=='sonuc'",700),g.evaluate('JSON.stringify(O.son)'));g.evaluate('App.cik()')
    g.goto('http://127.0.0.1:8160/gece/');g.wait_for_timeout(300);g.screenshot(path='/tmp/o/ge.png')
    if 0: pass
    V='http://127.0.0.1:8160/index.html';pp="window.PEER_OPT={host:'127.0.0.1',port:9001,path:'/',secure:false}"
    c1,c2=[b.new_context(viewport={'width':390,'height':780},locale=l,bypass_csp=True) for l in('tr-TR','de-DE')]
    for x in(c1,c2):x.add_init_script(pp)
    h=ac(c1,'rh',V);h.click('.hero [data-a=kur]');h.fill('#ad','Ev');h.click('#pen .an.bu');h.wait_for_timeout(1500);k=ac(c2,'rk',V+'#'+h.evaluate('O.kod'));k.fill('#ad','Konuk');k.click('#pen .an.bu');print('rtc',bek(k,'O&&O.p.length==2',40));h.evaluate("Oda.secim('court');Oda.basla()");h.wait_for_timeout(1000);print(k.evaluate("[O.faz,$('.sc p').textContent]"))
    print(er[:8])
W=Image.new('RGB',(1840,1560),'#888')
for i,n in enumerate(['l0','l4','gonder0','m2','m5','n4','n5','gs','ge','gizli2']):
    W.paste(Image.open(f'/tmp/o/{n}.png').convert('RGB'),(i%5*366,i//5*746))
W.save('/tmp/o/p.jpg')
