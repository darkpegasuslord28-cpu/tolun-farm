# Işınlanılan yerler: hastane, orman, mahzen → oyun/yer/<ad>.{json,bin,webp}
import sys,re,random
AD=sys.argv[1];SP=sys.argv[2] if len(sys.argv)>2 else '8';sys.argv=['x',SP]
SRC=open('/home/claude/kk/konak.py').read();bol=lambda a,b:SRC[SRC.index(a):SRC.index(b)]
MATL=dict(hastane=['hzemin','fayans','hboya','tavan','metal','ahsap','tozlu'],orman=['yaprak','toprak','kabuk','ltas','ahsap'],mahzen=['lzemin','ltas','ltavan','ahsap','metal'],salon=['parke','kadife','lambri','tavan','ahsap','iran','metal','tugla'])[AD]
h=SRC[:SRC.index('# ---------- KONAK')];h=re.sub(r"^MAT=\[.*?\]$",'MAT='+repr(MATL),h,flags=re.M).replace("UVS=dict(","UVS=dict(kadife=1.6,hzemin=1.4,hduvar=1.1,hboya=1.7,yaprak=2.4,toprak=2.2,kabuk=1.,ltas=2.0,lzemin=2.0,ltavan=2.4,");exec(h)
OUT='/home/claude/kk/oyun/yer/';os.makedirs(OUT,exist_ok=True);R_=random.Random(7)
_s0=seri
def seri(stil):
    if stil=='has': return [(0,.12,'hboya',(.20,.24,.22)),(.12,1.5,'fayans',(.70,.84,.76)),(1.5,1.56,'hboya',(.20,.26,.23)),(1.56,9,'hboya',(.74,.76,.66))]
    if stil=='sal': return [(0,.14,'ahsap',(.30,.16,.10)),(.14,1.02,'lambri',(.62,.36,.24)),(1.02,1.08,'ahsap',(.55,.34,.16)),(1.08,9,'kadife',(.42,.62,.66))]
    return [(0,9,stil,(1,1,1))]
exec(bol('def oda(','K=2.2'));exec(bol('PEN=[]\n','pencere(\'x\',3.4,1,P1)'));Y=[];exec(bol('def cx(','SAND=['))
D=cx;SAND=[(0,1.42),(1.42,0),(0,-1.42),(-1.42,0)];LAMBA=[];ALEV=[];TUP=[];NOK={};ek=[];C=3.0
KASA=(.40,.47,.43)
def kapi(ax,c0,c1,a,b,K=2.15): kasa(ax,c0,c1,a,b,K,KASA,.08)
def tup(x,z,ry,on=1,I=1.6,y=2.93):
    TUP.append([x,y,z,ry,on])
    if on: LAMBA.append((x,y-.12,z,I))
if AD=='hastane':
    K=2.15;Z=(.62,.68,.62);T_=(.55,.58,.52)
    def ac(*L): return [(a,b,0,K) for a,b in L]
    PW=lambda a,b:(a,b,1.0,2.45)
    oda(-3.9,-3.6,3.9,3.6,'hzemin',Z,'has',{'-z':ac((-1.3,1.3)),'+z':ac((-1.3,1.3)),'-x':ac((1.2,2.4)),'+x':ac((-2.4,-1.2))},T_)
    oda(-12,-5.6,12,-3.8,'hzemin',Z,'has',{'+z':ac((-1.3,1.3),(-11,-9.8),(5,6.2)),'-z':ac((-8.6,-7.4),(-.6,.6),(8,9.2)),'-x':[PW(-5.2,-4.2)]},T_)
    oda(-12,3.8,12,5.6,'hzemin',Z,'has',{'-z':ac((-1.3,1.3),(-6.2,-5),(9.8,11)),'+z':ac((-9.2,-8),(-.6,.6),(7.4,8.6)),'+x':[PW(4.2,5.2)]},T_)
    oda(-12,-3.6,-4.1,3.6,'hzemin',Z,'has',{'+x':ac((1.2,2.4)),'-z':ac((-11,-9.8)),'+z':ac((-6.2,-5)),'-x':[PW(-2.4,-1.2),PW(.8,2.0)]},T_)
    oda(4.1,-3.6,12,3.6,'hzemin',(.52,.60,.60),'has',{'-x':ac((-2.4,-1.2)),'-z':ac((5,6.2)),'+z':ac((9.8,11)),'+x':[PW(-.6,.6)]},T_)
    oda(-12,-10,-4.2,-5.8,'hzemin',Z,'has',{'+z':ac((-8.6,-7.4)),'+x':ac((-7.4,-6.4)),'-z':[PW(-10.6,-9.4),PW(-7,-5.8)]},T_)
    oda(-4.0,-10,3.9,-5.8,'hzemin',(.5,.52,.48),'has',{'+z':ac((-.6,.6)),'-x':ac((-7.4,-6.4)),'+x':ac((-9.4,-8.4))},T_)
    oda(4.1,-10,12,-5.8,'hzemin',(.45,.52,.52),'has',{'+z':ac((8,9.2)),'-x':ac((-9.4,-8.4))},T_)
    oda(-12,5.8,-4.2,10,'hzemin',Z,'has',{'-z':ac((-9.2,-8)),'+x':ac((8.4,9.4)),'+z':[PW(-10.6,-9.4),PW(-7,-5.8)]},T_)
    oda(-4.0,5.8,3.9,10,'tozlu',(.6,.58,.5),'has',{'-z':ac((-.6,.6)),'-x':ac((8.4,9.4)),'+x':ac((6.4,7.4))},T_)
    oda(4.1,5.8,12,10,'hzemin',Z,'has',{'-z':ac((7.4,8.6)),'-x':ac((6.4,7.4)),'+z':[PW(6.4,7.6),PW(9.6,10.8)]},T_)
    for c0,c1,L in((-3.8,-3.6,((-1.3,1.3),(-11,-9.8),(5,6.2))),(3.6,3.8,((-1.3,1.3),(-6.2,-5),(9.8,11))),(-5.8,-5.6,((-8.6,-7.4),(-.6,.6),(8,9.2))),(5.6,5.8,((-9.2,-8),(-.6,.6),(7.4,8.6)))):
        for a,b in L: kapi('x',c0,c1,a,b)
    for c0,c1,a,b in((-4.1,-3.9,1.2,2.4),(3.9,4.1,-2.4,-1.2),(-4.2,-4.0,-7.4,-6.4),(3.9,4.1,-9.4,-8.4),(-4.2,-4.0,8.4,9.4),(3.9,4.1,6.4,7.4)): kapi('z',c0,c1,a,b)
    for q in((-2.4,-1.2),(.8,2.0)): pencere('z',-12,-1,PW(*q))
    pencere('z',12,1,PW(-.6,.6));pencere('z',-12,-1,PW(-5.2,-4.2));pencere('z',12,1,PW(4.2,5.2))
    for q in((-10.6,-9.4),(-7,-5.8)): pencere('x',-10,-1,PW(*q));pencere('x',10,1,PW(*q))
    for q in((6.4,7.6),(9.6,10.8)): pencere('x',10,1,PW(*q))
    # morg çekmeceleri
    for i in range(6):
        for j in range(3): x=4.6+i*1.02;y=.18+j*.82;box(x,y,-10,x+.96,y+.76,-9.55,'metal',(.62,.68,.68),'-z -y');box(x+.36,y+.36,-9.55,x+.60,y+.41,-9.50,'metal',(.25,.27,.27),'-z')
    COL['ev'].append([4.5,-10,10.8,-9.5])
    for x,z,r,on in((-2.6,-4.7,0,1),(3.2,-4.7,0,0),(8.5,-4.7,0,1),(-9.2,-4.7,0,1),(-8.6,4.7,0,1),(-3.0,4.7,0,0),(2.6,4.7,0,1),(9.4,4.7,0,1),(-8,0,90,1),(8,0,90,0),(-8,-7.9,0,1),(0,-7.9,0,1),(8,-7.6,0,1),(-8,7.9,0,1),(0,7.9,0,0),(8,7.9,0,1),(-2.6,0,90,0),(2.6,0,90,0)): tup(x,z,r,on)
    LAMBA.append((8.0,2.0,.1,1.2))
    yt=[(-11,-1.9,90),(-11,.4,90),(-11,2.4,90),(-5.2,-2.4,-90),(-5.2,-.4,-90),(-11,-8.8,90),(-11,-7.2,90),(-5.4,-9.0,-90),(-11,7.0,90),(-11,8.9,90),(5.2,9.0,90),(10.8,8.9,-90),(10.8,6.9,-90)]
    for x,z,r in yt: D('karyolaU',x,0,z,r,1,c=-1);D('dosekU',x,0,z,r,1)
    for x,z,r in((-9.9,-1.0,20),(-9.6,2.9,100),(-6.4,-1.3,0),(-9.9,-8.0,60),(-9.8,8.1,0),(9.6,7.8,0)): D('serumU',x,0,z,r,1,c=.14)
    for x,z,r in((-9.6,-.75,0),(-6.6,.6,0),(-9.6,8.0,0),(9.4,7.9,0),(-6.8,-8.2,90)): D('perdeU',x,0,z,r,1,c=-1)
    dl=[(-3.55,-9.3,90),(-3.55,-8.6,90),(-1.2,-9.65,0),(-.5,-9.65,0),(.2,-9.65,0),(3.0,-6.15,180),(2.3,-6.15,180),(11.7,-6.4,-90),(4.4,-6.3,90),(-4.55,9.0+.6,-90),(11.65,2.6,-90),(-3.65,-2.8,90),(3.6,2.9,-90),(-11.6,4.2,90),(11.65,-4.3,-90),(3.55,9.4,-90),(-3.65,6.3,90)]
    for x,z,r in dl: D('dolapU',x,0,z,r,1,c=-1)
    D('amelU',8,0,.1,0,1,c=-1);D('amelL',8,2.35,.1,0,1);D('aletdolap',5.0,.79,2.9,180,1);D('ofismasa',5.2,0,3.05,180,.8,c=-1);D('tekerlekli',2.4,0,-4.9,150,1,c=.45);D('tekerlekli',-6.6,0,5.0,30,1,c=.45);D('tabure',7.0,0,1.2,0,1,c=.16);D('ecza',5.8,.64,3.0,170,1);D('jenerator',11.2,0,-2.9,-90,1,c=-1);D('serumU',9.2,0,-.8,0,1,c=.14)
    D('metalraf',-1.6,0,9.6,180,1,c=-1);D('metalraf',-.4,0,9.6,180,1,c=-1);D('metalraf',2.6,0,9.6,180,1,c=-1);D('metalraf',-1.9,0,7.6,90,1,c=-1);D('metalraf',1.9,0,7.9,90,1,c=-1);D('koli',.6,0,9.4,20,1,c=.3);D('koli',-3.3,0,7.6,50,1,c=.3);D('askerisandik',2.8,0,6.2,10,1,c=-1);D('daktilo',-1.6,.93,9.6,180,1)
    D('ofismasa',-2.6,0,2.9,180,.9,c=-1);D('telefon',-2.2,.71,2.9,170,1);D('bank',2.4,0,3.1,180,1,c=-1);D('bank',-2.6,0,-3.2,0,1,c=-1);D('duvarsaati',3.45,0,-3.2,-45,.95,c=.3);D('yangin',-3.86,1.5,-1.0,90,1.4);D('kova',1.8,0,-9.3,0,1,c=.2);D('supurge',2.2,0,-9.7,0,1);D('fare',-7,0,-4.4,60,1);D('bidon',11.2,0,-1.8,0,1,c=.2);D('copposet',10.9,0,-9.0,0,1,c=.25);D('dolap2',11.6,0,9.95-1.9,-90,1,c=-1) if 0 else None
    D('ofismasa',7.2,0,9.4,180,.8,c=-1);D('mikroskop',7.0,.64,9.4,160,1);D('iskemle',7.2,0,8.5,0,1,c=.2);D('at',-5.4,0,6.6,140,3.2,c=.3);D('ordek',-7.4,0,8.6,30,1);D('kedi',-7.0,0,7.2,200,1.2);D('sallanan',-5.0,0,9.2,-140,1,c=.4);D('cuce',-6.2,0,9.7,190,1)
    D('kadinM',11.3,0,-5.0,-90,1,k='manken',id='mk0');D('adamM',9.9,0,-7.3,-120,1,k='manken',id='mk1');D('kadinM',-7.2,0,9.4,190,1,k='manken',id='mk2')
    f=lambda x,z,r,d:[round(x+math.sin(math.radians(r))*d,2),round(z+math.cos(math.radians(r))*d,2)]
    NOK=dict(sak=[[x,z,r,0,*f(x,z,r,.78)] for x,z,r in dl]+[[x,z,r,1,*f(x,z,r,1.35)] for x,z,r in(yt[0],yt[2],yt[4],yt[5],yt[7],yt[9],yt[10],yt[12])],gez=[[0,-4.7],[9,-4.7],[-10,-4.7],[-9,4.7],[9,4.7],[0,4.7],[-8,.2],[6.4,-1.8],[9.8,1.6],[-8,-6.8],[0,-7.6],[8,-7.4],[-7.6,6.9],[0,6.7],[8,7.2],[2.6,-2.6],[-2.4,1.6]],bas=[[-1.9,2.0],[1.9,2.0],[1.9,-2.0],[-1.9,-2.0]])
    SINIR=[-12,-10,12,10]
if AD=='mahzen':
    C=2.55;S0=2.1;NX,NZ=11,9;X0,Z0=-NX*S0/2,-NZ*S0/2;cc=(NX//2,NZ//2);T0=(.86,.80,.72);kal=.18
    ic=lambda i,j:0<=i<NX and 0<=j<NZ;mer=lambda i,j:abs(i-cc[0])<=1 and abs(j-cc[1])<=1;Ac=set()
    for i in range(NX):
        for j in range(NZ):
            for a,b in((i+1,j),(i,j+1)):
                if ic(a,b) and mer(i,j) and mer(a,b): Ac.add(((i,j),(a,b)))
    gor={(i,j) for i in range(NX) for j in range(NZ) if mer(i,j)};st=[(cc[0],cc[1]-1),(cc[0],cc[1]+1)]
    while st:
        i,j=st[-1];k=[(a,b) for a,b in((i+1,j),(i-1,j),(i,j+1),(i,j-1)) if ic(a,b) and (a,b) not in gor]
        if not k: st.pop();continue
        n=R_.choice(k);gor.add(n);Ac.add((min((i,j),n),max((i,j),n)));st.append(n)
    kom=lambda i,j:[n for n in((i+1,j),(i-1,j),(i,j+1),(i,j-1)) if ic(*n) and (min((i,j),n),max((i,j),n)) in Ac]
    for i in range(NX):   # döngüler
        for j in range(NZ):
            for n in((i+1,j),(i,j+1)):
                if ic(*n) and ((i,j),n) not in Ac and R_.random()<.22: Ac.add(((i,j),n))
    # merkez dört yöne açık
    for a,b in(((cc[0]-2,cc[1]),(cc[0]-1,cc[1])),((cc[0]+1,cc[1]),(cc[0]+2,cc[1])),((cc[0],cc[1]-2),(cc[0],cc[1]-1)),((cc[0],cc[1]+1),(cc[0],cc[1]+2))): Ac.add((a,b))
    for i in range(NX):
        for j in range(NZ): x=X0+i*S0;z=Z0+j*S0;rect(x,z,x+S0,z+S0,0,'lzemin',(.72,.68,.62));rect(x,z,x+S0,z+S0,C,'ltavan',(.55,.52,.48),0)
    DV=[]
    def dv(ax,c,a,b): DV.append((ax,c,a,b));k=kal;(box(a-k,0,c-k,b+k,C,c+k,'ltavan',T0,'+y -y') if ax=='x' else box(c-k,0,a-k,c+k,C,b+k,'ltavan',T0,'+y -y'));COL['ev'].append([a-k,c-k,b+k,c+k] if ax=='x' else [c-k,a-k,c+k,b+k])
    for i in range(NX):
        for j in range(NZ+1):
            if j in(0,NZ) or ((i,j-1),(i,j)) not in Ac: dv('x',Z0+j*S0,X0+i*S0,X0+(i+1)*S0)
    for j in range(NZ):
        for i in range(NX+1):
            if i in(0,NX) or ((i-1,j),(i,j)) not in Ac: dv('z',X0+i*S0,Z0+j*S0,Z0+(j+1)*S0)
    mr=lambda i,j:(X0+(i+.5)*S0,Z0+(j+.5)*S0)
    # kemerler
    for (a,b) in sorted(Ac):
        if mer(*a)!=mer(*b) or R_.random()<.3:
            x,z=(np.array(mr(*a))+mr(*b))/2;w=S0/2
            if a[0]!=b[0]: box(x-.16,C-.42,z-w,x+.16,C,z+w,'ltas',(.46,.60,.64),'+y')
            else: box(x-w,C-.42,z-.16,x+w,C,z+.16,'ltas',(.46,.60,.64),'+y')
    ds=[];duv=lambda i,j:[(a,b) for a,b in((1,0),(-1,0),(0,1),(0,-1)) if not(ic(i+a,j+b)) or (min((i,j),(i+a,j+b)),max((i,j),(i+a,j+b))) not in Ac]
    def mesale(i,j,d,I=1.0):
        x,z=mr(i,j);q=S0/2-kal;D('mesaleU',x+d[0]*q,1.55,z+d[1]*q,{(1,0):-90,(-1,0):90,(0,1):180,(0,-1):0}[d],1);ALEV.append([round(x+d[0]*(q-.17),3),1.86,round(z+d[1]*(q-.17),3),.34]);LAMBA.append((x+d[0]*(q-.24),1.98,z+d[1]*(q-.24),I))
    for i,j,d in((cc[0]-1,cc[1]-1,(-1,0)),(cc[0]+1,cc[1]+1,(1,0))):
        if d in duv(i,j): mesale(i,j,d,.9)
    CE=[(i,j) for i in range(NX) for j in range(NZ) if not mer(i,j)];R_.shuffle(CE);kul=[]
    for i,j in CE:
        if len(kul)<15 and duv(i,j) and all(abs(i-a)+abs(j-b)>=3 for a,b in kul): kul.append((i,j));mesale(i,j,R_.choice(duv(i,j)))
    uz=sorted(CE,key=lambda c:-(abs(c[0]-cc[0])+abs(c[1]-cc[1]))-(3 if len(kom(*c))==1 else 0));muh=[]
    for c in uz:
        if len(muh)<10 and all(abs(c[0]-a)+abs(c[1]-b)>=3 for a,b in muh): muh.append(c)
    def kose(i,j,q=.55):
        w=duv(i,j);sx=next((a for a,b in w if a),0);sz=next((b for a,b in w if b),0);x,z=mr(i,j);return x+sx*q,z+sz*q
    mn=[]
    for c in muh: x,z=kose(*c);D('kaideU',x,0,z,0,1,c=.2);mn.append([round(x,2),.80,round(z,2)])
    es=['fici','variller','askerisandik','lahitU','lahitU','gotik','sandikk','kayaset','kemikU','kemikU','lahitU','fici','kemikU','bust','kemikU','askerisandik','variller','atb','kemikU']
    for c in CE:
        if c in muh or not es or not duv(*c): continue
        if R_.random()<.45: continue
        n=es.pop(0);w=duv(*c);d=R_.choice(w);x,z=mr(*c);r={(1,0):-90,(-1,0):90,(0,1):180,(0,-1):0}[d];q=dict(lahitU=.42,variller=.36,askerisandik=.58,kayaset=.5,kemikU=.55).get(n,.5)
        if n=='atb': D('at',x+d[0]*.5,0,z+d[1]*.5,r,3.2,c=.25);continue
        D(n,x+d[0]*q,0,z+d[1]*q,r+(90 if n=='kayaset' else 0),dict(kayaset=.26,gotik=1.,bust=1.6,variller=.62,fici=.9).get(n,1),c=0 if n=='kemikU' else(.3 if n in('fici','bust','gotik','sandikk') else -1))
    for c in CE[::6]: x,z=mr(*c);D('kokler',x,C-.02,z,R_.random()*360,.8,rx=180)
    D('adamM',*[v for v in(mr(1,1)[0],0,mr(1,1)[1])],40,1,k='manken',id='mk0');D('kadinM',mr(NX-2,NZ-2)[0],0,mr(NX-2,NZ-2)[1],220,1,k='manken',id='mk1')
    NOK=dict(muh=mn,sak=[],gez=[[round(v,2) for v in mr(*c)] for c in CE[:22]],bas=[[-1.9,1.9],[1.9,1.9],[1.9,-1.9],[-1.9,-1.9]])
    SINIR=[X0,Z0,-X0,-Z0]
if AD=='orman':
    G_=16
    for i in range(16):
        for j in range(18): x=-16+i*2;z=-18+j*2;rect(x,z,x+2,z+2,0,'yaprak',(.78,.74,.66))
    AG=[]
    def uygun(x,z,r):
        return math.hypot(x,z)>3.7 and all(math.hypot(x-a,z-b)>r for a,b in AG) and not(abs(x)<2.6 and z<-10) and not(abs(x)<1.5 and z<-2) and not(abs(x)<3.4 and z>12.5) and math.hypot(x-5.2,z-3.6)>1.5 and math.hypot(x+5.0,z+4.2)>1.6
    n=0
    while n<4000:
        n+=1;x=R_.uniform(-15.6,15.6);z=R_.uniform(-17.6,17.6);ke=abs(x)>13.6 or abs(z)>15.6
        if uygun(x,z,1.15 if ke else 2.6): AG.append((x,z))
    print('ağaç',len(AG))
    for k,(x,z) in enumerate(AG): s=R_.uniform(.8,1.3);D('agac%dU'%(k%3),x,0,z,R_.random()*360,s,c=.22*s);D('tacU',x,0,z,R_.random()*360,s)
    bos=lambda r:next((x,z) for x,z in iter(lambda:(R_.uniform(-13,13),R_.uniform(-13,13)),0) if math.hypot(x,z)>3.4 and all(math.hypot(x-a,z-b)>r for a,b in AG+ds))
    ds=[(0,-14),(5.2,3.6),(-5,-4.2),(0,14)]
    for n,s,c,r in(('olugovde2',1,-1,1.5),('olugovde',1,-1,1.3),('olugovde2',.8,-1,1.4),('kaya',.8,.6,1.1),('kaya2',.8,.8,1.1),('kaya3',1,.45,1),('kaya',.6,.45,1),('kaya3',1.2,.5,1),('kutuk1',.8,.42,1),('kutuk2',.8,.42,1),('kutuk1',.7,.36,1),('kutuk2',.9,.45,1),('kayaset',.4,.45,1),('mezarU',1,.3,.9),('mezarU',1,.3,.9),('mezarU',1,.3,.9),('mezarU',1,.3,.9),('hacU',1,.2,.9),('hacU',1,.2,.9),('hacU',1,.2,.9)):
        x,z=bos(r);ds.append((x,z));D(n,x,-.02,z,R_.random()*360,s,c=c)
    for k in range(34): x,z=bos(.4);D('egrelti',x,0,z,R_.random()*360,R_.uniform(.8,1.3))
    for k in range(60): x,z=bos(.35);D('cimen',x,0,z,R_.random()*360,R_.uniform(1.6,2.6))
    for k in range(0,len(AG),7): x,z=AG[k];D('kokler',x+.1,.0,z,R_.random()*360,.7)
    D('sokaklamba',5.2,0,3.6,-120,1,c=.15);D('atesyeri',-5,0,-4.2,0,.8,c=.6);D('demirkapi',0,0,-15.4,0,1,c=-1)
    for s in(-1,1): box(s*1.95-.32,0,-15.75,s*1.95+.32,3.2,-15.1,'ltas',(.42,.56,.60),'-y');box(s*1.95-.4,3.2,-15.83,s*1.95+.4,3.36,-15.02,'ltas',(.38,.50,.54),'');COL['ev'].append([s*1.95-.32,-15.75,s*1.95+.32,-15.1]);x0,x1=sorted((s*2.27,s*16));box(x0,0,-15.6,x1,1.5,-15.25,'ltas',(.38,.50,.54),'-y');COL['ev'].append([x0,-15.6,x1,-15.25])
    LAMBA+= [(5.62,3.35,3.35,3.0),(-5,.42,-4.2,1.3),(-1.95,3.72,-14.8,1.6),(1.95,3.72,-14.8,1.6)];ALEV+= [[-1.95,3.42,-15.4,.6],[1.95,3.42,-15.4,.6],[-5,.22,-4.2,.7],[-4.86,.2,-4.1,.5],[-5.14,.2,-4.3,.55]]
    ek=[[1,1,0,24,0,22,0,0,0,0,22,.016,0],[1,1,20,30,-16,1.6,0,0,0,1.1,1.1,60,0]]
    D('kadinM',-8.6,0,6.0,120,1,k='manken',id='mk0');D('adamM',8.8,0,-7.0,-60,1,k='manken',id='mk1');D('at',4.6,0,-7.4,30,3.4,c=.3);D('tekerlekli',-3.8,0,7.6,150,1,c=.45);D('sallanan',7.8,0,7.8,200,1,c=.4)
    NOK=dict(sak=[],gez=[[-6,0],[6,0],[0,-6],[0,7],[-9,-9],[9,9],[-9,9],[9,-9],[0,-11],[0,12]],bas=[[-1.9,1.9],[1.9,1.9],[1.9,-1.9],[-1.9,-1.9]],hey=[-2.1,-.7,.7,2.1],heyz=14.2,hedef=[0,-13.0])
    SINIR=[-15.8,-15.2,15.8,16]
if AD=='salon':
    C=3.1
    oda(-6,-5,6,5,'parke',(.75,.52,.38),'sal',{},(.42,.26,.22))
    rect(-2.6,-2.4,2.6,2.4,.012,'iran',(1.15,1.0,.95))
    # bar
    box(-4.6,0,-3.75,-.6,1.04,-3.35,'lambri',(.50,.27,.16),'-y');box(-4.7,1.04,-3.85,-.5,1.10,-3.25,'ahsap',(.62,.36,.20),'');COL['ev'].append([-4.7,-3.85,-.5,-3.25])
    for y in(1.35,1.85,2.35): box(-4.5,y,-4.95,-.7,y+.035,-4.68,'ahsap',(.55,.32,.18),'')
    for x in(-4.55,-.7): box(x,0,-4.98,x+.05,2.75,-4.66,'ahsap',(.40,.22,.13),'')
    for y in(1.385,1.885,2.385):
        x=-4.35
        while x<-.85: D(R_.choice(['sise','sise','sise','kadeh','vazo']),x,y,-4.82,R_.random()*360,R_.uniform(.8,1.05));x+=R_.uniform(.17,.30)
    for x in(-4.0,-3.1,-2.2,-1.3): D('tabure',x,0,-2.85,0,1.15,c=.18)
    D('kadeh',-3.4,1.10,-3.5,20,1);D('kadeh',-1.7,1.10,-3.55,80,1);D('sise',-2.5,1.10,-3.6,0,1);D('adamM',-2.6,0,-4.3,0,1,k='manken',id='mk0')
    for z in(-3.4,-2.4,-1.4,-.4): D('slotU',5.62,0,z,-90,1,c=-1)
    for z in(-2.9,-.9): D('tabure',4.75,0,z,0,1,c=.18)
    D('ruletU',-4.2,0,1.2,0,1,c=.75);D('divan',2.2,0,4.35,180,1,c=-1);D('koltuk',4.7,0,3.6,-135,1,c=.45);D('koltuk',-1.2,0,4.3,170,1,c=.45);D('sehpa',.35,0,3.75,0,1,c=.3);D('puf',3.4,0,2.9,0,1,c=.28)
    for x,z in((-5.4,4.4),(5.4,4.5),(5.4,-4.5)): D('bitki',x,0,z,0,1.05,c=.28)
    D('boga',0,2.05,-4.92,0,2.1);D('cerceve3',-5.94,1.85,1.2,90,1.2);D('cerceve6',-5.94,1.85,-1.0,90,1.2);D('cerceve5',3.6,1.9,4.94,180,1.1);D('ayna',-3.4,1.75,4.93,180,1.1);D('ukulele',-5.6,0,3.0,70,1);D('satranc',.35,.52,3.75,20,1);D('kedi',-4.0,.92,1.5,40,1);D('ordek',4.9,1.62,-2.4,0,1.3);D('fil',1.2,1.10,-4.7,0,1) if 0 else None
    for x,z in((-4,-1.4),(4,-1.8),(-4,1.6),(4,2.4),(0,-3.0),(0,3.4)): LAMBA.append((x,2.72,z,2.1))
    LAMBA.append((-2.6,2.62,-4.4,.9))
    ek=[[0,1,x,y,z,0,0,0,0,0,0,I,.1] for x,y,z,I in((5.3,2.5,-1.9,1.9),(-5.6,2.5,1.2,1.5),(-2.6,2.9,-4.6,1.1))]
    for x,z,r in((5.93,-3.0,0),(5.93,-1.6,0),(5.93,-.2,0),(-5.93,.6,0),(-5.93,1.9,0),(-3.4,-4.93,90),(-1.9,-4.93,90)): TUP.append([x,2.68,z,r,1])
    NOK=dict(sak=[],gez=[[-3,0],[3,1],[0,2.8],[3.6,-1],[-1.8,-2.6],[-2.6,3]],bas=[[-1.9,1.9],[1.9,1.9],[1.9,-1.9],[-1.9,-1.9]],ekr=[[5.33,1.27,z,-90] for z in(-3.4,-2.4,-1.4,-.4)])
    SINIR=[-6,-5,6,5]
Y=[y for y in Y if y];COL['ev'].append([-.70,-.70,.70,.70])
exec(bol('# ---------- MODELLER','# ---------- ÜÇGENLER').replace("OUT+'kar/","'/home/claude/kk/oyun/kar/").replace("OUT+f'kar/","f'/home/claude/kk/oyun/kar/"))
# ---------- bu yerlerin kendi modelleri
def birles2(ad,parts):   # farklı modelleri tek modelde topla
    g={}
    for m,x,y,z,ry,s in parts:
        c,q=math.cos(math.radians(ry)),math.sin(math.radians(ry));R=np.array([[c,0,q],[0,1,0],[-q,0,c]]);P=m['P']@R.T*np.array(s if np.ndim(s) else [s]*3)+(x,y,z);N=m['N']@R.T;o=0
        for (t,n,d),al in zip(m['mats'],m['alb']): a=g.setdefault((t,d),[[],[],[],0,al]);a[0].append(P[o:o+n*3]);a[1].append(N[o:o+n*3]);a[2].append(m['U'][o:o+n*3]);a[3]+=n;o+=n*3
    MOD[ad]=dict(P=np.concatenate([np.concatenate(a[0]) for a in g.values()]).astype('f4'),N=np.concatenate([np.concatenate(a[1]) for a in g.values()]).astype('f4'),U=np.concatenate([np.concatenate(a[2]) for a in g.values()]).astype('f4'),mats=[[t,a[3],d] for (t,d),a in g.items()],alb=[a[4] for a in g.values()])
if AD=='hastane':
    # soyunma dolabı: kapak, havalandırma çizgileri, kulp
    L=[(-.29,.06,-.24,.29,1.92,.22,0,''),(-.265,.10,.22,.265,1.88,.245,1,'z-')]
    for k in range(5): L+=[(-.16,1.56+k*.05,.245,.16,1.575+k*.05,.249,2,'z-'),(-.16,.24+k*.05,.245,.16,.255+k*.05,.249,2,'z-')]
    L+=[(.18,.95,.245,.205,1.12,.27,2,'z-')]+[(x-.03,0,z-.03,x+.03,.06,z+.03,2,'') for x in(-.25,.25) for z in(-.2,.18)]
    kutumodel('dolapU',L,['#dolap','#dolap2','#siyah'],[.12,.14,.02])
    L=[]
    for z0,h in((-.99,1.12),(.96,.80)):
        L+=[(-.46,0,z0,-.425,h,z0+.03,0,''),(.425,0,z0,.46,h,z0+.03,0,''),(-.46,h-.03,z0,.46,h,z0+.03,0,''),(-.44,.46,z0+.004,.44,.49,z0+.026,0,'')]+[(x-.008,.49,z0+.007,x+.008,h-.03,z0+.023,0,'') for x in(-.28,-.14,0,.14,.28)]
    L+=[(x-.012,.43,-.97,x+.012,.49,.97,0,'') for x in(-.435,.435)]
    kutumodel('karyolaU',L,['#celik'],[.3])
    kutumodel('dosekU',[(-.42,.50,-.93,.42,.64,.93,0,''),(-.30,.64,-.90,.30,.74,-.55,0,'y-'),(-.43,.52,-.25,.43,.665,.945,1,'')],['#beyaz','#ortu'],[.45,.2])
    torna('_d',[(.24,0,0),(.24,.03,0),(.03,.05,0),(.012,.08,0),(.012,1.85,0),(0,1.86,0)],['#celik'],[.25],10);kutumodel('_t',[(-.12,1.82,-.008,.12,1.836,.008,0,''),(.07,1.55,-.03,.17,1.80,.01,1,'')],['#celik','#beyaz'],[.25,.5]);birles2('serumU',[(MOD['_d'],0,0,0,0,1),(MOD['_t'],0,0,0,0,1)])
    # perde: dalgalı kumaş, tavandan ray
    P=[];N=[];U=[];n=44
    for f in(1,-1):
        for i in range(n):
            q=[]
            for k in(i,i+1): x=-.85+1.7*k/n;z=.055*math.sin(k*1.35)+.02*math.sin(k*.6);nx=-.055*1.35*n/1.7*math.cos(k*1.35);q.append((x,z,np.array([nx,0,1])/math.hypot(nx,1)*f))
            for y0,y1 in((.35,1.2),(1.2,2.1)):
                V=[(q[0][0],y0,q[0][1]),(q[1][0],y0,q[1][1]),(q[1][0],y1,q[1][1]),(q[0][0],y1,q[0][1])];NN=[q[0][2],q[1][2],q[1][2],q[0][2]];ix=(0,1,2,0,2,3) if f>0 else(0,2,1,0,3,2)
                for w in ix: P.append(V[w]);N.append(NN[w]);U.append((V[w][0]*.8,V[w][1]*.8))
    MOD['_p']=dict(P=np.array(P,'f4'),N=np.array(N,'f4'),U=np.array(U,'f4'),mats=[['#perde',len(P)//3,0]],alb=[.35]);kutumodel('_r',[(-.9,2.1,-.012,.9,2.125,.012,0,''),(-.9,0,-.015,-.87,2.12,.015,0,''),(.87,0,-.015,.9,2.12,.015,0,''),(-.9,0,-.22,-.87,.03,.22,0,''),(.87,0,-.22,.9,.03,.22,0,'')],['#celik'],[.25]);birles2('perdeU',[(MOD['_p'],0,0,0,0,1),(MOD['_r'],0,0,0,0,1)])
    kutumodel('amelU',[(-.3,.82,-.95,.3,.90,.95,0,''),(-.31,.74,-.96,.31,.82,.96,1,''),(-.12,.10,-.22,.12,.74,.22,1,''),(-.30,0,-.5,.30,.10,.5,1,''),(-.75,.84,-.62,-.3,.88,-.48,1,''),(.3,.84,-.62,.75,.88,-.48,1,'')],['#ortu2','#celik'],[.1,.25])
    torna('_l',[(0,-.02,1),(.36,-.05,1),(.38,-.03,0),(.36,.06,0),(.12,.12,0),(.04,.14,0),(.03,.62,0),(0,.62,0)],['#celik','#beyaz'],[.25,.6],28);MOD['amelL']=MOD['_l']
if AD=='salon':
    kutumodel('slotU',[(-.33,0,-.28,.33,.78,.27,0,''),(-.31,.78,-.28,.31,1.62,.10,0,''),(-.26,1.02,.10,.26,1.50,.16,1,''),(-.33,.78,.0,.33,.90,.36,1,''),(-.35,1.62,-.28,.35,1.92,.16,1,''),(-.28,1.67,.16,.28,1.87,.19,2,''),(.33,1.0,-.04,.38,1.06,.02,1,''),(.36,1.0,-.03,.385,1.42,.01,1,''),(.335,1.40,-.06,.41,1.47,.04,2,''),(-.2,.14,.27,.2,.42,.29,1,'')],['#kirm','#pirinc','#beyaz'],[.12,.35,.5])
    torna('ruletU',[(0,.80,0),(.10,.90,0),(.14,.84,0),(.46,.80,1),(.60,.90,1),(.70,.92,0),(.74,.88,0),(.70,.82,0),(.16,.74,0),(.12,.40,0),(.16,.10,0),(.36,.05,0),(.38,0,0)],['#ahsap','#cuha'],[.12,.1],36)
if AD=='mahzen':
    torna('kaideU',[(0,.78,0),(.19,.78,0),(.20,.74,0),(.13,.68,0),(.10,.40,0),(.13,.12,0),(.21,.08,0),(.22,0,0)],['#mezar'],[.2],14)
    kutumodel('mesaleU',[(-.03,-.10,0,.03,.10,.03,0,''),(-.012,-.02,.03,.012,.02,.17,0,''),(-.05,.10,.12,.05,.13,.22,0,''),(-.022,-.16,.148,.022,.28,.192,1,'')],['#demir','#ahsap'],[.1,.1])
    kutumodel('lahitU',[(-.95,0,-.40,.95,.12,.40,0,'y-'),(-.88,.12,-.34,.88,.62,.34,0,''),(-.95,.62,-.36,.95,.76,.46,0,''),(-.80,.76,-.22,.80,.80,.32,0,'')],['#mezar'],[.2])
    # kemik yığını: uzun kemikler + kafatası
    torna('_k',[(0,0,0),(.026,.005,0),(.030,.03,0),(.013,.06,0),(.012,.30,0),(.028,.33,0),(.026,.36,0),(0,.365,0)],['#kemik'],[.45],8);k=MOD['_k'];yk=dict(k);yk['P']=np.stack([k['P'][:,1]-.18,k['P'][:,0]+.03,-k['P'][:,2]],1);yk['N']=np.stack([k['N'][:,1],k['N'][:,0],-k['N'][:,2]],1)
    c=np.cross(yk['P'][1::3]-yk['P'][::3],yk['P'][2::3]-yk['P'][::3])
    if (c*yk['N'][::3]).sum()<0:
        for a in 'PNU': yk[a]=yk[a].reshape(-1,3,yk[a].shape[1])[:,::-1].reshape(-1,yk[a].shape[1]).copy()
    torna('_f',[(0,.22,0),(.05,.212,0),(.083,.18,0),(.092,.14,0),(.080,.095,0),(.062,.07,0),(.058,.02,0),(.045,0,0),(0,0,0)],['#kemik'],[.45],16);kutumodel('_g',[(-.050,.098,.055,-.016,.132,.088,0,''),(.016,.098,.055,.050,.132,.088,0,''),(-.010,.070,.06,.010,.090,.087,0,''),(-.036,.030,.03,.036,.036,.064,0,'')],['#siyah'],[.02])
    ku=[(yk,R_.uniform(-.35,.35),R_.uniform(0,.05),R_.uniform(-.2,.2),R_.uniform(0,360),R_.uniform(.8,1.15)) for _ in range(9)]
    for x,z,r in((-.18,.05,20),(.16,.12,-35),(.02,-.15,5)): ku+=[(MOD['_f'],x,.06,z,r,(.9,1,1.1)),(MOD['_g'],x,.06,z,r,(.95,1,1.12))]
    birles2('kemikU',ku)
if AD=='orman':
    for t in range(3):
        rr=random.Random(t);pr=[(.0,11.5,0),(.05,11,0),(.10,8.5,0),(.14,6,0),(.17,3.5,0),(.19,1.6,0),(.215,.7,0),(.26,.25,0),(.36,.0,0)];torna('_a',pr,['m/_kabuk'],[.08],9);a=MOD['_a']
        # torna adımları çok sık: boyuna seyrelt
        P=[];N=[];U=[];n=9
        for (r0,y0,_),(r1,y1,_) in zip(pr,pr[1:]):
            for i in range(n):
                q=[]
                for r,y,k in((r0,y0,i),(r1,y1,i),(r1,y1,i+1),(r0,y0,i+1)): an=2*math.pi*k/n;e=1+.10*math.sin(k%n*2.3+t);q.append(((r*math.cos(an)*e+.05*math.sin(y*.5+t),y,r*math.sin(an)*e+.05*math.cos(y*.6+t)),(math.cos(an),.05,math.sin(an)),(k/n*2,y*.45)))
                for w in(0,2,1,0,3,2): P.append(q[w][0]);N.append(q[w][1]);U.append(q[w][2])
        for b in range(9):   # kuru dallar
            y=rr.uniform(1.9,7);an=rr.uniform(0,6.28);L=rr.uniform(.5,1.5);d=np.array([math.cos(an),rr.uniform(-.25,.35),math.sin(an)]);d/=np.linalg.norm(d);s=np.array([.05*math.sin(y*.5+t),y,.05*math.cos(y*.6+t)]);u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);v=np.cross(u,d)
            for (p0,p1,r0,r1) in((s,s+d*L*.55,.028,.017),(s+d*L*.55,s+d*L+np.array([0,-.12*L,0]),.017,.003)):
                for i in range(4):
                    q=[]
                    for p,r,k in((p0,r0,i),(p1,r1,i),(p1,r1,i+1),(p0,r0,i+1)): g=2*math.pi*k/4;nn=u*math.cos(g)+v*math.sin(g);q.append((p+nn*r,nn,(k/4*.3,float(np.dot(p-s,d))*.45)))
                    for w in(0,2,1,0,3,2): P.append(q[w][0]);N.append(q[w][1]);U.append(q[w][2])
        P,N,U=np.array(P,'f4'),np.array(N,'f4'),np.array(U,'f4');c=np.cross(P[1::3]-P[::3],P[2::3]-P[::3]);bad=(c*N[::3]).sum(1)<0
        for a in(P,N,U): q=a.reshape(-1,3,a.shape[1]);q[bad]=q[bad][:,::-1]
        MOD['agac%dU'%t]=dict(P=P,N=N,U=U,mats=[['m/_kabuk',len(P)//3,0]],alb=[.08])
    P=[];N=[];U=[];rr=random.Random(3)
    for b in range(13):
        y=rr.uniform(4.6,10.6);an=b*2.4;L=2.6*(1.25-(y-4)/9);d=np.array([math.cos(an),-.22,math.sin(an)]);v=np.array([-math.sin(an),0,math.cos(an)])*L*.45;s=np.array([0,y,0]);q=[s-v,s+d*L-v,s+d*L+v,s+v];uv=[(0,0),(1,0),(1,1),(0,1)]
        for w in(0,1,2,0,2,3): P.append(q[w]);N.append((0,1,0));U.append(uv[w])
    MOD['tacU']=dict(P=np.array(P,'f4'),N=np.array(N,'f4'),U=np.array(U,'f4'),mats=[['m/dalkart',len(P)//3,1]],alb=[.03])
    kutumodel('_m',[(-.30,0,-.07,.30,.62,.07,0,'y-'),(-.24,.62,-.07,.24,.74,.07,0,'y-'),(-.15,.74,-.07,.15,.81,.07,0,'y-'),(-.4,0,-.16,.4,.09,.16,0,'y-')],['#mezar'],[.2]);MOD['mezarU']=MOD['_m'];kutumodel('hacU',[(-.045,0,-.03,.045,1.15,.03,0,''),(-.32,.74,-.026,.32,.83,.026,0,'')],['#ahsap'],[.08])
    # iğne yapraklı dal kartı
    from PIL import ImageDraw
    W_=512;im=Image.new('RGBA',(W_,W_),(18,26,16,0));dr=ImageDraw.Draw(im);rr=random.Random(5);dr.line((0,256,500,256),fill=(34,26,18,255),width=9)
    for i in range(46):
        x=10+i*10.5;L=(1-(x/520)**1.7)*235+14
        for s in(-1,1):
            ex=x+L*.55;ey=256+s*L;dr.line((x,256,ex,ey),fill=(30,26,16,255),width=4)
            for k in range(int(L/5)):
                t=k*5/L;px=x+(ex-x)*t;py=256+(ey-256)*t
                for a in(-1,1): g=rr.randint(0,22);dr.line((px,py,px+rr.uniform(9,18),py+s*rr.uniform(2,12)*a+a*7),fill=(20+g,34+g,20+g//2,255),width=3)
    im.save('/home/claude/kk/oyun/m/dalkart.webp',quality=80);Image.new('RGB',(8,8),(128,128,220)).save('/home/claude/kk/oyun/m/dalkartn.webp')
# ---------- pişir + yaz
P_=bol('# ---------- ÜÇGENLER','# ---------- ÇIKTI')
P_=P_.replace("L=[[0,0,0,1.98,0,0,0,0,0,0,0,4.6,.07],[0,0,0,.38,3.12,0,0,0,0,0,0,1.15,.12]]","L=[[0,0,0,1.98,0,0,0,0,0,0,0,4.6,.07]]+ek").replace("LAMBA=[(6.6","_X=[(6.6").replace("'./iz2'","'/home/claude/kk/iz3'").replace("'isik.webp'","AD+'.webp'").replace("/tmp/kk/in.bin","/tmp/kk/in_"+AD).replace("/tmp/kk/out.bin","/tmp/kk/out_"+AD).replace("/tmp/kk/isik.png","/tmp/kk/isik_%s.png"%AD)
SCK=json.load(open('/home/claude/kk/oyun/bina.json'))['sc'][0]
P_=P_.replace("print('ölçek',SC)","SC[0]=SCK;print('ölçek',SC)")
if SP=='0': P_=P_.replace("subprocess.run(['/home/claude/kk/iz3'","(lambda *a,**k:0)(['x'")   # yalnız yeniden kodla
# masa ve avize ışığı kesmesi için katı olarak eklenir, çıktıya yazılmaz
P_=P_.replace("np.percentile(O[:,g][O[:,g]>1e-4],99.3)","(np.percentile(O[:,g][O[:,g]>1e-4],99.3) if (O[:,g]>1e-4).any() else 1.)")
P_=P_.replace("TR=np.concatenate(TR)","\nfor _n,_y in(('masaU',0),('avizeU',1.92)): _m=MOD[_n];tri(_m['P']+np.array([0,_y,0]),.1,0)\nTR=np.concatenate(TR)")
exec(P_)
C_=bol('# ---------- ÇIKTI',"subprocess.run(['python3'").replace("OUT+'bina.bin'","OUT+AD+'.bin'").replace("OUT+'bina.json'","OUT+AD+'.json'").replace("OUT+f'm/_","'/home/claude/kk/oyun/'+f'm/_").replace("if m in('kece','iran'): continue","if m in('kece','iran') or os.path.exists(f'/home/claude/kk/oyun/m/_{m}.webp'): continue").replace("'lamba':LAMBA}","'lamba':LAMBA,'alev':ALEV,'tup':TUP,'nok':NOK,'sinir':SINIR,'c':C}")
exec(C_);print(AD,'üçgen',len(TR),'yer',len(Y))
