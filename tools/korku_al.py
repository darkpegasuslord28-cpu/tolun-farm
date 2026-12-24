"""Elini Bırakma (korku oyunu) malzemeleri: Poly Haven doku+model (CC0), BigSoundBank ses (CC0)."""
import json,urllib.request,urllib.parse,io,os,re,sys
from PIL import Image
UA={'User-Agent':'Mozilla/5.0 (elini-birakma-game/1.0)'}
def get(u,t=60): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
R=json.load(open(sys.argv[1]));used={'tex':{},'model':{},'ses':{}}
for d in('tex','model','ses'): os.makedirs('out/'+d,exist_ok=True)
A=json.loads(get('https://api.polyhaven.com/assets?t=textures'));M=json.loads(get('https://api.polyhaven.com/assets?t=models'))
json.dump({k:[v.get('name'),v.get('categories'),v.get('polycount')] for k,v in M.items()},open('out/modeller.json','w'));json.dump({k:v.get('categories') for k,v in A.items()},open('out/dokular.json','w'))
def sec(p,H): return next((x for x in p if x in H),None) or next((k for x in p for k in sorted(H) if x.lower() in k.lower()),None)
for n,p in R.get('tex',{}).items():
    c=sec(p,A)
    if not c: print('doku yok',n);continue
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+c))
        for kis,keys in(('d',('Diffuse','diffuse')),('n',('nor_gl',)),('r',('Rough','rough'))):
            v=next((f[k] for k in keys if k in f),None)
            if v: Image.open(io.BytesIO(get(v['1k']['jpg']['url']))).convert('RGB').save(f'out/tex/{n}_{kis}.jpg',quality=92)
        used['tex'][n]=c;print('doku',n,c,flush=True)
    except Exception as e: print('hata',n,c,repr(e))
for n,p in R.get('model',{}).items():
    c=sec(p,M)
    if not c: print('model yok',n);continue
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+c))['gltf']['1k']['gltf'];d='out/model/'+n;os.makedirs(d,exist_ok=True)
        open(d+'/m.gltf','wb').write(get(f['url']))
        for k,v in f['include'].items():
            if '_nor' in k or '.bin' in k or 'diff' in k or 'arm' in k or 'rough' in k or 'col' in k or 'alpha' in k:
                os.makedirs(os.path.dirname(d+'/'+k) or d,exist_ok=True);open(d+'/'+k,'wb').write(get(v['url']))
        used['model'][n]=c;print('model',n,c,M[c].get('polycount'),flush=True)
    except Exception as e: print('hata',n,c,repr(e))
for n,q in R.get('ses',{}).items():
    try:
        h=get('https://bigsoundbank.com/search?q='+urllib.parse.quote_plus(q)).decode('utf8','ignore')
        ids=[];
        for m in re.finditer(r'([a-zA-Z0-9\-]+)-s(\d{3,5})\.html',h):
            if m[2] not in[i[1] for i in ids]: ids.append((m[1],m[2]))
        if not ids: print('ses yok',n,q,len(h),[x for x in re.findall(r'(?:href|src|data-[a-z]+)=["\']?([^"\' >]+)',h) if 'account' not in x and 'libertivi' not in x][25:60])
        for j,(ad,i) in enumerate(ids[:R.get('ses_n',3)]):
            for u in(f'https://bigsoundbank.com/UPLOAD/mp3/{int(i):04d}.mp3',f'https://lasonotheque.org/UPLOAD/mp3/{int(i):04d}.mp3'):
                try: b=get(u);break
                except Exception as e: b=None;er=repr(e)
            if b and len(b)<9e6: open(f'out/ses/{n}_{j}.mp3','wb').write(b);used['ses'][f'{n}_{j}']=[i,ad];print('ses',n,j,i,ad,len(b),flush=True)
            else: print('ses hata',n,i,ad,er if not b else 'büyük')
    except Exception as e: print('hata',n,repr(e))
json.dump(used,open('out/kaynak.json','w'),indent=1)
