import numpy as np,math
from PIL import Image,ImageFilter,ImageDraw
from scipy.ndimage import gaussian_filter
O='/home/claude/kk/oyun/m/'
# kirli krem duvar
a=np.array(Image.open('/home/claude/m/tex/duvar2_d.jpg').convert('RGB').resize((512,512),Image.LANCZOS)).astype('f4')/255;g=a.mean(2,keepdims=True);g=(g-g.mean())*1.25+.60;b=np.clip(g*[1.0,.945,.83]+(a-a.mean((0,1)))*.12,0,1);Image.fromarray((b*255).astype('u1')).save(O+'_duvar2.webp',quality=86)
# duvar kâğıdı: 70'ler şam deseni
S=1024;im=Image.new('L',(S,S),0);d=ImageDraw.Draw(im)
def motif(cx,cy,s):
    for k in(-1,1):
        P=[];Q=[]
        for i in range(61):
            t=i/60;r=s*(math.sin(math.pi*t)**.8)*(.62+.38*math.sin(3*math.pi*t));P.append((cx+k*r*.62,cy-s+2*s*t));Q.append((cx+k*r*.36,cy-s+2*s*t))
        d.line(P,fill=255,width=int(s*.075));d.line(Q,fill=200,width=int(s*.05))
        for j in range(4):
            y=cy-s*.55+j*s*.36;R=s*.17;d.ellipse((cx+k*s*.33-R,y-R*.6,cx+k*s*.33+R,y+R*.6),outline=235,width=int(s*.035))
    d.ellipse((cx-s*.12,cy-s*.2,cx+s*.12,cy+s*.2),fill=230);d.ellipse((cx-s*.06,cy-s*.92,cx+s*.06,cy-s*.72),fill=255);d.ellipse((cx-s*.06,cy+s*.72,cx+s*.06,cy+s*.92),fill=255)
for cx,cy in((256,256),(768,256),(256,768),(768,768)): motif(cx,cy,205)
for cx in(0,512,1024):
    for cy in(0,512,1024): motif(cx,cy,95)
m=np.array(im.filter(ImageFilter.GaussianBlur(1.4))).astype('f4')/255;x=np.arange(S);st=((x//32)%2)[None,:]*.06
rng=np.random.default_rng(4);n=lambda s:(lambda q:(q-q.mean())/q.std())(gaussian_filter(rng.standard_normal((S,S)),s,mode='wrap'));kir=np.clip(1-.055*np.maximum(0,n(60))-.03*n(9)-.02*n(1),.5,1.1)
base=np.array([.70,.66,.50]);dark=np.array([.47,.47,.33]);c=(base[None,None]*(1-st[...,None])*(1-m[...,None]*.78)+dark[None,None]*m[...,None]*.78)*kir[...,None]
Image.fromarray((np.clip(c,0,1)*255).astype('u1')).resize((512,512),Image.LANCZOS).save(O+'_kagit.webp',quality=88)
h=gaussian_filter(m,1.2,mode='wrap')*1.6+gaussian_filter(rng.standard_normal((S,S)),1.5,mode='wrap')*.12;gy,gx=np.gradient(h);nn=np.stack([np.clip(.5-gx*1.2,0,1),np.clip(.5+gy*1.2,0,1),np.full((S,S),.62)-m*.16],-1);Image.fromarray((nn*255).astype('u1')).resize((512,512),Image.LANCZOS).save(O+'_kagitn.webp',quality=88)
for m in('kece','iran'):
    Image.open(f'/home/claude/m/tex/{m}_d.jpg').resize((512,512) if m=='kece' else (1024,1024),Image.LANCZOS).save(O+f'_{m}.webp',quality=86);n=np.array(Image.open(f'/home/claude/m/tex/{m}_n.jpg').resize((512,512)));n[...,2]=np.array(Image.open(f'/home/claude/m/tex/{m}_r.jpg').convert('L').resize((512,512)));Image.fromarray(n).save(O+f'_{m}n.webp',quality=86)
