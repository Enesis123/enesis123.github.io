import bpy, math, random
from mathutils import Vector, Matrix, Euler
pi=math.pi
def sil():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hx(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
MAT={}
# sinif: p parlak, m mat, i isik
def mat(ad,renk='#ffffff',sinif='m'):
    k=f'{ad}'
    if k in MAT: return MAT[k]
    m=bpy.data.materials.new(f'{sinif}_{ad}'); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=hx(renk)
    b.inputs['Roughness'].default_value={'p':.25,'m':.75,'i':.9}[sinif]
    if sinif=='i':
        b.inputs['Emission Color'].default_value=hx(renk); b.inputs['Emission Strength'].default_value=1
    MAT[k]=m; return m
def uygula(o,bevel=0,seg=2,sub=0,smooth=True):
    if bevel:
        m=o.modifiers.new('b','BEVEL'); m.width=bevel; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=.6
    if sub:
        m=o.modifiers.new('s','SUBSURF'); m.levels=sub; m.render_levels=sub
    bpy.context.view_layer.objects.active=o
    for x in bpy.data.objects: x.select_set(False)
    o.select_set(True)
    bpy.ops.object.convert(target='MESH')
    o=bpy.context.view_layer.objects.active
    if smooth:
        bpy.ops.object.shade_auto_smooth(angle=.7) if False else None
        for p in o.data.polygons: p.use_smooth=True
        o.data.set_sharp_from_angle(angle=.75)
    return o
def bitir(o,m,loc=(0,0,0),rot=(0,0,0),olc=None,**k):
    o.data.materials.clear(); o.data.materials.append(m)
    if olc: o.scale=olc
    o.location=loc; o.rotation_euler=rot
    bpy.context.view_layer.update()
    o.data.transform(o.matrix_world); o.matrix_world=Matrix()
    if o.data.polygons and olc and olc[0]*olc[1]*olc[2]<0: o.data.flip_normals()
    return uygula(o,**k)
def kutu(m,loc,boy,rot=(0,0,0),bevel=.04,seg=2,sub=0,daralt=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object
    if daralt: # ust yuzu (sx,sy,dx,dy)
        for v in o.data.vertices:
            if v.co.z>0: v.co.x=v.co.x*daralt[0]+(daralt[2] if len(daralt)>2 else 0); v.co.y=v.co.y*daralt[1]+(daralt[3] if len(daralt)>3 else 0)
    return bitir(o,m,loc,rot,boy,bevel=bevel,seg=seg,sub=sub)
def kure(m,loc,r,rot=(0,0,0),seg=20,ring=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=ring,radius=1)
    r=(r,r,r) if not hasattr(r,'__len__') else r
    return bitir(bpy.context.object,m,loc,rot,r)
def sil_(m,loc,r,h,rot=(0,0,0),seg=20,r2=None,bevel=0,bs=2):
    bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    return bitir(bpy.context.object,m,loc,rot,bevel=bevel,seg=bs)
def halka(m,loc,R,r,rot=(0,0,0),a=24,b=10,olc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=a,minor_segments=b)
    return bitir(bpy.context.object,m,loc,rot,olc)
def boru(m,nok,r,bitis=True,res=6,ring=8,kalin=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=max(0,ring//4)+(1 if ring>=8 else 0); c.resolution_u=res; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(nok)-1)
    for i,(p,q) in enumerate(zip(s.bezier_points,nok)):
        p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
        if kalin: p.radius=kalin[i]
    o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(m); return uygula(o)
def torna(m,profil,loc=(0,0,0),rot=(0,0,0),seg=28,olc=None):
    """profil: (r,z) listesi"""
    vs=[];fs=[];n=len(profil)
    for i in range(seg):
        a=2*pi*i/seg
        for r,z in profil: vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    return ham(m,vs,fs,loc,rot,olc)
def ham(m,vs,fs,loc=(0,0,0),rot=(0,0,0),olc=None,**k):
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); me.update()
    o=bpy.data.objects.new('h',me); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o
    for x in bpy.data.objects: x.select_set(False)
    o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.0005); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    return bitir(o,m,loc,rot,olc,**k)
def govde(m,kesit,n=12,bevel=0,us=2.6,acik=False):
    """kesit: (y, zalt, zust, yarigen) -> superelips kesitli yumusak govde"""
    vs=[];fs=[]
    for y,a,b,w in kesit:
        cz=(a+b)/2;hz=(b-a)/2
        for i in range(n*2):
            t=pi*i/n; c,s=math.cos(t),math.sin(t)
            vs.append((math.copysign(abs(c)**(2/us),c)*w,y,cz+math.copysign(abs(s)**(2/us),s)*hz))
    N=n*2
    for k in range(len(kesit)-1):
        for i in range(N):
            j=(i+1)%N; fs.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i))
    fs.append(tuple(range(N))); fs.append(tuple(range((len(kesit)-1)*N,len(kesit)*N)))
    return ham(m,vs,fs)
def ayna(f):
    return [f(1),f(-1)]
def duz(l):
    r=[]
    for x in l:
        if isinstance(x,(list,tuple)): r+=duz(x)
        elif x is not None: r.append(x)
    return r
def birlestir(ad,par,loc=(0,0,0),ebeveyn=None):
    par=duz(par)
    for x in bpy.data.objects: x.select_set(False)
    for p in par: p.select_set(True)
    bpy.context.view_layer.objects.active=par[0]
    if len(par)>1: bpy.ops.object.join()
    o=bpy.context.object; o.name=ad; o.data.name=ad
    o.data.transform(Matrix.Translation(-Vector(loc))); o.location=loc
    if ebeveyn: o.parent=ebeveyn
    return o
def bos(ad,loc=(0,0,0),ebeveyn=None,rot=(0,0,0)):
    o=bpy.data.objects.new(ad,None); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if ebeveyn: o.parent=ebeveyn
    return o
def ao_pisir(nesneler,ornek=24,mesafe=.6):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=ornek
    if not s.world: s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=mesafe
    hepsi=[o for o in bpy.data.objects if o.type=='MESH']
    gor={o:o.hide_render for o in hepsi}
    for o in nesneler:
        for h in hepsi: h.hide_render=h is not o
        ca=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=ca
        o.data.color_attributes.render_color_index=0
        for x in bpy.data.objects: x.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    for o in hepsi: o.hide_render=gor[o]
def cikar(yol):
    bpy.ops.export_scene.gltf(filepath=yol,export_format='GLB',export_apply=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False,export_animations=False)
def cek(yol,hedef,kam,lens=50,w=1400,h=900,ornek=32):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=ornek; s.cycles.use_denoising=True
    c=bpy.data.cameras.new('k'); c.lens=lens; o=bpy.data.objects.new('k',c); s.collection.objects.link(o); o.location=kam
    o.rotation_euler=(Vector(hedef)-Vector(kam)).to_track_quat('-Z','Y').to_euler(); s.camera=o
    l=bpy.data.lights.new('g','SUN'); l.energy=3.5; l.angle=.1; g=bpy.data.objects.new('g',l); s.collection.objects.link(g); g.rotation_euler=(.7,.3,.6)
    if not s.world: s.world=bpy.data.worlds.new('w')
    s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.55,.7,.9,1)
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.005)); z=bpy.context.object; z.data.materials.append(mat('zemin_','#c9c2b4'))
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.filepath=yol; s.view_settings.view_transform='Standard'
    bpy.ops.render.render(write_still=True)
    for x in (o,g,z): bpy.data.objects.remove(x)
