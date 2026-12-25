from playwright.sync_api import sync_playwright
exec(open('/tmp/k/t1.py').read().split('with sync')[0]);ARG+=['--disable-features=WebRtcHideLocalIpsWithMdns']
from PIL import Image
with sync_playwright() as p:
    er=[];P=[]
    for i,v in enumerate(({'width':700,'height':330},{'width':330,'height':700})):
        b=p.chromium.launch(args=ARG);c=b.new_context(viewport=v,has_touch=True,is_mobile=True,permissions=['microphone']);c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9001,path:'/',config:{iceServers:[]}};localStorage['sm-kal']='0'");g=c.new_page();g.on('pageerror',lambda x,i=i:er.append((i,str(x)[:200]+(x.stack or '')[:300])));g.goto('http://127.0.0.1:8150/index.html');g.wait_for_timeout(700);g.tap('#ilk');g.wait_for_function('HZ',timeout=120000);g.evaluate("KALITE=.3;boyut();0");P.append(g)
    A,B=P;n=[0]
    def bek(g,s,t=25):
        for _ in range(t*5):
            if g.evaluate(s):return True
            g.wait_for_timeout(200)
        return 'ZAMAN AŞIMI '+s
    def sn(g):
        g.screenshot(path=f'/tmp/s/g{n[0]}.png');n[0]+=1
    A.fill('#ad','A');B.fill('#ad','B');A.tap('#kur');A.wait_for_selector('.kd');B.fill('#kod',A.inner_text('.kd'));bek(A,'AG.id');B.tap('#kat');bek(A,'LOB.length==2');sn(A);print(A.inner_text('#lC'))
    A.evaluate('LST.bot=1');A.tap('#lK');bek(B,'OYNA');bek(A,"yerVar('hastane')",90);bek(B,"yerVar('hastane')",90)
    A.evaluate("window.git=k=>{ZM.length=0;G.kader='';K.son=null;K.ani=999;K.kel2=999;oyuna(k)};0")
    def bas(k):
        A.evaluate(f"git('{k}')");r=bek(B,f"G.faz=='tanit'&&G.oyun=='{k}'&&YERI_==G.yer&&!ISIN",40);A.wait_for_timeout(1800);A.evaluate("yap(0,{f:'hazir'});yap(1,{f:'hazir'})");return r,bek(B,"G.faz=='oyun'&&!!G.o")
    print('GUV',bas('guv'));B.wait_for_selector('[data-gv="0"]:not([disabled])');B.tap('[data-gv="0"]');A.tap('[data-gv="0"]');print('sözler',bek(A,'G.o.f==1'));A.wait_for_timeout(500);B.wait_for_selector('[data-gv="1"]:not([disabled])');B.tap('[data-gv="1"]');A.tap('[data-gv="0"]');print('açıldı',bek(B,'!!G.o.ac'),B.evaluate('JSON.stringify([G.o.ac,G.o.kaz,G.o.yal])'));B.wait_for_timeout(300);sn(B)
    B.tap('#bE');B.wait_for_timeout(200);sn(B);A.evaluate("window._e=[];const _o=elGel;elGel=m=>{_e.push([m.i,m.e,m.h]);_o(m)};0");B.tap('[data-el="orta"]');print('hareket gitti',bek(A,'_e.length>0'),A.evaluate('_e'))
    print('KIM',bas('kim'));B.wait_for_selector('[data-o]');B.tap('[data-o="0"]');print('oy',bek(A,'K.c[1]===0'))
    print('DER',bas('der'));print(bek(B,'G.o.f==1',15));e=B.evaluate('G.o.e');B.tap(f'[data-em="{e}"]');print('emir',bek(A,f"G.o.y[1]=='{e}'"))
    print('YAT',bas('yat'));A.evaluate("G.o.k=2;K.yk=2");print('komut',bek(B,'G.o.f==1',15));A.evaluate("G.o.k=2;G.z=60;K.bt={2:99,3:99};yolla()")
    for g in(B,A): g.evaluate("BEN.x=-9.5;BEN.z=.4;BEN.a=Math.PI/2;0")
    B.wait_for_timeout(700);t=B.inner_text('#bD');B.tap('#bD');print(t,bek(A,'G.o.yat[1]===1'));A.wait_for_timeout(600);A.tap('#bD');print('aynı yatak',bek(B,'G.o.yat[0]===1'),B.evaluate('OYUN.yat.say(1)'));B.evaluate("BEN.a=-Math.PI/2+.9;BEN.b=-.1");B.wait_for_timeout(1500);sn(B);B.tap('#bD');print('kalktı',bek(A,'G.o.yat[1]===undefined'))
    print('SAN',bas('san'));A.evaluate("G.z=60;K.don=99;K.sah=99");B.wait_for_timeout(700)
    B.evaluate("window._y=setInterval(()=>{if(G.o?.yon){const a=Math.atan2(BEN.x,BEN.z);BEN.a=a-G.o.yon*Math.PI/2;JOY.y=-1}},50);0");A.evaluate("window._y=setInterval(()=>{const a=Math.atan2(BEN.x,BEN.z);BEN.a=a+G.o.yon*Math.PI/2;JOY.y=-1},50);0");A.wait_for_timeout(9000);print('doğru dönen cezasız:',A.evaluate('!G.o.ihl[1]'),'ters dönen cezalı:',A.evaluate('!!G.o.ihl[0]'),A.evaluate('[K.hz[0].w,K.hz[1].w]'));sn(B);B.evaluate("clearInterval(_y);JOY.y=0");A.evaluate("clearInterval(_y);JOY.y=0");B.wait_for_timeout(6000);print('duran cezalı:',A.evaluate('!!G.o.ihl[1]'))
    # ceza akışı
    A.evaluate("ZM.length=0;G.p[1].mum=1;G.p[0].mum=1;G.kayL=[];K.cz=1;sonrasi()");B.wait_for_selector('[data-cz="ces"]');B.wait_for_timeout(300);sn(B);B.tap('[data-cz="ces"]');B.wait_for_selector('.czk');B.wait_for_timeout(300);sn(B);print('A görmüyor',A.evaluate("!document.querySelector('.czk')"));B.tap('.czk');bek(A,'G.cz.f==2');A.wait_for_timeout(500);sn(A);B.tap('[data-cz="pas"]');print('bitti',bek(A,"G.faz!='ceza'"))
    # gülme + ses değiştirme
    A.evaluate("(async()=>{sesAc();await AG.mikAc()})()");B.evaluate("(async()=>{sesAc();await AG.mikAc()})()");print('mik',bek(A,'G.p.slice(0,2).every(p=>p.mk==1)'),bek(A,'Object.keys(KS).length>0'));A.evaluate("olayAl({n:'saka',k:'ses',i:1,w:1})");A.wait_for_timeout(2500);print('ince ses',A.evaluate("Object.values(KS)[0].pr?.length"));print('GUL',bas('gul'));A.wait_for_timeout(9000);print('uyarılar',A.evaluate('JSON.stringify(G.o?.x)'));sn(A);print('HATA',er[:5])
im=Image.new('RGB',(1400,330*((n[0]+1)//2)))
for i in range(n[0]):
    q=Image.open(f'/tmp/s/g{i}.png').convert('RGB');q=q.rotate(90,expand=True) if q.height>q.width else q;im.paste(q.resize((700,330)),((i%2)*700,(i//2)*330))
im.save('/tmp/s/w.jpg',quality=85)
