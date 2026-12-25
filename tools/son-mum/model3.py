# Poly Haven modellerini sadeleştir → /tmp/kk/mod/<ad>.npz + dokular
import bpy,glob,os,sys,numpy as np
from PIL import Image
OUT='/home/claude/kk/oyun/m/';os.makedirs(OUT,exist_ok=True)
T=dict(kutuk1=1100,kutuk2=1100,olugovde=2400,olugovde2=2600,kokler=800,kaya=1300,kaya2=1100,kaya3=1000,kayaset=1800,egrelti=560,cali=2600,cimen=900,sokaklamba=2200,demirkapi=5200,atesyeri=1600,dal=1400,ecza=900,karyola=1700,ofismasa=1800,tabure=1000,metalraf=1800,aletdolap=2600,yangin=700,borular2=2600,askerisandik=1500,aplik=1200,variller=2600,bidon=1200,jenerator=3000,bank=630)
only=sys.argv[1:]
for d in sorted(glob.glob('/home/claude/c1/model/*')):
    n=os.path.basename(d)
    if n not in T or (only and n not in only) or (not only and os.path.exists(f'/tmp/kk/mod/{n}.npz')): continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try: bpy.ops.import_scene.gltf(filepath=d+'/m.gltf')
    except Exception as e: print('HATA',n,e);continue
    ms=[o for o in bpy.data.objects if o.type=='MESH']
    if n=='valiz': 
        ms2=[o for o in ms if (o.matrix_world@o.data.vertices[0].co).x>0]; [bpy.data.objects.remove(o) for o in ms if o not in ms2]; ms=ms2
    print(n,[(o.name,len(o.data.polygons),[round(x,2) for x in o.dimensions]) for o in ms][:8],flush=True)
    if n in('cimen','cali'):
        ms.sort(key=lambda o:len(o.data.polygons));k=ms[len(ms)//2] if n=='cimen' else ms[0];[bpy.data.objects.remove(o) for o in ms if o is not k];ms=[k]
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
    if n in('valiz','cop','cimen','cali','kayaset','kokler','olugovde','olugovde2','kutuk1','kutuk2','kaya','kaya2','kaya3','dal'): P[:,2]-=(P[:,2].min()+P[:,2].max())/2;P[:,0]-=(P[:,0].min()+P[:,0].max())/2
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
