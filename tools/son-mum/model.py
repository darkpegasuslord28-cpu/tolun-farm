# Poly Haven modellerini sadeleştir → /tmp/kk/mod/<ad>.npz + dokular
import bpy,glob,os,sys,numpy as np
from PIL import Image
OUT='/home/claude/kk/oyun/m/';os.makedirs(OUT,exist_ok=True)
T=dict(koltuk=3200,kanepe=2200,tv=1500,yatak=4500,dolap=4000,komodin=1500,konsol=2600,sifoniyer=2600,avize=4000,sallanan=3600,masa=2400,sandalye=3000,saat=1500,duvarsaati=4000,ayna=2600,cerceve1=700,cerceve2=1200,cerceve3=1000,bitki=4200,bitki2=1800,tekerlekli=7000,monoblok=2400,tupyangin=1800,pano=1600,cop=1800,valiz=2200,mum=3000,radyo=1600,telefon=2600,lamba=2400,sehpa=1800,raf=182,kitap=2000,sepet=1600,bust=3600,cuce=3600,ordek=1600,ocak=2600,ayakkabi=2600,sandik=3600,kova=1400,kaset=1800,walkman=1600,copposet=1500,supurge=900,merdivenm=1000,koli=800,duvarlamba=1200,tv2=1600,cerceve4=900,cerceve5=1000,cerceve6=1000,kedi=2600,calar=1400,yemekmasa=1400,ketil=1600,dolap2=2000,ampul=600,top=6000,yesilk=3600,satranc=5200,kadeh=1800,sise=2400,gazlamba=2200,boga=3600,at=3400,gotik=4600,fil=2600,koseat=1600,cay=4200,cikrik=4200,kitaplik=3600,kitap2=1600,mercek=1000,kamera=2400,pusula=1600,vazo=1400,vazo2=1400,samdan=1200,gemi=7000,tahta=1400,fici=1800,sandikk=1400,dart=900,puf=1200,paravan=1800,divan=3600,soba=3000,dolap3=2400,nar=900,kandil=1400,aslan=2800,testi=1200,ukulele=2400,beyztop=700,durbun=2200,dolapc=2800,cekmece=1600,kase=800,elma=600,iskemle=900,raf2=1600,daktilo=3600,mikroskop=2600,fare=2200,telefon2=2400,fener2=2000,fenerav=2400,ymasa=2400,ymasa2=2400)
only=sys.argv[1:]
for d in sorted(glob.glob('/home/claude/m/model/*')):
    n=os.path.basename(d)
    if n not in T or (only and n not in only) or (not only and os.path.exists(f'/tmp/kk/mod/{n}.npz')): continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try: bpy.ops.import_scene.gltf(filepath=d+'/m.gltf')
    except Exception as e: print('HATA',n,e);continue
    ms=[o for o in bpy.data.objects if o.type=='MESH']
    if n=='valiz': 
        ms2=[o for o in ms if (o.matrix_world@o.data.vertices[0].co).x>0]; [bpy.data.objects.remove(o) for o in ms if o not in ms2]; ms=ms2
    if n=='cop':
        ms2=[o for o in ms if (o.matrix_world@o.data.vertices[0].co).x<-0.3]; [bpy.data.objects.remove(o) for o in ms if o not in ms2]; ms=ms2
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0002);bpy.ops.object.mode_set(mode='OBJECT')
    nt=sum(len(p.vertices)-2 for p in o.data.polygons)
    if o.data.shape_keys: o.shape_key_clear()
    if nt>T[n]:
        m=o.modifiers.new('d','DECIMATE');m.ratio=T[n]/nt;bpy.ops.object.modifier_apply(modifier='d')
    try: bpy.ops.object.shade_smooth_by_angle(angle=.75)
    except Exception: bpy.ops.object.shade_smooth()
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers[0].data;cn=me.corner_normals
    P=[];N=[];U=[];M=[]
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.vertices[me.loops[l].vertex_index].co;q=cn[l].vector;P.append((v.x,v.z,-v.y));N.append((q.x,q.z,-q.y));U.append((uv[l].uv.x,1-uv[l].uv.y))
        M.append(t.material_index)
    P=np.array(P,'f4');N=np.array(N,'f4');U=np.array(U,'f4');M=np.array(M)
    if n in('valiz','cop'): P[:,0]-=(P[:,0].min()+P[:,0].max())/2
    od=np.argsort(M,kind='stable');P=P.reshape(-1,3,3)[od].reshape(-1,3);N=N.reshape(-1,3,3)[od].reshape(-1,3);U=U.reshape(-1,3,2)[od].reshape(-1,2);M=M[od]
    mats=[];alb=[]
    use=sorted(set(M.tolist()));big=max(use,key=lambda i:(M==i).sum())
    for i in use:
        mt=me.materials[i];b=next((x for x in mt.node_tree.nodes if x.type=='BSDF_PRINCIPLED'),None)
        def tex(inp):
            s=b.inputs[inp]
            if not s.links: return None
            q=[s.links[0].from_node]
            while q:
                x=q.pop(0)
                if x.type=='TEX_IMAGE': return x.image
                for k in x.inputs:
                    for ln in k.links: q.append(ln.from_node)
        def arr(im,sz):
            p=bpy.path.abspath(im.filepath);p=p if os.path.exists(p) else os.path.join(d,'textures',os.path.basename(p));return Image.open(p)
        sz=512 if i==big else 256
        c=tex('Base Color');nm=tex('Normal');r=tex('Roughness')
        if c:
            ci=arr(c,sz);al=ci.mode in('RGBA','LA') and np.array(ci.convert('RGBA'))[...,3].min()<128
            ci=ci.convert('RGBA' if al else 'RGB').resize((sz,sz),Image.LANCZOS)
        else:
            q=b.inputs['Base Color'].default_value;ci=Image.new('RGB',(8,8),tuple(int(255*min(1,q[k])**(1/2.2)) for k in range(3)));al=0
        ci.save(f'{OUT}{n}_{i}.webp',quality=84,method=5)
        a=np.array(ci.convert('RGB'),'f4')/255;alb.append(float((a**2.2).mean()))
        nn=np.zeros((sz//(1 if sz==512 else 1),)*2+(3,),'u1');nn[:]=(128,128,150)
        if nm: nn[...,:2]=np.array(arr(nm,sz).convert('RGB').resize((sz,sz),Image.LANCZOS))[...,:2]
        rv=None
        if r:
            ra=np.array(arr(r,sz).convert('RGB').resize((sz,sz),Image.LANCZOS));nn[...,2]=ra[...,1]
        else: nn[...,2]=int(255*b.inputs['Roughness'].default_value)
        Image.fromarray(nn).save(f'{OUT}{n}_{i}n.webp',quality=86,method=5)
        mats.append([int(i),int((M==i).sum()),int(bool(al))])
    np.savez(f'/tmp/kk/mod/{n}.npz',P=P,N=N,U=U,mats=np.array(mats),alb=np.array(alb));print('OK',n,len(P)//3,mats,flush=True)
