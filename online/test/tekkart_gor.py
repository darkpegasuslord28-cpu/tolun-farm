# online klasöründe: python3 -m http.server 8160 · ekran görüntüleri /tmp/o
import os,sys;os.makedirs('/tmp/o',exist_ok=True)
from playwright.sync_api import sync_playwright
ARG=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
UG='http://127.0.0.1:8160/tek-kart/index.html?net=bc';er=[]
def bek(g,e,n=240):
    for _ in range(n):
        if g.evaluate('('+e+')?1:0'):return True
        g.wait_for_timeout(250)
    print('OLMADI',e);return False
def sayfa(c,u=UG,ad='p'):
    g=c.new_page();g.on('pageerror',lambda x:er.append(ad+' '+str(x)[:300]+(x.stack or '')[:400]));g.on('console',lambda m:er.append(ad+' '+m.text[:400]) if m.type=='error' else None);g.goto(u);bek(g,'window.HZ');g.evaluate('window.SABIT=1;0');return g
