import numpy as np,json,os,subprocess,sys,math
from PIL import Image
SPP=int(sys.argv[1]) if len(sys.argv)>1 else 24
OUT='/home/claude/kk/oyun/';H=3.0;C=3.0
MAT=['zemin','duvar','duvar2','kagit','tavan','parke','ahsap','fayans','metal','hali','merdiven','lambri','tas','tugla','tozlu','mutfakz','kece','iran']
UVS=dict(zemin=1.6,duvar=2.2,duvar2=2.2,kagit=.62,tavan=2.5,parke=1.3,ahsap=1.2,fayans=.9,metal=1.,hali=1.,merdiven=1.4,lambri=1.1,tas=1.8,tugla=1.4,tozlu=1.6,mutfakz=1.6,kece=.8,iran=1.)
ALB={}
for m in MAT:
    a=np.array(Image.open(f'/home/claude/m/tex/{m}_d.jpg').convert('RGB').resize((64,64)),'f4')/255;ALB[m]=(a**2.2).mean((0,1))
S={'ev':[]};COL={'ev':[]};cur='ev'
def Q(p,mat,t=(1,1,1),lm=1,uv=None,den=1):   # p: 4 köşe, dıştan bakınca saat yönü tersi
    p=np.array(p,'f8');n=np.cross(p[1]-p[0],p[3]-p[0]);L=np.linalg.norm(n)
    if L<1e-7: return
    n/=L;s=UVS[mat]
    if uv is None:
        ax=np.argmax(abs(n));uv=[(q[2],q[1]) if ax==0 else (q[0],q[2]) if ax==1 else (q[0],q[1]) for q in p];uv=[(a/s,-b/s) if ax!=1 else(a/s,b/s) for a,b in uv]
    S[cur].append(dict(p=p,n=n,m=MAT.index(mat),t=t,uv=np.array(uv),den=den))
def box(x0,y0,z0,x1,y1,z1,mat,t=(1,1,1),skip='',den=1):
    F={'+y':[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],'-y':[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],'+z':[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],'-z':[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],'+x':[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],'-x':[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)]}
    for k,p in F.items():
        if k not in skip.split(): Q(p,mat,t,den=den)
YESIL=(.30,.42,.36);KREM=(.93,.86,.70);CIZGI=(.10,.09,.08);SUP=(.35,.30,.26)
KAG=dict(oyun=(.92,.36,.28),kutup=(.42,.62,.44),bebek=(.55,.58,.60),muze=(.36,.54,.62),kor=(.85,.62,.34))
def seri(stil):
    if stil in KAG: return [(0,.13,'ahsap',(.42,.28,.2)),(.13,1.05,'lambri',(.85,.60,.44)),(1.05,1.11,'ahsap',(.42,.28,.2)),(1.11,2.86,'kagit',KAG[stil]),(2.86,9,'ahsap',(.42,.28,.2))]
    if stil=='fayans': return [(0,1.6,'fayans',(.72,.80,.74)),(1.6,9,'duvar2',(.80,.76,.62))]
    if stil=='kiler': return [(0,9,'tas',(.62,.58,.54))]
    return [(0,9,stil,(1,1,1))]
def wall(ax,c,a0,a1,f,stil='hol',holes=(),y0=0,y1=C,col=1):
    # ax 'x': z=c düzlemi, x boyunca; f yüzün baktığı yön (+1/-1)
    B=seri(stil)
    xs=sorted({a0,a1,*[h[0] for h in holes],*[h[1] for h in holes]});ys=sorted({y0,y1,*[h[2] for h in holes],*[h[3] for h in holes],*[b[0]+(0 if y0>=0 else 0) for b in B if y0<b[0]<y1]})
    for i in range(len(xs)-1):
        for j in range(len(ys)-1):
            mx=(xs[i]+xs[i+1])/2;my=(ys[j]+ys[j+1])/2
            if any(h[0]<mx<h[1] and h[2]<my<h[3] for h in holes) or not(a0<mx<a1): continue
            _,_,m,t=next(b for b in B if b[0]<=max(my,0)<b[1]);A0,A1,Y0,Y1=xs[i],xs[i+1],ys[j],ys[j+1]
            if ax=='x': p=[(A0,Y0,c),(A1,Y0,c),(A1,Y1,c),(A0,Y1,c)] if f>0 else [(A1,Y0,c),(A0,Y0,c),(A0,Y1,c),(A1,Y1,c)]
            else: p=[(c,Y0,A1),(c,Y0,A0),(c,Y1,A0),(c,Y1,A1)] if f>0 else [(c,Y0,A0),(c,Y0,A1),(c,Y1,A1),(c,Y1,A0)]
            Q(p,m,t)
    if col:
        s=a0
        for h in sorted([h for h in holes if h[2]<=.1]): kol(ax,c,s,h[0],f);s=h[1]
        kol(ax,c,s,a1,f)
def kol(ax,c,a,b,f):
    if b-a<.02: return
    COL[cur].append([a,c-(.2 if f>0 else 0),b,c+(0 if f>0 else .2)] if ax=='x' else [c-(.2 if f>0 else 0),a,c+(0 if f>0 else .2),b])
def rect(x0,z0,x1,z1,y,mat,t=(1,1,1),up=1,den=1): Q([(x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0)] if up else [(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)],mat,t,den=den)
def kasa(ax,c0,c1,a,b,h,t=(.42,.30,.22),k=.07):   # kapı/pencere kasası: duvarın içinden geçer
    e=.015
    for (u0,u1,v0,v1) in((a,a+k,0,h),(b-k,b,0,h),(a+k,b-k,h-k,h)):
        if ax=='x': box(u0,v0,c0-e,u1,v1,c1+e,'ahsap',t)
        else: box(c0-e,v0,u0,c1+e,v1,u1,'ahsap',t)
# ---------- KONAK
def oda(x0,z0,x1,z1,zm,t,stil,W,tt=(.62,.56,.46),tm='tavan'):
    rect(x0,z0,x1,z1,0,zm,t);rect(x0,z0,x1,z1,C,tm,tt,0)
    wall('x',z0,x0,x1,1,stil,W.get('-z',()));wall('x',z1,x0,x1,-1,stil,W.get('+z',()));wall('z',x0,z0,z1,1,stil,W.get('-x',()));wall('z',x1,z0,z1,-1,stil,W.get('+x',()))
K=2.2
kOK=(-.6,.6,0,K);kOL=(1.0,2.0,0,K);kLK=(6,7,0,K);kBK=(-7,-6,0,K);kMK=(-6.6,-5.6,0,K);kKK=(-1.4,-.4,0,K);kZK=(4.6,5.6,0,K);kKZ=(-8.4,-7.5,0,K);kKM=(-7.2,-6.3,0,K)
P1=(-2.75,-1.55,.9,2.5);P2=(1.55,2.75,.9,2.5);PL=(-.8,.8,.9,2.5);PM=(-8.0,-6.8,1.15,2.4);PZ=(-8.0,-6.6,.9,2.5);PK=(-4.85,-3.95,1.0,2.4)
oda(-3.8,-3.4,3.8,3.4,'parke',(.72,.52,.40),'oyun',{'-z':[kOK],'+x':[kOL],'-x':[kOL],'+z':[P1,P2]},(.40,.26,.18),'lambri')
oda(-9,-5.2,9,-3.6,'parke',(.62,.46,.36),'kor',{'+z':[kOK,kLK,kBK],'-z':[kMK,kKK,kZK],'-x':[PK],'+x':[PK]})
oda(4.0,-3.4,9,3.4,'parke',(.70,.50,.38),'kutup',{'-x':[kOL],'-z':[kLK],'+x':[PL]})
oda(-9,-3.4,-4.0,3.4,'tozlu',(.80,.70,.60),'bebek',{'+x':[kOL],'-z':[kBK],'-x':[PL]})
oda(-9,-9.4,-3.2,-5.4,'mutfakz',(.70,.66,.58),'fayans',{'+z':[kMK],'+x':[kKM],'-x':[PM]})
oda(-3.0,-9.4,1.2,-5.4,'tozlu',(.52,.45,.40),'kiler',{'+z':[kKK],'-x':[kKM],'+x':[kKZ]},(.40,.32,.26),'tozlu')
oda(1.4,-9.4,9,-5.4,'parke',(.60,.45,.36),'muze',{'+z':[kZK],'-x':[kKZ],'+x':[PZ]})
for c0,c1,h in((-3.6,-3.4,kOK),(-3.6,-3.4,kLK),(-3.6,-3.4,kBK),(-5.4,-5.2,kMK),(-5.4,-5.2,kKK),(-5.4,-5.2,kZK)): kasa('x',c0,c1,h[0],h[1],K,(.45,.30,.21),.09)
for c0,c1,h in((3.8,4.0,kOL),(-4.0,-3.8,kOL),(-3.2,-3.0,kKM),(1.2,1.4,kKZ)): kasa('z',c0,c1,h[0],h[1],K,(.45,.30,.21),.09)
PEN=[]
def pencere(ax,c,s,h):   # s: duvarın dışına doğru yön
    a,b,y0,y1=h;T_=(.40,.27,.19);u=sorted((c-.05*s,c+.18*s));v=sorted((c+.02*s,c+.10*s));bx=(lambda p,q,r,t,w:box(p,r,w[0],q,t,w[1],'ahsap',T_)) if ax=='x' else (lambda p,q,r,t,w:box(w[0],r,p,w[1],t,q,'ahsap',T_))
    bx(a-.07,b+.07,y0-.05,y0+.03,u);bx(a-.07,b+.07,y1-.03,y1+.05,u);bx(a-.07,a+.03,y0,y1,u);bx(b-.03,b+.07,y0,y1,u);m=(a+b)/2;bx(m-.025,m+.025,y0,y1,v);bx(a,b,y0+(y1-y0)*.62-.02,y0+(y1-y0)*.62+.02,v)
    PEN.append([ax,c+.14*s,s,m,(y0+y1)/2,b-a,y1-y0])
pencere('x',3.4,1,P1);pencere('x',3.4,1,P2);pencere('z',9,1,PL);pencere('z',-9,-1,PL);pencere('z',-9,-1,PM);pencere('z',9,1,PZ);pencere('z',-9,-1,PK);pencere('z',9,1,PK)
# tavan kirişleri
for x in(-2.5,0,2.5): box(x-.09,C-.16,-3.4,x+.09,C,3.4,'ahsap',(.40,.27,.19),'+y -z +z')
# şömine
box(-1.0,0,2.95,-.62,1.18,3.4,'tugla',(.62,.42,.34),'-y +z');box(.62,0,2.95,1.0,1.18,3.4,'tugla',(.62,.42,.34),'-y +z');box(-.62,.86,2.95,.62,1.18,3.4,'tugla',(.62,.42,.34),'+z +y -x +x');box(-1.14,1.18,2.86,1.14,1.26,3.4,'ahsap',(.42,.28,.2),'+z')
box(-.62,0,3.32,.62,.86,3.4,'tugla',(.16,.12,.10),'+z -x +x +y -y');box(-.62,0,2.95,.62,.03,3.32,'tas',(.3,.28,.26),'-y');box(-.8,1.26,3.08,.8,C,3.4,'kagit',KAG['oyun'],'+y -y +z');COL['ev'].append([-1.05,2.9,1.05,3.4])
# halılar
def hali(x0,z0,x1,z1,t): Q([(x0,.012,z1),(x1,.012,z1),(x1,.012,z0),(x0,.012,z0)],'iran',t,uv=[(0,1),(1,1),(1,0),(0,0)])
hali(-2.3,-1.9,2.3,1.9,(1,1,1));hali(5.0,-1.4,8.0,1.0,(.8,.95,.8));hali(-8.0,-1.5,-5.4,.6,(.75,.8,1));hali(2.6,-8.4,7.6,-6.4,(.9,.9,.95));hali(-4.6,-4.8,-1.6,-4.0,(1,.9,.8));hali(1.6,-4.8,4.6,-4.0,(1,.9,.8))
# mutfak tezgâhı
box(-9,0,-9.4,-5.2,.88,-8.78,'lambri',(.7,.6,.5),'-y -z -x');box(-9,.88,-9.4,-5.16,.92,-8.75,'merdiven',(.8,.8,.76),'-z -x');COL['ev'].append([-9,-9.4,-5.15,-8.75]);box(-9,1.6,-9.4,-6.4,2.3,-9.05,'lambri',(.7,.6,.5),'-z -x')
# ---------- YERLEŞİM
Y=[]
def cx(m,x,y,z,ry,s=1,k='sabit',id=None,rx=0,c=0): Y.append(dict(m=m,x=x,y=y,z=z,ry=ry,s=s,k=k,id=id,rx=rx,c=c))
SAND=[(0,1.42),(1.42,0),(0,-1.42),(-1.42,0)]
cx('masaU',0,0,0,0);COL['ev'].append([-.70,-.70,.70,.70]);cx('avizeU',0,1.92,0,0)
for i,(x,z) in enumerate(SAND): cx('sandalye',x,0,z,[180,-90,0,90][i],.66,k='sandalye',id='s%d'%i)
D=cx
D('duvarsaati',-3.4,0,-2.85,45,.95,c=.35);D('dolap',2.5,0,-3.02,0,.85,c=-1);D('konsol',-3.5,0,-.6,90,.9,c=-1);D('bust',-3.5,.86,-.6,90,1);D('koltuk',3.0,0,-.9,-70,1,c=.45);D('bitki',3.35,0,2.95,0,.95,c=.28);D('bitki',-3.35,0,2.95,90,.9,c=.28);D('boga',0,1.72,2.98,180,1.9);D('saat',.0,1.26,3.1,180,1);D('samdan',-.8,1.26,3.1,0,1);D('samdan',.8,1.26,3.1,0,1)
D('cerceve2',-3.78,1.95,-.6,90,1.1);D('cerceve3',-3.78,1.9,.4,90,.9);D('cerceve6',3.78,1.95,-.3,-90,1.2);D('cerceve1',-1.6,1.95,-3.38,0,1.1);D('cerceve5',1.35,1.95,-3.38,0,1);D('kitap',-3.45,.86,-.2,60,.8)
D('kitaplik',4.35,0,-2.3,90,1,c=-1);D('kitaplik',4.35,0,-1.1,90,1,c=-1);D('kitaplik',8.72,0,-2.3,-90,1,c=-1);D('kitaplik',8.72,0,2.2,-90,1,c=-1);D('kitaplik',5.4,0,3.12,180,1,c=-1);D('kitaplik',7.6,0,3.12,180,1,c=-1);D('koltuk',7.6,0,.6,-140,1,c=.45);D('yesilk',5.6,0,-.9,40,1,c=.4);D('sehpa',6.6,0,-.2,20,.8,c=-1);D('satranc',6.6,.42,-.2,20,.9);D('gazlamba',6.95,.42,-.45,0,1);D('puf',7.3,0,1.5,0,1,c=.35);D('cerceve3',6.5,1.9,3.38,180,1);D('tahta',4.7,0,.35,70,1,c=.35)
D('divan',-7.6,0,2.75,180,1,c=-1);D('sallanan',-5.2,0,-.5,-40,1,c=.42,id='sallanan',k='sabit');D('cuce',-4.4,0,2.85,-130,1);D('ordek',-6.4,0,.2,30,1);D('kedi',-8.5,.0,-.95,60,1.2);D('tekerlekli',-8.2,0,-2.4,40,1,c=.5);D('dolapc',-4.38,0,-1.4,-90,1,c=-1);D('at',-7.5,0,1.0,-60,3.4,c=.3);D('sandik',-6.2,0,3.05,180,1,c=-1);D('ayna',-5.0,1.6,3.38,180,1.5);D('cikrik',-5.0,0,-2.7,-30,1,c=.4);D('beyztop',-7.0,0,-.7,0,1);D('ukulele',-8.75,0.05,1.2,90,1,rx=-12);D('fener2',-4.5,0,.6,0,1)
D('ocak',-4.6,0,-9.05,0,1,c=-1);D('yemekmasa',-6.6,0,-7.1,0,.75,c=-1);D('iskemle',-7.5,0,-6.3,0,1,c=.2);D('iskemle',-5.7,0,-6.2,30,1,c=.2);D('sise',-6.8,.66,-7.2,0,1);D('kadeh',-6.2,.66,-7.0,40,1);D('dolap2',-8.65,0,-6.0,90,1,c=-1);D('ketil',-5.6,.92,-9.1,160,1);D('testi',-8.4,.92,-9.1,0,1);D('cay',-7.2,.92,-9.05,0,1);D('fici',-3.75,0,-5.95,0,.9,c=.38);D('kase',-6.55,.66,-6.8,0,1);D('nar',-6.55,.70,-6.8,0,1)
D('fici',.6,0,-8.9,0,1,c=.42);D('fici',-.3,0,-9.0,90,1,c=.42);D('sandikk',-2.5,0,-9.0,12,1,c=.4);D('koli',-2.45,0,-8.2,30,1,c=.32);D('soba',-2.45,0,-5.95,90,1,c=.4);D('merdivenm',.85,0,-6.3,-90,1.4,c=.35);D('kova',-1.0,0,-9.0,0,1,c=.2);D('copposet',.7,0,-5.8,0,1,c=.3);D('supurge',-1.8,0,-9.2,0,1);D('fare',-.2,0,-6.9,70,1)
D('gotik',2.1,0,-8.9,30,1,c=.35);D('bust',4.4,0,-9.0,0,1.9,c=.35);D('gemi',6.3,.83,-9.1,0,.042);D('konsol',6.4,0,-9.1,0,.95,c=-1);D('paravan',8.2,0,-5.9,200,1,c=-1);D('ayna',2.6,1.6,-5.42,180,1.6);D('duvarsaati',8.6,0,-9.0,-45,.95,c=.35);D('cerceve2',3.3,1.9,-9.38,0,1.2);D('cerceve6',5.3,1.95,-9.38,0,1.2);D('aslan',7.5,1.7,-9.27,0,1.5);D('daktilo',3.6,0.0,-5.9,170,1,c=.3);D('mikroskop',6.95,.72,-9.05,0,1);D('dolap3',8.65,0,-7.4+2.0-1.1,-90,.9,c=-1)
D('kadinM',3.0,0,-7.3,120,1,k='manken',id='mk0');D('adamM',6.9,0,-7.6,-60,1,k='manken',id='mk1');D('kadinM',-8.3,0,.2,80,1,k='manken',id='mk2')
D('konsol',-3.0,0,-5.0,0,.8,c=-1);D('gazlamba',-3.0,.76,-5.0,0,1);D('vazo2',2.6,0,-5.0,0,1.2,c=.2);D('valiz',7.9,0,-5.0,0,1,c=.3);D('ayakkabi',1.1,0,-3.72,180,.8);D('cerceve1',-4.6,1.9,-3.62,180,1.1);D('cerceve2',3.2,1.9,-3.62,180,1);D('cerceve5',-1.8,1.95,-3.62,180,1);D('cerceve3',7.2,1.9,-5.18,0,1);D('telefon2',2.0,1.6,-3.66,180,1);D('sandalye',-8.4,0,-4.95+.35,60,.62,c=.25);D('bitki',8.6,0,-4.0,0,.9,c=.25);D('cerceve6',.6,1.9,-5.18,0,1)
# masa nesneleri (hafıza oyunu) ve masa topu
NES=['koseat','pusula','mercek','kadeh','fil','kedi','ordek','kamera','nar','beyztop','saat','durbun','kandil','vazo','elma','calar']
for n in NES: cx(n,.28,.775+{'koseat':.06,'beyztop':.06,'durbun':.03}.get(n,0),.22,20,{'kedi':.62,'vazo':.34,'fil':1.6,'saat':.6,'kamera':.9,'ordek':.42,'koseat':1.9,'pusula':1.5,'kadeh':.5,'kandil':.55,'beyztop':1.5,'elma':1.3,'nar':1.1,'mercek':.85,'calar':1.1}.get(n,1),k='nesne',id=n)
cx('namlu',0,.952,0,0,1,k='top',id='namlu');cx('kundak',0,.775,0,0,1,k='top',id='kundak')
cx('kutuU',0,.775,0,0,k='kutu',id='kutu')
json.dump(Y,open('/tmp/kk/y.json','w'))
# ---------- MODELLER
MOD={}
for f in os.listdir('/tmp/kk/mod'):
    z=np.load('/tmp/kk/mod/'+f);n=f[:-4];MOD[n]=dict(P=z['P'],N=z['N'],U=z['U'],mats=[[f'm/{n}_{a}',int(b),int(c)] for a,b,c in z['mats']],alb=z['alb'].tolist())
def birles(ad,parts):
    P=[];N=[];U=[]
    for m,x,y,z,ry,s in parts:
        c,q=math.cos(math.radians(ry)),math.sin(math.radians(ry));R=np.array([[c,0,q],[0,1,0],[-q,0,c]]);P.append(m['P']@R.T*s+(x,y,z));N.append(m['N']@R.T);U.append(m['U'])
    m=parts[0][0];k=len(m['mats']);out=dict(P=[],N=[],U=[],mats=[],alb=m['alb']);o=0
    for t,(tx,cnt,al) in enumerate(m['mats']):
        for i in range(len(P)): 
            for a,b in(('P',P),('N',N),('U',U)): out[a].append(b[i][o*3:(o+cnt)*3])
        out['mats'].append([tx,cnt*len(P),al]);o+=cnt
    for a in 'PNU': out[a]=np.concatenate(out[a])
    MOD[ad]=out
def kutular(L):
    P=[];N=[];U=[];T=[]
    for (x0,y0,z0,x1,y1,z1,mt,sk) in L:
        for ax in range(3):
            for sg in(-1,1):
                if ('xyz'[ax]+('+' if sg>0 else '-')) in sk: continue
                lo=[x0,y0,z0];hi=[x1,y1,z1];a,b=[(1,2),(2,0),(0,1)][ax];na=max(1,int((hi[a]-lo[a])/.22));nb=max(1,int((hi[b]-lo[b])/.22))
                for i in range(na):
                    for j in range(nb):
                        def pt(u,v):
                            p=[0,0,0];p[ax]=hi[ax] if sg>0 else lo[ax];p[a]=lo[a]+(hi[a]-lo[a])*u/na;p[b]=lo[b]+(hi[b]-lo[b])*v/nb;return p
                        q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];q=q if sg>0 else q[::-1];n=[0,0,0];n[ax]=sg
                        for k in(0,1,2,0,2,3):
                            P.append(q[k]);N.append(n);r=q[k];U.append([(r[2] if ax==0 else r[0])*.9+.13*mt,(-r[1] if ax!=1 else r[2])*.9])
                        T+= [mt,mt]
    return np.array(P,'f4'),np.array(N,'f4'),np.array(U,'f4'),np.array(T)
def kutumodel(ad,L,mats,alb):
    P,N,U,T=kutular(L);od=np.argsort(T,kind='stable');g=lambda a,w:a.reshape(-1,3,w)[od].reshape(-1,w);MOD[ad]=dict(P=g(P,3),N=g(N,3),U=g(U,2),mats=[[m,int((T==i).sum()),0] for i,m in enumerate(mats)],alb=alb)
W=.86
def torna(ad,prof,mats,alb,n=40):   # döndürme gövdesi: [(r,y,mat)]
    P=[];N=[];U=[];T=[]
    for (r0,y0,_),(r1,y1,m) in zip(prof,prof[1:]):
        L=math.hypot(r1-r0,y1-y0);nr,ny=-(y1-y0)/L,(r1-r0)/L;ks=max(1,int(L/.09))
        for k in range(ks):
            ra,rb=[r0+(r1-r0)*q for q in(k/ks,(k+1)/ks)];ya,yb=[y0+(y1-y0)*q for q in(k/ks,(k+1)/ks)]
            for i in range(n):
                a,b=2*math.pi*i/n,2*math.pi*(i+1)/n;pt=lambda r,y,t:(r*math.cos(t),y,r*math.sin(t));nm=lambda t:(nr*math.cos(t),ny,nr*math.sin(t));uv=(lambda r,y,t:(r*math.cos(t)*1.2,r*math.sin(t)*1.2)) if abs(ny)>.7 else (lambda r,y,t:(t*r*.9,y*1.1))
                q=[(ra,ya,a),(rb,yb,a),(rb,yb,b),(ra,ya,b)]
                for w in(0,1,2,0,2,3): P.append(pt(*q[w]));N.append(nm(q[w][2]));U.append(uv(*q[w]))
                T+=[m,m]
    P,N,U,T=np.array(P,'f4'),np.array(N,'f4'),np.array(U,'f4'),np.array(T);k=np.linalg.norm(np.cross(P.reshape(-1,3,3)[:,1]-P.reshape(-1,3,3)[:,0],P.reshape(-1,3,3)[:,2]-P.reshape(-1,3,3)[:,0]),axis=1)>1e-8
    f=lambda a,w:a.reshape(-1,3,w)[k];P,N,U,T=f(P,3),f(N,3),f(U,2),T[k]
    # sarım yönü normale uysun
    c=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);bad=(c*N.mean(1)).sum(1)<0
    for a in(P,N,U): a[bad]=a[bad][:,::-1]
    o=np.argsort(T,kind='stable');MOD[ad]=dict(P=P[o].reshape(-1,3),N=N[o].reshape(-1,3),U=U[o].reshape(-1,2),mats=[[m,int((T==i).sum()),0] for i,m in enumerate(mats)],alb=alb)
torna('masaU',[(0,.775,0),(.80,.775,0),(.82,.79,1),(.93,.79,1),(.96,.77,1),(.95,.73,1),(.90,.70,1),(.30,.68,1),(.14,.60,1),(.10,.45,1),(.15,.30,1),(.11,.20,1),(.34,.10,1),(.42,.05,1),(.42,0,1)],['#kece','#ahsap'],[.06,.10])
torna('avizeU',[(.05,.34,0),(.09,.33,0),(.40,.04,0),(.41,.0,0),(.385,.0,1),(.08,.30,1),(0,.31,1)],['#yesilcam','#beyaz'],[.10,.7],32)
kutumodel('kutuU',[(-.34,0,-.34,.34,.17,.34,0,'y-'),(-.36,.17,-.36,.36,.20,.36,1,''),(-.33,.20,-.33,-.29,.52,-.29,2,''),(.29,.20,-.33,.33,.52,-.29,2,''),(-.33,.20,.29,-.29,.52,.33,2,''),(.29,.20,.29,.33,.52,.33,2,'')],['#ahsap','#demir','#pirinc'],[.10,.12,.35])
torna('namlu',[(0, 0.16, 1), (0.03, 0.16, 1), (0.034, 0.295, 1), (0.06, 0.29, 1), (0.06, 0.27, 0), (0.052, 0.245, 0), (0.046, 0.24, 0), (0.054, 0.05, 0), (0.064, 0.045, 0), (0.064, 0.025, 0), (0.058, 0.02, 0), (0.06, -0.05, 0), (0.066, -0.06, 0), (0.066, -0.1, 0), (0.058, -0.115, 0), (0.018, -0.13, 0), (0.034, -0.145, 0), (0.03, -0.165, 0), (0.0, -0.17, 0)],['#pirinc','#siyah'],[.35,.02],28)
_m=MOD['namlu'];_m['P']=np.stack([_m['P'][:,0],_m['P'][:,2],_m['P'][:,1]],1)*1.15;_m['N']=np.stack([_m['N'][:,0],_m['N'][:,2],_m['N'][:,1]],1);_m['P']=_m['P'].reshape(-1,3,3)[:,::-1].reshape(-1,3).copy();_m['N']=_m['N'].reshape(-1,3,3)[:,::-1].reshape(-1,3).copy();_m['U']=_m['U'].reshape(-1,3,2)[:,::-1].reshape(-1,2).copy()
torna('kundak',[(0,.05,0),(.13,.05,0),(.15,.04,0),(.15,.012,0),(.17,.008,1),(.17,0,1)],['#ahsap','#pirinc'],[.1,.35],32)
_a=MOD['kundak'];kutumodel('_y',[(-.105,.05,-.10,-.080,.19,.07,0,'y-'),(.080,.05,-.10,.105,.19,.07,0,'y-'),(-.12,.165,-.012,.12,.189,.012,1,'')],['#ahsap','#pirinc'],[.1,.35]);_b=MOD['_y']
def _bir(A,B):
    o=dict(P=[],N=[],U=[],mats=[],alb=A['alb']);i=j=0
    for (m,c,_),(m2,c2,_) in zip(A['mats'],B['mats']):
        for q in 'PNU': o[q]+=[A[q][i*3:(i+c)*3],B[q][j*3:(j+c2)*3]]
        i+=c;j+=c2;o['mats'].append([m,c+c2,0])
    for q in 'PNU': o[q]=np.concatenate(o[q])
    return o
MOD['kundak']=_bir(_a,_b)
HJ=json.load(open(OUT+'kar/hareket.json'));HB=np.frombuffer(open(OUT+'kar/hareket.bin','rb').read(),'<i2');PAR=HJ['p'];off={};o=0
for n,c,_ in HJ['c']: off[n]=(o,c);o+=c*23*4+c*3
def qm(q):
    x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def poz(id,clip,fr,ek={}):
    J=json.load(open(OUT+f'kar/{id}.json'));b=open(OUT+f'kar/{id}.bin','rb').read();nv,ni=J['nv'],J['ni'];v=np.frombuffer(b[:nv*22],np.dtype([('p','<i2',3),('n','i1',3),('_','u1'),('u','<u2',2),('b','u1',4),('w','u1',4)]));ix=np.frombuffer(b[nv*22:],'<u2')
    o,c=off[clip];Qn=HB[o+fr*92:o+fr*92+92].reshape(23,4)/32767.;pp=HB[o+c*92+fr*3:][:3]/8000.;R=np.array(J['rest']);D=[];pos=[]
    ph=R[0][5]/.895
    for i in range(23):
        d=qm(Qn[i])@qm(R[i][:4]).T
        if i in ek: d=ek[i]@d
        D.append(d);pos.append(pp*[1,ph,1] if i==0 else pos[PAR[i]]+D[PAR[i]]@(R[i][4:]-R[PAR[i]][4:]))
    p=v['p']/8000.;n=v['n']/127.;w=v['w']/255.;P=np.zeros((nv,3));N=np.zeros((nv,3))
    for k in range(4):
        B=v['b'][:,k];DD=np.array(D)[B];P+=w[:,k:k+1]*(np.einsum('nij,nj->ni',DD,p-R[B,4:])+np.array(pos)[B]);N+=w[:,k:k+1]*np.einsum('nij,nj->ni',DD,n)
    P[:,1]-=P[:,1].min();return dict(P=P[ix].astype('f4'),N=N[ix].astype('f4'),U=(v['u']/65535.)[ix].astype('f4'),mats=[[f'kar/{id}',ni//3,1]],alb=[.12])
rx=lambda a:qm(np.array([math.sin(a/2),0,0,math.cos(a/2)]))
MOD['kadinM']=poz('f09','bosta',10,{5:rx(.55),4:rx(.25)});MOD['adamM']=poz('m03','bosta',30,{5:rx(.5),4:rx(.25)})
# ---------- ÜÇGENLER, IŞIKLAR, NOKTALAR
def inst(y):
    m=MOD[y['m']];a=math.radians(y['ry']);c,s=math.cos(a),math.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);b=math.radians(y['rx']);R=R@np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]);return m['P']@R.T*y['s']+(y['x'],y['y'],y['z']),m['N']@R.T
TR=[];sets={};gorun=['sabit']
def tri(P,alb,st,ys=(0,)):
    P=P.reshape(-1,9)
    for dy in ys: X=P+np.tile([0,dy,0],3);TR.append(np.concatenate([X,np.full((len(X),1),alb) if np.isscalar(alb) else alb[:,None],np.full((len(X),1),st)],1))
for g in('ev',):
    for q in S[g]:
        p=q['p'];a=float((ALB[MAT[q['m']]]*np.array(q['t'])**1.6).mean());tri(np.array([p[0],p[1],p[2],p[0],p[2],p[3]]),min(.85,a),0,(0,))
PT=[];ns=1
for y in Y:
    P,N=inst(y);m=MOD[y['m']]
    if y['k'] in gorun: st=0
    else: st=100+ns;ns+=1
    y['st']=st;al=np.repeat(np.array(m['alb']),[c for _,c,_ in m['mats']]);tri(P,al.astype('f8')*.9,st)
    key=np.round(np.concatenate([m['P'],m['N']*.2],1),3);u,ui,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);y['_i']=(sum(len(a) for a in PT),len(ui),inv.ravel());nn=N[ui]/np.maximum(1e-6,np.linalg.norm(N[ui],axis=1,keepdims=True));PT.append(np.concatenate([P[ui]+nn*.012,nn,np.full((len(ui),1),st)],1))
nprop=sum(len(a) for a in PT)
SZ=1024;PAD=1
def paket(d):
    R=[]
    for g in('ev',):
        for q in S[g]:
            p=q['p'];w=np.linalg.norm(p[1]-p[0]);h=np.linalg.norm(p[3]-p[0]);e=d*q['den'];R.append([q,max(2,int(math.ceil(w*e))),max(2,int(math.ceil(h*e)))])
    x=y=0;rh=0
    for r in sorted(R,key=lambda r:-r[2]):
        W2,H2=r[1]+2*PAD,r[2]+2*PAD
        if x+W2>SZ: x=0;y+=rh;rh=0
        if y+H2>SZ or W2>SZ: return None
        r+= [x,y];x+=W2;rh=max(rh,H2)
    return R
d=60
while not(R:=paket(d)): d*=.97
print('lm yoğunluk',round(d,1),'teksel/m, prop noktası',nprop)
for q,w,h,x,y in R:
    p=q['p'];i,j=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);X=p[0]+(p[1]-p[0])*i[...,None]+(p[3]-p[0])*j[...,None];X=X+q['n']*.004;PT.append(np.concatenate([X.reshape(-1,3),np.tile([*q['n'],0],(w*h,1))],1));q['lm']=(x+PAD,y+PAD,w,h)
L=[[0,0,0,1.98,0,0,0,0,0,0,0,4.6,.07],[0,0,0,.38,3.12,0,0,0,0,0,0,1.15,.12]]
for ax,c,s,m,yy,w,h in PEN:
    c-=s*.16*0;L.append([1,1,m,yy,c,w/2,0,0,0,h/2,0,1.0,0] if ax=='x' else [1,1,c,yy,m,0,0,w/2,0,h/2,0,1.0,0])
LAMBA=[(6.6,2.45,-.2,2.0),(-6.4,2.45,-.2,1.5),(-6.2,2.5,-7.2,2.0),(-.9,2.5,-7.4,1.1),(5.0,2.5,-7.4,2.0),(-5.2,2.55,-4.4,.8),(0,2.55,-4.4,.8),(5.2,2.55,-4.4,.8)]
for x,y,z,i in LAMBA: L.append([0,2,x,y,z,0,0,0,0,0,0,i,.09])
TR=np.concatenate(TR).astype('<f4');PT=np.concatenate(PT).astype('<f4')
with open('/tmp/kk/in.bin','wb') as f: f.write(np.int32(len(TR)).tobytes()+TR.tobytes()+np.int32(len(L)).tobytes()+np.array(L,'<f4').tobytes()+np.int32(len(PT)).tobytes()+PT.tobytes())
import time;t0=time.time();subprocess.run(['./iz2','/tmp/kk/in.bin','/tmp/kk/out.bin',str(SPP)],check=True);print('pişirme sn',round(time.time()-t0))
O=np.frombuffer(open('/tmp/kk/out.bin','rb').read(),'<f4').reshape(-1,3);SC=[np.percentile(O[:,g][O[:,g]>1e-4],99.3) for g in range(3)];print('ölçek',SC)
enc=lambda a:np.clip(np.sqrt(np.maximum(a,0)/np.array(SC))*255+.5,0,255).astype('u1')
LM=np.zeros((SZ,SZ,3),'u1');o=nprop
from scipy.ndimage import gaussian_filter
for q,w,h,x,y in R:
    a=O[o:o+w*h].reshape(h,w,3);o+=w*h
    a=np.stack([gaussian_filter(a[...,g],.8 if SPP>60 else 1.2,mode='nearest') for g in range(3)],-1);LM[y:y+h+2,x:x+w+2]=enc(np.pad(a,((1,1),(1,1),(0,0)),'edge'))
Image.fromarray(LM).save(OUT+'isik.webp',quality=94,method=4);Image.fromarray(LM).save('/tmp/kk/isik.png')
# ---------- ÇIKTI
bin=bytearray();meta={'mat':MAT,'sc':[float(x) for x in SC],'sabit':{},'model':{},'yer':[],'kol':COL['ev'],'pen':PEN,'lamba':LAMBA}
def ekle(a):
    while len(bin)%4: bin.append(0)
    o=len(bin);bin.extend(a.tobytes());return o
for g in('ev',):
    q=sorted(S[g],key=lambda q:q['m']);n=len(q);v=np.zeros(n*4,np.dtype([('p','<f4',3),('n','i1',4),('u','<f4',2),('l','<u2',2),('t','u1',4)]));gr=[]
    for i,a in enumerate(q):
        x,y,w,h=a['lm'];v['p'][4*i:4*i+4]=a['p'];v['n'][4*i:4*i+4,:3]=np.round(a['n']*127);v['u'][4*i:4*i+4]=a['uv'];v['l'][4*i:4*i+4]=np.round(np.array([(x,y),(x+w,y),(x+w,y+h),(x,y+h)])/SZ*65535);v['t'][4*i:4*i+4,:3]=np.round(np.clip(a['t'],0,1)*np.array(255))
        if gr and gr[-1][0]==a['m']: gr[-1][2]+=6
        else: gr.append([a['m'],i*6,6])
    meta['sabit'][g]=dict(o=ekle(v),n=n*4,gr=gr)
for n in sorted({y['m'] for y in Y}):
    m=MOD[n];key=np.concatenate([np.round(m['P'],4),np.round(m['N'],2),np.round(m['U'],4)],1);u,ui,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();sc=float(abs(m['P']).max())
    v=np.zeros(len(ui),np.dtype([('p','<i2',3),('_','<i2'),('n','i1',4),('u','<f4',2)]));v['p']=np.round(m['P'][ui]/sc*32767);v['n'][:,:3]=np.round(m['N'][ui]*127);v['u']=m['U'][ui]
    meta['model'][n]=dict(o=ekle(v),n=len(ui),sc=sc,io=ekle(inv.astype('<u2')),mats=m['mats']);MOD[n]['_ui']=ui
for y in Y:
    o,c,inv=y.pop('_i');l=enc(O[o:o+c])[inv][MOD[y['m']]['_ui']];y['l']=ekle(np.concatenate([l,np.zeros((len(l),1),'u1')],1));P,_=inst(y);y['bb']=[round(float(v),3) for v in(*P.min(0),*P.max(0))];y.pop('st');meta['yer'].append(y)
open(OUT+'bina.bin','wb').write(bytes(bin));json.dump(meta,open(OUT+'bina.json','w'),separators=(',',':'));print('bina.bin',len(bin)//1024,'KB')
for m in MAT:
    if m in('kece','iran'): continue
    Image.open(f'/home/claude/m/tex/{m}_d.jpg').convert('RGB').resize((512,512),Image.LANCZOS).save(OUT+f'm/_{m}.webp',quality=84);n=np.array(Image.open(f'/home/claude/m/tex/{m}_n.jpg').convert('RGB').resize((512,512),Image.LANCZOS));r=np.array(Image.open(f'/home/claude/m/tex/{m}_r.jpg').convert('L').resize((512,512),Image.LANCZOS));n[...,2]=r;Image.fromarray(n).save(OUT+f'm/_{m}n.webp',quality=86)
subprocess.run(['python3','/home/claude/kk/doku_ek.py'])
