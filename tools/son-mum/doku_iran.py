# keçe ve İran halısı dokuları (kendi çizimim)
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter
O='/home/claude/m/tex/';rng=np.random.default_rng(7);S=512
n=gaussian_filter(rng.standard_normal((S,S)),(.6,2.2),mode='wrap')+gaussian_filter(rng.standard_normal((S,S)),(2.2,.6),mode='wrap');n/=n.std();k=gaussian_filter(rng.standard_normal((S,S)),40,mode='wrap');k/=k.std()
c=np.array([.10,.30,.19])[None,None]*(1+.16*n[...,None]+.10*k[...,None]);Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(O+'kece_d.jpg',quality=93)
def nor(h,s,r):
    gy,gx=np.gradient(h);return Image.fromarray((np.stack([np.clip(.5-gx*s,0,1),np.clip(.5+gy*s,0,1),np.full(h.shape,1.)],-1)*255).astype('u1')),Image.fromarray(np.full(h.shape,int(r*255),'u1'))
a,b=nor(n,.10,.95);a.save(O+'kece_n.jpg',quality=93);b.save(O+'kece_r.jpg')
S=1024;im=Image.new('RGB',(S,S),(74,16,18));d=ImageDraw.Draw(im);A,K,L,M=(186,142,84),(22,26,48),(120,30,28),(60,78,70)
def cer(i,c): d.rectangle((i,i,S-i,S-i),fill=c)
cer(0,(34,20,16));cer(18,A);cer(30,K);cer(128,A);cer(138,L);cer(158,A);cer(166,(92,20,22))
def cicek(x,y,r,c1,c2,p=8):
    for i in range(p):
        t=2*math.pi*i/p;X,Y=x+math.cos(t)*r*.62,y+math.sin(t)*r*.62;q=r*.34;d.ellipse((X-q,Y-q,X+q,Y+q),fill=c1)
    d.ellipse((x-r*.36,y-r*.36,x+r*.36,y+r*.36),fill=c2)
for i in range(13):
    t=79+i*(S-158)/12
    for x,y in((t,79),(t,S-79),(79,t),(S-79,t)): cicek(x,y,30 if i%2 else 22,A if i%2 else L,M if i%2 else A)
def elm(cx,cy,r,c,kn=.18,p=16,ys=1.):
    P=[(cx+math.cos(a)*r*(1+kn*math.cos(p*a)),cy+math.sin(a)*r*ys*(1+kn*math.cos(p*a))) for a in np.linspace(0,2*math.pi,400)];d.polygon(P,fill=c)
for x,y in((166,166),(S-166,166),(166,S-166),(S-166,S-166)): 
    for r,c in((210,A),(200,K),(130,A),(122,L)): 
        P=[(x+math.cos(a)*r*(1+.08*math.cos(8*a)),y+math.sin(a)*r*(1+.08*math.cos(8*a))) for a in np.linspace(0,2*math.pi,300)];P=[(min(S-166,max(166,p)),min(S-166,max(166,q))) for p,q in P];d.polygon(P,fill=c)
for i in range(90):
    t=rng.uniform(0,2*math.pi);r=rng.uniform(270,430);x,y=512+math.cos(t)*r,512+math.sin(t)*r
    if 200<x<S-200 and 200<y<S-200:
        for q in(x,S-x):
            for w in(y,S-y): cicek(q,w,13,[A,M,(150,84,60)][i%3],K,6)
for r,c in((250,A),(240,K),(196,A),(188,L),(132,A),(125,K),(80,A),(73,L)): elm(512,512,r,c)
for i in range(16): t=2*math.pi*i/16;cicek(512+math.cos(t)*214,512+math.sin(t)*214,17,A,L);cicek(512+math.cos(t)*158,512+math.sin(t)*158,14,M,A)
cicek(512,512,56,A,K,12)
a=np.array(im.filter(ImageFilter.GaussianBlur(1.2))).astype('f4')/255;w=1+.10*np.sin(np.arange(S)*math.pi/2)[:,None]*np.ones((S,S));w+=.07*gaussian_filter(rng.standard_normal((S,S)),1)/.28;w*=1-.10*np.clip(gaussian_filter(rng.standard_normal((S,S)),50)*50*1.8,0,2);Image.fromarray((np.clip(a*w[...,None]*.95,0,1)*255).astype('u1')).save(O+'iran_d.jpg',quality=94)
h=gaussian_filter(rng.standard_normal((S,S)),1);a,b=nor(h/h.std()+.7*np.sin(np.arange(S)*math.pi/2)[:,None],.10,.95);a.save(O+'iran_n.jpg',quality=93);b.save(O+'iran_r.jpg')
