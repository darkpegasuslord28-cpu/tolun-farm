"""Son Sığınak oyunu: İstanbul'un OpenStreetMap verisini oyun karelerine çevirir. Veri: © OpenStreetMap katkıcıları, ODbL.
Doku: Poly Haven (CC0). Çıktı: out/ist/*.json, out/tex/*.jpg"""
import osmium, json, math, os, io, collections, urllib.request, sys
from shapely import wkb as W, prepared
from shapely.geometry import box, LineString, Polygon, Point
from shapely.ops import unary_union, polygonize, linemerge
from shapely.strtree import STRtree
L0,B0,L1,B1=28.92,40.955,29.16,41.095   # güney-batı, kuzey-doğu
KX=111320*math.cos(math.radians(41.02)); KY=110950.0
WX=int((L1-L0)*KX)//1024*1024; WZ=int((B1-B0)*KY)//1024*1024
def P(lon,lat): return ((lon-L0)*KX, (B1-lat)*KY)      # x doğu, z güney (metre)
BB=box(0,0,WX,WZ); RS=1024
def proj(g):
    from shapely.ops import transform
    return transform(lambda x,y,z=None:P(x,y),g)
fab=osmium.geom.WKBFactory()
blds=[];roads=[];coast=[];water=[];green=[];pois=[];adm=[];stations=[]
RW={'motorway':14,'trunk':12,'primary':11,'secondary':9,'tertiary':8,'residential':6,'unclassified':6,'living_street':5,'pedestrian':6,'service':4,'footway':2,'steps':2,'motorway_link':6,'trunk_link':6,'primary_link':6,'secondary_link':6,'tertiary_link':6,'rail':4,'tram':3}
def inb(o): return True
class H(osmium.SimpleHandler):
    def node(s,n):
        t=n.tags
        if not (L0<=n.location.lon<=L1 and B0<=n.location.lat<=B1): return
        x,z=P(n.location.lon,n.location.lat)
        if t.get('railway') in('station','halt') or t.get('station')=='subway' or t.get('amenity')=='ferry_terminal':
            if t.get('name'): stations.append((t.get('name'),x,z,'iskele' if t.get('amenity')=='ferry_terminal' else 'istasyon'))
        k=t.get('amenity') or t.get('shop') or t.get('tourism') or t.get('historic')
        if k: pois.append((k,t.get('name',''),x,z))
    def way(s,w):
        t=w.tags
        try:
            if t.get('natural')=='coastline': coast.append(proj(W.loads(fab.create_linestring(w),hex=True)))
            k=t.get('highway') or (t.get('railway') if t.get('railway') in('rail','tram') else None)
            if k in RW and t.get('tunnel','no')=='no' and t.get('area')!='yes':
                g=proj(W.loads(fab.create_linestring(w),hex=True))
                if g.intersects(BB): roads.append((k,t.get('name',''),1 if t.get('bridge','no')!='no' else 0,g))
        except Exception: pass
    def area(s,a):
        t=a.tags
        b=t.get('building');adml=t.get('admin_level') if t.get('boundary')=='administrative' else None
        w=t.get('natural')=='water' or t.get('waterway')=='riverbank'
        gk=('park' if t.get('leisure') in('park','garden','pitch','playground') else 'orman' if t.get('landuse')=='forest' or t.get('natural')=='wood' else 'mezar' if t.get('landuse')=='cemetery' or t.get('amenity')=='grave_yard' else 'cim' if t.get('landuse') in('grass','meadow') or t.get('natural') in('scrub','grassland') else 'asker' if t.get('landuse')=='military' else 'sanayi' if t.get('landuse')=='industrial' else None)
        am=t.get('amenity') or t.get('shop') or t.get('tourism') or t.get('historic')
        if not(b or adml in('6','8') or w or gk or am): return
        try: g=proj(W.loads(fab.create_multipolygon(a),hex=True)).buffer(0)
        except Exception: return
        if not g.intersects(BB): return
        if adml: adm.append((adml,t.get('name',''),g)); return
        if b and b!='no':
            try: lv=int(float(t.get('building:levels','0')))
            except: lv=0
            try: ht=float(str(t.get('height','0')).split()[0])
            except: ht=0
            blds.append((a.id,b,lv or round(ht/3.2),t.get('name',''),am or '',t.get('religion',''),g))
        elif w: water.append(g)
        elif gk: green.append((gk,t.get('name',''),g))
        if am and not b: c=g.representative_point();pois.append((am,t.get('name',''),c.x,c.y))
H().apply_file('Istanbul.osm.pbf',locations=True,idx='flex_mem')
print('ham',len(blds),len(roads),len(coast),len(water),len(green),len(pois),len(adm),len(stations),flush=True)
# deniz: kıyı çizgisinde kara solda. z ekseni ters olduğu için sağ/sol işareti değişir
lines=[c.intersection(BB) for c in coast]; lines=[l for l in lines if not l.is_empty]
polys=list(polygonize(unary_union(lines+[BB.boundary])))
segs=[]
for c in coast:
    p=list(c.coords)
    for a,b in zip(p,p[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1])
        if d>1: segs.append((((a[0]+b[0])/2,(a[1]+b[1])/2),((b[0]-a[0])/d,(b[1]-a[1])/d)))
tr=STRtree(polys);vote=collections.Counter()
for (mx,mz),(dx,dz) in segs:
    for sgn in(1,-1):
        # (dx,dz) coğrafi doğu-güney; coğrafi sol = (dz,-dx)
        q=Point(mx+dz*.8*sgn,mz-dx*.8*sgn)
        for i in tr.query(q):
            if polys[i].contains(q): vote[int(i)]+=sgn      # + kara, - deniz
sea=unary_union([p for i,p in enumerate(polys) if vote[i]<0]+water).buffer(0)
print('poligon',len(polys),'deniz km2',sea.area/1e6,flush=True)
os.makedirs('out/ist',exist_ok=True)
def rings(g):
    o=[]
    for p in ([g] if g.geom_type=='Polygon' else getattr(g,'geoms',[])):
        if p.geom_type=='Polygon' and p.area>2: o.append([p.exterior]+list(p.interiors))
    return o
Q=2 # yarım metre
def enc(r,ox,oz,tol=.35):
    c=list(r.simplify(tol).coords)
    out=[];px=pz=0
    for x,z in((round((a[0]-ox)*Q),round((a[1]-oz)*Q)) for a in c): out+= [x-px,z-pz];px,pz=x,z
    return out
KIND={'hospital':'hastane','clinic':'hastane','doctors':'hastane','pharmacy':'eczane','police':'karakol','school':'okul','kindergarten':'okul','college':'okul','university':'okul','supermarket':'market','convenience':'market','greengrocer':'market','bakery':'firin','restaurant':'lokanta','fast_food':'lokanta','cafe':'kahve','fuel':'benzin','bank':'banka','library':'okul','place_of_worship':'ibadet','fire_station':'itfaiye','museum':'muze','hotel':'otel','hardware':'nalbur','doityourself':'nalbur','car_repair':'tamir','clothes':'giyim','books':'kitapci','electronics':'elektronik','mobile_phone':'elektronik','attraction':'','castle':'muze','townhall':'ofis','cinema':'kahve','theatre':'kahve','mall':'market','department_store':'market','furniture':'giyim','butcher':'market','tower':'kule'}
BK={'mosque':'ibadet','church':'ibadet','synagogue':'ibadet','school':'okul','university':'okul','hospital':'hastane','industrial':'sanayi','warehouse':'sanayi','retail':'market','commercial':'ofis','office':'ofis','supermarket':'market','hotel':'otel','house':'ev','detached':'ev','apartments':'apartman','military':'asker','garage':'garaj','garages':'garaj','roof':'','construction':'insaat','train_station':'istasyon','kiosk':'market'}
bt=STRtree([b[6] for b in blds]);poi_of=collections.defaultdict(list)
for k,n,x,z in pois:
    v=KIND.get(k)
    if not v: continue
    q=Point(x,z)
    for i in bt.query(q.buffer(1)):
        if blds[int(i)][6].distance(q)<1: poi_of[int(i)].append((v,n));break
PUB={'hastane','okul','ibadet','karakol','muze','kule','itfaiye','istasyon'}
def cells(g):
    a=g.bounds
    for i in range(max(0,int(a[0]//RS)),min(WX//RS-1,int(a[2]//RS))+1):
        for j in range(max(0,int(a[1]//RS)),min(WZ//RS-1,int(a[3]//RS))+1): yield i,j
R=collections.defaultdict(lambda:{'b':[],'r':[],'s':[],'g':[],'n':['']})
def ni(c,n):
    if not n: return 0
    if n not in c['n']: c['n'].append(n)
    return c['n'].index(n)
cnt=collections.Counter();big=[]
for i,(id,b,lv,name,am,rel,g) in enumerate(blds):
    ps=poi_of.get(i,[]);k=BK.get(b,'') or KIND.get(am,'')
    pr=[v for v,_ in ps]
    if not k or k in('apartman','ev','ofis'):
        for v in('ibadet','hastane','karakol','okul','muze','kule','itfaiye'):
            if v in pr: k=v;break
    shop='' if k in PUB else next((v for v in pr if v not in PUB),'')
    nm=name if (k in PUB) else ''
    if not nm: nm=next((n for v,n in ps if v==k and v in PUB and n),'')
    cnt[k or shop or '?']+=1
    if k=='ibadet' and (rel and rel!='muslim' or b in('church','synagogue')): k='ibadet2'
    rr=rings(g)
    if not rr: continue
    r=max(rr,key=lambda q:Polygon(q[0]).area)
    if Polygon(r[0]).area<12: continue
    if nm and k in PUB|{'ibadet2'}: c=g.representative_point();big.append([k,nm,round(c.x),round(c.y),round(g.area)])
    for c in cells(g):
        d=R[c];ox,oz=c[0]*RS,c[1]*RS
        d['b'].append([id%10**9,min(lv,30),k,shop,ni(d,nm),enc(r[0],ox,oz)]+([[enc(q,ox,oz) for q in r[1:]]] if len(r)>1 else []))
for k,n,br,g in roads:
    for c in cells(g):
        ox,oz=c[0]*RS,c[1]*RS;q=g.intersection(box(ox-8,oz-8,ox+RS+8,oz+RS+8));d=R[c]
        for l in ([q] if q.geom_type=='LineString' else [x for x in getattr(q,'geoms',[]) if x.geom_type=='LineString']):
            if l.length>1: d['r'].append([k,RW[k],ni(d,n),br,enc(l,ox,oz,.6)])
for i in range(WX//RS):
    for j in range(WZ//RS):
        ox,oz=i*RS,j*RS;bx=box(ox-2,oz-2,ox+RS+2,oz+RS+2);d=R[(i,j)]
        for r in rings(sea.intersection(bx)): d['s'].append([enc(q,ox,oz,.6) for q in r])
for k,n,g in green:
    for c in cells(g):
        ox,oz=c[0]*RS,c[1]*RS;d=R[c]
        for r in rings(g.intersection(box(ox-2,oz-2,ox+RS+2,oz+RS+2))): d['g'].append([k,ni(d,n)]+[enc(q,ox,oz,.8) for q in r])
tot=0
for (i,j),d in R.items():
    s=json.dumps(d,ensure_ascii=False,separators=(',',':'));tot+=len(s);open(f'out/ist/{i}_{j}.json','w').write(s)
# mahalle/ilçe ızgarası (64 m)
G=64;nx,nz=WX//G,WZ//G;names=[''];grid=[0]*(nx*nz)
A8=[a for a in adm if a[0]=='8'];A6=[a for a in adm if a[0]=='6'];t8=STRtree([a[2] for a in A8]) if A8 else None;t6=STRtree([a[2] for a in A6]) if A6 else None
def look(t,A,q):
    if not t: return ''
    for i in t.query(q):
        if A[int(i)][2].contains(q): return A[int(i)][1]
    return ''
idx={'':0}
for z in range(nz):
    for x in range(nx):
        q=Point(x*G+G/2,z*G+G/2);m=look(t8,A8,q);il=look(t6,A6,q);s=(m+'|'+il) if (m or il) else ''
        if s not in idx: idx[s]=len(names);names.append(s)
        grid[z*nx+x]=idx[s]
rle=[];
for v in grid:
    if rle and rle[-2]==v: rle[-1]+=1
    else: rle+=[v,1]
# küçük genel harita: su/yol/bina yoğunluğu 16 m
json.dump({'w':WX,'h':WZ,'rs':RS,'bbox':[L0,B0,L1,B1],'g':G,'names':names,'grid':rle,'st':[[n,round(x),round(z),k] for n,x,z,k in stations if 0<x<WX and 0<z<WZ],'lm':sorted(big,key=lambda b:-b[4])[:900],'src':'© OpenStreetMap contributors, ODbL'},open('out/ist/index.json','w'),ensure_ascii=False,separators=(',',':'))
from PIL import Image,ImageDraw
im=Image.new('RGB',(WX//8,WZ//8),(196,188,170));dr=ImageDraw.Draw(im)
def poly(r,c): 
    if len(r.coords)>2: dr.polygon([(x/8,z/8) for x,z in r.coords],fill=c)
for k,n,g in green:
    for r in rings(g.intersection(BB)): poly(r[0],(120,140,84) if k!='mezar' else (110,122,100))
for r in rings(sea):
    poly(r[0],(44,92,108)); 
    for q in r[1:]: poly(q,(196,188,170))
for b in blds:
    for r in rings(b[6]): poly(r[0],(134,104,86))
for k,n,br,g in roads:
    if RW[k]>=6 and k not in('rail','tram'): dr.line([(x/8,z/8) for x,z in g.coords],fill=(246,238,220) if RW[k]<9 else (238,186,96),width=1 if RW[k]<11 else 2)
im.save('out/ist/harita.jpg',quality=82)
print('dosya',len(R),'MB',tot/1e6,cnt.most_common(40),'mahalle',len(names),'durak',len(stations),flush=True)
