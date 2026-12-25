from playwright.sync_api import sync_playwright
exec(open('/tmp/k/t1.py').read().split('with sync')[0]);ARG+=['--disable-features=WebRtcHideLocalIpsWithMdns']
from PIL import Image
with sync_playwright() as p:
    er=[];P=[]
    for i,v in enumerate(({'width':700,'height':330},{'width':330,'height':700})):
        b=p.chromium.launch(args=ARG);c=b.new_context(viewport=v,has_touch=True,is_mobile=True);c.add_init_script("window.PEER_OPT={host:'127.0.0.1',port:9001,path:'/',config:{iceServers:[]}};localStorage['sm-kal']='0'");g=c.new_page();g.on('pageerror',lambda x,i=i:er.append((i,str(x)[:200]+(x.stack or '')[:300])));g.goto('http://127.0.0.1:8150/index.html');g.wait_for_timeout(700);g.tap('#ilk');g.wait_for_function('HZ',timeout=120000);g.evaluate("KALITE=.3;boyut();0");P.append(g)
    A,B=P
    def bek(g,s,t=25):
        for _ in range(t*5):
            if g.evaluate(s):return True
            g.wait_for_timeout(200)
        return 'ZAMAN AŞIMI '+s
    n=[0]
    def sn(g):
        q=f'/tmp/s/f{n[0]}.png';g.screenshot(path=q);n[0]+=1
    A.fill('#ad','A');B.fill('#ad','B');A.tap('#kur');A.wait_for_selector('.kd');B.fill('#kod',A.inner_text('.kd'));bek(A,'AG.id');B.tap('#kat');bek(A,'LOB.length==2')
    print('süre düğmesi',A.inner_text('#lZ'));A.tap('#lZ');print('->',A.inner_text('#lZ'));sn(A);A.tap('#lK');bek(B,'OYNA')
    print('sınırsız',A.evaluate('G.sm'));print('yerler indi',bek(A,"['hastane','orman','mahzen'].every(yerVar)",90),bek(B,"['hastane','orman','mahzen'].every(yerVar)",90))
    A.evaluate("window.git=k=>{ZM.length=0;G.kader='';K.son=null;G.p.forEach(q=>q.mum=2);oyuna(k)};G.p[2].mum=0;G.p[3].mum=0;yolla();git('goz')")
    print('tanıt',bek(B,"G.faz=='tanit'&&G.oyun=='goz'"));A.wait_for_timeout(3000);print('bekliyor',A.evaluate("[G.faz,G.z>5000]"));B.wait_for_selector('[data-r]');sn(B);B.tap('[data-r]');bek(A,'G.hzr.includes(1)');print('tek kişi hazır, hâlâ',A.evaluate('G.faz'));A.tap('[data-r]');print('oyun',bek(A,"G.faz=='oyun'"))
    B.wait_for_selector('[data-r]');B.tap('[data-r]');A.tap('[data-r]');print('ezber bitti',bek(A,'G.o.f>=2',20));print('soru bekliyor',bek(A,'G.o.f==3',40),A.evaluate('G.z>5000'))
    # kurallar
    B.tap('#bR');B.wait_for_timeout(400);sn(B);print('kural',B.evaluate("$('#kuM').innerText.slice(0,30)"));B.tap('[data-q="sak"]');print(B.evaluate("$('#kuM h2').textContent"));B.tap('#kuX')
    def bas(k,fz=1):
        A.evaluate(f"git('{k}')");r=bek(B,f"G.faz=='tanit'&&G.oyun=='{k}'&&YERI_==G.yer&&!ISIN",40);A.wait_for_timeout(1800);A.evaluate("yap(0,{f:'hazir'});yap(1,{f:'hazir'})");return r,bek(B,f"G.faz=='oyun'&&!!G.o"),B.evaluate('YERI_')
    print('PAK',bas('pak'));A.evaluate("G.o.kim=1;K.el=5;K.pat=99;yolla()");B.wait_for_selector('[data-p]');sn(B);B.tap('[data-p]');print('verdi',bek(A,'G.o.kim==0'))
    print('KAD',bas('kad'));B.wait_for_selector('[data-c="1"]:not([disabled])');B.tap('[data-c="1"]');print('damla',bek(A,'K.m[1]===1'));A.tap('[data-c="1"]');bek(A,'G.o.f==1');A.evaluate("G.o.s=G.o.sira.indexOf(1);yolla()");B.wait_for_selector('[data-c="1"]:not([disabled])');B.tap('[data-c="1"]');B.wait_for_timeout(900);sn(B);print('içti kaybetti',bek(A,'!!G.o.m'),A.evaluate('G.o.kayb'))
    A.evaluate("G.sonEbe=1");print('SAK',bas('sak'));print('ebe',A.evaluate('G.o.ebe'));B.wait_for_timeout(900);B.evaluate("(()=>{const y=NOK().sak[3];BEN.x=y[4];BEN.z=y[5];BEN.a=Math.atan2(y[4]-y[0],y[5]-y[1])})()");B.wait_for_timeout(700);sn(B);d=B.inner_text('#bD');B.tap('#bD');print(d,bek(A,'G.o.gir[1]===3'));B.wait_for_selector('[data-r]');B.wait_for_timeout(500);sn(B);B.tap('[data-r]');print('arama başladı',bek(A,'G.o.f==1',30));A.wait_for_timeout(600);A.evaluate("(()=>{const y=NOK().sak[3];BEN.x=y[4]+.05;BEN.z=y[5];BEN.a=Math.atan2(y[4]-y[0],y[5]-y[1])})()");A.wait_for_timeout(900);sn(A);print(A.inner_text('#bD'));A.tap('#bD');print('bulundu',bek(A,'G.o.bul==1'),bek(A,"G.faz=='sonuc'&&G.kay==1"))
    print('HEY',bas('hey'));B.wait_for_timeout(1200);print('başlangıç',B.evaluate('[BEN.x,BEN.z]'));A.evaluate("G.o.f=0;K.s=6;K.g=99;yolla()");B.evaluate("BEN.x=.2;BEN.z=-6;BEN.a=0");B.wait_for_timeout(1200);sn(B);A.evaluate("K.g=0;K.bg={};K.s=6");B.evaluate("JOY.y=-1");print('yakalandı',bek(A,'(G.o.geri[1]||0)>0'),B.wait_for_timeout(1300),B.evaluate('[BEN.z,JOY.y]'));A.evaluate("G.o.f=1;K.s=30");B.evaluate("BEN.x=0;BEN.z=-12;BEN.a=0");print('vardı',bek(A,'G.o.bit.includes(1)'),bek(A,"G.faz=='sonuc'&&G.kay==0"))
    print('LAB',bas('lab'));B.wait_for_timeout(1200);A.evaluate("K.ev.bek=99");B.evaluate("(()=>{const y=NOK().muh[G.o.muh[0]];BEN.x=y[0]*.93;BEN.z=y[2]*.9;})()");B.wait_for_timeout(300);B.evaluate("(()=>{const y=NOK().muh[G.o.muh[0]];BEN.a=Math.atan2(BEN.x-y[0],BEN.z-y[2]);BEN.b=-.3})()");B.wait_for_timeout(600);sn(B);d=B.inner_text('#bD');B.tap('#bD');print(repr(d),bek(A,'G.o.el[1]!==undefined'));B.evaluate("BEN.x=0;BEN.z=1.5;BEN.a=0");B.wait_for_timeout(600);B.tap('#bD');print('koydu',bek(A,'G.o.bit.includes(1)'),bek(A,"G.faz=='sonuc'&&G.kay==0"));sn(B)
    A.evaluate("ZM.length=0;G.tur=3;G.kayL=[];sonrasi()");print('mola',bek(B,"G.faz=='mola'&&YERI_=='konak'"));B.wait_for_timeout(1200);sn(B);B.tap('[data-r]');A.tap('[data-r]');print('mola bitti',bek(A,"G.faz!='mola'"))
    A.evaluate("ayarAc('oda')");A.wait_for_timeout(300);sn(A);print('HATA',er[:5])
im=Image.new('RGB',(1400,330*((n[0]+1)//2)))
for i in range(n[0]):
    q=Image.open(f'/tmp/s/f{i}.png').convert('RGB');q=q.rotate(90,expand=True) if q.height>q.width else q;im.paste(q.resize((700,330)),((i%2)*700,(i//2)*330))
im.save('/tmp/s/w.jpg',quality=85)
