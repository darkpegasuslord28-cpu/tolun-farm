"""Poly Haven (CC0) dokularını 256 px'e indirir. İstek dosyasındaki desen sırasına göre ilk eşleşeni alır."""
import json,urllib.request,io,os,sys
from PIL import Image
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'son-siginak-game/1.0'}),timeout=60).read()
req=json.load(open(sys.argv[1]));A=json.loads(get('https://api.polyhaven.com/assets?t=textures'));os.makedirs('out/tex',exist_ok=True)
json.dump({k:v.get('tags',[])[:8] for k,v in A.items()},open('out/tex/hepsi.json','w'));used={}
for name,pats in req['tex'].items():
    c=next((p for p in pats if p in A),None) or next((k for p in pats for k in sorted(A) if p in k),None)
    if not c: print('yok',name);continue
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+c));d=f.get('Diffuse') or f.get('diffuse') or next(v for k,v in f.items() if 'iff' in k or 'olor' in k)
        im=Image.open(io.BytesIO(get(d['1k']['jpg']['url']))).convert('RGB').resize((256,256),Image.LANCZOS);im.save(f'out/tex/{name}.jpg',quality=86);used[name]=c
    except Exception as e: print('hata',name,c,e)
json.dump(used,open('out/tex/kaynak.json','w'),indent=1);print(used)
