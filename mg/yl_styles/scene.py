# 5 Look-Vorlagen "Person scrollt auf der Couch" (je 3 s, 90 Frames). Cycles, laeuft mit Blender 4.2 und bpy 5.x.
# blender -b --factory-startup -P mg/yl_styles/scene.py -- <OUT> frames=a-b | stills=30,120 [pct=100 samples=64]
# Frame 0-89 film | 90-179 clay | 180-269 comic | 270-359 mini | 360-449 kino
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index("--")+1:]; OUT = os.path.abspath(A[0]); OPT = dict(a.split("=",1) for a in A[1:] if "=" in a)
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
STY = ["film","clay","comic","mini","kino"]; NF = 90; FPS = 30
V = Vector; pi = math.pi
def ss(a,b,x):
    t = min(1,max(0,(x-a)/(b-a))) if b!=a else float(x>=a); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def hexc(h, k=1):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4)*k for x in c)+(1,)

# ================================================================= Welt
class W: pass
def build(style):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; w = W(); w.S = S; w.style = style; col = S.collection; random.seed(4)
    MC = {}
    # ---------- Materialien
    def M(name, c, rough=.6, kind="cloth", **k):
        key=(name,c if isinstance(c,str) else tuple(c))
        if key in MC: return MC[key]
        c = hexc(c) if isinstance(c,str) else tuple(c)
        m = bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
        for n in list(N): N.remove(n)
        out=N.new("ShaderNodeOutputMaterial")
        if kind=="emit":
            e=N.new("ShaderNodeEmission"); e.inputs[0].default_value=c; e.inputs[1].default_value=k.get("e",1); L.new(e.outputs[0],out.inputs[0]); MC[key]=m; return m
        tc=N.new("ShaderNodeTexCoord")
        colsock=None
        def noise(scale,det=3,coord="Object"):
            n=N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=det; L.new(tc.outputs[coord],n.inputs["Vector"]); return n
        def mixc(fac,a,b):
            x=N.new("ShaderNodeMix"); x.data_type="RGBA"; L.new(fac,x.inputs[0]) if not isinstance(fac,(int,float)) else setattr(x.inputs[0],"default_value",fac)
            for i,v in ((6,a),(7,b)):
                if hasattr(v,"links") or hasattr(v,"node"): L.new(v,x.inputs[i])
                else: x.inputs[i].default_value=v
            return x.outputs[2]
        if kind=="wood":
            br=N.new("ShaderNodeTexBrick"); mp=N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=k.get("sc",(1,1,1)); mp.inputs["Rotation"].default_value=k.get("rot",(0,0,0))
            L.new(tc.outputs["Object"],mp.inputs[0]); L.new(mp.outputs[0],br.inputs["Vector"])
            br.inputs["Color1"].default_value=tuple(x*.82 for x in c[:3])+(1,); br.inputs["Color2"].default_value=tuple(min(1,x*1.18) for x in c[:3])+(1,); br.inputs["Mortar"].default_value=tuple(x*.25 for x in c[:3])+(1,)
            br.inputs["Scale"].default_value=1; br.inputs["Mortar Size"].default_value=.004; br.inputs["Brick Width"].default_value=1.5; br.inputs["Row Height"].default_value=.16
            mp2=N.new("ShaderNodeMapping"); mp2.inputs["Scale"].default_value=(1.2,14,14); L.new(mp.outputs[0],mp2.inputs[0]); n=N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=2.2; n.inputs["Detail"].default_value=6; L.new(mp2.outputs[0],n.inputs["Vector"])
            if style=="comic": colsock=br.outputs["Color"]
            else:
                cr=N.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position=.3; cr.color_ramp.elements[1].position=.75; cr.color_ramp.elements[0].color=(.55,.5,.45,1); cr.color_ramp.elements[1].color=(1.1,1.08,1.05,1); L.new(n.outputs[0],cr.inputs[0])
                x=N.new("ShaderNodeMix"); x.data_type="RGBA"; x.blend_type="MULTIPLY"; x.inputs[0].default_value=.8; L.new(br.outputs["Color"],x.inputs[6]); L.new(cr.outputs[0],x.inputs[7]); colsock=x.outputs[2]
        if kind=="stripe":   # Streifen entlang einer Achse (Objektkoordinate)
            sx=N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"],sx.inputs[0]); mm=N.new("ShaderNodeMath"); mm.operation="PINGPONG"; L.new(sx.outputs[k.get("axis",2)],mm.inputs[0]); mm.inputs[1].default_value=k["w"]
            gt=N.new("ShaderNodeMath"); gt.operation="GREATER_THAN"; L.new(mm.outputs[0],gt.inputs[0]); gt.inputs[1].default_value=k["w"]*k.get("duty",.5); colsock=mixc(gt.outputs[0],c,hexc(k["c2"]))
        if style=="comic" and kind not in("glass","screen"):
            t=N.new("ShaderNodeBsdfToon"); t.component="DIFFUSE"; t.inputs["Size"].default_value=.86; t.inputs["Smooth"].default_value=.04; t.inputs["Color"].default_value=c
            if colsock: L.new(colsock,t.inputs["Color"])
            e=N.new("ShaderNodeEmission"); e.inputs[1].default_value=.26; e.inputs[0].default_value=c
            if colsock: L.new(colsock,e.inputs[0])
            ad=N.new("ShaderNodeAddShader"); L.new(t.outputs[0],ad.inputs[0]); L.new(e.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],out.inputs[0]); MC[key]=m; return m
        p=N.new("ShaderNodeBsdfPrincipled"); L.new(p.outputs[0],out.inputs[0]); p.inputs["Base Color"].default_value=c; p.inputs["Roughness"].default_value=rough
        if kind=="metal": p.inputs["Metallic"].default_value=1
        if kind=="glass": p.inputs["Transmission Weight"].default_value=1
        if style=="clay" and kind not in("glass",):
            p.inputs["Roughness"].default_value=.62; n1=noise(9,2); n2=N.new("ShaderNodeTexWave"); n2.wave_type="RINGS"; n2.inputs["Scale"].default_value=16; n2.inputs["Distortion"].default_value=9; n2.inputs["Detail"].default_value=2; n2.inputs["Detail Scale"].default_value=1.3; L.new(tc.outputs["Object"],n2.inputs["Vector"])
            n3=noise(3.2,1); cr=N.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position=.52; cr.color_ramp.elements[1].position=.66; L.new(n3.outputs[0],cr.inputs[0])
            mu=N.new("ShaderNodeMath"); mu.operation="MULTIPLY"; L.new(n2.outputs[1],mu.inputs[0]); L.new(cr.outputs[0],mu.inputs[1])
            b1=N.new("ShaderNodeBump"); b1.inputs["Strength"].default_value=.17 if kind=="skin" else .42; b1.inputs["Distance"].default_value=.03; L.new(n1.outputs[0],b1.inputs["Height"])
            b2=N.new("ShaderNodeBump"); b2.inputs["Strength"].default_value=.22; b2.inputs["Distance"].default_value=.006; L.new(mu.outputs[0],b2.inputs["Height"]); L.new(b1.outputs[0],b2.inputs["Normal"]); L.new(b2.outputs[0],p.inputs["Normal"])
            nv=noise(5,2); colsock=mixc(nv.outputs[0],colsock or tuple(x*.8 for x in c[:3])+(1,),c) if not colsock else colsock
            p.inputs["Subsurface Weight"].default_value=.12; p.inputs["Subsurface Radius"].default_value=(.03,.015,.01); p.inputs["Subsurface Scale"].default_value=.4
        elif style=="mini":
            if kind not in("metal","glass","wood"): p.inputs["Roughness"].default_value=min(rough,.42); p.inputs["Coat Weight"].default_value=.25; p.inputs["Coat Roughness"].default_value=.2
        else:
            if kind=="cloth":
                if style=="kino" and name in("hood","pants","sofa"): k["ws"]=.16
                p.inputs["Sheen Weight"].default_value=.35 if style=="film" else .12; p.inputs["Sheen Roughness"].default_value=.45; p.inputs["Roughness"].default_value=.9
                n1=noise(k.get("wr",11),3); n2=noise(420,1); b1=N.new("ShaderNodeBump"); b1.inputs["Strength"].default_value=k.get("ws",.35); b1.inputs["Distance"].default_value=.025; L.new(n1.outputs[0],b1.inputs["Height"])
                b2=N.new("ShaderNodeBump"); b2.inputs["Strength"].default_value=.25; b2.inputs["Distance"].default_value=.002; L.new(n2.outputs[0],b2.inputs["Height"]); L.new(b1.outputs[0],b2.inputs["Normal"]); L.new(b2.outputs[0],p.inputs["Normal"])
            if kind=="skin":
                p.inputs["Subsurface Weight"].default_value=.35; p.inputs["Subsurface Radius"].default_value=(1,.35,.2); p.inputs["Subsurface Scale"].default_value=.035; p.inputs["Roughness"].default_value=.48
            if kind=="wall":
                n1=noise(60,4); b1=N.new("ShaderNodeBump"); b1.inputs["Strength"].default_value=.08; b1.inputs["Distance"].default_value=.01; L.new(n1.outputs[0],b1.inputs["Height"]); L.new(b1.outputs[0],p.inputs["Normal"])
        if colsock: L.new(colsock,p.inputs["Base Color"])
        MC[key]=m; return m
    w.M=M
    # ---------- Umriss (Comic): umgestuelpte Huelle
    omat=None
    if style=="comic":
        omat=bpy.data.materials.new("outline"); omat.use_nodes=True; nt=omat.node_tree; N=nt.nodes; L=nt.links; [N.remove(n) for n in list(N)]
        out=N.new("ShaderNodeOutputMaterial"); mx=N.new("ShaderNodeMixShader"); g=N.new("ShaderNodeNewGeometry"); tr=N.new("ShaderNodeBsdfTransparent"); em=N.new("ShaderNodeEmission"); em.inputs[0].default_value=hexc("#1c1430"); em.inputs[1].default_value=1
        lp=N.new("ShaderNodeLightPath"); a=N.new("ShaderNodeMath"); a.operation="SUBTRACT"; a.inputs[0].default_value=1; L.new(lp.outputs["Is Camera Ray"],a.inputs[1]); mxx=N.new("ShaderNodeMath"); mxx.operation="MAXIMUM"; L.new(a.outputs[0],mxx.inputs[0]); L.new(g.outputs["Backfacing"],mxx.inputs[1])
        L.new(mxx.outputs[0],mx.inputs[0]); L.new(em.outputs[0],mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs[0])
    def add(me, mat, name="o", loc=None, smooth=True, line=.0055, rot=None, scale=None):
        o=bpy.data.objects.new(name,me); col.objects.link(o)
        if mat: me.materials.clear(); me.materials.append(mat)
        if smooth: me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
        o.rotation_mode="XYZ"
        if loc is not None:o.location=loc
        if rot is not None:o.rotation_euler=rot
        if scale is not None:o.scale=scale
        if omat and line and mat:
            me.materials.append(omat); s=o.modifiers.new("ol","SOLIDIFY"); s.thickness=line; s.offset=1; s.use_flip_normals=True; s.use_rim=False; s.material_offset=1
        return o
    w.add=add
    def pyd(vs,fs,name="m"):
        me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); me.update(); return me
    def bmmesh(fn):
        bm=bmesh.new(); fn(bm); me=bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free(); return me
    def sph(r=1,seg=40): return bmmesh(lambda bm: bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r))
    def cone(r1,r2,h,seg=40,cap=True): return bmmesh(lambda bm: bmesh.ops.create_cone(bm,cap_ends=cap,segments=seg,radius1=r1,radius2=r2,depth=h))
    def rbox(x,y,z,mat,loc=(0,0,0),b=.02,rot=(0,0,0),seg=4,**k):
        me=bmmesh(lambda bm:(bmesh.ops.create_cube(bm,size=1),bmesh.ops.scale(bm,vec=(x,y,z),verts=bm.verts)))
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,.49*min(x,y,z)),segments=seg,profile=.5,affect="EDGES"); bm.to_mesh(me); bm.free()
        o=add(me,mat,"box",loc,rot=rot,**k); wn=o.modifiers.new("wn","WEIGHTED_NORMAL"); wn.keep_sharp=False
        
        if len(o.modifiers)>1: o.modifiers.move(len(o.modifiers)-1,0)
        return o
    def sq(x,y,z,mat,loc,e=5,n=22,rot=(0,0,0),dent=None,**k):   # weiches Polster (Superellipsoid)
        vs,fs,ix=[],[],{}
        for ax in range(3):
            for sg in(-1,1):
                base=len(vs)
                for i in range(n+1):
                    for j in range(n+1):
                        a,b=math.tan((i/n-.5)*pi/2),math.tan((j/n-.5)*pi/2); p=[0,0,0]; p[ax]=sg; p[(ax+1)%3]=a*sg; p[(ax+2)%3]=b
                        vs.append(p)
                for i in range(n):
                    for j in range(n):
                        a=base+i*(n+1)+j; fs.append((a,a+n+1,a+n+2,a+1))
        P=np.array(vs,float); r=(np.abs(P)**e).sum(1)**(-1/e); P=P*r[:,None]*np.array([x/2,y/2,z/2])
        if dent is not None:
            for dx,dy,dr,dd in dent: P[:,2]-=np.where(P[:,2]>0,dd*np.exp(-((P[:,0]-dx)**2+(P[:,1]-dy)**2)/dr**2),0)
        me=pyd(P,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        return add(me,mat,"sq",loc,rot=rot,**k)
    def pillow(x,y,t,mat,loc,rot,n=26,**k):
        g=np.linspace(-1,1,n+1); X,Y=np.meshgrid(g,g,indexing="ij"); h=((1-X**4)*(1-Y**4)).clip(0)**.45; pin=1-.10*(1-np.abs(X))*0-.07*(1-X**2)*(np.abs(Y)**3); pin2=1-.07*(1-Y**2)*(np.abs(X)**3)
        PX=X*pin2*x/2; PY=Y*pin*y/2; vs=[];fs=[]
        for s in(1,-1):
            b=len(vs); vs+= [(PX[i,j],PY[i,j],s*h[i,j]*t/2) for i in range(n+1) for j in range(n+1)]
            for i in range(n):
                for j in range(n):
                    a=b+i*(n+1)+j; f=(a,a+n+1,a+n+2,a+1); fs.append(f if s>0 else f[::-1])
        me=pyd(vs,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bm.to_mesh(me); bm.free()
        return add(me,mat,"pil",loc,rot=rot,**k)
    def tube(pts,r,mat,closed=False,res=10,**k):
        P=[V(p) for p in pts]; n=len(P); vs=[];fs=[]; up=None
        rr=r if callable(r) else (lambda t:r)
        for i,p in enumerate(P):
            a=P[(i-1)%n] if closed or i>0 else p; b=P[(i+1)%n] if closed or i<n-1 else p; d=(b-a).normalized()
            if up is None: up=d.orthogonal().normalized()
            up=(up-d*up.dot(d)).normalized(); s=d.cross(up); q=rr(i/max(1,n-1))
            for j in range(res): an=j/res*2*pi; vs.append(p+(up*math.cos(an)+s*math.sin(an))*q)
        for i in range(n if closed else n-1):
            for j in range(res): a=i*res+j;b=i*res+(j+1)%res;c=((i+1)%n)*res; fs.append((a,b,c+(j+1)%res,c+j))
        if not closed: fs.append(tuple(range(res))[::-1]); fs.append(tuple((n-1)*res+j for j in range(res)))
        me=pyd(vs,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return add(me,mat,"tube",**k)
    def lathe(prof,mat,loc=(0,0,0),seg=44,**k):
        vs=[];fs=[];n=len(prof)
        for r,z in prof:
            for j in range(seg): an=j/seg*2*pi; vs.append((r*math.cos(an),r*math.sin(an),z))
        for i in range(n-1):
            for j in range(seg): a=i*seg+j;b=i*seg+(j+1)%seg; fs.append((a,b,b+seg,a+seg))
        me=pyd(vs,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return add(me,mat,"lathe",loc,**k)
    _t=bmmesh(lambda bm:bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)); ICO=(np.array([tuple(v.co) for v in _t.vertices]),np.array([tuple(p.vertices) for p in _t.polygons]))
    def caps(chain,ell=()):   # [(a,b,ra,rb)] -> Mesh aus Kugel-Ketten
        vs=[];fs=[];k=0
        def ball(c,r):
            nonlocal k
            vs.append(ICO[0]*np.array(r)+np.array(c)); fs.append(ICO[1]+k); k+=len(ICO[0])
        for a,b,ra,rb in chain:
            a,b=V(a),V(b); n=max(1,int((b-a).length/(.22*min(ra,rb)))+1)
            for i in range(n+1): t=i/n; ball(a.lerp(b,t),(lerp(ra,rb,t),)*3)
        for c,r in ell: ball(c,r)
        return pyd(np.vstack(vs),[tuple(int(x) for x in f) for f in np.vstack(fs)])
    def organic(chain,vox=.011,sm=8,ell=()):   # verschmolzene, geglaettete Form
        me=caps(chain,ell)
        o=bpy.data.objects.new("t",me); col.objects.link(o); r=o.modifiers.new("r","REMESH"); r.mode="VOXEL"; r.voxel_size=vox; s=o.modifiers.new("s","SMOOTH"); s.factor=.5; s.iterations=sm
        dg=bpy.context.evaluated_depsgraph_get(); dg.update(); m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return m2
    def glb(name,loc,rz=0,s=1):
        b=set(S.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE,"models",name+".glb")); n=[o for o in S.objects if o not in b]; e=bpy.data.objects.new("e",None); col.objects.link(e)
        for o in n:
            if o.parent is None:o.parent=e
        e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(s,)*3; return e
    def light(kind,loc,target,energy,size,color,sy=None):
        d=bpy.data.lights.new("l",kind); d.energy=energy; d.color=hexc(color)[:3]
        if kind=="AREA": d.size=size
        elif kind=="SUN": d.angle=size
        else: d.shadow_soft_size=size
        o=bpy.data.objects.new("l",d); col.objects.link(o); o.location=loc
        if target is not None:o.rotation_euler=(V(target)-V(loc)).to_track_quat("-Z","Y").to_euler()
        return o
    # ---------- Paletten
    P={ "film": dict(wall="#7fb3a8",wall2="#7fb3a8",floor="#a8683a",sofa="#e8a13c",sofa2="#e8a13c",pil=["#d9553f","#f4e6cc","#2f7f86"],rug="#f3e3c8",rug2="#d9735a",hood="#e2503c",hood2="#f6ead8",pants="#3e5a86",shoe="#f2f0ea",skin="#f0b48c",hair="#4a2618",lamp="#f7e3b8",wood="#8a5230",leaf="#4f9a4a",pot="#e9e1d4",frame="#f4efe6"),
        "clay": dict(wall="#f2c9a0",wall2="#eab98c",floor="#c98a5a",sofa="#5aa7a0",sofa2="#5aa7a0",pil=["#f0c14a","#e9785b","#f7eedd"],rug="#f7eedd",rug2="#e58a6a",hood="#f0b83a",hood2="#fff3dc",pants="#4f6fae",shoe="#e35a48",skin="#ffd9b0",hair="#7a4526",lamp="#fff0c8",wood="#9b6236",leaf="#5fae57",pot="#e2674e",frame="#fff3dc"),
        "comic":dict(wall="#8fd0f0",wall2="#7cc2e6",floor="#e9a765",sofa="#ff6b5e",sofa2="#ff6b5e",pil=["#ffd23f","#fff6e6","#4a8df0"],rug="#fff1cf",rug2="#ffc94d",hood="#ffc933",hood2="#ffffff",pants="#3f63c9",shoe="#ffffff",skin="#ffdcb8",hair="#3a2430",lamp="#fff2b8",wood="#c07a45",leaf="#4dc36a",pot="#ffffff",frame="#ffffff"),
        "mini": dict(wall="#f59a8c",wall2="#f8ab9b",floor="#f0c28e",sofa="#6b7fe0",sofa2="#6b7fe0",pil=["#ffd166","#ffffff","#ff7f8f"],rug="#ffffff",rug2="#ffd166",hood="#33c2a0",hood2="#ffffff",pants="#3c4670",shoe="#ffffff",skin="#ffe3c4",hair="#5a3524",lamp="#fff3c4",wood="#c98d58",leaf="#58c06e",pot="#ffffff",frame="#ffffff"),
        "kino": dict(wall="#39414d",wall2="#39414d",floor="#4a3324",sofa="#6d7681",sofa2="#6d7681",pil=["#8c4a32","#a79a86","#33414f"],rug="#8d8374",rug2="#6d6458",hood="#b5583c",hood2="#d8d8d8",pants="#22262e",shoe="#d8d8d4",skin="#e9e4dc",hair="#222222",lamp="#ffd9a0",wood="#3e2a1c",leaf="#2f5a36",pot="#b9b2a6",frame="#1c1c1e") }[style]; w.P=P
    fl,wl=[],[]
    # ---------- Raum
    X0,Y1=-2.35,.78; H=2.7; mini=style=="mini"
    if mini: X0,Y1,H=-1.62,.78,2.05
    X1=1.62 if mini else 5; Y0=-1.95 if mini else -4.6; T=.12
    fm=M("floor",P["floor"],.38,"wood",sc=(1,1,1))
    rbox(X1-X0+(T if mini else 0),Y1-Y0+(T if mini else 0),T,fm,((X0+X1)/2-(T/2 if mini else 0),(Y0+Y1)/2+(T/2 if mini else 0),-T/2),b=.02,line=.008)
    wm=M("wall",P["wall"],.85,"wall"); wm2=M("wall2",P["wall2"],.85,"wall"); wh=M("trim","#f6f1e8" if style!="kino" else "#525a64",.5,"paint")
    WX,WZ,WW,WH=(-1.32,1.52,.95,1.15) if not mini else (-.85,1.28,.75,.8)
    def wallpiece(x0,x1,z0,z1): rbox(x1-x0,T,z1-z0,wm,((x0+x1)/2,Y1+T/2,(z0+z1)/2),b=.004,line=0)
    wallpiece(X0-(T if mini else 0),WX-WW/2,0,H); wallpiece(WX+WW/2,X1,0,H); wallpiece(WX-WW/2,WX+WW/2,0,WZ-WH/2); wallpiece(WX-WW/2,WX+WW/2,WZ+WH/2,H)
    rbox(T,Y1-Y0,H,wm2,(X0-T/2,(Y0+Y1)/2,H/2),b=.004,line=0)
    rbox(X1-X0,.025,.12,wh,((X0+X1)/2,Y1-.01,.06),b=.008,line=.004); rbox(.025,Y1-Y0,.12,wh,(X0+.01,(Y0+Y1)/2,.06),b=.008,line=.004)
    if not mini: rbox(X1-X0,T,H,wm,((X0+X1)/2,Y0-T/2,H/2),b=.004,line=0)
    # Fenster + Himmel + Stadt
    for dx,dz,sx,sz in((0,WH/2,WW+.12,.07),(0,-WH/2,WW+.2,.07),(-WW/2,0,.07,WH),(WW/2,0,.07,WH),(0,0,.035,WH),(0,.12,WW,.035)): rbox(sx,.13 if dz>=0 or sx<.2 else .2,sz,wh,(WX+dx,Y1+.01,WZ+dz),b=.012)
    sky={"film":("#f98f52","#ffd09a",1.25),"clay":("#8fd3f2","#d9f2fb",1.6),"comic":("#ffd86b","#fff3b8",1.1),"mini":("#8fdcff","#e2f7ff",1.3),"kino":("#101b3a","#26365f",.35)}[style]
    m=bpy.data.materials.new("sky"); m.use_nodes=True; nt=m.node_tree;N=nt.nodes;L=nt.links;[N.remove(n) for n in list(N)]
    o_=N.new("ShaderNodeOutputMaterial");e=N.new("ShaderNodeEmission");e.inputs[1].default_value=sky[2];tc=N.new("ShaderNodeTexCoord");sx=N.new("ShaderNodeSeparateXYZ");cr=N.new("ShaderNodeValToRGB");L.new(tc.outputs["Generated"],sx.inputs[0]);L.new(sx.outputs[2],cr.inputs[0]);cr.color_ramp.elements[0].color=hexc(sky[1]);cr.color_ramp.elements[1].color=hexc(sky[0]);L.new(cr.outputs[0],e.inputs[0]);L.new(e.outputs[0],o_.inputs[0])
    rbox(3.4 if not mini else WW+.1,.02,2.6 if not mini else WH+.1,m,(WX-.3*(not mini),Y1+(1.3 if not mini else .15),WZ),b=.001,line=0)
    if not mini:
        for i in range(12):
            h=random.uniform(.5,1.25); x=WX-1.7+i*.27; bc={"film":"#b5604f","clay":"#7fb7c9","comic":"#f0a94a","kino":"#0c1222"}[style]; rbox(.23,.1,h,M("bld",bc,.9,"paint" if style!="film" else "paint"),(x,Y1+1.05,WZ-1.0+h/2),b=.01,line=0)
            for a in range(2):
                for b_ in range(int(h/.14)):
                    if random.random()<.55: rbox(.045,.01,.06,M("win","#ffd58a","","emit",e=2.5 if style=="kino" else 1.4),(x-.05+a*.1,Y1+.99,WZ-.95+b_*.14),b=.001,line=0)
    # Vorhaenge
    def curtain(cx,wd,ph):
        n=70;mz=14;top=WZ+WH/2+.14;bot=.25 if not mini else .45;vs=[];fs=[]
        for j in range(mz+1):
            for i in range(n+1):
                u=i/n;z=j/mz; am=.022+.018*z; vs.append((cx+(u-.5)*wd*(1+.1*z)+.01*math.sin(z*5+ph),Y1-.075+am*math.sin(u*2*pi*5.5+ph+z*.6),lerp(top,bot,z)))
        for j in range(mz):
            for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
        o=add(pyd(vs,fs),M("curt",{"film":"#f7ead2","clay":"#fff0d2","comic":"#ffffff","mini":"#ffffff","kino":"#3d4452"}[style],.9),"cu",line=.004); s=o.modifiers.new("t","SOLIDIFY");s.thickness=.004; return o
    w.cur=[curtain(WX-WW/2-.1,.3,0),curtain(WX+WW/2+.1,.3,2)]
    tube([(WX-WW/2-.35,Y1-.075,WZ+WH/2+.16),(WX+WW/2+.35,Y1-.075,WZ+WH/2+.16)],.013,M("rod",P["wood"],.4,"paint"),line=.004)
    # Teppich
    rc=(.05,-1.0) if not mini else (0,-.95); rr=1.35 if not mini else .92
    for i,(r,c) in enumerate(((1,P["rug2"]),(.93,P["rug"]),(.62,P["rug2"]),(.55,P["rug"]))): lathe([(0,0),(r*rr-.02,0),(r*rr,.006),(r*rr-.012,.016+.002*i),(0,.016+.002*i)],M("rug",c,.95,ws=.5,wr=60),(rc[0],rc[1],.001),seg=90,line=.004 if i==0 else 0)
    # ---------- Sofa
    sm=M("sofa",P["sofa"],.85,wr=7,ws=.25)
    leg=M("leg",P["wood"],.45,"paint")
    for x in(-.88,.88):
        for y in(-.34,.42): lathe([(0,0),(.018,0),(.03,.13),(0,.13)],leg,(x,y,0),line=.004)
    sq(1.96,.95,.22,sm,(0,.05,.22),e=9)
    for x in(-.415,.415):
        sq(.85,.86,.21,sm,(x,-.03,.385),e=6.5,dent=[(-x,.05,.2,.045)])
        n=80;q=[];
        for i in range(n):
            a=i/n*2*pi;c_,s_=math.cos(a),math.sin(a);r=(abs(c_)**6.5+abs(s_)**6.5)**(-1/6.5);q.append((x+c_*r*.42,-.03+s_*r*.425,.43))
        tube(q,.0055,sm,closed=True,res=6,line=0)
        sq(.86,.24,.56,sm,(x,.375,.70),e=5,rot=(-.17,0,0))
    sq(2.0,.2,.72,sm,(0,.52,.52),e=8)
    for x in(-.93,.93): sq(.25,.98,.5,sm,(x,.03,.40),e=5.5)
    pillow(.44,.44,.17,M("pilA",P["pil"][0],.9),(-.66,.13,.66),(1.18,.08,.35),line=.005); pillow(.40,.40,.16,M("pilB",P["pil"][1],.9,"stripe" if style!="kino" else "cloth",axis=0,w=.05,c2=P["pil"][2]),(.63,.16,.67),(1.2,0,-.25))
    # Decke ueber der Lehne
    n=50;mz=30;vs=[];fs=[]
    for j in range(mz+1):
        s=j/mz*1.0
        for i in range(n+1):
            u=i/n-.5; 
            if s<.42:y,z=.62+.0,.55+s*.9-.05
            elif s<.62:a=(s-.42)/.2*pi;y,z=.52+.105*math.cos(a),.885+.03*math.sin(a)+.02
            else:y,z=.40-(s-.62)*.25,.885-(s-.62)*.75
            vs.append((-.28+u*.42+.02*s*u,y-.006*math.sin(u*40+s*3),z+.006*math.sin(u*23)))
    for j in range(mz):
        for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    # ---------- Moebel/Requisiten
    pap=M("paper","#f7f3ea",.7,"paint")
    def book(x,y,z,h,t,d,c,rot=0,flat=False,axis=0):
        dims=(t,d,h) if not flat else (d*1.3,h*.8,t)
        o=rbox(*dims,M("book",c,.55,"paint"),(x,y,z+dims[2]/2),b=.006,rot=(0,0,rot),line=.003); return dims
    bc=["#d9553f","#2f7f86","#f0b83a","#5a6fb0","#f4e6cc","#7a4a6a","#4f9a6a"]
    real=style in("kino",)
    # Regal an linker Wand
    sx0,sy=X0+.17,(-1.05 if not mini else -.75)
    wd=M("shelf",P["wood"],.5,"wood" if style!="comic" else "paint",sc=(1,1,1),rot=(0,pi/2,0) ) if style in("film","kino") else M("shelf",P["wood"],.5,"paint")
    sh=1.75 if not mini else 1.35; sw=1.05 if not mini else .8
    for y in(-sw/2,sw/2): rbox(.3,.035,sh,wd,(sx0,sy+y,sh/2),b=.008)
    ns=5
    for i in range(ns): rbox(.3,sw,.03,wd,(sx0,sy,.05+i*(sh-.07)/(ns-1)),b=.006)
    rbox(.02,sw,sh,wd,(sx0-.14,sy,sh/2),b=.004,line=0)
    for i in range(ns-1):
        zb=.066+i*(sh-.07)/(ns-1); gap=(sh-.07)/(ns-1)-.04; y=-sw/2+.05
        if real and i in(1,3): glb("book_encyclopedia_set_01",(sx0+.03,sy-.45,zb),pi/2); 
        stop=sw/2-.06 if i%2==0 else .02
        if not(real and i in(1,3)):
            while y<stop-.05:
                t=random.uniform(.028,.055);h=gap*random.uniform(.62,.93); book(sx0+.02,sy+y+t/2,zb,h,.19,t,random.choice(bc) if style!="kino" else random.choice(["#5a3a2c","#6d6a60","#2f3f4a","#7d6a4a"]),0) ; y+=t+.004
        if i==1 or i==3: 
            lathe([(0,0),(.05,0),(.075,.06),(.06,.14),(.03,.17),(.034,.2),(.028,.2),(.025,.17),(0,.16)],M("vase",P["pil"][(i)%3],.25,"paint"),(sx0+.03,sy+.28*sw,zb),line=.004)
    # Stehlampe
    lx,ly=(-1.42,.42) if not mini else (-1.32,.5); lh=1.55 if not mini else 1.25
    lm=M("lampm","#2c2a2a" if style in("film","kino") else P["wood"],.35,"paint"); lathe([(0,0),(.15,0),(.15,.02),(.02,.035),(.012,.05),(.012,lh),(0,lh)],lm,(lx,ly,0),line=.004)
    shd=M("shade",P["lamp"],.8,"emit",e={"film":4.5,"clay":1.6,"comic":1.0,"mini":1.6,"kino":1.6}[style]); lathe([(.20,lh-.1),(.13,lh+.2),(.127,lh+.2),(.197,lh-.1)],shd,(lx,ly,0),line=.005)
    if style!="comic": light("POINT",(lx,ly,lh+.04),None,{"film":26,"clay":8,"mini":7,"kino":30}[style],.09,"#ffc27a")
    # Pflanze
    def plant(px,py,s,n=13):
        lathe([(0,0),(.12,0),(.16,.24),(.172,.26),(.15,.26),(.14,.22),(0,.22)],M("pot",P["pot"],.5,"paint"),(px,py,0),scale=(s,)*3,line=.004)
        for i in range(n):
            a=i*2.4+.3;ln=random.uniform(.45,.8)*s;el=random.uniform(.75,1.35);vs=[];fs=[];nn=12;d=V((math.cos(a),math.sin(a),0));side=V((-d.y,d.x,0));p=V((px,py,.22*s))
            for j in range(nn+1):
                t=j/nn;ang=el-t*t*1.35;p=p+(d*math.cos(ang)+V((0,0,1))*math.sin(ang))*(ln/nn)*(1 if j else 0);wd_=.085*s*max(.12,math.sin(pi*min(1,max(0,(t-.22)/.78))**.8)) if t>.22 else .008*s
                up=(d*-math.sin(ang)+V((0,0,1))*math.cos(ang))
                for q in(-1,-.5,0,.5,1): vs.append(p+side*wd_*q+up*abs(q)*wd_*.35)
            for j in range(nn):
                for q in range(4):b=j*5+q;fs.append((b,b+1,b+6,b+5))
            o=add(pyd(vs,fs),M("leaf",P["leaf"],.45,"paint"),"leaf",line=.003); q=o.modifiers.new("t","SOLIDIFY");q.thickness=.003
    plant(-1.95 if not mini else 1.38,-.02 if not mini else .5,1.15 if not mini else .8)
    # Bilder an der Wand (eigene abstrakte Motive)
    def pic(x,z,ww,hh,bgc,kind):
        rbox(ww+.06,.03,hh+.06,M("frame",P["frame"] if style!="film" else P["wood"],.4,"paint"),(x,Y1-.015,z),b=.008); rbox(ww,.012,hh,M("art",bgc,.7,"paint"),(x,Y1-.032,z),b=.002,line=0)
        d=lambda r,cx,cz,c,k:add(cone(r,r,.004,40),M("art",c,.7,"paint"),"d",(x+cx,Y1-.04-k*.003,z+cz),rot=(pi/2,0,0),line=0)
        if kind==0: d(ww*.24,.04,hh*.12,P["pil"][0],0); rbox(ww,.004,hh*.3,M("art",P["pil"][2],.7,"paint"),(x,Y1-.043,z-hh*.35),b=.001,line=0)
        else: d(ww*.3,-.03,-.04,P["pil"][2],0); d(ww*.18,.06,.07,P["pil"][0],1); d(ww*.08,.02,.12,P["hood2"],2)
    if not mini: pic(-.12,1.72,.42,.56,"#f4ead6" if style!="kino" else "#8b8478",0); pic(.45,1.62,.34,.42,"#f7d9b0" if style!="kino" else "#6f675c",1); pic(1.35,1.7,.5,.62,"#f4ead6" if style!="kino" else "#7d766a",1)
    else: pic(.35,1.5,.3,.38,"#fff4dc",0); pic(.85,1.5,.3,.38,"#dff3ff",1)
    # Couchtisch
    tx,ty=(-.25,-1.38) if not mini else (-.1,-1.2); tw=M("tbl",P["wood"],.4,"wood" if style in("film",) else "paint")
    if real: glb("WoodenTable_01",(tx-.1,ty-.05,0),0,.72); tz=.40
    else:
        tz=.36; lathe([(0,tz-.035),(.40,tz-.035),(.42,tz-.02),(.41,tz),(0,tz)],tw,(tx,ty,0),seg=70)
        for i in range(3):a=i*2.1+.5;tube([(tx+.27*math.cos(a),ty+.27*math.sin(a),tz-.03),(tx+.34*math.cos(a),ty+.34*math.sin(a),0)],.02,tw,line=.004)
    lathe([(0,0),(.036,0),(.042,.01),(.043,.095),(.038,.095),(.036,.075),(0,.075)],M("mug",P["pil"][1],.3,"paint"),(tx+.17,ty+.1,tz),line=.0035); lathe([(0,.074),(.037,.074)],M("coffee","#3a1f12",.15,"paint"),(tx+.17,ty+.1,tz),line=0)
    tube([(tx+.17+.041+.028*math.sin(a),ty+.1,tz+.05+.026*math.cos(a)) for a in np.linspace(0,pi,10)],.006,M("mug",P["pil"][1],.3,"paint"),line=.003)
    z=tz
    for i,c in enumerate((bc[1],bc[2],bc[0]) if style!="kino" else ("#5a3a2c","#6d6a60")): dm=book(tx-.18,ty-.06,z,.2,.03,.15,c,.2+i*.25,True); z+=.03
    if real: glb("carved_wooden_plate",(tx+.02,ty+.02,tz),0,.75); glb("croissant",(tx+.02,ty+.02,tz+.015),.5,.75); glb("ceramic_vase_01",(tx-.45,ty-.02,tz),0,.7); glb("wall_clock",(-.62,Y1-.005,1.98),0,1.05); glb("wicker_basket_01",(1.35,.35,0),.2,1.3)
    else:
        lathe([(0,0),(.05,0),(.1,.05),(.105,.075),(.098,.075),(.09,.05),(0,.02)],M("bowl",P["hood2"],.3,"paint"),(tx+.0,ty+.2,tz),line=.0035)
        for i in range(26):a=random.random()*6.28;r=random.random()**.5*.075; add(sph(random.uniform(.013,.019),12),M("pop","#ffe9ae",.8,"paint"),"p",(tx+r*math.cos(a),ty+.2+r*math.sin(a),tz+.062+random.random()*.028),line=.002)
    # Turnschuhe am Boden
    # Lichterkette (Film/Kino/Mini)
    if style in("film","kino","mini"):
        a0,a1=(X0+.03,2.3) if not mini else (X0+.03,X1-.05); zt=2.3 if not mini else 1.9; pts=[]
        for i in range(81):u=i/80;pts.append((lerp(a0,a1,u),Y1-.03,zt-.13*abs(math.sin(u*pi*4))**1.0*1+.0))
        tube(pts,.003,M("wire","#2a2a2a",.6,"paint"),res=5)
        for i in range(2,80,4): add(sph(.017,14),M("bulb","#ffc56b","","emit",e=14 if style=="kino" else 9),"b",(pts[i][0],pts[i][1]-.012,pts[i][2]-.02))
    # Katze (schlaeft auf der Couch)
    w.cat=None
    if style!="kino":
        cm=M("cat",{"film":"#e09a56","clay":"#8d8a92","comic":"#ff9f45","mini":"#5a5560"}[style],.9,"cloth",ws=.15); cx,cy,cz=-.60,-.17,.49
        ch=[((cx-.10,cy+.03,cz+.055),(cx+.05,cy+.06,cz+.065),.078,.085),((cx+.05,cy+.06,cz+.065),(cx+.11,cy-.03,cz+.045),.08,.06)]
        tail=[(cx-.17,cy+.03,cz+.03),(cx-.2,cy-.06,cz+.025),(cx-.12,cy-.13,cz+.025),(cx+.0,cy-.14,cz+.025)]
        for a,b in zip(tail,tail[1:]): ch.append((a,b,.027,.024))
        hd=(cx+.10,cy-.10,cz+.065); ch.append((hd,hd,.066,.066))
        for s_ in(-1,1): ch.append(((hd[0]+s_*.036,hd[1]+.01,hd[2]+.045),(hd[0]+s_*.046,hd[1]+.01,hd[2]+.085),.022,.007))
        me=organic(ch,.008,5); w.cat=add(me,cm,"cat",line=.004); w.catP=np.empty(len(me.vertices)*3,"f"); me.vertices.foreach_get("co",w.catP); w.catP=w.catP.reshape(-1,3)
        for s_ in(-1,1): tube([(hd[0]+s_*.026+.013*math.cos(a),hd[1]-.0615+.004*abs(math.cos(a)),hd[2]+.008+.008*math.sin(a)) for a in np.linspace(pi,2*pi,8)],.0028,M("ink","#22161c",.5,"paint"),line=0)
        add(sph(.007,10),M("nose","#e8827c",.4,"paint"),"n",(hd[0],hd[1]-.066,hd[2]-.008),line=0)
    # ================================================================= Figur (blickt nach -Y)
    big={"film":1.0,"clay":1.12,"comic":1.14,"mini":1.22,"kino":.60}[style]; HR=.205*big
    skin=M("skin",P["skin"],.5,"skin"); hood=M("hood",P["hood"],.9,wr=13,ws=.55); hd2=M("hood2",P["hood2"],.8,"paint"); pants=M("pants",P["pants"],.9,wr=16,ws=.5); shoe=M("shoe",P["shoe"],.5,"paint"); sole=M("sole","#ffffff" if style!="kino" else "#eeeeea",.6,"paint"); ink=M("ink2","#17121a",.25,"paint")
    fat={"film":1,"clay":1.12,"comic":1.0,"mini":1.15,"kino":.94}[style]
    w.pel=V((0,.07,.55)); chest=V((0,.115,.86)); neck=V((0,.085,1.03)); HC=V((0,.045,1.03+HR*.86)); w.HC=HC; w.HP=V((0,.075,1.05))
    # Handy-Rahmen
    ps=1.22 if style!="kino" else 1.0; pc=V((-.075,-.315,.925)); n_=(HC-pc); n_=V((0.10,n_.y,n_.z)).normalized(); r_=V((-1,0,0)); r_=(r_-n_*r_.dot(n_)).normalized(); u_=n_.cross(r_).normalized()
    PM=Matrix((( r_.x,u_.x,n_.x,pc.x),(r_.y,u_.y,n_.y,pc.y),(r_.z,u_.z,n_.z,pc.z),(0,0,0,1))); w.PM=PM; pl=lambda x,y,z:PM@V((x*ps,y*ps,z*ps))
    wr=pl(.045,-.115,-.045); elR=V((-.315,-.015,.655)); shR=V((-.175*fat,.12,.945)); shL=V((.175*fat,.12,.945)); elL=V((.33,.02,.665)); wrL=V((.235,-.235,.665)); w.elR=elR; w.wr=wr
    hoodch=[(w.pel+V((0,.0,.02)),chest,.165*fat,.158*fat),(chest,V((0,.1,.95)),.155*fat,.115*fat),(shR,elR,.072*fat,.062*fat),(elR,elR.lerp(wr,.80),.062*fat,.05*fat),(shL,elL,.072*fat,.062*fat),(elL,elL.lerp(wrL,.80),.062*fat,.05*fat),(shL,shR,.075*fat,.075*fat)]
    # Kapuze im Nacken
    for a in np.linspace(-2.5,2.5,15): hoodch.append((V((.115*fat*math.sin(a),.115+.085*math.cos(a),1.0+.028*math.cos(a))),)*2+(.043,.043))
    me=organic(hoodch,.0095,7); w.hood=add(me,hood,"hoodie",line=.007)
    me=organic([(V((-.07,.06,.535)),V((.07,.06,.535)),.135*fat,.135*fat)]+[c for s_ in(-1,1) for c in((V((s_*.085,.03,.53)),V((s_*.165,-.44,.545)),.102*fat,.078*fat),(V((s_*.165,-.44,.545)),V((s_*.175,-.475,.15)),.077*fat,.062*fat))],.0095,7); w.pants=add(me,pants,"pants",line=.007)
    def store(o):
        q=np.empty(len(o.data.vertices)*3,"f"); o.data.vertices.foreach_get("co",q); return q.reshape(-1,3)
    w.hP=store(w.hood); w.pP=store(w.pants)
    q=w.hP; w.wt=np.clip((q[:,2]-.55)/.25,0,1)[:,None]; w.wt=w.wt*w.wt*(3-2*w.wt)
    ax=np.array(wr-elR); t_=((q-np.array(elR))@ax)/(ax@ax); dd=np.linalg.norm(q-(np.array(elR)+np.clip(t_,0,1)[:,None]*ax),axis=1); w.wf=(np.clip((t_+.12)/.4,0,1)*np.clip((.12-dd)/.045,0,1))[:,None]
    w.up=[];w.hand=[];w.headg=[];w.foot=[]
    def reg(lst,*os): 
        for o in os: bpy.context.view_layer.update(); lst.append((o,o.matrix_basis.copy()))
    # Buendchen
    def ring(c,d,r,rr_,mat,**k):
        d=V(d).normalized();a=d.orthogonal().normalized();b=d.cross(a); return tube([V(c)+(a*math.cos(t)+b*math.sin(t))*r for t in np.linspace(0,2*pi,33)[:-1]],rr_,mat,closed=True,res=12,**k)
    reg(w.hand,ring(elR.lerp(wr,.84),wr-elR,.036*fat,.017,hood,line=.005)); reg(w.up,ring(elL.lerp(wrL,.84),wrL-elL,.036*fat,.017,hood,line=.005))
    # Kordeln + Tasche
    for s_ in(-1,1):
        x=s_*.045; yb=lambda z:-(.155*fat)+.105+.0; reg(w.up,tube([(x*1.2,.115-.122*fat,.975),(x*1.05,.115-.158*fat-.004,.93),(x,.115-.170*fat-.004,.87),(x*1.02,.112-.172*fat-.004,.83)],.0058,hd2,line=.003))
    # Beine: Socken + Schuhe
    sock=M("sock",P["hood2"],.9)
    for s_ in(-1,1):
        an=V((s_*.176,-.478,.10)); a_=ring(V((s_*.175,-.475,.15)),(0,0,1),.043*fat,.02,pants,line=.005); so=add(organic([(V((s_*.176,-.478,.17)),V((s_*.177,-.485,.075)),.044,.042)],.009,3),sock,"sock",line=.005)
        sc=V((s_*.183,-.545,.0)); up_=add(organic([(sc+V((0,.075,.062)),sc+V((0,-.035,.052)),.056,.055),(sc+V((0,-.035,.052)),sc+V((s_*.008,-.10,.045)),.055,.048),(sc+V((0,.07,.09)),sc+V((0,.055,.115)),.05,.05)],.009,6),shoe,"shoe",line=.006)
        sl=add(organic([(sc+V((0,.08,.018)),sc+V((s_*.008,-.108,.018)),.062,.056)],.009,3),sole,"sole",line=.005); sl.scale=(1,1,.62)
        ls=[tube([sc+V((-.03,-.0-.022*i,.108-.006*i)),sc+V((0,-.004-.022*i,.114-.008*i)),sc+V((.03,-.0-.022*i,.108-.006*i))],.005,hd2 if style!="film" else hood,line=.002) for i in range(3)]
        if s_>0: reg(w.foot,so,up_,sl,*ls)
        else: w.f0=None
    # Haende
    hs=1 if style!="kino" else .86; fr=.0125*ps*(1.12 if style!="kino" else .8)
    hc=[(wr,pl(.045,-.085,-.034),.024*ps,.028*ps),(pl(.045,-.085,-.034),pl(.02,-.035,-.032),.029*ps,.027*ps)]
    for i in range(4):
        y=-.062+i*.0215; hc+=[(pl(.02,-.05+i*.012,-.03),pl(-.035,y+.004,-.024),fr,fr*.97),(pl(-.035,y+.004,-.024),pl(-.052,y,-.004),fr*.97,fr*.9),(pl(-.052,y,-.004),pl(-.047,y,.007),fr*.9,fr*.82)]
    hc.append((pl(.04,-.075,-.028),pl(.058,-.055,-.006),fr*1.5,fr*1.2)); reg(w.hand,add(organic(hc,.0042,4),skin,"handR",line=.0045))
    w.tb=(V((.058,-.055,-.004)),V((.055,-.012,.02))); w.th=[]
    for i in range(3): w.th.append(add(sph(1,24),skin,"th",line=0))
    # Daumen als einzelnes verformtes Netz
    for o in w.th: bpy.data.objects.remove(o)
    n=22;m_=14; w.tn,w.tm=n,m_; vs=[(0,0,i*.01+j*1e-4) for i in range(n) for j in range(m_)]; fs=[(i*m_+j,i*m_+(j+1)%m_,(i+1)*m_+(j+1)%m_,(i+1)*m_+j) for i in range(n-1) for j in range(m_)]+[tuple(range(m_))[::-1],tuple((n-1)*m_+j for j in range(m_))]
    w.thumb=add(pyd(vs,fs),skin,"thumb",line=.0045); w.tr=fr*1.12; w.pl=pl; w.ps=ps
    # linke Hand ruht auf dem Oberschenkel
    hL=V((.205,-.30,.652)); hc=[(wrL,hL,.026*ps*hs,.032*ps*hs)]
    for i in range(4): x=.172+i*.021*hs; hc+=[(V((x*.35+.205*.65,-.30,.652)),V((x,-.355,.642)),fr*1.05,fr),(V((x,-.355,.642)),V((x-.002,-.395,.622)),fr,fr*.85)]
    hc+=[(V((.19,-.28,.648)),V((.15,-.325,.632)),fr*1.2,fr)]; reg(w.up,add(organic(hc,.0045,4),skin,"handL",line=.0045))
    # Handy
    cs=M("case",{"film":"#22252b","clay":"#30343c","comic":"#2a2440","mini":"#ffffff","kino":"#0d0e10"}[style],.25,"paint")
    ph=rbox(.078*ps,.16*ps,.0095*ps,cs,(0,0,0),b=.0045*ps,line=.003); ph.matrix_basis=PM.copy()
    if style!="mini":
        for i in range(2): o=add(cone(.009*ps,.009*ps,.004,24),M("lens","#0a0a0c",.1,"paint"),"lens",line=.001); o.matrix_basis=PM@Matrix.Translation((.022*ps,(.058-i*.024)*ps,-.006*ps)); reg(w.hand,o)
    reg(w.hand,ph)
    img=bpy.data.images.load(os.path.join(HERE,"feed.png")); sm_=bpy.data.materials.new("scr"); sm_.use_nodes=True; nt=sm_.node_tree;N=nt.nodes;L=nt.links;[N.remove(n) for n in list(N)]
    ti=N.new("ShaderNodeTexImage");ti.image=img;ti.extension="REPEAT";e=N.new("ShaderNodeEmission");L.new(ti.outputs[0],e.inputs[0]);o_=N.new("ShaderNodeOutputMaterial");L.new(e.outputs[0],o_.inputs[0]);e.inputs[1].default_value={"film":1.7,"clay":1.0,"comic":1.0,"mini":1.4,"kino":2.6}[style]
    a,b=.0365*ps,.0775*ps; me=pyd([(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0)],[(0,1,2,3)]); w.uv=me.uv_layers.new(name="UV"); o=add(me,sm_,"screen",smooth=False,line=0); w.scr=o; w.scrd=(a,b); o.matrix_basis=PM@Matrix.Translation((0,0,.0052*ps)); reg(w.hand,o)
    w.pli=None
    if style!="comic":
        d=bpy.data.lights.new("pl","AREA"); d.shape="RECTANGLE"; d.size=.07*ps; d.size_y=.14*ps; d.energy={"film":.28,"clay":.15,"mini":.2,"kino":1.5}[style]; o=bpy.data.objects.new("pl",d); col.objects.link(o); o.matrix_basis=PM@Matrix.Translation((0,0,.012*ps))@Matrix.Rotation(pi,4,"X"); reg(w.hand,o); w.pli=d
    # ---------- Kopf (lokale Achsen: Gesicht -Y)
    hp=lambda x,y,z:HC+V((x,y,z))*HR
    def on(x,z,off=0):  # Punkt auf der Kopfoberflaeche vorn
        y=-math.sqrt(max(0,1-(x/HX)**2-(z/HZ)**2))*HY; return hp(x,y-off,z)
    HX,HY,HZ={"film":(.93,.96,1.02),"clay":(1,.97,1.0),"comic":(1,1,1),"mini":(1,1,.97),"kino":(.82,1.0,1.18)}[style]
    if style=="kino": me=organic([(neck-V((0,0,.05)),HC-V((0,0,HR*.6)),.052,.054)],.008,4,ell=[(HC,(HR*.84,HR*1.0,HR*1.08)),(HC+V((0,-.03*1,-.055)),(HR*.60,HR*.72,HR*.72))]); reg(w.headg,add(me,skin,"head"))
    elif style=="film":
        me=organic([(neck-V((0,0,.03)),HC-V((0,0,HR*.6)),.062,.062)],.008,26,ell=[(HC,(HR*HX,HR*HY,HR*HZ)),(hp(0,-.18,-.42),(HR*.70,HR*.70,HR*.58)),(hp(.46,-.42,-.30),(HR*.34,HR*.33,HR*.33)),(hp(-.46,-.42,-.30),(HR*.34,HR*.33,HR*.33)),(hp(.95,.05,-.05),(HR*.10,HR*.17,HR*.24)),(hp(-.95,.05,-.05),(HR*.10,HR*.17,HR*.24))]); reg(w.headg,add(me,skin,"head")); from mathutils.bvhtree import BVHTree; bb=bmesh.new(); bb.from_mesh(me); w.bvh=BVHTree.FromBMesh(bb); bb.free()
        def fon(x,z,off=0):
            h=w.bvh.ray_cast(HC+V((x*HR,-HR*3,z*HR)),V((0,1,0)))[0]; return (h if h else hp(x,-.8,z))-V((0,off,0))
        w.fon=fon
        o=add(sph(1,24),M("nosef","#e89a78",.45,"skin"),"nose",hp(0,-1.0,-.16),scale=(HR*.115,HR*.12,HR*.10)); reg(w.headg,o)
    else: o=add(sph(1,72),skin,"head",HC,scale=(HR*HX,HR*HY,HR*HZ),line=.0055/HR*1.3); reg(w.headg,o); reg(w.up,add(caps([(neck-V((0,0,.05)),HC-V((0,0,HR*.7)),.05,.05)]),skin,"neck",line=0))
    w.lids=[];w.eyes=[];w.pup=[]
    if style in("film","clay"):
        ex,ez,er=(.335,.06,.235) if style=="film" else (.30,.10,.23)
        whi=M("eyew","#fdfbf6",.12,"paint")
        for s_ in(-1,1):
            c=hp(s_*ex,-.70 if style=="film" else -.84,ez); reg(w.headg,add(sph(er*HR,40),whi,"eye",c)); g=[]
            if style=="film": lay=((.142,"#4a2a12",.965),(.118,"#8a5226",.972),(.070,"#100a08",.98))
            else: lay=((.105,"#17120f",.985),)
            for rr_,cc,k in lay:
                # Kugelkappe
                cap=[(0,0)]; R=er*HR*1.012+(k-.965)*.02; mx_=rr_/er; cap=[(R*math.sin(t*mx_),R*math.cos(t*mx_)) for t in np.linspace(0,1,8)]
                o=lathe(cap,M("iris",cc,.12,"paint"),(0,0,0),seg=36,line=0); w.pup.append((o,c)); 
            if style=="film": o=lathe([((er*HR*1.05)*math.sin(t*.16),(er*HR*1.05)*math.cos(t*.16)) for t in np.linspace(0,1,6)],M("hl","#ffffff","","emit",e=1.6),(0,0,0),seg=20,line=0); w.pup.append((o,c,(s_*0+.20,.27)))
            me=bmmesh(lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=er*HR*1.055)); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-1e-4],context="VERTS"); bm.to_mesh(me); bm.free()
            o=add(me,M("lid",P["skin"],.5,"skin"),"lid"); so=o.modifiers.new("t","SOLIDIFY"); so.thickness=.0035; w.lids.append((o,c))
            if style=="film":
                br=tube([fon(s_*(ex-.17+.36*q),.385+.075*math.sin(pi*(.15+.7*q)),-.004) for q in np.linspace(0,1,9)],lambda t:HR*(.046*math.sin(pi*(.18+.72*t))),M("brow",P["hair"],.8),res=10); w.eyes.append((br,s_)); 
    elif style in("comic","mini"):
        for s_ in(-1,1): o=add(sph(1,24),ink,"eye",on(s_*.33,.02,-.02),scale=(HR*.09,HR*.045,HR*.14),line=0); w.eyes.append((o,s_))
    # Mund: Netz wird pro Frame neu gesetzt
    if style!="kino":
        n=18;m_=8;w.mn,w.mm=n,m_; vs=[(0,0,0)]*(n*m_); fs=[(i*m_+j,i*m_+(j+1)%m_,(i+1)*m_+(j+1)%m_,(i+1)*m_+j) for i in range(n-1) for j in range(m_)]; w.mouth=add(pyd(vs,fs),ink if style!="film" else M("mouth","#8a2f2a",.4,"paint"),"mouth",line=0); w.mouth["r"]=1
        w.on=on; w.HR=HR
        w.mo=add(pyd([(0,0,0)]*41,[(0,i+1,(i+1)%40+1) for i in range(40)]),M("mouthin","#7a2030",.5,"paint"),"mo",line=0)
    # Haare
    if style in("film","clay"):
        hm=M("hair",P["hair"],.55,"cloth" if style=="clay" else "hairm"); ch=[];R=random.Random(7)
        ell=[(hp(0,.10,.12),(HR*1.02,HR*1.0,HR*1.03))] if style=="film" else [(hp(0,.13,.16),(HR*1.03,HR*.98,HR*1.0))]
        for i in range(46 if style=="film" else 24):
            a=R.uniform(-pi,pi);el=R.uniform(.35,1.45);d=V((math.sin(a)*math.cos(el),-math.cos(a)*math.cos(el),math.sin(el)))
            front=d.y<-.25
            if front and d.z<.62: continue
            p0=HC+d*HR*.98; fl=V((.35*math.sin(a)+.25,-.55 if d.z>.6 else .1,.25)); p1=p0+(d*.10+fl*.22)*HR; p2=p1+(fl*.18+V((.1,-.05,-.10)))*HR; r=HR*R.uniform(.10,.16); ch+=[(p0,p1,r,r*.8),(p1,p2,r*.8,r*.28)]
        for i in range(7): x=-.62+i*.2; p0=hp(x,-.62+.25*x*x,.80); p1=hp(x+.13,-.90+.22*x*x,.84-.12*abs(x)); p2=hp(x+.26,-.98+.25*x*x,.66-.05*i*.5); ch+=[(p0,p1,HR*.16,HR*.13),(p1,p2,HR*.13,HR*.035)]
        me=organic(ch,.0075 if style=="film" else .009,3 if style=="film" else 5,ell=ell)
        # Gesicht freischneiden
        bm=bmesh.new(); bm.from_mesh(me); dl=[]
        for v in bm.verts:
            p=(v.co-HC)/HR
            if (p.y<-.30 and p.z<.50+.10*math.sin(p.x*9)) or p.z<-.42+.05*math.sin(p.x*8) or (p.y<-.06 and p.z<.12): dl.append(v)
        bmesh.ops.delete(bm,geom=dl,context="VERTS"); bm.to_mesh(me); bm.free()
        t_o=bpy.data.objects.new("t",me); col.objects.link(t_o); so=t_o.modifiers.new("t","SOLIDIFY"); so.thickness=.016; so.offset=-1; q=t_o.modifiers.new("r","REMESH"); q.mode="VOXEL"; q.voxel_size=.0055; q=t_o.modifiers.new("s","SMOOTH"); q.factor=.5; q.iterations=7
        dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(t_o.evaluated_get(dg)); bpy.data.objects.remove(t_o); reg(w.headg,add(me,hm,"hair"))
        if style=="film":
            b=hm.node_tree.nodes.get("Principled BSDF") or [n for n in hm.node_tree.nodes if n.type=="BSDF_PRINCIPLED"][0]; b.inputs["Roughness"].default_value=.42; b.inputs["Sheen Weight"].default_value=0
    # Kopfhoerer um den Hals? -> Comic/Mini: Muetze
    if style in("comic","mini"):
        cp=M("cap","#4a8df0" if style=="comic" else "#ff7f8f",.8); prof=[]
        for t in np.linspace(0,1,14): a=lerp(.36,pi/2,t); prof.append((HR*1.045*math.cos(a),HR*1.045*math.sin(a)))
        prof=[(HR*.96,HR*.30),(HR*1.0,HR*.30)]+prof[:-1]+[(0,HR*1.045)]
        o=lathe(prof,cp,HC,seg=60,rot=(-.18,0,0),line=.0065); reg(w.headg,o)
        o=tube([HC+Matrix.Rotation(-.18,3,"X")@V((HR*1.0*math.cos(a),HR*1.0*math.sin(a),HR*.36)) for a in np.linspace(0,2*pi,49)[:-1]],HR*.105,M("capb","#ffffff",.8),closed=True,res=14,line=.006); reg(w.headg,o)
        o=add(sph(HR*.17,28),M("capb","#ffffff",.8),"bom",HC+Matrix.Rotation(-.18,3,"X")@V((0,0,HR*1.13)),line=.006); reg(w.headg,o)
    # ================================================================= Licht / Welt / Kamera
    wo=bpy.data.worlds.new("w"); S.world=wo; wo.use_nodes=True; bgn=wo.node_tree.nodes.get("Background"); 
    def world(c,e): bgn.inputs[0].default_value=hexc(c); bgn.inputs[1].default_value=e
    if style=="film": world("#8fa3c8",.32); light("AREA",(2.6,-2.6,2.5),(0,0,.8),95,1.5,"#ffd9ae"); light("AREA",(-1.7,1.6,2.2),(0,-.6,.6),110,.8,"#ff9a55"); light("AREA",(.9,1.1,2.3),(0,0,1.1),26,.6,"#ffb878"); light("AREA",(-2.0,-3.2,2.2),(0,0,.8),25,1.6,"#7fa8ff")
    elif style=="clay": world("#ffe9cc",.38); light("AREA",(2.2,-2.8,3.0),(0,0,.7),150,.75,"#fff0d8"); light("AREA",(-2.0,-3.0,2.0),(0,0,.8),30,2,"#cfe4ff"); light("AREA",(.8,1.2,2.6),(0,0,1.0),30,.5,"#ffd9a8")
    elif style=="comic": world("#d6ecff",.30); s_=light("SUN",(3,-3,5),(0,0,0),2.0,.004,"#fff4dc"); s_.rotation_euler=(V((-.55,.75,-1.0))).to_track_quat("-Z","Y").to_euler()
    elif style=="mini": world("#ffeede",.45); light("AREA",(3.2,-3.4,4.6),(0,-.4,.4),340,1.0,"#fff0dc"); light("AREA",(-2.5,-4,3),(0,-.4,.5),60,3,"#cfe0ff")
    else: world("#22366a",.30); light("AREA",(WX,1.5,2.3),(.3,-1.0,.5),190,.9,"#6f93ff"); light("AREA",(1.0,.9,2.2),(0,0,1.0),40,.5,"#ff9d5c"); w.tv=light("AREA",(-.3,-3.6,1.0),(0,0,.8),16,1.1,"#6f9cff")
    if mini:
        g=M("ground","#7fd0c9",.8,"wall"); rbox(60,60,.02,g,(0,0,-.35),b=.001); rbox(3.75,3.25,.23,M("base","#ffffff",.5,"paint"),(-.06,-.52,-.235),b=.06)
    if style=="kino":   # leichter Dunst
        vm=bpy.data.materials.new("fog"); vm.use_nodes=True; nt=vm.node_tree;N=nt.nodes;[N.remove(n) for n in list(N)]; o_=N.new("ShaderNodeOutputMaterial"); v=N.new("ShaderNodeVolumeScatter"); v.inputs["Density"].default_value=.022; v.inputs["Anisotropy"].default_value=.4; nt.links.new(v.outputs[0],o_.inputs["Volume"]); rbox(7,5.2,2.7,vm,(1.3,-1.9,1.36),b=.001)
    cd=bpy.data.cameras.new("c"); w.cam=bpy.data.objects.new("c",cd); col.objects.link(w.cam); S.camera=w.cam; cd.sensor_width=36; cd.clip_start=.02
    cd.dof.use_dof=style!="comic"; cd.dof.aperture_fstop={"film":2.2,"clay":4.0,"mini":.55,"kino":2.0,"comic":8}[style]
    # Render
    S.render.engine="CYCLES"; S.cycles.device="CPU"; S.cycles.samples=int(OPT.get("samples",{"film":72,"clay":56,"comic":28,"mini":56,"kino":90}[style])); S.cycles.use_denoising=True; S.cycles.denoiser="OPENIMAGEDENOISE"; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03
    S.cycles.max_bounces=6; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=3; S.cycles.transparent_max_bounces=12; S.cycles.volume_bounces=0; S.cycles.sample_clamp_indirect=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False
    S.render.resolution_x=1920; S.render.resolution_y=1080; S.render.resolution_percentage=int(OPT.get("pct",100)); S.render.use_persistent_data=True; S.render.image_settings.file_format="PNG"
    try: S.view_settings.view_transform="Standard" if style=="comic" else "AgX"
    except Exception as ex: print(ex)
    if style!="comic":
        for lk in("AgX - Medium High Contrast","Medium High Contrast"):
            try: S.view_settings.look=lk; break
            except Exception: pass
    S.view_settings.exposure={"film":.35,"clay":.25,"comic":0,"mini":.15,"kino":.95}[style]
    return w

# ================================================================= Animation
SW=(.42,1.38,2.38)      # Wischbewegungen (s)
def feedpos(t): return sum(ss(s+.10,s+.42,t) for s in SW)
def thumbpos(t):       # 0 unten .. 1 oben, press 0..1
    for s in SW:
        if s-.22<=t<=s+.75:
            if t<s: return 0,ss(s-.22,s-.02,t)
            if t<s+.24: return ss(s,s+.24,t),1
            return 1-ss(s+.30,s+.72,t),1-ss(s+.24,s+.36,t)
    return 0,0
COLS=[(1,.55,.4),(.35,.65,1),(.45,1,.6),(.8,.45,1),(1,.7,.3)]
def pose(w,f):
    st=w.style; ft=(f//2)*2 if st=="clay" else f; t=ft/FPS; tc=f/FPS; rng=random.Random(ft)
    P_=feedpos(t); th,pr=thumbpos(t); laugh=ss(1.85,2.1,t)*(1-ss(2.75,3.2,t)); smile=ss(1.75,2.05,t); L_=laugh*math.sin((t-1.85)*2*pi*3.6)
    br=math.sin(t*2*pi*.36+.6)
    up=Matrix.Translation(w.pel)@Euler((.012*br+.010*L_,.012*math.sin(t*1.7),.010*math.sin(t*1.1)),"XYZ").to_matrix().to_4x4()@Matrix.Translation(-w.pel)@Matrix.Translation((0,0,.0025*br+.004*L_))
    ax=(w.wr-w.elR).normalized(); fr=Matrix.Translation(w.elR)@Matrix.Rotation(-.03*(th*pr)+.012*math.sin(t*2.3),4,"X")@Matrix.Translation(-w.elR); hm=up@fr
    # Kopf
    nod=-.17-.045*th*pr+.03*math.sin(t*1.9)+.055*smile-.03*L_; tilt=.05*math.sin(t*1.3)+.10*ss(1.7,2.2,t); yaw=-.09+.03*math.sin(t*1.6)
    hd=up@Matrix.Translation(w.HP)@Euler((-nod,tilt,yaw),"XYZ").to_matrix().to_4x4()@Matrix.Translation(-w.HP)
    for g,m in((w.up,up),(w.hand,hm),(w.headg,hd)):
        for o,r in g:o.matrix_basis=m@r
    # Fuss wippt
    an=V((.176,-.49,.02)); fm=Matrix.Translation(an)@Matrix.Rotation(-.16*max(0,math.sin(t*2*pi*1.45)),4,"X")@Matrix.Translation(-an)
    for o,r in w.foot:o.matrix_basis=fm@r
    # Pulli verformen
    q=w.hP; one=np.ones((len(q),1)); h=np.hstack([q,one]); U=np.array(up)[:3]; F=np.array(hm)[:3]; a=h@U.T; b=h@F.T; k=q+(a-q)*w.wt; k=k*(1-w.wf)+b*w.wf
    c=np.array((0,.10,.85)); g=np.exp(-((q-c)**2).sum(1)/.03)[:,None]; k=k+g*np.array((0,-.007*(br*.5+.5),.003*br)); w.hood.data.vertices.foreach_set("co",k.astype("f").ravel()); w.hood.data.update()
    if w.cat:
        q=w.catP; g=np.clip((q[:,2]-.5)/.1,0,1)[:,None]; z=q.copy(); z[:,2]+=(g[:,0]*.006*math.sin(t*2*pi*.45)); w.cat.data.vertices.foreach_set("co",z.astype("f").ravel()); w.cat.data.update()
    # Daumen
    y0=lerp(-.040,.030,th); tip=V((lerp(.012,.004,th),y0,.0125+.012*(1-pr))); b0,b1=w.tb; b1=b1+V((.004,.4*(y0+.02),.004*(1-pr))); n,m=w.tn,w.tm; vs=[]
    def bz(s): return b0*((1-s)**2)+b1*(2*s*(1-s))+tip*(s*s)
    for i in range(n):
        s=i/(n-1); p=bz(s); d=(bz(min(1,s+.02))-bz(max(0,s-.02))).normalized(); a_=V((0,0,1)); a_=(a_-d*a_.dot(d)).normalized(); c_=d.cross(a_); r=w.tr/w.ps*(1.05-.14*s)*math.sqrt(max(0.0004,1-max(0,(s-.84)/.16)**2))
        for j in range(m): an_=j/m*2*pi; vs.append(hm@w.pl(*(p+(a_*math.cos(an_)*.88+c_*math.sin(an_))*r)))
    w.thumb.data.vertices.foreach_set("co",np.array([tuple(v) for v in vs],"f").ravel()); w.thumb.data.update()
    # Feed
    N_=6; v1=1-(P_%N_)/N_; v0=v1-1/N_; w.uv.data.foreach_set("uv",[0,v0,1,v0,1,v1,0,v1]); w.scr.data.update(); w.scr.data.update_tag()
    if w.pli:
        i=int(P_);k_=P_-i;A_,B_=COLS[i%5],COLS[(i+1)%5]; w.pli.color=[lerp(a,b,k_)*.6+.4 for a,b in zip(A_,B_)]
    if st=="kino":
        fl=.75+.25*math.sin(t*7.3)*math.sin(t*3.1+1); w.tv.data.energy=34*fl
    # Augen / Lider
    blink=max((1-abs(t-c)/.075) if abs(t-c)<.075 else 0 for c in(.95,2.62)); HR=getattr(w,"HR",.2)
    lookx,lookz=-.10,-.50+.10*th*pr
    for e in w.pup:
        o,c=e[0],e[1]; off=e[2] if len(e)>2 else (0,0); d=V((lookx+off[0]*1.0,-1,lookz+off[1])).normalized(); o.matrix_basis=hd@Matrix.Translation(c)@d.to_track_quat("Z","Y").to_matrix().to_4x4()
    for o,c in w.lids:
        op=lerp(.12,.30,smile*.6) if st=="film" else .12; ang=lerp(-.05-op,1.15,0)
        # Halbkugel: Oeffnungsebene nach vorn kippen; 0 = halb zu, positiv = weiter zu
        close=lerp(-.52 if st=="film" else -.75,.62,blink)-.0+.12*smile*(1-blink); o.matrix_basis=hd@Matrix.Translation(c)@Matrix.Rotation(close,4,"X")
    for o,s in w.eyes:
        if st in("comic","mini"):
            p=w.on(s*.33,.02-.10,-.02); sq=1-.9*blink-.25*laugh; o.matrix_basis=hd@Matrix.Translation(p)@Matrix.Diagonal((HR*.092*(1+.25*blink),HR*.045,HR*.145*max(.08,sq),1))
        else: o.matrix_basis=hd@Matrix.Translation((0,0,HR*(.05*smile-.02*blink)))
    if st!="kino":
        n,m=w.mn,w.mm; wd=lerp(.13,.27,smile); cu=lerp(.0,.14,smile); z0=-.47 if st=="film" else -.42; vs=[]; op=laugh*(.10+.035*L_); r0=HR*(.021 if st=="film" else .028)
        def mp(u,dz=0): return w.on(u*wd,z0+cu*(u*u-.45)+dz,.012+(.035 if st=="film" else 0))
        if st=="film":
            def mp(u,dz=0): return w.fon(u*wd,z0+cu*(u*u-.45)+dz,.001)
        for i in range(n):
            u=i/(n-1)*2-1; p=mp(u); p2=mp(min(1,u+.05)); p1=mp(max(-1,u-.05)); d=(p2-p1).normalized(); a_=V((0,-1,0)); c_=d.cross(a_).normalized(); r=r0*math.sqrt(max(.05,1-abs(u)**6))
            for j in range(m): an_=j/m*2*pi; vs.append(hd@(p+(a_*math.cos(an_)+c_*math.sin(an_))*r))
        w.mouth.data.vertices.foreach_set("co",np.array([tuple(v) for v in vs],"f").ravel()); w.mouth.data.update()
        vs=[hd@mp(0,-op*.4)]
        for i in range(40):
            a_=i/40*2*pi; u=math.cos(a_)*.92; s_=math.sin(a_); vs.append(hd@mp(u,(-op*abs(s_)*(1-u*u)**.3 if s_<0 else 0)))
        w.mo.data.vertices.foreach_set("co",np.array([tuple(v) for v in vs],"f").ravel()); w.mo.data.update(); w.mo.hide_render=op<.02
    # Kamera
    u=tc/3.0; cam=w.cam; cd=cam.data
    if st=="mini":
        a=lerp(-1.12,-.70,ss(-.25,1.25,u)); el=lerp(.60,.46,ss(0,1,u)); R=lerp(9.2,4.9,ss(-.05,1.0,u)); T_=V((-.02,-.42,.62)).lerp(V((-.05,-.12,.84)),ss(0,1,u)); loc=T_+V((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)))*R; cd.lens=62; foc=V((0,-.1,.9))
    else:
        k=ss(.12,.86,u) ; a=lerp({"film":.16,"clay":.12,"comic":.16,"kino":.24}[st],{"film":-1.02,"clay":-1.12,"comic":-.98,"kino":-.86}[st],k); R=lerp(.64,{"film":1.95,"clay":2.15,"comic":2.05,"kino":1.75}[st],ss(.05,.95,u)); z=lerp(1.42,{"film":1.12,"clay":1.2,"comic":1.1,"kino":1.08}[st],k)
        c0=V((-.05,-.20,0)); loc=V((c0.x+R*math.cos(a),c0.y+R*math.sin(a),z)); ph=hm@V(w.PM.translation); T_=ph.lerp(w.HC+V((-.02,-.05,-.20)),ss(.05,.72,u)); cd.lens=lerp(30,34,k) if st!="kino" else lerp(32,40,k); foc=ph.lerp(w.HC+V((0,-.15,0)),ss(.3,.75,u))
    if st=="clay": loc=loc+V((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)))*.0006
    cam.location=loc; cam.rotation_euler=(T_-loc).to_track_quat("-Z","Y").to_euler(); cd.dof.focus_distance=max(.1,(foc-loc).dot((T_-loc).normalized()))

cur=None
fl=[int(x) for x in OPT["stills"].split(",")] if "stills" in OPT else list(range(int(OPT["frames"].split("-")[0]),int(OPT["frames"].split("-")[1])+1))
for f in fl:
    st=STY[f//NF]
    if cur is None or cur.style!=st: cur=build(st)
    pose(cur,f%NF)
    if "patch" in OPT:   # nur Handy-Bereich rendern (Rest schwarz); Kasten -> patch.json-Zeile
        from bpy_extras.object_utils import world_to_camera_view as wv
        bpy.context.view_layer.update(); S=cur.S; mw=cur.scr.matrix_basis; a,b=cur.scrd; q=[wv(S,cur.cam,mw@V(p)) for p in((-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0))]
        face=(mw.to_3x3()@V((0,0,1))).dot(cur.cam.location-mw.translation)>0; X=S.render.resolution_x; Y=S.render.resolution_y; pd=10
        bx=[min(p.x for p in q)-pd/X,1-max(p.y for p in q)-pd/Y,max(p.x for p in q)+pd/X,1-min(p.y for p in q)+pd/Y]; print("PATCH",f,int(face),*["%.6f"%v for v in bx],flush=True)
        if OPT["patch"]=="box": continue
        if not face: bx=[0,0,.02,.02]
        r=S.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=max(0,bx[0]),min(1,bx[2]),max(0,1-bx[3]),min(1,1-bx[1])
    cur.S.render.filepath=os.path.join(OUT,("still_%04d.png" if "stills" in OPT else "f_%04d.png")%f); bpy.ops.render.render(write_still=True); print("FRAMES",f,flush=True)
