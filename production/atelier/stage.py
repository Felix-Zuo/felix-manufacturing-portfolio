"""Studio and floor utilities. Run with Blender 4.5 LTS as a Python module."""
import bpy, bmesh, math, sys, os, time, random, json
from pathlib import Path
from math import pi, sin, cos, sqrt, exp, atan2, radians, degrees, tau, hypot
from mathutils import Vector as V, Matrix, Quaternion as Q, Euler
from bpy_extras.object_utils import world_to_camera_view
from functools import lru_cache

S=bpy.context.scene
T=V((0,0,0))
Z=(0,0,1)
X=(1,0,0)
Y=(0,1,0)
def rad(a):return a*pi/180
def clip(t):return min(1,max(0,t))
def s1(t): t=clip(t);return t*t*(3-2*t)
def smooth(a,b,t):return s1((t-a)/(b-a))
def quint(t):t=clip(t);return t*t*t*(t*(t*6-15)+10)
def mix(a,b,t):return a+(b-a)*t
def vlerp(a,b,t):return V(a).lerp(V(b),t)
def rgba(s):
    if type(s)!=str:return s if len(s)==4 else (*s,1)
    return (*[pow((int(s[i:i+2],16)/255+.055)/1.055,2.4) for i in range(0,6,2)],1)
def init(args):
    global S,C,R
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S=bpy.context.scene;R=S.render
    R.engine='CYCLES'
    R.threads_mode='FIXED';R.threads=args.threads
    if args.device!='CPU':
        pref=bpy.context.preferences.addons['cycles'].preferences
        pref.compute_device_type=args.device
        dev=pref.get_devices_for_type(args.device)
        enabled=False
        for d in dev:
            d.use=(d.type==args.device);enabled|=d.use
        if not enabled:raise ValueError('No '+args.device)
        S.cycles.device='GPU'
    S.cycles.samples=args.samples
    S.cycles.use_adaptive_sampling=False
    S.cycles.use_denoising=not args.raw
    S.cycles.denoiser='OPTIX' if args.device=='OPTIX' and not args.oidn else 'OPENIMAGEDENOISE'
    S.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
    S.cycles.max_bounces=5
    S.cycles.diffuse_bounces=1
    S.cycles.glossy_bounces=3
    S.cycles.transmission_bounces=4
    S.cycles.transparent_max_bounces=6
    S.cycles.sample_clamp_indirect=3.0
    S.cycles.blur_glossy=.55
    S.cycles.seed=72
    S.cycles.use_animated_seed=False
    S.cycles.filter_width=1.23
    R.use_persistent_data=True
    R.resolution_percentage=100
    R.resolution_x=args.w;R.resolution_y=args.h or round(args.w*9/16)
    R.fps=75
    R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA'
    R.image_settings.compression=12
    R.film_transparent=args.alpha
    S.view_settings.view_transform='AgX'
    S.view_settings.look='AgX - Medium High Contrast'
    S.view_settings.exposure=0
    S.world=bpy.data.worlds.new('Cyclorama')
    S.world.use_nodes=True
    C=link('Lens',bpy.data.cameras.new('Macro prime'))
    C.data.clip_start=.003;C.data.clip_end=500
    C.data.sensor_width=36
    S.camera=C
    return S,C
def link(name,data,loc=T,parent=None,rot=None):
    o=bpy.data.objects.new(name,data)
    S.collection.objects.link(o)
    if parent:o.parent=parent
    o.location=loc
    if rot is not None:
        if isinstance(rot,Q):o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
        else:o.rotation_euler=rot
    return o
def null(name,loc=T,parent=None,rot=None,scale=1):
    a=link(name,None,loc,parent,rot);a.scale=(scale,)*3;return a
def aim(loc,target):
    return (V(target)-V(loc)).normalized().to_track_quat('-Z','Y')
def lens(loc,at,f=50,offset=(0,0),roll=0,focus=0,aperture=4):
    C.location=loc;C.rotation_mode='QUATERNION';C.rotation_quaternion=aim(loc,at)@Q(Z,rad(roll))
    C.data.lens=f;C.data.shift_x=offset[0];C.data.shift_y=offset[1]
    C.data.dof.use_dof=focus!=0
    if focus:
        C.data.dof.focus_distance=focus if isinstance(focus,(int,float)) else (V(loc)-V(focus)).length
        C.data.dof.aperture_fstop=aperture;C.data.dof.aperture_blades=9
def sky(color,watts):
    b=S.world.node_tree.nodes.get('Background')
    b.inputs[0].default_value=rgba(color);b.inputs[1].default_value=watts
def soft(name,loc,at,dims,watts,color='ffffff',roll=0,spread=180):
    a=bpy.data.lights.new(name,'AREA')
    a.shape='RECTANGLE';a.size=dims[0];a.size_y=dims[1]
    a.energy=watts;a.spread=rad(spread);a.color=rgba(color)[:3]
    return link(name,a,loc,None,aim(loc,at)@Q(Z,rad(roll)))
def sun(loc,watts,disc=2,c='ffe4c3'):
    l=bpy.data.lights.new('Daybreak','SUN')
    l.energy=watts;l.angle=rad(disc);l.color=rgba(c)[:3]
    return link('Sun',l,loc,None,aim(loc,T))
def node(m,key,*args,**vars):
    n=m.node_tree.nodes.new('ShaderNode'+key)
    for k,v in vars.items():setattr(n,k,v)
    for k,v in enumerate(args):
        if v is not None:connect(m,v,n.inputs[k])
    return n
def connect(m,a,b):
    if isinstance(a,bpy.types.NodeSocket):m.node_tree.links.new(a,b)
    else:b.default_value=a
def op(m,key,a,b=None):
    return node(m,'Math',a,b,operation=key).outputs[0]
def lerp(m,fac,a,b):
    return node(m,'MixRGB',fac,rgba(a) if isinstance(a,str) else a,rgba(b) if isinstance(b,str) else b).outputs[0]
def shader(m):return m.node_tree.nodes.get('Principled BSDF')
def mat(name,base,metal=0,rough=.4,glow=0,coat=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=rgba(base);m.use_nodes=True
    p=shader(m).inputs
    p['Base Color'].default_value=m.diffuse_color
    p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
    if glow:
        p['Emission Color'].default_value=m.diffuse_color;p['Emission Strength'].default_value=glow
    if coat:p['Coat Weight'].default_value=coat;p['Coat Roughness'].default_value=.22
    return m
def tex(m):return node(m,'TexCoord').outputs['Object']
def worn(m,scale,lo,hi,mu=0,height=.0002,warp=None):
    i=shader(m).inputs;q=tex(m)
    if warp:q=node(m,'VectorMath',q,warp,operation='MULTIPLY').outputs[0]
    f=node(m,'TexNoise',q)
    f.inputs['Scale'].default_value=scale;f.inputs['Detail'].default_value=2.6
    v=f.outputs[0]
    connect(m,op(m,'ADD',lo,op(m,'MULTIPLY',hi-lo,v)),i['Roughness'])
    if mu:
        bump=node(m,'Bump')
        bump.inputs['Strength'].default_value=mu;bump.inputs['Distance'].default_value=height
        connect(m,v,bump.inputs['Height']);connect(m,bump.outputs[0],i['Normal'])
    return m
def materialize(obj,m):
    if m:obj.data.materials.append(m)
    return obj
def mesh(name,verts,faces,m=None,loc=T,parent=None,smooth=False,rot=None):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(faces))
    return materialize(link(name,me,loc,parent,rot),m)
def finish(o,bev=0,n=3,smooth=False):
    if smooth:
        m=o.data;m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
        for p in m.polygons:
            if abs(p.normal.z)>.99999:p.use_smooth=False
    if bev:
        b=o.modifiers.new('Broken edges','BEVEL');b.width=bev;b.segments=n
        b.harden_normals=True;b.limit_method='ANGLE';b.angle_limit=.42
        a=o.modifiers.new('Machine normals','WEIGHTED_NORMAL');a.keep_sharp=True;a.weight=65
    return o
def part(o,loc,parent,rot=None):
    p=o.copy();S.collection.objects.link(p);p.parent=parent;p.location=loc
    if rot is not None:p.rotation_euler=rot
    return p
def duplicate(o,parent,loc=None,rot=None):
    p=part(o,o.location if loc is None else loc,parent,rot)
    for z in o.children:duplicate(z,p)
    return p
_cache={}
def block(name,loc,dims,m,parent=None,b=0,rot=None,seg=3):
    b=min(b,min(dims)*.439)
    key=('b',tuple(dims),m,b,seg)
    if key in _cache:return link(name,_cache[key],loc,parent,rot)
    x,y,z=[n*.5 for n in dims];verts=[(i*x,j*y,k*z) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
    faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
    o=finish(mesh(name,verts,faces,m,loc,parent,False,rot),b,seg)
    return bake(o,key)
def bake(o,key):
    if o.modifiers and len(S.objects)>225:
        b=o.modifiers[0];m=o.data
        bm=bmesh.new();bm.from_mesh(m)
        edge=[e for e in bm.edges if e.calc_face_angle(0)>.42]
        bmesh.ops.bevel(bm,geom=edge,offset=b.width,segments=min(3,b.segments),affect='EDGES',clamp_overlap=True)
        bm.to_mesh(m);bm.free();o.modifiers.clear()
    if o.modifiers:
        ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
        me=bpy.data.meshes.new_from_object(ev);o.modifiers.clear();o.data=me
    _cache[key]=o.data
    return o
def disk(name,loc,r,h,m,parent=None,n=40,b=0,rot=None):
    b=min(b,h*.44,r*.64)
    key=('c',r,h,m,n,b)
    if key in _cache:return link(name,_cache[key],loc,parent,rot)
    v=[(r*cos(i*tau/n),r*sin(i*tau/n),z) for z in (-h/2,h/2) for i in range(n)]
    f=[(j,(j+1)%n,(j+1)%n+n,n+j) for j in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]
    return bake(finish(mesh(name,v,f,m,loc,parent,False,rot),b,3,n>=16),key)
def sphere(name,loc,r,m,parent=None,n=32):
    key=('s',r,m,n)
    if key in _cache:return link(name,_cache[key],loc,parent)
    me=bpy.data.meshes.new(name);bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2,radius=r)
    bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return bake(materialize(link(name,me,loc,parent),m),key)
def turned(name,profile,m,parent=None,n=128,loc=T,rot=None,form=None):
    # Closed profile goes up on the outside and down on the inside.
    v=[];f=[];p=len(profile)
    for k in range(n):
        a=tau*k/n;ca,sa=cos(a),sin(a)
        for j,(r,z) in enumerate(profile):
            if form:r=form(r,a,j)
            v.append((ca*r,sa*r,z))
            g=(k+1)%n;h=(j+1)%p
            f.append((k*p+j,g*p+j,g*p+h,k*p+h))
    o=mesh(name,v,f,m,loc,parent,True,rot)
    for k in range(n):
        for j in range(p):
            a,b=profile[j],profile[(j+1)%p]
            if abs(a[1]-b[1])<1e-5 and not form:o.data.polygons[k*p+j].use_smooth=False
    return o
def collar(name,r,ri,z0,z1,m,parent=None,b=0,n=96,loc=T,rot=None):
    if not b:profile=[(r,z0),(r,z1),(ri,z1),(ri,z0)]
    else:profile=[(r-b,z0),(r,z0+b),(r,z1-b),(r-b,z1),(ri+b,z1),(ri,z1-b),(ri,z0+b),(ri+b,z0)]
    return turned(name,profile,m,parent,n,loc,rot)
def rod(name,a,b,r,m,parent=None,n=12):
    k=V(b)-V(a)
    return disk(name,(V(a)+V(b))/2,r,k.length,m,parent,n,0,k.to_track_quat('Z','Y'))
def strut(name,a,b,w,h,m,parent=None,bev=0):
    k=V(b)-V(a)
    return block(name,(V(a)+V(b))/2,(w,h,k.length),m,parent,bev,k.to_track_quat('Z','Y'))
def line(name,way,r,m,parent=None,smooth=True,res=2):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=res
    cu.resolution_u=8;cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER' if smooth else 'POLY')
    p=sp.bezier_points if smooth else sp.points;p.add(len(way)-1)
    for a,w in zip(p,way):
        if smooth:a.co=w;a.handle_left_type=a.handle_right_type='AUTO'
        else:a.co=(*w,1)
    return materialize(link(name,cu,T,parent),m)
def type3(text,loc,size,m,parent=None,rot=(0,0,0),align='CENTER',spacing=1,deep=0):
    cu=bpy.data.curves.new('Imprint','FONT')
    cu.body=text;cu.size=size;cu.align_x=align;cu.align_y='CENTER'
    cu.space_character=spacing;cu.resolution_u=5;cu.extrude=deep
    return materialize(link(text[:18],cu,loc,parent,rot),m)
def project(obj,corners):
    bpy.context.view_layer.update()
    return [(round(p.x*1920,1),round((1-p.y)*1080,1)) for p in
        (world_to_camera_view(S,C,obj.matrix_world@V(v)) for v in corners)]


class Kit:
    """An instanced static subassembly. Children stay in local space."""
    def __init__(self,name):self.name=name
    def __enter__(self):
        self.start=len(bpy.data.objects)
        self.before=set(bpy.data.objects);return self
    def __exit__(self,*args):
        coll=bpy.data.collections.new(self.name)
        for o in set(bpy.data.objects)-self.before:
            S.collection.objects.unlink(o);coll.objects.link(o)
        self.coll=coll
    def at(self,loc=T,rot=None,parent=None):
        o=link(self.name,None,loc,parent,rot);o.instance_type='COLLECTION';o.instance_collection=self.coll;return o
face=(pi/2,0,0)
side=(0,pi/2,0)
def glass(name,col,rough=.15,amount=.25):
    m=mat('Glass '+name,col,.36,rough)
    n=m.node_tree
    s=node(m,'BsdfTransparent')
    t=node(m,'MixShader',amount,s.outputs[0],shader(m).outputs[0])
    connect(m,t.outputs[0],n.nodes.get('Material Output').inputs['Surface'])
    return m
def rectplate(name,loc,size,m,parent=None,rot=None):
    x,y=[v/2 for v in size]
    return mesh(name,[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0)],[(0,1,2,3)],m,loc,parent,rot=rot)
def horizon(panel,wh,z):
    w,h=wh[0]/2,wh[1]/2
    return project(panel,[(-w,h,z),(w,h,z),(w,-h,z),(-w,-h,z)])
def po(t,knots):
    """C1 cubic Hermite interpolant. Non-uniform time spacing gives a speed ramp."""
    if t<=knots[0][0]:return list(knots[0][1:])
    if t>=knots[-1][0]:return list(knots[-1][1:])
    i=next(j for j in range(len(knots)-1) if t<=knots[j+1][0])
    a,b=knots[i],knots[i+1]
    dt=b[0]-a[0];q=(t-a[0])/dt
    k=knots[max(i-1,0)];l=knots[min(len(knots)-1,i+2)]
    s=q*q*(3-2*q)
    return [mix(a[j],b[j],s)+dt*((b[j]-k[j])/(b[0]-k[0])*q*(1-q)**2 - (l[j]-a[j])/(l[0]-a[0])*q*q*(1-q)) for j in range(1,len(a))]


def instance_corners(world,part,wh,z=0):
    # Include the collection instance basis; object.matrix_world alone is local to its collection.
    bpy.context.view_layer.update()
    xf=Matrix.Identity(4);p=part;parents=[]
    while p:
        parents.insert(0,p);p=p.parent
    for p in parents:xf=xf@p.matrix_basis
    w,h=wh[0]/2,wh[1]/2
    return project(world,[xf@V(v) for v in [(-w,h,z),(w,h,z),(w,-h,z),(-w,-h,z)]])
