"""A photographic evening sky over a cyclic, displaced water surface.

For a camera orbit in a hold, snapping w=sqrt(gk) to multiples of 1/duration
gives us a seamless ocean period, without reversing a video or a dissolve.
"""
from stage import *
import stage,freight
import numpy as np

def sea_material():
    m=mat('Breakwater • deep jade','092428',0,.134)
    p=shader(m).inputs
    p['IOR'].default_value=1.336
    point=node(m,'NewGeometry').outputs['Position']
    noise=node(m,'TexNoise',point);noise.inputs['Scale'].default_value=3.15
    noise.inputs['Roughness'].default_value=.53
    noise.inputs['Detail'].default_value=2.84
    grain=node(m,'TexNoise',point);grain.inputs['Scale'].default_value=.447
    grain.inputs['Detail'].default_value=3.865
    level=op(m,'ADD',op(m,'MULTIPLY',noise.outputs[0],.52),grain.outputs[0])
    bump=node(m,'Bump')
    bump.inputs['Strength'].default_value=.312
    bump.inputs['Distance'].default_value=.21
    connect(m,level,bump.inputs['Height'])
    connect(m,bump.outputs[0],p['Normal'])
    connect(m,op(m,'ADD',.0425,op(m,'MULTIPLY',grain.outputs[0],.125)),p['Roughness'])
    tint=node(m,'TexNoise',point);tint.inputs['Scale'].default_value=.077
    dye=lerp(m,tint.outputs[0],'031619','103337')
    connect(m,dye,p['Base Color'])
    return m

def season(a,scene):
    import hashlib
    envfile=a.out.parent/'sky'/'industrial_sunset_puresky_4k.hdr'
    assert hashlib.sha256(envfile.read_bytes()).hexdigest()=='c9fdbde395195c112bffeef8e89842677ed3f9f798477ec01baf170608051cd6'
    w=scene.world
    skytexture=node(w,'TexEnvironment')
    skytexture.image=bpy.data.images.load(str(envfile.absolute()))
    point=node(w,'TexCoord').outputs['Generated']
    rot=node(w,'VectorRotate',rotation_type='Z_AXIS')
    connect(w,point,rot.inputs['Vector'])
    rot.inputs['Angle'].default_value=rad(-163.4)
    connect(w,rot.outputs[0],skytexture.inputs[0])
    bg=w.node_tree.nodes.get('Background')
    connect(w,skytexture.outputs[0],bg.inputs[0])
    bg.inputs[1].default_value=.912
    scene.view_settings.look='AgX - High Contrast'
    scene.view_settings.exposure=-.611
    sun((-.604,.797,.0713),4.83,.72,'ffb478')
    soft('Sky bounce',(48,-167,76),(9,0,2),(156.,104.),72117,'ffcea2')
    stage.C.data.clip_end=17000
    stage.C.data.clip_start=.355

def ocean(a):
    # The foreground grid is extended by a coarser far field. No tile edge.
    size=416 if a.w>960 else 280
    span=246
    r=np.linspace(-.5,.5,size,dtype='f')*span
    ex=np.float32([123.+float(np.exp(j*.047)-1.)*14.45 for j in range(1,96)]+[1600,2041,3356,7800,12368])
    r=np.r_[-ex[::-1],r,ex]
    x,y=np.meshgrid(r+8.,r-26.)
    shape=x.shape
    g=((np.maximum(abs(x-8),abs(y+26))-154)/1360).clip(0,1)
    att=(1-g)**2*(1.+2*g)
    flat=np.stack([x,y,x*0],axis=-1).astype('f')
    pol=np.arange(x.size,dtype=np.int32).reshape(shape)[:-1,:-1,None]+np.int32([0,1,len(r)+1,len(r)])
    me=bpy.data.meshes.new('Roadstead')
    me.vertices.add(x.size);me.vertices.foreach_set('co',flat.ravel())
    me.loops.add(pol.size);me.loops.foreach_set('vertex_index',pol.ravel())
    nf=pol.size//4
    me.polygons.add(nf);me.polygons.foreach_set('loop_start',np.arange(nf,dtype=np.int32)*4)
    me.polygons.foreach_set('use_smooth',np.ones(nf,dtype=bool));me.update()
    obj=materialize(link('Western approaches',me),sea_material())
    obj.cycles.use_deform_motion=False
    obj.shape_key_add(name='Still')
    rr=np.random.default_rng(377)
    keys=[]
    period=6
    for j,amp in enumerate([.106,.163,.11,.066,.044,.027],1):
        # Linear dispersion with horizontal choppiness. Angular spread narrows toward the swell.
        wave=np.zeros((2,*x.shape,3),'f')
        for i in range(11):
            angular=(j+rr.normal(0,.14))*tau/period
            k=angular**2/9.81
            heading=rr.normal(-.389,.31+.181*j)
            u,v=cos(heading),sin(heading)
            arg=(x*u+y*v)*k+rr.uniform(0,tau)
            s=np.sin(arg);c=np.cos(arg)
            mag=amp*att/sqrt(11)
            wave[0,:,:,0]-=.623*u*mag*s;wave[0,:,:,1]-=.623*v*mag*s;wave[0,:,:,2]+=mag*c
            wave[1,:,:,0]+=.623*u*mag*c;wave[1,:,:,1]+=.623*v*mag*c;wave[1,:,:,2]+=mag*s
        for i in [0,1]:
            key=obj.shape_key_add(name='Tide%02d %s'%(j,'sin' if i else 'cos'),from_mix=False)
            key.slider_min=-1;key.slider_max=1
            key.data.foreach_set('co',(flat+wave[i]).ravel())
            keys.append((key,j,i))
    def pose(t,frame):
        for key,j,i in keys:
            key.value=(sin if i else cos)(j*tau*t)
            if a.total and a.blur:key.keyframe_insert('value',frame=round(frame*a.total))
    return pose

def make(a,scene):
    chart=a.shot=='waterline'
    season(a,scene)
    ship=freight.make_vessel()
    wave=None
    if chart:
        # Above water plan used for the very same vessel in the interactive chart.
        stage.C.data.type='ORTHO';stage.C.data.ortho_scale=156
        lens((0,0,156),(0,0,0))
    else:
        terminal();wave=ocean(a)
    def pose(t):
        if not wave:return
        approach=a.shot=='drop'
        u=(t-1.)*160./450. if approach else t
        wave(u,t)
        p=tau*u
        ship.location.z=.048*sin(p)
        ship.rotation_euler=(rad(.39)*sin(p+.44),rad(.081)*cos(2*p),rad(-.138)*sin(p))
        dolly=.5-.5*cos(p)
        here=V((167.-6*dolly,-119+5.32*sin(p),17.43+4.72*dolly))
        if approach and t<1:
            # Drop from the chart heading into the same optical pose used by
            # the hold. Tilt, yaw and radius have separate acceleration ramps.
            slope=.13*t+.87*smooth(.029,.94,t)
            swing=.08*t+.92*smooth(.014,.75,t)
            plunge=.036*t+.964*smooth(.0,.81,t)
            point=V((9*slope,0.,mix(7.2,9.56,slope)))
            radius=mix(351.,(here-V((9,0,9.56))).length,plunge)-19.4*sin(pi*plunge)**2
            angle=mix(rad(-54),atan2(here.x-9,-here.y),swing)
            inc=mix(.023,atan2(hypot(here.x-9,here.y),here.z-9.56),slope)
            here=point+V((sin(angle)*sin(inc),-cos(angle)*sin(inc),cos(inc)))*radius
            lens(here,point,mix(34.8,39.23+.94*dolly,slope),(-.101,-.028),-9.3*sin(pi*slope)**2-.012,0)
        else:
            lens(here,(9,0,9.56),39.23+.94*dolly,(-.101,-.028),-.012,0)
    return pose
def terminal():
    # Distant berths, a low headland and pairs of ship-to-shore cranes.
    r=random.Random(814)
    def far(name,surface,color,transparency):
        lit=mat(name,surface,.23,.59)
        glow=node(lit,'Emission',rgba(color),1.23)
        mix=node(lit,'MixShader',transparency,shader(lit).outputs[0],glow.outputs[0])
        connect(lit,mix.outputs[0],lit.node_tree.nodes.get('Material Output').inputs[0])
        return lit
    deck=far('Waterfront','61534a','ceaa92',.54)
    gan=far('Ship to shore','522e1b','d1aa8a',.48)
    shed=far('Shed','c3bdb2','cfae99',.57)
    boxes=[far('Berth '+str(j),v,'cfae99',.51)for j,v in enumerate(['967262','904935','8b8f8d','a76c54','857967'])]
    root=null("Eastern breakwater",(-1878,1264.,0),rot=(0,0,rad(95.6)))
    with Kit('Quay crane') as crane:
        for x in [-15.5,15.5]:
            for y in [-13.,13.]:
                block('Undercarriage',(x,y,3.17),(9.8,4.91,5.84),gan)
                strut("Port leg",(x,y,3.37),(x*.88,y*.64,31.),3.741,2.651,gan)
            block('Sill',(x,.25,11.3),(2.13,30.,2.521),gan)
            strut('Brace',(x,-12.,10.95),(x,5.76,26.72),1.31,1.28,gan)
            strut('Column',(x,-10.,10.95),(x,-8.,51.),3.07,2.54,gan)
        block('Trolley',(0,-4.,48.9),(31.,6.7,4.54),shed)
        block('Crosshead',(0,0,32.5),(36.,29.29,2.45),gan)
        block('Machinery house',(0,19.73,35.4),(15.16,13.246,8.),deck)
        block('Apron',(0,-16.46,33.6),(7.19,92.4,2.11),gan)
        for i in [-1,1]:
            strut('Boom',(i*14.7,-12.96,33.9),(i*9.8,-9.9,63.8),2.48,2.32,gan)
            rod('Boom pendant',(i*9.8,-9.9,63.8),(i*3.39,-61.128,34.1),.33,gan)
            rod('Backstay',(i*9.8,-9.9,63.8),(i*3.39,27.,33.9),.37,gan)
            rod('Hoist',(i*2.6,-42.9,33.9),(i*2.6,-42.9,19.86),.24,deck)
        block('Header',(0,-9.9,63.8),(22.6,2.12,2.1),gan)
        block('Spreader',(0,-42.9,19.24),(9.,4.,1.63),deck)
        for y in range(-54,23,7):
            strut('Trestle',(-1.8,y,34.2),(-1.8,y+3,39.21),.663,.65,gan)
            strut('Trestle',(-1.8,y+3,39.21),(-1.8,y+7,34.2),.663,.65,gan)
        block('Top beam',(-1.8,-16.,39.21),(.921,78,.8),gan)
        rod('Service rail',(2.43,-58.2,35.6),(2.43,28.,35.6),.369,shed)
        block('Portal',(0,0,13.),(.591,25.2,1.11),gan)
    # Keep the navigation channel open in the centre.
    for x,w in [(-876,1426),(796,1124)]:
        block('Wharf',(x,126,1.),(w,302.,7.5),deck,root)
        for i in range(24):
            xx=x+w*(i/24.-.492)
            h=r.uniform(9,18)
            block('Warehouse',(xx,137,h*.5),(w/27.,42.,h),shed if i%2 else deck,root)
            for k in [0,1,2]:
                y=35.+k*17.
                block("Box yard",(xx,y,7.),(w/25.,13.,r.uniform(7.,18.)),r.choice(boxes),root)
            h=r.uniform(6,31)
            disk('Fuel tank',(xx,72.13,h/2+2.3),r.uniform(9.4,14.71),h,shed if i%2 else deck,root,16)
            if i%5 in (0,1):
                disk('Flue',(xx+6,159,21),2.09,41.78,gan,root,12)
            for j in [-1.,1.]:
                ht=r.uniform(7,38)
                block('Store',(xx+8*j,212.,ht/2+2.),(12*r.uniform(.86,1.53),36,ht),deck,root)
        delta=-w*.29
        for i in range(9):
            a=crane.at((x+delta,0,4.),(0,0,rad(5.8)),parent=root)
            a.scale=(.982,1.,.849+.248*r.random())
            if i%3!=0:
                strut('Luffing jib',(x+delta,-29.,39.),(x+delta-9.6,-58.,r.uniform(68.,92)),2.,2.47,gan,root)
            delta+=r.choice([53,76,151,65,110])
        for ix in [-.182,.219]:
            xx=x+w*ix
            block("Distant hull",(xx,-64.,3.),(187.,28.,9.),deck,root,.95)
            block("Wheelhouse",(xx-61.,-64.,17.44),(18.,26.,26.),shed,root)
            block("Bridge",(xx-60.,-64.,28.44),(19.,32.,3.),gan,root)
            for k in range(12):
                block("Stowed",(xx-39.+k*10.1,-64.,11.5),(9.97,26.,r.uniform(8.,15.)),r.choice(boxes),root)
        for j in [-.3,-.2,.03,.14,.3,.42,.49]:
            xx=x+w*j
            disk('Port light',(xx,-23.,20.27),1.14,36.,deck,root,8)
            block('Array',(xx,-23.,38.69),(6.2,3.23,5.16),shed,root)
            block('Lamp',(xx,-25.,38.7),(4.7,.93,2.15),freight.coatings().light,root)
    for j in range(4):
        ramp=far('Layer of haze','3b4850','f9d4b3',.766-.131*j)
        ridge=[];faces=[]
        for i in range(2048):
            x=(i-1024)*5.6
            h=98+38*cos(x*.0043+.55*j)+11*cos(x*.0099+.737*j)+22*sin(x*.0013+1.16*j)+r.uniform(-2.65,2.65)-24*j
            h+=sum(9.1/k*cos(x*.017*k+3.719*k*j) for k in [1,2,4,8,12,15])
            y=4165.-j*790
            ridge.extend([(x,y,-12.),(x,y,h)])
            if i:faces.append((2*i-2,2*i,2*i+1,2*i-1))
        mesh('Relief',ridge,faces,ramp,parent=root)
