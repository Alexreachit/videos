# KARTON-LOOK: gedrungene Cartoon-Figur (eigenes Design) in 3D, 132 Frames; Raum aus scene.py. Cycles, laeuft mit Blender 4.2 und bpy 5.x.
# blender -b --factory-startup -P mg/yl_styles/scene.py -- <OUT> frames=a-b | stills=30,120 [pct=100 samples=64]
# Frame 0-89 film | 90-179 clay | 180-269 comic | 270-359 mini | 360-449 kino
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index("--")+1:]; OUT = os.path.abspath(A[0]); OPT = dict(a.split("=",1) for a in A[1:] if "=" in a)
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
STY = ["film"]; NF = 132; FPS = 30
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
    P={ "film": dict(wall="#8ccbd8",wall2="#7dbfce",floor="#c48a52",sofa="#c9503f",sofa2="#c9503f",pil=["#f3c13f","#fbf1dc","#2f8f9a"],rug="#fbeed2",rug2="#e8a53a",hood="#6b4fb0",hood2="#f6d14a",pants="#4a5a78",shoe="#f05a3c",skin="#f7c9a0",hair="#b5502a",lamp="#fff0c4",wood="#8d5a34",leaf="#58a84c",pot="#fbf1dc",frame="#fbf6ea"),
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
    sky={"film":("#6fc3f0","#d8f1fb",1.35),"clay":("#8fd3f2","#d9f2fb",1.6),"comic":("#ffd86b","#fff3b8",1.1),"mini":("#8fdcff","#e2f7ff",1.3),"kino":("#101b3a","#26365f",.35)}[style]
    m=bpy.data.materials.new("sky"); m.use_nodes=True; nt=m.node_tree;N=nt.nodes;L=nt.links;[N.remove(n) for n in list(N)]
    o_=N.new("ShaderNodeOutputMaterial");e=N.new("ShaderNodeEmission");e.inputs[1].default_value=sky[2];tc=N.new("ShaderNodeTexCoord");sx=N.new("ShaderNodeSeparateXYZ");cr=N.new("ShaderNodeValToRGB");L.new(tc.outputs["Generated"],sx.inputs[0]);L.new(sx.outputs[2],cr.inputs[0]);cr.color_ramp.elements[0].color=hexc(sky[1]);cr.color_ramp.elements[1].color=hexc(sky[0]);L.new(cr.outputs[0],e.inputs[0]);L.new(e.outputs[0],o_.inputs[0])
    rbox(3.4 if not mini else WW+.1,.02,2.6 if not mini else WH+.1,m,(WX-.3*(not mini),Y1+(1.3 if not mini else .15),WZ),b=.001,line=0)
    if not mini:
        for i in range(12):
            h=random.uniform(.5,1.25); x=WX-1.7+i*.27; bc={"film":"#6f9fb8","clay":"#7fb7c9","comic":"#f0a94a","kino":"#0c1222"}[style]; rbox(.23,.1,h,M("bld",bc,.9,"paint" if style!="film" else "paint"),(x,Y1+1.05,WZ-1.0+h/2),b=.01,line=0)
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
    shd=M("shade",P["lamp"],.8,"emit",e={"film":1.5,"clay":1.6,"comic":1.0,"mini":1.6,"kino":1.6}[style]); lathe([(.20,lh-.1),(.13,lh+.2),(.127,lh+.2),(.197,lh-.1)],shd,(lx,ly,0),line=.005)
    if style!="comic": light("POINT",(lx,ly,lh+.04),None,{"film":5,"clay":8,"mini":7,"kino":30}[style],.09,"#ffc27a")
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
        cm=M("cat",{"film":"#6d6a74","clay":"#8d8a92","comic":"#ff9f45","mini":"#5a5560"}[style],.9,"cloth",ws=.15); cx,cy,cz=-.60,-.17,.49
        ch=[((cx-.10,cy+.03,cz+.055),(cx+.05,cy+.06,cz+.065),.078,.085),((cx+.05,cy+.06,cz+.065),(cx+.11,cy-.03,cz+.045),.08,.06)]
        tail=[(cx-.17,cy+.03,cz+.03),(cx-.2,cy-.06,cz+.025),(cx-.12,cy-.13,cz+.025),(cx+.0,cy-.14,cz+.025)]
        for a,b in zip(tail,tail[1:]): ch.append((a,b,.027,.024))
        hd=(cx+.10,cy-.10,cz+.065); ch.append((hd,hd,.066,.066))
        for s_ in(-1,1): ch.append(((hd[0]+s_*.036,hd[1]+.01,hd[2]+.045),(hd[0]+s_*.046,hd[1]+.01,hd[2]+.085),.022,.007))
        me=organic(ch,.008,5); w.cat=add(me,cm,"cat",line=.004); w.cathd=hd; w.catP=np.empty(len(me.vertices)*3,"f"); me.vertices.foreach_get("co",w.catP); w.catP=w.catP.reshape(-1,3)
        w.catc=[]
        for s_ in(-1,1): w.catc.append(tube([(hd[0]+s_*.026+.013*math.cos(a),hd[1]-.0615+.004*abs(math.cos(a)),hd[2]+.008+.008*math.sin(a)) for a in np.linspace(pi,2*pi,8)],.0028,M("ink","#22161c",.5,"paint"),line=0))
        add(sph(.007,10),M("nose","#e8827c",.4,"paint"),"n",(hd[0],hd[1]-.066,hd[2]-.008),line=0)
    # ================================================================= Figur KARTON (blickt nach -Y, sitzt, Beine ragen ueber die Kante)
    skin=M("skin",P["skin"],.62,"paint"); hood=M("hood",P["hood"],.95,wr=9,ws=.18); acc=M("acc",P["hood2"],.9,wr=9,ws=.12); pants=M("pants",P["pants"],.95,wr=12,ws=.2); shoe=M("shoe",P["shoe"],.6,"paint"); white=M("white","#fbf8f0",.35,"paint"); dark=M("dark","#1b1418",.4,"paint"); hm=M("hair",P["hair"],.9,wr=26,ws=.35)
    w.up=[];w.headg=[];w.legs=[[],[]];w.phone=[];w.hR=[];w.hL=[]
    def reg(lst,*os):
        for o in os: bpy.context.view_layer.update(); lst.append((o,o.matrix_basis.copy()))
    BZ=.485; BY=.07; w.base=V((0,BY,BZ)); fy=.80
    prof=[(0,0),(.17,0),(.212,.018),(.222,.05),(.215,.12),(.196,.21),(.172,.29),(.145,.34),(.10,.365),(0,.37)]
    def smooth(pr,n=6):
        P_=[V((a,b,0)) for a,b in pr]; out=[]
        for i in range(len(P_)-1):
            a,b,c,d=P_[max(0,i-1)],P_[i],P_[i+1],P_[min(len(P_)-1,i+2)]
            for k in range(n): t=k/n; q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); out.append((max(0,q.x),q.y))
        return out+[pr[-1]]
    sp=smooth(prof); o=lathe(sp,hood,(0,BY,BZ),seg=72); o.scale=(1,fy,1); reg(w.up,o)
    band=[(r_+.004,z) for r_,z in sp if .115<=z<=.185 and r_>.1]; band=[(band[0][0]-.012,band[0][1]-.002)]+band+[(band[-1][0]-.012,band[-1][1]+.002)]; o=lathe(band,acc,(0,BY,BZ),seg=72); o.scale=(1,fy,1); reg(w.up,o)
    hem=tube([(.216*math.cos(a),BY+.216*fy*math.sin(a),BZ+.022) for a in np.linspace(0,2*pi,61)[:-1]],.019,hood,closed=True,res=12); reg(w.up,hem)
    # Kapuze: dicker Kragen, hinten hoeher
    col_=tube([(.150*math.cos(a),BY+.02+.138*math.sin(a),BZ+.335+.035*max(0,math.sin(a))) for a in np.linspace(0,2*pi,61)[:-1]],.047,hood,closed=True,res=16); reg(w.up,col_)
    for s_ in(-1,1): reg(w.up,tube([(s_*.05,BY-.163,BZ+.325),(s_*.056,BY-.183,BZ+.285),(s_*.052,BY-.181,BZ+.235)],.0075,acc),add(sph(.012,14),acc,"kn",(s_*.052,BY-.181,BZ+.232)))
    # ---- Kopf: breit, weich
    w.HC=V((0,BY-.035,BZ+.585)); HX,HY,HZ=.315,.262,.262; w.H=(HX,HY,HZ); HC=w.HC; w.NK=V((0,BY,BZ+.36))
    def hs(x,z,off=0):   # Kopfoberflaeche vorn (Weltkoord. in Ruhe)
        e=2.35; v=max(0.0,1-abs(x/HX)**e-abs(z/HZ)**e)**(1/e); return HC+V((x,-HY*v-off,z))
    w.hs=hs
    o=sq(HX*2,HY*2,HZ*2,skin,HC,e=2.35,n=36); reg(w.headg,o)
    for s_ in(-1,1): reg(w.headg,add(sph(1,24),skin,"ear",HC+V((s_*(HX-.004),.02,-.03)),scale=(.034,.042,.052)))
    # Haare: Kappe mit exakter Zackenkante (Pony) + Struwwel
    nA=240;nR=22;vs=[(0,0,1)];fs=[];e=2.35
    def edge(a):   # a=0 vorn(-Y); Rueckgabe: Hoehe z/HZ der Haarkante
        f=abs(math.atan2(math.sin(a),math.cos(a)))/pi; tri=abs(((a*3.1/pi*2+.35)%1)*2-1)
        front=.70-.24*tri+.05*math.sin(a*2+.6); side=.10; back=-.45
        return lerp(front,side,ss(.27,.36,f)) if f<.5 else lerp(side,back,ss(.5,.68,f))
    def pt(a,zz,k):
        z=zz; h=(1-abs(z)**e)**(1/e); dx,dy=math.sin(a),-math.cos(a); q=(abs(dx)**e+abs(dy)**e)**(-1/e); return (HC.x+dx*q*h*HX*k,HC.y+dy*q*h*HY*k,HC.z+z*HZ*k)
    vs=[pt(0,1,1.075)]
    for i in range(nA):
        a=i/nA*2*pi; zt=edge(a); th1=math.acos(max(-1,min(1,zt)))
        for j in range(1,nR+1): th=th1*j/nR; vs.append(pt(a,math.cos(th),1.075-.012*(j/nR)**3))
    for i in range(nA):
        b0=1+i*nR;b1=1+((i+1)%nA)*nR; fs.append((0,b1,b0))
        for j in range(nR-1): fs.append((b0+j,b1+j,b1+j+1,b0+j+1))
    me=pyd(vs,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=add(me,hm,"hair"); so=o.modifiers.new("t","SOLIDIFY"); so.thickness=.030; so.offset=-1; bv=o.modifiers.new("b","BEVEL"); bv.width=.009; bv.segments=4; bv.limit_method="ANGLE"; bv.angle_limit=1.0; reg(w.headg,o); w.hair=o
    w.tuft=[]
    for x,y,l,b_ in((-.13,-.02,.105,-.9),(-.045,-.05,.145,-.35),(.05,-.02,.125,.35),(.125,.0,.10,.95),(.0,.08,.12,.1)):
        p0=HC+V((x,y,HZ*(1-abs(x/HX)**2.35-abs(y/HY)**2.35)**(1/2.35)*1.03-.01)); p1=p0+V((b_*.035,-.005,l*.55)); p2=p1+V((b_*.075+.02,-.02,l*.42)); q=[p0*((1-t)**2)+p1*(2*t*(1-t))+p2*(t*t) for t in np.linspace(0,1,14)]
        reg(w.headg,tube(q,lambda t:.043*(1-t)**.72+.004,hm,res=16))
    # ---- Augen (rund, getrennt), Lider, Pupillen, Brauen
    w.er=(.076,.036,.086); w.eyes=[]
    for s_ in(-1,1):
        c=hs(s_*.098,.012,-.012); E={"c":c,"s":s_}; E["w"]=add(sph(1,48),white,"eye"); cap=[(math.sin(t*.27),math.cos(t*.27)) for t in np.linspace(0,1,8)]; E["p"]=lathe([(a*1.035,b*1.035) for a,b in cap],dark,seg=36)
        for nm,sg in(("u",1),("l",-1)):
            me=bmmesh(lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=28,radius=1.075)); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z*sg<-1e-4],context="VERTS"); bm.to_mesh(me); bm.free(); o=add(me,skin,"lid"); so=o.modifiers.new("t","SOLIDIFY"); so.thickness=.003; so.offset=1; E[nm]=o
        E["b"]=tube([V((x*.058,-.0,.012*(1-x*x))) for x in np.linspace(-1,1,9)],lambda t:.0125*(math.sin(pi*(.12+.76*t)))**.5,hm,res=12); E["a"]=tube([V((x*.80,-1.17*math.sqrt(1-(x*.8)**2-(.20-.42*x*x)**2),.20-.42*x*x)) for x in np.linspace(-1,1,17)],.055,dark,res=10); w.eyes.append(E)
    # ---- Mund (pro Frame neu geformt): Innenraum, Zaehne, Zunge, Rand
    w.mu,w.mv=26,9; g=lambda n,m:[(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(n) for j in range(m)]
    z0=lambda n,m:[(i*1e-3,0,j*1e-3) for i in range(n+1) for j in range(m+1)]
    w.mIn=add(pyd(z0(w.mu,w.mv),g(w.mu,w.mv)),M("min","#5a1420",.7,"paint"),"mi"); w.mTe=add(pyd(z0(w.mu,4),g(w.mu,4)),white,"te"); w.mTo=add(pyd(z0(w.mu,4),g(w.mu,4)),M("tongue","#e8606a",.5,"paint"),"to")
    n=64;m=10;w.rn,w.rm=n,m; w.mRi=add(pyd([(i*1e-3,j*1e-3,0) for i in range(n) for j in range(m)],[(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)]),dark,"ri")
    # ---- Beine: ragen nach vorn, Schuhsohlen zur Kamera
    w.hip=[]
    for k,s_ in enumerate((-1,1)):
        h=V((s_*.112,BY-.10,BZ+.060)); w.hip.append(h)
        lg=add(organic([(V((0,.03,0)),V((0,-.27,-.004)),.074,.066)],.009,4),pants,"leg"); cu_=tube([(.062*math.cos(a),-.272,.062*math.sin(a)-.004) for a in np.linspace(0,2*pi,41)[:-1]],.017,pants,closed=True,res=10)
        sh_=add(organic([(V((0,-.325,-.028)),V((0,-.322,.052)),.058,.055),(V((0,-.30,-.03)),V((0,-.33,-.03)),.055,.058)],.0085,5),shoe,"shoe"); so_=rbox(.116,.03,.182,white,(0,-.382,.004),b=.0145,seg=5); tp=add(sph(1,30),white,"cap",(0,-.345,.088),scale=(.05,.035,.03))
        grips=[rbox(.082,.008,.013,M("grip","#e3dccb",.7,"paint"),(0,-.398,-.054+i*.029),b=.003) for i in range(5)]
        reg(w.legs[k],lg,cu_,sh_,so_,tp,*grips)
    # ---- Handy
    ps=1.62; w.ps=ps; cs=M("case","#23a6a0",.35,"paint"); ph=rbox(.080*ps,.162*ps,.011*ps,cs,(0,0,0),b=.005*ps); reg(w.phone,ph)
    reg(w.phone,rbox(.030*ps,.034*ps,.004*ps,M("cam","#1b6f6c",.35,"paint"),(.020*ps,.055*ps,-.0068*ps),b=.0018*ps))
    for i in range(2): reg(w.phone,add(cone(.0075*ps,.0075*ps,.004,24),M("lens","#101015",.1,"paint"),"lens",(.020*ps,(.062-i*.015)*ps,-.0095*ps)))
    # Sticker auf der Rueckseite: Blitz
    bl=[(.004,.030),(-.016,-.004),(-.002,-.004),(-.008,-.030),(.016,.006),(.002,.006)]; me=pyd([(x*ps,(y-.018)*ps,z) for z in(-.0062*ps,-.0074*ps) for x,y in bl],[tuple(range(6)),tuple(range(11,5,-1))]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]); reg(w.phone,add(me,acc,"st",smooth=False))
    img=bpy.data.images.load(os.path.join(HERE,"feed.png")); sm_=bpy.data.materials.new("scr"); sm_.use_nodes=True; nt=sm_.node_tree;N=nt.nodes;L=nt.links;[N.remove(n_) for n_ in list(N)]
    ti=N.new("ShaderNodeTexImage");ti.image=img;ti.extension="REPEAT";e_=N.new("ShaderNodeEmission");L.new(ti.outputs[0],e_.inputs[0]);o_=N.new("ShaderNodeOutputMaterial");L.new(e_.outputs[0],o_.inputs[0]);e_.inputs[1].default_value=1.25
    a,b=.0375*ps,.0785*ps; me=pyd([(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0)],[(0,1,2,3)]); w.uv=me.uv_layers.new(name="UV"); w.scr=add(me,sm_,"screen",smooth=False,line=0); w.scr.location=(0,0,.0062*ps); reg(w.phone,w.scr)
    d=bpy.data.lights.new("pl","AREA"); d.shape="RECTANGLE"; d.size=.07*ps; d.size_y=.14*ps; d.energy=.22; o=bpy.data.objects.new("pl",d); col.objects.link(o); o.matrix_basis=Matrix.Translation((0,0,.014*ps))@Matrix.Rotation(pi,4,"X"); reg(w.phone,o); w.pli=d
    # ---- Haende (Faeustlinge, Handy-Koordinaten) + Daumen + Arme
    for lst,s_ in((w.hR,1),(w.hL,-1)):
        x=s_*.052*ps; lst.append((add(organic([(V((x,-.045*ps,-.020)),V((x*.97,-.012*ps,-.022)),.036,.036),(V((x*.8,-.02*ps,-.034)),V((x*.35,-.012*ps,-.034)),.024,.020)],.0065,4),skin,"hand"),Matrix.Identity(4)))
    def flex(n,m,mat,nm):
        vs=[(0,0,i*.01+j*1e-4) for i in range(n) for j in range(m)]; fs=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m)]+[tuple(range(m))[::-1],tuple((n-1)*m+j for j in range(m))]; o=add(pyd(vs,fs),mat,nm); return (o,n,m)
    w.thR=flex(36,20,skin,"thR"); w.thL=flex(36,20,skin,"thL"); w.arR=flex(30,20,hood,"arR"); w.arL=flex(30,20,hood,"arL"); w.cuR=flex(12,20,acc,"cuR"); w.cuL=flex(12,20,acc,"cuL")
    # ---- Herzen
    hv=[]; 
    for i in range(60): t=i/60*2*pi; hv.append((16*math.sin(t)**3/17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2.5)/17))
    w.hearts=[]
    for i in range(9):
        vs=[];fs=[];nr=7
        for k in range(nr+1):
            u=k/nr*pi; sc=.80+.20*math.sin(u) if 0<k<nr else .72; yy=-math.cos(u)*.26
            vs+=[(x*sc,yy,z*sc) for x,z in hv]
        for k in range(nr): fs+=[(k*60+j,k*60+(j+1)%60,(k+1)*60+(j+1)%60,(k+1)*60+j) for j in range(60)]
        fs+=[tuple(range(60))[::-1],tuple(range(nr*60,nr*60+60))]; me=pyd(vs,fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); w.hearts.append(add(me,M("heart",("#ff3f5e","#ff7f9a","#f6d14a")[i%3] if i%3!=2 else "#ff3f5e",.35,"paint"),"heart"))
    # ---- Katze: genervte offene Augen
    hd=w.cathd; w.cato=[]
    for s_ in(-1,1):
        c=(hd[0]+s_*.027,hd[1]-.050,hd[2]+.012); w.cato.append(add(sph(1,24),M("caty","#f3e27a",.3,"paint"),"ce",c,scale=(.0185,.012,.0165))); w.cato.append(add(sph(1,16),dark,"cp",(c[0]+.006,c[1]-.0095,c[2]-.002),scale=(.0055,.0045,.0085))); w.cato.append(rbox(.044,.016,.012,cm,(c[0],c[1]-.006,c[2]+.0135),b=.004,rot=(0,s_*.16,0)))
    # ---- Chaos im Wohnzimmer: Pizzakarton, Dosen, Socken
    bx=M("pbox","#e9d3a6",.9,"paint"); rbox(.40,.40,.035,bx,(.44,-1.0,.045),b=.004,rot=(0,0,.35)); L0=Matrix.Rotation(.35,3,"Z")@V((0,-.2,.0)); rbox(.40,.012,.40,bx,(.44+L0.x*1.12,-1.0+L0.y*1.12,.245),b=.003,rot=(.28,0,.35))
    for k in range(2):
        a0=.35+k*1.15; pz=[(0,0)]+[(.17*math.cos(a0+t),.17*math.sin(a0+t)) for t in np.linspace(0,.8,9)]; n=len(pz); me=pyd([(x,y,z) for z in(.004*k,.016+.004*k) for x,y in pz],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]); add(me,M("cheese","#f6b93c",.5,"paint"),"pz",(.40+k*.05,-1.04-.02*k,.064),smooth=False)
        tube([(.40+k*.05+.17*math.cos(a0+t),-1.04-.02*k+.17*math.sin(a0+t),.074) for t in np.linspace(0,.8,9)],.013,M("crust","#c98238",.8,"paint"))
        for q in range(3): add(cone(.02,.02,.006,20),M("sal","#c23a2a",.6,"paint"),"sa",(.40+k*.05+(.06+.035*q)*math.cos(a0+.25+.18*(q%2)),-1.04-.02*k+(.06+.035*q)*math.sin(a0+.25+.18*(q%2)),.082))
    for x,y,rx,cc in((.86,-.62,0,"#2f8f9a"),(1.02,-.78,pi/2,"#f05a3c"),(-.92,-.72,0,"#f3c13f")):
        o=lathe([(0,0),(.024,0),(.031,.010),(.032,.095),(.026,.112),(.024,.110),(0,.108)],M("can",cc,.3,"metal" if 0 else "paint"),(x,y,.02 if rx==0 else .035),seg=30); o.rotation_euler=(rx,0,.8)
    # ================================================================= Licht / Welt / Kamera
    wo=bpy.data.worlds.new("w"); S.world=wo; wo.use_nodes=True; bgn=wo.node_tree.nodes.get("Background"); 
    def world(c,e): bgn.inputs[0].default_value=hexc(c); bgn.inputs[1].default_value=e
    if style=="film": world("#dcebf6",.42); light("AREA",(1.9,-2.9,2.9),(0,0,.7),135,.8,"#fff0d8"); light("AREA",(-1.5,1.7,2.4),(0,-.4,.6),70,.8,"#fff6e4"); light("AREA",(.9,.70,2.4),(0,0,1.0),16,.5,"#ffe2b8"); light("AREA",(-2.0,-3.2,2.0),(0,0,.8),26,1.8,"#cfe2ff")
    elif style=="clay": world("#ffe9cc",.38); light("AREA",(2.2,-2.8,3.0),(0,0,.7),150,.75,"#fff0d8"); light("AREA",(-2.0,-3.0,2.0),(0,0,.8),30,2,"#cfe4ff"); light("AREA",(.8,1.2,2.6),(0,0,1.0),30,.5,"#ffd9a8")
    elif style=="comic": world("#d6ecff",.30); s_=light("SUN",(3,-3,5),(0,0,0),2.0,.004,"#fff4dc"); s_.rotation_euler=(V((-.55,.75,-1.0))).to_track_quat("-Z","Y").to_euler()
    elif style=="mini": world("#ffeede",.45); light("AREA",(3.2,-3.4,4.6),(0,-.4,.4),340,1.0,"#fff0dc"); light("AREA",(-2.5,-4,3),(0,-.4,.5),60,3,"#cfe0ff")
    else: world("#22366a",.30); light("AREA",(WX,1.5,2.3),(.3,-1.0,.5),190,.9,"#6f93ff"); light("AREA",(1.0,.9,2.2),(0,0,1.0),40,.5,"#ff9d5c"); w.tv=light("AREA",(-.3,-3.6,1.0),(0,0,.8),16,1.1,"#6f9cff")
    if mini:
        g=M("ground","#7fd0c9",.8,"wall"); rbox(60,60,.02,g,(0,0,-.35),b=.001); rbox(3.75,3.25,.23,M("base","#ffffff",.5,"paint"),(-.06,-.52,-.235),b=.06)
    if style=="kino":   # leichter Dunst
        vm=bpy.data.materials.new("fog"); vm.use_nodes=True; nt=vm.node_tree;N=nt.nodes;[N.remove(n) for n in list(N)]; o_=N.new("ShaderNodeOutputMaterial"); v=N.new("ShaderNodeVolumeScatter"); v.inputs["Density"].default_value=.022; v.inputs["Anisotropy"].default_value=.4; nt.links.new(v.outputs[0],o_.inputs["Volume"]); rbox(7,5.2,2.7,vm,(1.3,-1.9,1.36),b=.001)
    cd=bpy.data.cameras.new("c"); w.cam=bpy.data.objects.new("c",cd); col.objects.link(w.cam); S.camera=w.cam; cd.sensor_width=36; cd.clip_start=.02
    cd.dof.use_dof=style!="comic"; cd.dof.aperture_fstop={"film":4.5,"clay":4.0,"mini":.55,"kino":2.0,"comic":8}[style]
    # Render
    S.render.engine="CYCLES"; S.cycles.device="CPU"; S.cycles.samples=int(OPT.get("samples",{"film":48,"clay":56,"comic":28,"mini":56,"kino":90}[style])); S.cycles.use_denoising=True; S.cycles.denoiser="OPENIMAGEDENOISE"; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03
    S.cycles.max_bounces=6; S.cycles.diffuse_bounces=3; S.cycles.glossy_bounces=3; S.cycles.transparent_max_bounces=12; S.cycles.volume_bounces=0; S.cycles.sample_clamp_indirect=4; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False
    S.render.resolution_x=1920; S.render.resolution_y=1080; S.render.resolution_percentage=int(OPT.get("pct",100)); S.render.use_persistent_data=True; S.render.image_settings.file_format="PNG"
    try: S.view_settings.view_transform="Standard" if style=="comic" else "AgX"
    except Exception as ex: print(ex)
    if style!="comic":
        for lk in("AgX - Medium High Contrast","Medium High Contrast"):
            try: S.view_settings.look=lk; break
            except Exception: pass
    S.view_settings.exposure={"film":.30,"clay":.25,"comic":0,"mini":.15,"kino":.95}[style]
    return w

# ================================================================= Animation
SW=(.38,1.62,2.18); CUT=.93; GAG=2.62; LAU=2.86      # Wischer, Schnitt, Stutzen, Lachanfall
def bump(t,a,b,c,d): return ss(a,b,t)*(1-ss(c,d,t))
def spring(t,t0,f=3.2,k=6): return 0 if t<t0 else 1-math.exp(-k*(t-t0))*math.cos(2*pi*f*(t-t0))
def feedpos(t): return sum(ss(s+.08,s+.34,t) for s in SW)
def thumbpos(t):
    for s in SW:
        if s-.2<=t<=s+.6:
            if t<s: return 0,ss(s-.2,s-.02,t)
            if t<s+.2: return ss(s,s+.2,t),1
            return 1-ss(s+.26,s+.56,t),1-ss(s+.2,s+.3,t)
    return 0,0
COLS=[(1,.6,.5),(.4,.7,1),(.5,1,.65),(.85,.5,1),(1,.75,.35)]
def setv(o,vs): o.data.vertices.foreach_set("co",np.array([tuple(v) for v in vs],"f").ravel()); o.data.update(); o.data.update_tag()
def bake(o,M_):
    if "rest" not in REST.setdefault(o.name,{}): q=np.empty(len(o.data.vertices)*3,"f"); o.data.vertices.foreach_get("co",q); REST[o.name]["rest"]=np.hstack([q.reshape(-1,3),np.ones((len(q)//3,1))])
    v=REST[o.name]["rest"]@np.array(M_)[:3].T; o.data.vertices.foreach_set("co",v.astype("f").ravel()); o.data.update(); o.data.update_tag()
REST={}
def flexset(F,fn,rad,flat=1,up=V((0,0,1))):
    o,n,m=F; vs=[]
    for i in range(n):
        s=1-(1-i/(n-1))**1.9; p=fn(s); d=(fn(min(1,s+.02))-fn(max(0,s-.02))).normalized(); a=(up-d*up.dot(d)); a=a.normalized() if a.length>1e-4 else d.orthogonal().normalized(); c=d.cross(a); r=rad(s)
        for j in range(m): an=j/m*2*pi; vs.append(p+(a*math.cos(an)*flat+c*math.sin(an))*r)
    setv(o,vs)
def bez(a,b,c): return lambda s:a*((1-s)**2)+b*(2*s*(1-s))+c*(s*s)
def pose(w,f):
    t=f/FPS; pov=t<CUT; th,pr=thumbpos(t); P_=feedpos(t)
    gag=ss(GAG,GAG+.08,t); lau=ss(LAU,LAU+.10,t); L=lau*(1 if t<9 else 0); hz=4.3; ph=(t-LAU)*2*pi*hz; ha=lau*math.sin(ph); hb=lau*abs(math.sin(ph/2))
    br=math.sin(t*2*pi*.4)
    # Koerper: Squash/Stretch um die Sitzflaeche
    lean=-.035*(1-gag)+(-.10)*bump(t,GAG,GAG+.10,LAU-.06,LAU+.08)+.10*spring(t,LAU,2.2,5)*lau; stz=1+.010*br+.045*bump(t,GAG,GAG+.08,LAU-.1,LAU)-.05*bump(t,LAU-.08,LAU,LAU+.02,LAU+.10)+.030*ha
    up=Matrix.Translation(w.base+V((0,0,.012*hb)))@Euler((lean,.012*math.sin(t*1.9)+.03*L*math.sin(ph/2),0),"XYZ").to_matrix().to_4x4()@Matrix.Diagonal((1/math.sqrt(stz),1/math.sqrt(stz),stz,1))@Matrix.Translation(-w.base)
    for o,r in w.up:o.matrix_basis=up@r
    # Kopf: schaut runter -> Stutzen (vor) -> Lachen (Kopf zurueck)
    pitch=lerp(.17+.05*th*pr+.015*math.sin(t*2.1),.10,gag); pitch=lerp(pitch,-.20-.045*ha,lau); roll=.05*math.sin(t*1.1+.5)*(1-L)+.09*L*math.sin(ph/2); yaw=.05*math.sin(t*1.4)*(1-gag)
    nk=up@w.NK; hsq=1+.035*bump(t,GAG,GAG+.07,LAU-.1,LAU)+.022*ha
    hd=Matrix.Translation(nk)@Euler((pitch,roll,yaw),"XYZ").to_matrix().to_4x4()@Matrix.Diagonal((1/math.sqrt(hsq),1/math.sqrt(hsq),hsq,1))@Matrix.Translation(-w.NK)
    for o,r in w.headg:o.matrix_basis=hd@r; o.hide_render=pov
    # Handy: unten gehalten, beim Lachen seitlich weg + wackelt
    pc=V((0,-.285,.735)).lerp(V((-.145,-.275,.79)),lau)+V((.004*math.sin(t*2.3),0,.004*br+.010*ha-.004*th*pr)); tl=lerp(.86,.62,lau); PM=Matrix.Translation(pc)@Euler((0,lerp(0,-.32,lau)+.05*ha,lerp(0,-.20,lau)),"XYZ").to_matrix().to_4x4()@Matrix(((-1,0,0,0),(0,-math.sin(tl),math.cos(tl),0),(0,math.cos(tl),math.sin(tl),0),(0,0,0,1)))
    # Matrix: Spalten r=(-1,0,0), u=(0,-sin,cos), n=(0,cos,sin)
    for o,r in w.phone:o.matrix_basis=PM@r
    for o,r in w.hR:o.matrix_basis=PM@r
    # linke Hand laesst beim Lachen los und haut auf den Bauch/Schenkel
    slap=lau*(.5+.5*math.sin(ph/2-.6)); hpos=V((.265,-.17,.70)).lerp(V((.235,-.235,.615)),slap); hl0=PM.copy(); hl1=Matrix.Translation(hpos)@Euler((.5,.25,.3),"XYZ").to_matrix().to_4x4()@Matrix.Translation((.052*w.ps*-1*-1,.03*w.ps,.02))@Matrix.Identity(4)
    k=ss(LAU-.04,LAU+.12,t); q0,q1=hl0.to_quaternion(),hl1.to_quaternion(); hl=Matrix.Translation((hl0@V((-.052*w.ps,-.03*w.ps,-.02))).lerp(hpos,k))@q0.slerp(q1,k).to_matrix().to_4x4()@Matrix.Translation((.052*w.ps,.03*w.ps,.02))
    for o,r in w.hL:o.matrix_basis=hl@r
    ps=w.ps
    y0=lerp(-.030,.034,th); b0=V((.056,-.040,-.004)); tip=V((lerp(.016,.006,th),y0,.0125+.012*(1-pr))); b1=V((.057,.5*(y0-.02),.028)); fn=bez(b0,b1,tip); flexset(w.thR,lambda s:PM@(fn(s)*ps),lambda s:.0185*(1.05-.1*s)*math.sqrt(max(.0004,1-max(0,(s-.82)/.18)**2)))
    b0=V((-.056,-.040,-.004)); tip=V((-.030,-.006+.003*math.sin(t*3),.012)); f2=bez(b0,V((-.058,-.010,.022)),tip); flexset(w.thL,lambda s:hl@(f2(s)*ps),lambda s:.0185*(1.05-.1*s)*math.sqrt(max(.0004,1-max(0,(s-.82)/.18)**2)))
    for A,C,s_,M_ in((w.arR,w.cuR,-1,PM),(w.arL,w.cuL,1,hl)):
        sh=up@V((s_*.135,w.base.y-.005,w.base.z+.275)); hn=M_@V((-s_*.058*ps,-.052*ps,-.026)); el=(sh+hn)*.5+V((s_*.135,.045,-.075)); fb=bez(sh,el,hn); flexset(A,fb,lambda s:lerp(.066,.052,s)); cf=lambda s,fb=fb:fb(.86+.115*s); flexset(C,cf,lambda s:.0575*(.93+.07*math.sin(pi*s)))
    # Beine: wippen gelangweilt, strampeln beim Lachen
    for k_ in(0,1):
        sg=1 if k_ else -1; idle=.05*math.sin(t*2*pi*.9+k_*pi*.6); kick=L*(.20+.24*math.sin(ph*.75+k_*pi)); m=Matrix.Translation(w.hip[k_])@Euler((-(.03+max(-.02,idle*(1-L))+max(-.02,kick)),0,sg*(.20+.03*math.sin(t*2.2+k_))+sg*0),"XYZ").to_matrix().to_4x4()
        for o,r in w.legs[k_]:o.matrix_basis=m@r
    # Feed
    N_=6; v1=1-(P_%N_)/N_; v0=v1-1/N_; w.uv.data.foreach_set("uv",[0,v0,1,v0,1,v1,0,v1]); w.scr.data.update(); w.scr.data.update_tag(); i=int(P_);k=P_-i;A_,B_=COLS[i%5],COLS[(i+1)%5]; w.pli.color=[lerp(a,b,k)*.6+.4 for a,b in zip(A_,B_)]
    # Augen
    blink=max((1-abs(t-c)/.07) if abs(t-c)<.07 else 0 for c in(1.28,2.10)); wide=bump(t,GAG,GAG+.06,LAU-.04,LAU+.06)
    lookz=lerp(-.50+.13*bump(t,1.70,1.80,1.86,2.0)+.13*bump(t,2.26,2.36,2.42,2.55),-.30,gag); lookx=0
    for E in w.eyes:
        s_=E["s"]; sc=Matrix.Diagonal((w.er[0]*(1+.10*wide),w.er[1],w.er[2]*(1+.16*wide),1)); B=hd@Matrix.Translation(E["c"]+V((0,0,.004*wide)))@Euler((-.06,0,s_*.30),"XYZ").to_matrix().to_4x4()@sc
        E["w"].matrix_basis=B; d=V((lookx-s_*.24,-1,lookz)).normalized(); bake(E["p"],B@d.to_track_quat("Z","Y").to_matrix().to_4x4()@Matrix.Diagonal((lerp(1,.72,wide),lerp(1,.72,wide),1,1)))
        u=lerp(-.16,-1.3,wide); u=lerp(u,.34,blink); u=lerp(u,.16+.05*ha,lau); l=lerp(.95,1.25,wide); l=lerp(l,-.30,blink); l=lerp(l,-.10+.04*ha,lau)     # Oberlid / Unterlid (rad)
        bake(E["u"],B@Matrix.Rotation(u,4,"X")); bake(E["l"],B@Matrix.Rotation(l,4,"X"))
        bz=.112+.030*wide+.012*lau+.006*ha-.004*blink; q=w.hs(s_*.100,bz,.010); E["b"].matrix_basis=hd@Matrix.Translation(q)@Euler((0,s_*lerp(lerp(-.05,-.10,wide),.20,lau),s_*.32),"XYZ").to_matrix().to_4x4()
        bake(E["a"],B); E["a"].hide_render=lau<.55
        for kk in("w","p","u","l","b"):E[kk].hide_render=pov
    # Mund
    op=lerp(.0,.018,wide); wd=lerp(.052,.030,wide); wd=lerp(wd,.128,lau); hi=lerp(op,.088+.020*ha,lau); cz=lerp(-.128,-.150,lau) ; cv=lerp(-.004,.0,wide); cv=lerp(cv,.034,lau); H=w.hs
    def top(u): return cz+hi*.5+cv*(u*u)-(.010*lau*(1-u*u)) if hi>.004 else cz+cv*u*u
    def bot(u): return cz+cv*(u*u)-hi*(1-abs(u)**2.6)**.62+hi*.5 if hi>.004 else cz+cv*u*u
    def G(o,n,m,za,zb,off,xk=1): setv(o,[hd@H(u*wd*xk,lerp(za(u),zb(u),j/m),off) for i in range(n+1) for u in(i/n*2-1,) for j in range(m+1)])
    show=hi>.006
    if show:
        G(w.mIn,w.mu,w.mv,top,bot,.0015); G(w.mTe,w.mu,4,top,lambda u:max(bot(u),top(u)-.026*(1-.25*u*u)),.0045,.965); G(w.mTo,w.mu,4,lambda u:max(bot(u),lerp(bot(u),top(u),.42)*1.0-.03*u*u),bot,.003,.62)
    for o in(w.mIn,):o.hide_render=pov or not show
    for o in(w.mTe,w.mTo):o.hide_render=pov or lau<.3
    n,m=w.rn,w.rm; ring=[]
    for i in range(n):
        a=i/n*2*pi; u=math.cos(a); u=math.copysign(abs(u)**.8,u); ring.append(H(u*wd,top(u) if math.sin(a)>=0 else bot(u),.003))
    vs=[]; rr=lerp(.0052,.0058,lau)
    for i in range(n):
        d=ring[(i+1)%n]-ring[i-1]; d=d.normalized() if d.length>1e-6 else V((1,0,0)); a_=V((0,-1,0)); a_=(a_-d*a_.dot(d)).normalized(); c_=d.cross(a_)
        for j in range(m): an=j/m*2*pi; vs.append(hd@(ring[i]+(a_*math.cos(an)+c_*math.sin(an))*rr))
    setv(w.mRi,vs); w.mRi.hide_render=pov
    # Herzen steigen aus dem Handy
    for i,o in enumerate(w.hearts):
        a=t-(LAU+.10+i*.13); o.hide_render=a<=0 or a>1.35
        if a>0:
            sx=-(.02+.062*((i*2)%5)); p=pc+V((-.03+sx*min(1,a*1.8)+.02*math.sin(a*6+i),-.06-.05*(i%3)*a,.10+.44*a)); s_=.030*(1+.35*(i%3))*min(1,spring(a,0,2.6,7))*(1-ss(1.05,1.35,a)); o.matrix_basis=Matrix.Translation(p)@Euler((0,.25*math.sin(a*5+i),.5*math.sin(a*3+i)),"XYZ").to_matrix().to_4x4()@Matrix.Scale(max(.0001,s_),4)
    # Katze
    q=w.catP; g=np.clip((q[:,2]-.5)/.1,0,1); z=q.copy(); z[:,2]+=g*.006*math.sin(t*2*pi*.45)+g*.004*L*abs(ha); setv(w.cat,z)
    aw=t>LAU+.42
    for o in w.cato:o.hide_render=not aw
    for o in w.catc:o.hide_render=aw
    # Kamera
    cam=w.cam; cd=cam.data
    if pov:
        u=t/CUT; loc=V((.012*math.sin(t*2),-.045,1.115)); T_=PM@V((0,.012,0))+V((0,-.03,.02)); cd.lens=lerp(27,30,u); foc=pc
    else:
        u=(t-CUT)/(NF/FPS-CUT); kz=ss(LAU-.05,LAU+.16,t); a=lerp(-1.36,-1.24,u); R=lerp(2.50,2.34,ss(0,1,u))-.17*bump(t,GAG,GAG+.10,LAU,LAU+.12)+.06*kz; sk=L*math.exp(-(t-LAU)*3)*.010
        T_=V((-.02,-.05,.915+.015*kz)); loc=T_+V((R*math.cos(a),R*math.sin(a),.27)); loc+=V((sk*math.sin(t*61),0,sk*math.cos(t*53))); cd.lens=41; foc=V((0,-.2,.95))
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
