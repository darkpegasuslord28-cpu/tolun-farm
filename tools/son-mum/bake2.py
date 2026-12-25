import bpy,glob,os,json,struct,sys,numpy as np
from mathutils import Matrix,Quaternion,Vector
from PIL import Image
OUT='/home/claude/kk/oyun/kar/'
K=['Pelvis','Spine','Spine1','Spine2','Neck','Head','MJaw','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
PAR=[-1,0,1,2,3,4,5,4,7,8,9,4,11,12,13,0,15,16,17,0,19,20,21]
JAW={'MJaw','MBottomLip','MTongue','LMouthBottom','RMouthBottom'}
def keep(n):
    n=n.replace('Bip01 ','')
    if n in JAW: return 6
    if n in K: return K.index(n)
    if 'Finger' in n: return 10 if n[0]=='L' else 14
    return 5
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def conv(q): return (q.x,q.z,-q.y,q.w)
def cp(v): return (v.x,v.z,-v.y)
def arm(): return [o for o in bpy.data.objects if o.type=='ARMATURE'][0]
def bn(a,k): return next((b for b in a.data.bones if b.name in('Bip01 '+k,)),None)
# ---- hareketler
if 'anim' in sys.argv:
    CL=[('el','m_wave_01',4),('bosta','m_idle_neutral_01',4),('yuru','m_walk_neutral_01',0),('kos','m_run_neutral_01',0),('zyuru','m_walk_drunk',0),('zyuru2','m_walk_bruised',0),('zkos','m_run_injured',0),('zdur','m_idle_drunk_01',4),('konus','m_gestic_talk_neutral_01',5),('kahkaha','m_gestic_laugh_loud',3),('comel','m_crouch_idle',3),('kizgin','m_idle_angry_01',4),('zkos2','m_run_fast_01',0)]
    meta=[];data=[]
    for name,f,cap in CL:
        reset();bpy.ops.import_scene.fbx(filepath=glob.glob(f'/tmp/rb/Assets/Animations/*/{f}.max.fbx')[0]);a=arm();sc=bpy.context.scene
        f0,f1=a.animation_data.action.frame_range;f0=int(f0);f1=int(f1);step=2
        fr=list(range(f0,f1,step));
        if cap: fr=fr[:cap*15+8]
        Q=[];P=[]
        names=[('Bip01 '+k) for k in K];pb=[a.pose.bones.get(n) for n in names]
        for x in fr:
            sc.frame_set(x);dg=bpy.context.evaluated_depsgraph_get();ae=a.evaluated_get(dg);row=[]
            for n in names:
                b=ae.pose.bones.get(n)
                row.append(conv((ae.matrix_world@b.matrix).to_quaternion()) if b else None)
            Q.append(row);P.append(cp((ae.matrix_world@ae.pose.bones['Bip01 Pelvis'].matrix).translation))
        P=np.array(P);n=len(P);dr=(P[-1]-P[0])/(n-1);sp=float(np.hypot(dr[0],dr[2])*15)
        t=np.arange(n)[:,None];lin=dr[None]*t;lin[:,1]=0
        if sp<.25: lin[:]=0
        P=P-lin;P[:,0]-=P[:,0].mean();P[:,2]-=P[:,2].mean()
        for row in Q:
            for i in range(len(K)):
                if row[i] is None: row[i]=row[PAR[i]]
        Q=np.array(Q)
        if cap:   # döngü için son 8 kareyi başa yumuşat
            m=n-8
            for i in range(8):
                w=(i+1)/9;q=Q[m+i].copy();b=Q[i];s=np.sign((q*b).sum(-1,keepdims=True));s[s==0]=1;r=q*(1-w)*s+b*w;Q[i]=Q[i] if 0 else Q[i]
                mix=b*w+q*(1-w)*s;Q[i]=mix/np.linalg.norm(mix,axis=-1,keepdims=True);P[i]=P[i]*w+P[m+i]*(1-w)
            Q=Q[:m];P=P[:m];n=m
        # yön: +z'ye baksın
        meta.append([name,n,round(sp,3)]);data.append((Q,P));print(name,n,sp,P[0],flush=True)
    b=b''
    for Q,P in data: b+=np.clip(np.round(Q*32767),-32767,32767).astype('<i2').tobytes()+np.round(P*8000).astype('<i2').tobytes()
    open(OUT+'hareket.bin','wb').write(b);json.dump({'k':K,'p':PAR,'c':meta},open(OUT+'hareket.json','w'));print(len(b))
# ---- karakterler
AV={'m02':'Male_Adult_02','m03':'Male_Adult_03','m05':'Male_Adult_05','m07':'Male_Adult_07','m08':'Male_Adult_08','m10':'Male_Adult_10','m18':'Male_Adult_18','f08':'Female_Adult_08','f09':'Female_Adult_09','bm2':'Business_Male_02','cm1':'Construction_Male_01','mf2':'Medical_Female_02','mm4':'Medical_Male_04','pm3':'Pilot_Male_03','pol':'Police_Male_03','sec':'Security_Male_01'}
only=[x for x in sys.argv if x in AV]
if 'av' in sys.argv:
  for id,nm in AV.items():
    if only and id not in only: continue
    reset();d=glob.glob(f'/tmp/rb/Assets/Avatars/*/{nm}')[0];bpy.ops.import_scene.fbx(filepath=f'{d}/Export/{nm}.fbx');a=arm()
    ms=sorted([o for o in bpy.data.objects if o.type=='MESH'],key=lambda o:-len(o.data.polygons));o=ms[0]
    T={os.path.basename(t)[:-10]:t for t in glob.glob(d+'/Textures/*_color.tga')}
    at=Image.new('RGBA',(2048,2048),(90,80,70,255));slot={};small=0
    for m in o.data.materials:
        mn=m.name.split('.')[0];t=T.get(mn) or next((T[k] for k in T if k.split('_')[-1]==mn.split('_')[-1]),None)
        if not t: print('  doku yok',id,mn,list(T));t=T[sorted(T)[0]]
        im=Image.open(t).convert('RGBA')
        if 'opacity' not in mn: im.putalpha(255)
        if 'body' in mn: r=(0,0,1024,1024)
        elif 'head' in mn: r=(1024,0,1024,1024)
        else: r=[(0,1024,1024,1024),(1024,1024,512,512),(1536,1024,512,512),(1024,1536,512,512),(1536,1536,512,512)][small];small+=1
        at.paste(im.resize(r[2:],Image.LANCZOS),r[:2]);slot[m.name]=r
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    for md in list(o.modifiers): o.modifiers.remove(md)
    md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,(9000 if id in('m07','m10','f08','f09','m05','m08') else 7000)/len(o.data.polygons));bpy.ops.object.modifier_apply(modifier='d')
    me=o.data;me.calc_loop_triangles();mw=o.matrix_world;uv=me.uv_layers[0].data;nm3=mw.to_3x3().inverted().transposed()
    try: me.calc_normals_split()
    except Exception: pass
    gi={g.index:keep(g.name) for g in o.vertex_groups}
    V={};vb=[];ix=[]
    W=[]
    for v in me.vertices:
        w={}
        for g in v.groups:
            if g.weight>.005: w[gi[g.group]]=w.get(gi[g.group],0)+g.weight
        w=sorted(w.items(),key=lambda x:-x[1])[:4];s=sum(x[1] for x in w) or 1;w=[(b,x/s) for b,x in w]+[(0,0)]*4;W.append(w[:4])
    for t in me.loop_triangles:
        r=slot[me.materials[t.material_index].name]
        for l in t.loops:
            vi=me.loops[l].vertex_index;u=uv[l].uv;n=me.vertices[vi].normal
            uu=(r[0]+1+(u.x%1.00001)*(r[2]-2))/2048;vv=(r[1]+1+(1-(u.y%1.00001))*(r[3]-2))/2048
            k=(vi,round(uu,4),round(vv,4))
            if k not in V:
                V[k]=len(vb);p=cp(mw@me.vertices[vi].co);nn=(nm3@n).normalized();nn=cp(nn);w=W[vi];ws=[round(x[1]*255) for x in w]
                vb.append(struct.pack('<3h3bx2H4B4B',*[round(c*8000) for c in p],*[round(c*127) for c in nn],round(uu*65535),round(vv*65535),*[x[0] for x in w],*ws))
            ix.append(V[k])
    rest=[]
    for i,k in enumerate(K):
        b=a.data.bones.get('Bip01 '+k)
        M=a.matrix_world@b.matrix_local if b else a.matrix_world@a.data.bones['Bip01 Head'].matrix_local
        rest.append([round(x,5) for x in conv(M.to_quaternion())]+[round(x,5) for x in cp(M.translation)])
    vb=b''.join(vb);nv=len(vb)//22;open(OUT+id+'.bin','wb').write(vb+np.array(ix,dtype='<u2').tobytes());json.dump({'nv':nv,'ni':len(ix),'rest':rest},open(OUT+id+'.json','w'),separators=(',',':'))
    at.save(OUT+id+'.webp',quality=82,method=5);print(id,nv,len(ix)//3,os.path.getsize(OUT+id+'.webp')//1024,'KB',flush=True)
