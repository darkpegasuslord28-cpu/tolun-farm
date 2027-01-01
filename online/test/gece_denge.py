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

with sync_playwright() as p:
    b=p.chromium.launch(args=ARG);c=b.new_context(viewport={'width':700,'height':340},has_touch=True,is_mobile=True,locale='tr-TR')
    g=sayfa(c,'sim');g.screenshot(path='/tmp/o/m.png');g.fill('#ad','Sim');g.click('#kur');g.wait_for_timeout(500)
    print(g.evaluate("""()=>{let T=performance.now();performance.now=()=>T;G.kisa=0;const R={yakalandi:0,vardi:0,hasar:0,is:0,kacak:0},H=[],O=[],giz={},YP=[];const d=Ek.durum;Ek.durum=()=>{};Ek.olay=()=>{};Ek.konumlar=()=>{};Ek.ozel=()=>{};let say={},dur=0,sic=0;
      G.p[0].bot=1;const eo=Ev.olay;Ev.olay=m=>{say[m.k]=(say[m.k]||0)+1};
      for(let n=0;n<60;n++){Ev.basla();let q=0;while(G.faz!='son'&&q++<30000){T+=50;Ev.tik();if(G.faz=='etap'&&q%200==0)for(const i in Ev.P){const e=Ev.P[i];if(!isFinite(e.x)||e.x<0||e.x>48||Math.abs(e.z)>1.4)sic++}}R[G.son.k]++;H.push(G.hs);O.push(G.et);YP.push(Math.round(G.isT/G.isN*100));for(const i in Ev.S.giz){const z=Ev.S.giz[i];(giz[z.t]||=[0,0])[z.ok]++}}
      return JSON.stringify({R,pr:YP,ort:H.reduce((a,b)=>a+b)/60,say,giz,sic})}"""));print(er[:3])
