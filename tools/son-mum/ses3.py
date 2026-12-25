import numpy as np,subprocess as S
A='/home/claude/c1/ses/';O='/home/claude/kk/oyun/ses/';SR=44100
def oku(n): return np.frombuffer(S.run(['ffmpeg','-v','error','-i',A+n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').copy()
def yaz(ad,a,pk=.8,fi=.004,fo=.05):
    n=int(fi*SR);m=int(fo*SR)
    if n: a[:n]*=np.linspace(0,1,n)
    if m: a[-m:]*=np.linspace(1,0,m)
    a=a/abs(a).max()*pk;S.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','64k',O+ad+'.mp3'],input=a.astype('<f4').tobytes(),check=True);print(ad,round(len(a)/SR,2),'rms',round(float(np.sqrt((a**2).mean())),3))
def dongu(ad,n,b,u,x=2,pk=.7):
    a=oku(n);b=int(b*SR);u=min(int(u*SR),len(a)-b-int(x*SR));x=int(x*SR);s=a[b:b+u+x].copy();w=np.sqrt(np.linspace(0,1,x));q=s[:u].copy();q[:x]=s[:x]*w+s[u:u+x]*w[::-1];yaz(ad,q,pk,0,0)
def adim(ad,n,k,uz=.34):
    a=oku(n);e=np.convolve(a**2,np.ones(800)/800,'same')**.5;th=np.percentile(e,82);P=[];i=SR
    while i<len(a)-SR and len(P)<40:
        if e[i]>th and e[i]>1.5*e[i-1500]: P.append((float(e[i:i+6000].max()),i));i+=int(.4*SR)
        i+=200
    P.sort(reverse=True)
    for j,(_,i) in enumerate(P[2:2+k]): yaz(f'{ad}{j}',a[i-600:i-600+int(uz*SR)].copy(),.7,.005,.12)
for ad,n,b,u in(('baykus','baykus_0',0,7.9),('karga','karga_2',0,2.7),('monitor','monitor_0',0,8.9),('hiclik','hiclik_1',0,.95),('kadehtik','kadehtik_1',0,2),('kurt','kurt_0',2,9),('radyo','radyoses_2',0,4),('yudum','yudum_2',.2,2.4),('cinlama','cinlama_0',1,3)):
    a=oku(n);yaz(ad,a[int(b*SR):int((b+u)*SR)].copy(),.8,.01,.3)
dongu('l_gece','gece_1',.5,18);dongu('l_orman','orman_0',40,24);dongu('l_magara','magara_0',10,24);dongu('l_tik','bomba_1',.5,7.5,1)
adim('yaprak','yaprakadim_0',4,.42);adim('tas','cakiladim_1',4,.36)
