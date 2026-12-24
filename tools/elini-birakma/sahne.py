import numpy as np,json,os,subprocess,sys,math
from PIL import Image
SPP=int(sys.argv[1]) if len(sys.argv)>1 else 24
OUT='/home/claude/k/oyun/';H=3.0;C=2.8
MAT=['zemin','duvar','duvar2','kagit','tavan','parke','ahsap','fayans','metal','hali','merdiven']
UVS=dict(zemin=1.6,duvar=2.2,duvar2=2.2,kagit=.62,tavan=2.5,parke=1.3,ahsap=1.2,fayans=.9,metal=1.,hali=1.,merdiven=1.4)
ALB={}
for m in MAT:
    a=np.array(Image.open(f'/home/claude/m/tex/{m}_d.jpg').convert('RGB').resize((64,64)),'f4')/255;ALB[m]=(a**2.2).mean((0,1))
S={'hol':[],'daire':[]};COL={'hol':[],'daire':[]};cur='hol'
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
def seri(stil):
    if stil=='hol': return [(0,.11,'merdiven',SUP),(.11,1.35,'duvar',YESIL),(1.35,1.385,'duvar',CIZGI),(1.385,9,'duvar2',KREM)]
    if stil=='daire': return [(0,.12,'ahsap',(.8,.7,.6)),(.12,9,'kagit',(.62,.50,.36))]
    if stil=='yatak': return [(0,.12,'ahsap',(.8,.7,.6)),(.12,9,'kagit',(.42,.48,.50))]
    if stil=='fayans': return [(0,1.7,'fayans',(.75,.86,.82)),(1.7,9,'duvar2',(.85,.85,.75))]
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
# ---------- KAT SAHANLIĞI
rect(-7,0,7,2.4,0,'zemin',(.80,.78,.72));rect(-7,0,7,2.4,C,'tavan',(.80,.78,.70),0)
rect(-1.6,-.3,1.6,0,0,'zemin',(.80,.78,.72))
KB=(-4.5,-3.5,0,2.1);KC=(3.5,4.5,0,2.1);AS=(2.35,3.45,0,2.1);DEPO=(-5.3,-4.4,0,2.05)
wall('x',2.4,-7,7,-1,holes=[KB,KC]);wall('x',0,-7,-1.6,1,holes=[DEPO]);wall('x',0,1.6,7,1,holes=[AS])
wall('z',-7,0,2.4,1,holes=[(.7,1.7,1.0,2.25)]);wall('z',7,0,2.4,-1)
for a,b in((KB[0],KB[1]),(KC[0],KC[1])): kasa('x',2.4,2.6,a,b,2.1);COL['hol'].append([a,2.4,b,2.6])
kasa('x',-.2,0,DEPO[0],DEPO[1],2.05,(.35,.33,.30));kasa('x',-.12,.0,AS[0],AS[1],2.1,(.30,.32,.32),.09);COL['hol'].append([AS[0],-.2,AS[1],0])
# asansör kuyusu
for f in(0,): 
    wall('x',-1.7,2.1,3.7,1,'duvar2',col=0);wall('z',2.1,-1.7,-.12,1,'duvar2',col=0);wall('z',3.7,-1.7,-.12,-1,'duvar2',col=0)
# pencere pervazı
for y in(1.0,2.25): box(-7.18,y-.04,.62,-6.94,y+.04,1.78,'ahsap',(.7,.68,.62))
box(-7.16,1.0,.62,-7.0,2.25,.72,'ahsap',(.7,.68,.62));box(-7.16,1.0,1.68,-7.0,2.25,1.78,'ahsap',(.7,.68,.62));box(-7.14,1.0,1.17,-7.06,2.25,1.23,'ahsap',(.7,.68,.62))
# depo
rect(-5.9,-2.4,-3.4,0,0,'merdiven',(.5,.5,.48));rect(-5.9,-2.4,-3.4,0,2.5,'tavan',(.5,.5,.48),0);
wall('x',-2.4,-5.9,-3.4,1,'duvar2',y1=2.5);wall('z',-5.9,-2.4,-.2,1,'duvar2',y1=2.5);wall('z',-3.4,-2.4,-.2,-1,'duvar2',y1=2.5);wall('x',-.2,-5.9,-3.4,-1,'duvar2',holes=[DEPO],y1=2.5,col=0)
# merdiven
wall('z',-1.6,-4.6,0,1,y0=0,y1=C,col=1);wall('z',1.6,-4.6,0,-1,y0=0,y1=C)
for sx,f in((-1.6,1),(1.6,-1)): wall('z',sx,-4.6,0,f,'duvar2',y0=C,y1=H,col=0)
PM=[(-.6,.6,-.75+3,.35+3)]   # sahanlık penceresi (y+1.5 kot)
wall('x',-4.6,-1.6,1.6,1,holes=[(-.6,.6,2.1,2.8)],y1=C);wall('x',-4.6,-1.6,1.6,1,'duvar2',y0=C,y1=H,col=0)
box(-.68,2.04,-4.7,.68,2.1,-4.55,'ahsap',(.7,.68,.62));
def flight(x0,x1,y0,zd):   # y0'dan 1.5 yukarı; zd=-1: -z yönünde yükselir, +1: +z yönünde
    n=9;r=1.5/n;tr=.3;z0=-.3 if zd<0 else -3.0
    for i in range(n):
        y=y0+r*i;z=z0+zd*tr*i;
        p=[(x0,y,z),(x1,y,z),(x1,y+r,z),(x0,y+r,z)] if zd<0 else [(x1,y,z),(x0,y,z),(x0,y+r,z),(x1,y+r,z)]
        Q(p,'merdiven',(.62,.60,.56));zz=z+zd*tr
        rect(x0,min(z,zz),x1,max(z,zz),y+r,'merdiven',(.72,.70,.66))
        xs=x1 if x0<0 else x0   # iç yan
        q=[(xs,y,zz),(xs,y,z),(xs,y+r,z),(xs,y+r,zz)];
        Q(q if (x0<0)==(zd>0) else q[::-1],'duvar',(.5,.5,.45))
    a=(z0,y0-.16);b=(z0+zd*tr*n,y0+1.5-.16)   # alt yüz
    p=[(x0,a[1],a[0]),(x1,a[1],a[0]),(x1,b[1],b[0]),(x0,b[1],b[0])];Q(p if zd<0 else p[::-1],'tavan',(.8,.78,.7))
flight(.15,1.6,0,-1);flight(-1.6,-.15,1.5,1)       # k→k+1
rect(-1.6,-4.6,1.6,-3.0,1.5,'zemin',(.80,.78,.72));rect(-1.6,-4.6,1.6,-3.0,1.34,'tavan',(.8,.78,.7),0);Q([(-1.6,1.34,-3),(1.6,1.34,-3),(1.6,1.5,-3),(-1.6,1.5,-3)],'merdiven',(.6,.58,.55))
Q([(-1.6,-.16+0,-.3),(1.6,-.16,-.3),(1.6,0,-.3),(-1.6,0,-.3)][::-1],'merdiven',(.6,.58,.55));rect(-1.6,-.3,1.6,0,C,'tavan',(.8,.78,.7),0)
Q([(1.6,C,-.3),(-1.6,C,-.3),(-1.6,H,-.3),(1.6,H,-.3)],'tavan',(.8,.78,.7))
# korkuluk: tırabzan + demirler
DEM=(.10,.10,.11)
def rail(x,y0,zd):
    z0=-.3 if zd<0 else -3.0
    for i in range(0,10):
        z=z0+zd*.3*i;y=y0+1.5*i/9;box(x-.011,y-.02,z-.011,x+.011,y+.88,z+.011,'metal',DEM,'+y -y',den=.4)
    a=(z0-zd*.06,y0+.88);b=(z0+zd*2.76,y0+2.38+.01)
    h=.05;w=.028
    if zd>0: pass
    P=lambda dx,dy,e:(x+dx,e[1]+dy,e[0])
    for (d1,d2) in(((-w,h),(w,h)),((w,0),(-w,0)),((w,h),(w,0)),((-w,0),(-w,h))):
        q=[P(*d1,a),P(*d2,a),P(*d2,b),P(*d1,b)];Q(q if zd<0 else q[::-1],'ahsap',(.38,.2,.13),den=.7)
rail(.13,0,-1);rail(-.13,1.5,1)
# ---------- ANNEANNENİN DAİRESİ
cur='daire'
def oda(x0,z0,x1,z1,zm,t,stil,W,h=C,tt=(.80,.78,.72)):
    rect(x0,z0,x1,z1,0,zm,t);rect(x0,z0,x1,z1,h,'tavan',tt,0)
    wall('x',z0,x0,x1,1,stil,W.get('-z',()),y1=h);wall('x',z1,x0,x1,-1,stil,W.get('+z',()),y1=h);wall('z',x0,z0,z1,1,stil,W.get('-x',()),y1=h);wall('z',x1,z0,z1,-1,stil,W.get('+x',()),y1=h)
KS=(4.2,5.3,0,2.25);KY=(7.9,8.8,0,2.1);KM=(3.6,4.5,0,2.1);KBN=(7.2,8.0,0,2.1)
oda(-4.8,2.6,-3.2,9.0,'parke',(.75,.6,.5),'daire',{'-z':[KB],'+x':[KS,KY],'-x':[KM,KBN]})
oda(-3.0,2.6,2.6,7.2,'parke',(.85,.68,.55),'daire',{'-x':[KS],'+x':[(3.9,5.7,.9,2.3)]})
oda(-3.0,7.4,1.6,10.8,'parke',(.7,.58,.5),'yatak',{'-x':[KY],'+x':[(8.4,9.8,.9,2.2)]})
oda(-8.2,2.6,-5.0,6.2,'fayans',(.55,.52,.45),'fayans',{'+x':[KM],'-x':[(3.6,4.8,1.1,2.2)]})
oda(-7.6,6.4,-5.0,9.0,'fayans',(.42,.48,.48),'fayans',{'+x':[KBN]},h=2.5)
kasa('z',-3.2,-3.0,KS[0],KS[1],2.25);kasa('z',-3.2,-3.0,KY[0],KY[1],2.1);kasa('z',-5.0,-4.8,KM[0],KM[1],2.1);kasa('z',-5.0,-4.8,KBN[0],KBN[1],2.1)
for (x,s,a,b,y0,y1) in((2.6,1,3.9,5.7,.9,2.3),(1.6,1,8.4,9.8,.9,2.2),(-8.2,-1,3.6,4.8,1.1,2.2)):
    X=sorted((x-.05*s,x+.16*s))
    for y in(y0,y1): box(X[0],y-.04,a-.06,X[1],y+.04,b+.06,'ahsap',(.75,.72,.65))
    for z in(a,b,(a+b)/2): box(X[0]+.03,y0,z-.04,X[1]-.03,y1,z+.04,'ahsap',(.75,.72,.65))
rect(-1.9,3.9,1.3,6.3,.012,'hali',(.62,.20,.15));rect(-4.4,3.2,-3.6,7.6,.012,'hali',(.45,.16,.14));rect(-2.2,8.1,.6,9.6,.012,'hali',(.2,.26,.36))
# mutfak tezgâhı, küvet, lavabo
box(-8.2,0,5.55,-5.9,.86,6.2,'ahsap',(.75,.72,.62),'-y +z -x');box(-8.2,.86,5.52,-5.88,.9,6.2,'merdiven',(.8,.8,.78),'+z -x');COL['daire'].append([-8.2,5.5,-5.85,6.2])
box(-8.2,1.5,5.85,-6.6,2.2,6.2,'ahsap',(.8,.77,.66),'+z -x')
bx=(-7.6,6.4,-5.9,7.15);t=(.9,.9,.86);box(bx[0],0,bx[1],bx[2],.55,bx[3],'tavan',t,'+y -y -x -z');COL['daire'].append([-7.6,6.4,-5.85,7.2])
k=.07;rect(bx[0]+k,bx[1]+k,bx[2]-k,bx[3]-k,.16,'tavan',(.8,.8,.72));
for a in((bx[0],bx[1],bx[2],bx[1]+k),(bx[0],bx[3]-k,bx[2],bx[3]),(bx[0],bx[1]+k,bx[0]+k,bx[3]-k),(bx[2]-k,bx[1]+k,bx[2],bx[3]-k)): rect(*a,.55,'tavan',t)
Q([(bx[0]+k,.16,bx[1]+k),(bx[2]-k,.16,bx[1]+k),(bx[2]-k,.55,bx[1]+k),(bx[0]+k,.55,bx[1]+k)],'tavan',t);Q([(bx[2]-k,.16,bx[3]-k),(bx[0]+k,.16,bx[3]-k),(bx[0]+k,.55,bx[3]-k),(bx[2]-k,.55,bx[3]-k)],'tavan',t)
Q([(bx[0]+k,.16,bx[3]-k),(bx[0]+k,.16,bx[1]+k),(bx[0]+k,.55,bx[1]+k),(bx[0]+k,.55,bx[3]-k)],'tavan',t);Q([(bx[2]-k,.16,bx[1]+k),(bx[2]-k,.16,bx[3]-k),(bx[2]-k,.55,bx[3]-k),(bx[2]-k,.55,bx[1]+k)],'tavan',t)
box(-6.5,.72,8.62,-5.9,.86,9.0,'tavan',t,'+z');COL['daire'].append([-6.5,8.6,-5.9,9])
# ---------- YERLEŞİM: [model,x,y,z,ry,ölçek,küme,etiket,rx]
Y=[];cx=lambda *a,**k:Y.append(dict(m=a[0],x=a[1],y=a[2],z=a[3],ry=a[4],s=a[5] if len(a)>5 else 1,k=k.get('k','hol'),id=k.get('id'),rx=k.get('rx',0),rz=k.get('rz',0),c=k.get('c',0)))
# her katta sabit
cx('tupyangin',1.9,0,.2,0);cx('pano',5.55,.95,.0,0,.7);cx('kapi',-4,0,2.44,180,1,k='kapiB');cx('kapi',4,0,2.44,180,1,k='hol');cx('askapi',2.9,0,-.06,0)
# kat dekorları d6..d0
cx('bitki',-6.45,0,.42,20,.9,k='d6',c=.25);cx('ayakkabi',4.95,0,2.18,180,.8,k='d6');cx('koli',6.5,0,.4,12,1,k='d6',c=.3)
cx('ayakkabi',-3.1,0,2.18,180,.8,k='d5');cx('merdivenm',-6.3,0,.2,0,1,k='d5',c=.2);cx('bitki2',2.05,0,2.15,0,1.5,k='d5');cx('kova',6.6,0,.35,0,1,k='d5',c=.2);cx('supurge',6.3,.0,.12,0,1,k='d5')
cx('copposet',-3.0,0,2.1,30,1,k='d4',c=.25);cx('copposet',5.0,0,2.12,200,.85,k='d4',c=.2);cx('dolap2',-6.62,0,.45,90,1,k='d4',c=.4);cx('cerceve3',-2.6,1.65,.02,0,1,k='d4')
cx('konsol',1.0,0,2.1,180,.8,k='d3',c=-1);cx('ayna',1.0,1.65,2.38,180,1.2,k='d3');cx('bitki',6.4,0,.5,70,.95,k='d3',c=.25);cx('ayakkabi',4.95,0,2.18,180,.8,k='d3')
cx('sandalye',-6.55,0,2.0,130,.75,k='d2',c=.25);cx('koli',-2.7,0,2.05,8,1,k='d2',c=.3);cx('koli',-2.75,.42,2.08,-20,.8,k='d2');cx('cerceve5',5.0,1.6,.02,0,1,k='d2');cx('ayakkabi',-3.1,0,2.18,180,.8,k='d2')
cx('dolap2',-6.62,0,.45,90,1,k='d1',c=.4);cx('kova',1.9,0,2.1,0,1,k='d1',c=.2);cx('copposet',6.4,0,.4,0,1.1,k='d1',c=.3);cx('merdivenm',5.6,0,2.2,180,1,k='d1',c=.2)
cx('bitki',-6.4,0,2.0,0,.95,k='d0',c=.25);cx('konsol',5.3,0,.32,0,.8,k='d0',c=-1);cx('kedi',5.1,.76,.3,20,1,k='d0');cx('copposet',-3.0,0,2.1,30,1,k='d0',c=.25)
# depo
cx('dolap2',-5.55,0,-1.6,90,1,k='hol',c=-1);cx('kova',-3.75,0,-2.0,0,1,k='hol',c=.2);cx('copposet',-3.8,0,-1.4,70,.9,k='hol',c=.25);cx('supurge',-4.4,0,-2.25,0,1,k='hol')
# daire
D=lambda *a,**k:cx(*a,**{**dict(k='daire'),**k})
D('kanepe',-.4,0,3.1,0,1.15,c=-1);D('koltuk',1.75,0,6.4,-145,1,c=.45);D('koltuk',-2.3,0,6.4,140,1,c=.45);D('sehpa',-.4,0,4.9,0,.9,c=-1);D('konsol',-.4,0,6.92,180,1.05,c=-1);D('tv',-.4,1.0,6.85,180,1.25)
D('duvarsaati',-2.6,0,3.0,60,.95,c=.3);D('avize',-.2,1.88,4.9,0,1);D('dolap',1.5,0,2.86+.2,0,.85,c=-1);D('cerceve1',-.9,1.75,2.62,0,1);D('cerceve2',-.05,1.8,2.62,0,.9);D('cerceve6',-1.6,1.7,7.18,180,1);D('cerceve3',.85,1.75,7.18,180,1);D('kaset',-.15,.48,4.85,15,1);D('mum',-.75,.48,4.95,30,.45);D('bitki',2.15,0,3.3,0,.9,c=.25)
D('sifoniyer',-4.62+.12,0,6.6,90,.7,c=-1);D('ayna',-4.0,1.65,8.98,180,1.5);D('telefon',-3.22,1.35,3.4,-90,1);D('ayakkabi',-3.5,0,2.85,0,.8)
D('yatak',-.6,0,9.55,180,1,c=-1);D('komodin',.65,0,10.45,180,1,c=.3);D('komodin',-1.85,0,10.45,180,1,c=.3);D('dolap',-2.45,0,8.0+1.6,90,.88,c=-1);D('sandik',-.6,0,8.05,180,.85,c=-1);D('calar',.65,.7,10.4,180,1.2);D('cerceve4',-1.85,.7,10.45,180,1);D('sandalye',1.15,0,7.85,-60,.62,c=.25);D('lamba',.8,.79,10.5,150,.6)
D('ocak',-5.55,0,5.88,180,1,c=-1);D('yemekmasa',-6.9,0,3.7,90,.62,c=.55);D('monoblok',-6.1,0,3.3,-100,1,c=.28);D('monoblok',-7.6,0,4.3,110,1,c=.28);D('ketil',-6.4,.9,5.85,200,1);D('sepet',-7.0,.47,3.7,20,1)
D('kova',-5.4,0,6.8,0,1,c=.2);D('ayna',-6.2,1.55,8.98,180,1)
D('kapi',-3.06,0,8.35,-90,.88,id='kapiY');
# YANLIŞLAR (yalnızca biri görür): h_ sahanlık, f_ daire
A=lambda id,*a,**k:cx(*a,**{**dict(k='yanlis',id=id),**k})
A('tekerlekli','tekerlekli',5.9,0,1.75,200);A('sallanan','sallanan',-6.1,0,1.75,120);A('hsaat','duvarsaati',.55,0,2.18,180);A('heykel','bust',-2.35,0,1.98,150,1.5);A('ayna','ayna',4.95,1.6,.02,0,1.5)
A('ordekler','ordek3',2.35,0,1.95,180);A('htv','tv',6.35,0,1.95,-135,1.2);A('cuce','cuce',-6.6,0,1.9,110,1.15);A('valiz','valiz',-.9,0,2.2,175,1);A('tavansandalye','monoblok',-1.9,2.8,1.2,30,1,rx=180);A('mumlar','mum',-5.7,0,1.95,0,1);A('hkedi','kedi',6.3,0,.55,-70,1.3)
A('kapi13','kapi',6.95,0,1.2,-90,1);A('kadin','kadin',2.1,0,2.02,0,1);A('adam','adam',-6.55,0,.5,-120,1);A('comelen','comelen',6.45,0,1.85,60,1);A('cizmeler','cizme5',0.0,0,2.2,180,1);A('telefon','telefon',1.9,1.35,2.38,180,1);A('radyo','radyo',-1.95,0,2.2,170,1);A('kemer','sandik',2.0,0,2.1,185,.8)
A('fadam','adam',2.15,0,2.95+.45,-45,1);A('fkadin','kadin',-6.9,.0,8.4,200,1);A('fsallanan','sallanan',-2.3,0,4.0+.95,60);A('ftavan','monoblok',-6.6,2.8,4.2,60,1,rx=180);A('fcomelen','comelen',1.1,0,8.0+2.4,-150,1);A('ftekerlekli','tekerlekli',-3.95,0,8.3,180,1);A('fheykel','bust',-1.1+2.9,1.0+0.0,6.9,190,1);A('ftv','tv2',-7.5,.9,5.85,180,.9);A('fmum','mum',-6.9,.55-.38,6.78,0,.8);A('fsaat','saat',-4.5,.86,6.6,90,1.5)
json.dump(Y,open('/tmp/k/y.json','w'))
# ---------- MODELLER
MOD={}
for f in os.listdir('/tmp/k/mod'):
    z=np.load('/tmp/k/mod/'+f);n=f[:-4];MOD[n]=dict(P=z['P'],N=z['N'],U=z['U'],mats=[[f'm/{n}_{a}',int(b),int(c)] for a,b,c in z['mats']],alb=z['alb'].tolist())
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
birles('ordek3',[(MOD['ordek'],-.35,0,.05,160,.8),(MOD['ordek'],0,0,0,180,1),(MOD['ordek'],.33,0,.06,200,.7)])
birles('cizme5',[(MOD['ayakkabi'],-1.2+i*.95*1.0,0,(.03 if i%2 else 0),(4,-3,2)[i%3],.95) for i in range(3)])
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
kutumodel('kapi',[(-W/2,0,-.02,W/2,2.03,.02,0,''),(-.31,1.15,.018,.31,1.88,.034,0,'z-'),(-.31,.18,.018,.31,.98,.034,0,'z-'),(-.24,1.22,.03,.24,1.81,.042,0,'z-'),(-.24,.25,.03,.24,.91,.042,0,'z-'),
 (-.31,1.15,-.034,.31,1.88,-.018,0,'z+'),(-.31,.18,-.034,.31,.98,-.018,0,'z+'),(.33,.99,.02,.40,1.17,.03,1,'z-'),(.355,1.09,.03,.375,1.11,.075,1,'z-'),(.25,1.085,.066,.385,1.113,.084,1,''),(-.02,1.49,.03,.02,1.53,.05,1,'z-'),(-.075,1.62,.03,.075,1.75,.046,1,'z-'),(.33,.99,-.03,.40,1.17,-.02,1,'z+'),(.25,1.085,-.084,.385,1.113,-.066,1,''),(-.12,.52,.03,.12,.58,.05,1,'z-')],['#ahsap','#pirinc'],[.10,.35])
kutumodel('askapi',[(-.46,0,-.02,-.09,2.02,.02,0,''),(.09,0,-.02,.46,2.02,.02,0,''),(-.09,0,-.02,.09,.95,.02,0,''),(-.09,1.72,-.02,.09,2.02,.02,0,''),(.30,.95,.02,.335,1.25,.06,1,''),(-.11,.93,.015,-.09,1.74,.03,1,''),(.09,.93,.015,.11,1.74,.03,1,'')],['#boya','#celik'],[.12,.35])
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
MOD['kadin']=poz('f09','bosta',10,{5:rx(.55),4:rx(.25)});MOD['adam']=poz('m03','bosta',30,{5:rx(.5),4:rx(.25)});MOD['comelen']=poz('f08','comel',5,{5:rx(.5),4:rx(.3)})
# ---------- ÜÇGENLER, IŞIKLAR, NOKTALAR
def inst(y):
    m=MOD[y['m']];a=math.radians(y['ry']);c,s=math.cos(a),math.sin(a);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);b=math.radians(y['rx']);R=R@np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]);return m['P']@R.T*y['s']+(y['x'],y['y'],y['z']),m['N']@R.T
TR=[];sets={};gorun=['hol','daire','kapiB']
def tri(P,alb,st,ys=(0,)):
    P=P.reshape(-1,9)
    for dy in ys: X=P+np.tile([0,dy,0],3);TR.append(np.concatenate([X,np.full((len(X),1),alb) if np.isscalar(alb) else alb[:,None],np.full((len(X),1),st)],1))
for g in('hol','daire'):
    for q in S[g]:
        p=q['p'];a=float((ALB[MAT[q['m']]]*np.array(q['t'])**1.6).mean());tri(np.array([p[0],p[1],p[2],p[0],p[2],p[3]]),min(.85,a),0,(0,3,-3) if g=='hol' else(0,))
PT=[];ns=1
for y in Y:
    P,N=inst(y);m=MOD[y['m']]
    if y['k'] in gorun: st=0
    elif y['k'].startswith('d') : st=sets.setdefault(y['k'],len(sets)+1)
    else: st=100+ns;ns+=1
    y['st']=st;al=np.repeat(np.array(m['alb']),[c for _,c,_ in m['mats']]);tri(P,al.astype('f8')*.9,st)
    key=np.round(np.concatenate([m['P'],m['N']*.2],1),3);u,ui,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);y['_i']=(sum(len(a) for a in PT),len(ui),inv.ravel());nn=N[ui]/np.maximum(1e-6,np.linalg.norm(N[ui],axis=1,keepdims=True));PT.append(np.concatenate([P[ui]+nn*.012,nn,np.full((len(ui),1),st)],1))
nprop=sum(len(a) for a in PT)
SZ=1024;PAD=1
def paket(d):
    R=[]
    for g in('hol','daire'):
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
L=[]
for dy in(-3,0,3):
    for x,y,z,i in((-3.4,2.5,1.2,2.2),(3.1,2.5,1.2,2.2),(0,4.1,-3.9,1.7)): L.append([0,0,x,y+dy,z,0,0,0,0,0,0,i,.09])
    L.append([1,1,-7.1,1.62+dy,1.2,0,0,-.45,0,.6,0,1.,0]);L.append([1,1,0,2.45+dy,-4.66,.55,0,0,0,.33,0,1.1,0])
for x,z,w,h,y,n in((2.65,4.8,.85,.68,1.6,-1),(1.65,9.1,.65,.62,1.55,-1),(-8.26,4.2,.55,.5,1.65,1)): L.append([1,1,x,y,z,0,0,w,0,h,0,1.,0])
for x,y,z,i,r in((-.2,1.85,4.9,2.4,.18),(-4,2.55,5.6,1.0,.07),(.9,1.25,10.2,.75,.06),(-6.6,2.55,4.4,1.7,.09),(-6.3,2.25,7.9,1.0,.07)): L.append([0,2,x,y,z,0,0,0,0,0,0,i,r])
TR=np.concatenate(TR).astype('<f4');PT=np.concatenate(PT).astype('<f4')
with open('/tmp/k/in.bin','wb') as f: f.write(np.int32(len(TR)).tobytes()+TR.tobytes()+np.int32(len(L)).tobytes()+np.array(L,'<f4').tobytes()+np.int32(len(PT)).tobytes()+PT.tobytes())
import time;t0=time.time();subprocess.run(['./iz2','/tmp/k/in.bin','/tmp/k/out.bin',str(SPP)],check=True);print('pişirme sn',round(time.time()-t0))
O=np.frombuffer(open('/tmp/k/out.bin','rb').read(),'<f4').reshape(-1,3);SC=[np.percentile(O[:,g][O[:,g]>1e-4],99.3) for g in range(3)];print('ölçek',SC)
enc=lambda a:np.clip(np.sqrt(np.maximum(a,0)/np.array(SC))*255+.5,0,255).astype('u1')
LM=np.zeros((SZ,SZ,3),'u1');o=nprop
from scipy.ndimage import gaussian_filter
for q,w,h,x,y in R:
    a=O[o:o+w*h].reshape(h,w,3);o+=w*h
    a=np.stack([gaussian_filter(a[...,g],.8 if SPP>60 else 1.2,mode='nearest') for g in range(3)],-1);LM[y:y+h+2,x:x+w+2]=enc(np.pad(a,((1,1),(1,1),(0,0)),'edge'))
Image.fromarray(LM).save(OUT+'isik.webp',quality=94,method=4);Image.fromarray(LM).save('/tmp/k/isik.png')
# ---------- ÇIKTI
bin=bytearray();meta={'mat':MAT,'sc':[float(x) for x in SC],'sabit':{},'model':{},'yer':[],'kol':COL}
def ekle(a):
    while len(bin)%4: bin.append(0)
    o=len(bin);bin.extend(a.tobytes());return o
for g in('hol','daire'):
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
    d=Image.open(f'/home/claude/m/tex/{m}_d.jpg').resize((512,512) if m!='kagit' else(512,512),Image.LANCZOS);d.save(OUT+f'm/_{m}.webp',quality=84);n=np.array(Image.open(f'/home/claude/m/tex/{m}_n.jpg').resize((512,512),Image.LANCZOS));r=np.array(Image.open(f'/home/claude/m/tex/{m}_r.jpg').convert('L').resize((512,512),Image.LANCZOS));n[...,2]=r;Image.fromarray(n).save(OUT+f'm/_{m}n.webp',quality=86)

subprocess.run(['python3','/home/claude/k/doku_ek.py'])
