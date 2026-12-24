import subprocess as S,numpy as np,os
from scipy.signal import butter,sosfilt
D='/home/claude/m/ses/';O='/home/claude/k/oyun/ses/';SR=32000
def ld(n): return np.frombuffer(S.run(['ffmpeg','-v','error','-i',D+n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').copy()
def sv(n,a,pk=.89,br='56k'):
    a=a/(abs(a).max()+1e-9)*pk;S.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',br,O+n+'.mp3'],input=a.astype('<f4').tobytes(),check=True);print(n,round(len(a)/SR,2),end=' | ')
def trim(a,th=.02):
    i=np.where(abs(a)>th*abs(a).max())[0];return a[max(0,i[0]-200):i[-1]+2000]
def fade(a,i=.004,o=.05): 
    i=int(i*SR);o=min(int(o*SR),len(a)//2);a=a.copy();a[:i]*=np.linspace(0,1,i);a[-o:]*=np.linspace(1,0,o);return a
def loop(a,sec,st=1.,x=1.):   # çapraz geçişli döngü
    st=int(st*SR);n=int(sec*SR);x=int(x*SR);a=a[st:]
    n=min(n,len(a)-x-1);b=a[:n].copy();w=np.sqrt(np.linspace(0,1,x));b[:x]=a[:x]*w+a[n:n+x]*np.sqrt(np.linspace(1,0,x));return b
def adimlar(n,pre,k,uz=.42,hp=60):
    a=ld(n);a=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),a);e=np.convolve(abs(a),np.ones(320)/320,'same');th=np.percentile(e,99.5)*.45;on=[];i=0
    while i<len(e):
        if e[i]>th: on.append(i);i+=int(.30*SR)
        else:i+=80
    L=[]
    for o in on:
        s=a[max(0,o-int(.012*SR)):o+int(uz*SR)]
        if len(s)>int(uz*SR)*.9: L.append(s)
    L.sort(key=lambda s:-abs(s).max());L=L[len(L)//6:][:k];print('\n',n,len(on))
    for j,s in enumerate(L): sv(f'{pre}{j}',fade(s,.002,.12),.8)
adimlar('adim_merdiven_0','adim',7);adimlar('adim_2','tahta',5)
for o,n,mx in(('vur','kapi_vur_2',3),('vur2','kapi_vur_1',2.5),('kapan','kapi_kapan_0',2),('kapan2','kapi_kapan_1',3),('gicir','kapi_gicir_0',5),('gicir2','kapi_gicir_2',5),('kilit','kilit_1',4),('dugme','dugme_0',1.2),('zil','zil_0',4),('diafon','diafon_1',2),('telefon','telefon_2',9),('cocuk','cocuk_0',5),('ciglik','ciglik_2',3),('kemik','kiyma_1',2),('kemik2','kiyma_2',2),('gong','gong_1',9),('demir','demirkapi_1',3),('zincir','zincir_0',4),('kopek','kopek_2',6),('telkapa','tel_1',2),('kasakoy','kasa_1',2),('ampulkir','cam_0',2),('kaset','kasa_2',4),('keman','keman_1',6),('kahir','nefes_2',4),('asansor','asansor_0',16),('gurul','gurultu_0',5),('oksur','oksuruk_1',3)):
    try: a=trim(ld(n));a=a[:int(mx*SR)];sv(o,fade(a,.003,.25 if mx>2 else .06))
    except Exception as e: print('HATA',o,n,repr(e))
for o,n,sec,st in(('l_nefes','nefes_1',14,2),('l_nefes2','nefes_0',9,.5),('l_fisilti','fisilti_0',18,.5),('l_fisilti2','fisilti_1',16,.5),('l_saat','saat_1',12,1),('l_su','su_0',18,1),('l_ampul','ampul_0',8,1),('l_cizirti','cizirti_0',4,.2),('l_drone','elektrik_0',12,1),('l_drone2','elektrik_1',18,2),('l_ruzgar','firtina_0',24,4),('l_kalp','kalp_0',3.4,.2),('l_ninni','ninni_2',20,.5),('l_buz','motor_0',8,2)):
    try: sv(o,loop(ld(n),sec,st,min(1,sec/5)))
    except Exception as e: print('HATA',o,n,repr(e))
