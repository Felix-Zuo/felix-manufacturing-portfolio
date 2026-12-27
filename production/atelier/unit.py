"""Original illustrative driven hub unit. Millimetres in part space, metres on set."""
from stage import *
import numpy as np
import mapbox_earcut as ear
from types import SimpleNamespace as Bag
from functools import cache

def outline(name,curves,base,top,matl,parent,rounding):
    """Extrude the drilled section with physical fillets and unbroken through bores."""
    # Roll each bore lip analytically: a bevel modifier over the planar
    # triangulation can collapse at the shallow wedges between drillings.
    coords=np.array([v for c in curves for v in c],dtype=np.float64)
    inward=np.concatenate([((1 if k else -1)*(np.array(c)-np.mean(c,axis=0))) for k,c in enumerate(curves)])
    inward/=np.linalg.norm(inward,axis=1,keepdims=True)
    ends=np.cumsum([len(c) for c in curves],dtype=np.uint32)
    n=len(coords);v=[];f=[]
    profile=[(rounding*(1-sin(j*pi/8)),base+rounding*(1-cos(j*pi/8))) for j in range(5)]
    profile+=[(r,top-(z-base)) for r,z in profile[::-1]]
    for layer,(r,z) in enumerate(profile):
        points=coords+inward*r
        if layer==0:
            for i,j,k in ear.triangulate_float64(points,ends).reshape((-1,3)).tolist():
                f.extend([(i,k,j),(i+9*n,j+9*n,k+9*n)])
        v.extend([(x,y,z) for x,y in points])
    flat=len(f)
    for a in range(len(curves)):
        first=int(ends[a-1]) if a else 0
        for j in range(len(curves[a])):
            u=first+j;w=first+(j+1)%len(curves[a])
            for i in range(9):
                p=i*n
                s=(u+p,w+p,w+p+n,u+p+n)
                f.append(tuple(reversed(s)) if a else s)
    o=mesh(name,v,f,matl,parent=parent)
    for p in list(o.data.polygons)[flat:]:p.use_smooth=True
    return o
def loop(r,n=120,x=0,y=0):
    return [(x+r*cos(tau*i/n),y+r*sin(tau*i/n)) for i in range(n)]
def thread(name,p,loc,r,h,pitch,m,n=36):
    # A continuous helical ridge with runout at both ends.
    v=[];f=[]
    inner=(name not in ('M12','M3'))
    if inner:r+=.36
    steps=int(h/pitch*n);profile=((-.48,-.055),(-.095,.31),(.08,.31),(.47,-.055),(.0,-.115))
    for j in range(steps+1):
        a=tau*j/n;z=loc[2]+pitch*j/n
        for k,(d,t) in enumerate(profile):
            rr=r+(-1 if inner else 1)*t*pitch*(.16+.84*min(1,j/n,(steps-j)/n))
            v.append((loc[0]+rr*cos(a),loc[1]+rr*sin(a),z+pitch*d))
            if j:
                l=len(v)-1;prev=l-1 if k else l+4
                f.append((prev-5,prev,l,l-5))
    f.append(tuple(range(5)))
    f.append(tuple(range(len(v)-1,len(v)-6,-1)))
    if inner:f=[tuple(reversed(face)) for face in f]
    return mesh(name,v,f,m,parent=p,smooth=True)
def brushed(name,col,r,mu,scale):
    m=worn(mat(name,col,.966,r),scale,r-.115,r+.115,mu,.00022)
    i=shader(m).inputs
    i['Anisotropic'].default_value=.34
    return m
def face_stock():
    m=brushed('Turned flange','c0c3c6',.302,.09,5)
    g=node(m,'SeparateXYZ',tex(m))
    d=node(m,'CombineXYZ',g.outputs[0],g.outputs[1],0)
    radius=node(m,'VectorMath',d.outputs[0],operation='LENGTH').outputs[1]
    theta=op(m,'MULTIPLY',radius,15.24)
    wave=op(m,'SINE',theta)
    slots=op(m,'GREATER_THAN',op(m,'SINE',op(m,'MULTIPLY',radius,3.9)),.956)
    inputs=shader(m).inputs
    old=inputs['Roughness'].links[0].from_socket
    connect(m,op(m,'ADD',old,op(m,'MULTIPLY',wave,.032)),inputs['Roughness'])
    connect(m,lerp(m,op(m,'ADD',op(m,'MULTIPLY',wave,.034),op(m,'MULTIPLY',.10,slots)),'c5c6c5','626668'),inputs['Base Color'])
    return m
@cache
def metals():
    return Bag(billet=face_stock(),shelf=brushed('Forged satin','b3b5b2',.35,.21,2.1),
        chrome=brushed('Ground race steel','d8dbdd',.161,.022,5),
        bead=worn(mat('Shot blasted housing','999a97',.86,.385),3.82,.245,.57,.30,.0019),
        zinc=brushed('Zinc flake','c9c6be',.25,.19,4.2),
        stud=brushed('Cold headed steel','939697',.302,.1,5.1),
        rubber=worn(mat('Nitrile seal','151b22',.13,.4),3,.26,.51,.24,.0003),
        brown=mat('Seal lip','77362b',.23,.36),
        ring=mat('Graphite encoder','363432',.52,.28),
        black=mat('Etch','434340',.81,.59),
        ball=mat('Burnished balls','e8e7e6',1,.094),
        cage=mat('Retainer','bf8648',.82,.28))

def hub(parent=None,loc=T,rot=None,scale=.001,quality=2):
    root=null('Driven hub • five studs',loc,parent,rot,scale)
    u=metals()
    front=null('Wheel flange',parent=root);frontseal=null('Wheel seal',parent=root)
    pack1=null('Outboard row',parent=root);pack2=null('Inboard row',parent=root)
    housing=null('Stationary outer ring',parent=root);locking=null('Pressed race',parent=root)
    magnet=null('Encoder',parent=root)
    n=[72,128,224][quality];small=[20,34,52][quality]
    # Five press-fit studs + two recessed service holes on the wheel end.
    stations=[(57.15*cos(rad(18+j*72)),57.15*sin(rad(18+j*72))) for j in range(5)]
    service=[(54*cos(rad(a)),54*sin(rad(a))) for a in (54,198)]
    cuts=[loop(71,n),loop(32.80,n)]+[loop(6.34,small,x,y) for x,y in stations]+[loop(4.1,small,x,y) for x,y in service]
    outline('Wheel mounting face',cuts,25,36,u.billet,front,.86)
    for x,y in service:
        collar('Countersink',4.68,4.11,35.15,35.64,u.stud,front,.08,small,(x,y,0))
        if quality==2:thread('Tapped bore',front,(x,y,26.28),3.85,8.3,1.24,u.stud)
    for r in (38.8,39.28,46.72,64.85,65.22,68.44):
        collar('Witness',r+.097,r-.097,35.92,36.023,u.stud,front,.018,n)
    collar('Phosphate edge',71.038,70.90,28.13,29.2,u.shelf,front,.04,n)
    collar('Undercut',71.021,70.91,33.02,33.45,u.stud,front,.028,n)
    collar('Receiver lip',38,32.64,23.72,25.52,u.shelf,front,.32,n)
    for j,(x,y) in enumerate(stations):
        o=null('Wheel stud',loc=(x,y,0),parent=front,rot=(0,0,j*1.47))
        disk('Head',(0,0,22.35),9.6,5.28,u.stud,o,small,.7)
        disk('Collar',(0,0,30.7),6.34,12.7,u.shelf,o,small,.16)
        disk('Shank',(0,0,41.8),5.96,10.6,u.zinc,o,small,.22)
        collar('Relief',5.92,4.95,46.36,47.8,u.stud,o,.115,small)
        disk('Root',(0,0,60.38),5.418,26.82,u.stud,o,small,.52)
        disk('Ground tip',(0,0,73.24),4.63,1.38,u.zinc,o,small,.29)
        if quality:
            thread('M12',o,(0,0,48.47),5.394,24.25,1.5,u.zinc,small)
            type3('10.9',(0,0,73.936),2.32,u.black,o)
        else:
            for z in range(48,73,2):disk('Stud thread',(0,0,z),5.84,.7,u.shelf,o,22)
    # Machined pilot extends beyond the disc. Internal spline is continuous to the rear.
    turned('Wheel pilot',[(32.8,25),(32.8,35.9),(33.22,36.12),(33.22,38.18),(32.92,38.44),(32.92,40.12),(33.01,40.21),(33.01,47.86),(32.27,48.73),(30.84,49.34),(28.16,49.34),(27.47,48.82),(27.47,40.15),(27.04,39.63),(26.99,35.1),(26.37,34.55),(23.48,33.40),(22.95,32.53),(22.95,25)],u.chrome,front,n)
    collar('Pilot step',33.11,32.9,44.88,45.14,u.billet,front,.046,n)
    collar('Driveshaft seat',27.30,18.12,27.,32.95,u.billet,front,.41,n)
    collar('Turned shoulder',32.8,18.13,16.28,28.1,u.shelf,front,.56,n)
    turned('Shaft with inner race',[(20.71,-34.55),(21.62,-33.97),(21.62,-1.35),(25.29,-1.12),(25.57,.45),(25.64,1.82),(24.18,3.35),(23.48,5.28),(23.10,7.15),(23.08,9.1),(23.45,11.38),(25.37,13.66),(29.7,14.43),(30.56,15.93),(30.56,17.49),(17.97,17.49),(17.97,-34.55)],u.chrome,front,n)
    def spline(r,a,j):
        if r>17:return r
        return r+.92*max(-1,min(1,2.12*cos(30*a)))
    turned('Thirty tooth involute approximation',[(18.12,-34.55),(18.12,32.78),(17.42,33.01),(15.61,31.21),(15.61,-33.46),(17.29,-34.55)],u.shelf,front,180 if quality==0 else 360,form=spline)

    # Four radiused mounting ears with continuous body and threaded knuckle holes.
    sides=[];mounts=[]
    for a in range(4):
        angle=a*pi/2+rad(32)
        for j in range(32):
            v=rad(-45+90*j/32);r=42.3+16.3*max(0,cos(v*2))**2.6
            sides.append((r*cos(angle+v),r*sin(angle+v)))
        x=46.8*cos(angle);y=46.8*sin(angle)
        mounts.append((x,y))
        collar('Mounting pad',9.65,5.41,-17.88,-15.0,u.shelf,housing,.31,small,(x,y,0))
        collar('Pad',9.5,5.42,-4.49,-2.5,u.billet,housing,.34,small,(x,y,0))
        if quality==2:thread('Knuckle tap',housing,(x,y,-16.45),5.02,12.7,1.5,u.stud)
    outline('Four bolt knuckle flange',[sides,loop(38.82,n)]+[loop(5.41,small,x,y) for x,y in mounts],-16.27,-3.05,u.bead,housing,.95)
    turned('Outer race',[(38.36,-25.88),(39.09,-24.78),(39.09,-18.5),(38.84,-17.6),(38.84,-1.4),(39.48,.15),(39.48,17.21),(38.63,18.66),(36.57,18.66),(36.4,14.),(36.42,12.),(37.02,9.01),(36.72,6.24),(35.19,3.82),(33.23,2.97),(33.23,-3.33),(35.18,-4.72),(36.6,-7.01),(37.03,-9.44),(36.45,-12.08),(35.26,-14.9),(34.72,-19.03),(34.72,-25.88)],u.shelf,housing,n)
    collar('Encoder rim',38.62,35.1,-27.45,-25.48,u.chrome,housing,.25,n)
    collar('Housing shoulder',39.96,38.69,9.5,17.02,u.chrome,housing,.38,n)
    collar('Seal seat',39.4,34.38,18.03,20.35,u.shelf,housing,.55,n)
    collar('Seal',35.23,29.7,16.99,21.03,u.rubber,frontseal,.76,n)
    collar('Seal return',34.29,32.18,20.48,21.59,u.brown,frontseal,.19,n)
    collar('Dust shield',34.58,30.08,21.59,22.55,u.stud,frontseal,.17,n)
    turned('Inboard inner ring',[(24.15,-29.8),(27.09,-27.05),(27.09,-15.35),(24.97,-14.15),(23.52,-11.68),(23.08,-9.01),(23.56,-6.33),(24.42,-4.23),(25.39,-3.13),(25.60,-1.4),(21.64,-1.4),(21.64,-29.8)],u.chrome,locking,n)
    for p,z,delta in [(pack1,8.6,0),(pack2,-9.1,pi/13)]:
        for k in range(13):
            a=tau*k/13+delta
            sphere('Rolling element',(30*cos(a),30*sin(a),z),6.87,u.ball,p,(16,32,56)[quality])
        for sign in (-1,1):
            # Two scalloped strips retain each ball with running clearance.
            count=13*(8 if quality==0 else 32)
            verts=[];faces=[]
            for i in range(count):
                phase=i*13/count
                a=tau*i/count+delta
                x=(phase-round(phase))*tau/13
                h=sign*(.07+sqrt(max(0,7.02**2-(30*sin(x))**2)))
                for k,(r,dz) in enumerate([(31.42,0),(31.42,.38),(28.58,.38),(28.58,0)]):
                    verts.append((r*cos(a),r*sin(a),z+h+sign*dz))
                    j=(i+1)%count;l=(k+1)%4
                    f=(4*i+k,4*j+k,4*j+l,4*i+l)
                    faces.append(f if sign>0 else tuple(reversed(f)))
            mesh('Pressed separator',verts,faces,u.cage,parent=p,smooth=True)
    collar('Pulse seal',35.22,26.35,-26.48,-22.9,u.rubber,magnet,.37,n)
    collar('Tone ring',34.28,27.4,-27.16,-25.15,u.brown,magnet,.32,n)
    collar('Magnetic encoder',33.56,28.4,-27.71,-26.52,u.ring,magnet,.23,n)
    collar('Rolled edge',23.49,17.84,-34.86,-29.62,u.chrome,magnet,1.19,n)
    if quality:
        for word,a in [('F Z',125),('H U B    I I I',-18),('2 R S',-89),('S 5',-162)]:
            x,y=59.73*cos(rad(a)),59.73*sin(rad(a))
            type3(word,(x,y,36.034),2.4,u.black,front,(0,0,rad(a-90)),spacing=1.05)
    def explode(t):
        for k,(node,h) in enumerate([(front,135),(frontseal,103),(pack1,68),(housing,0),(pack2,-62),(locking,-98),(magnet,-125)]):
            node.location.z=h*t
    return Bag(root=root,front=front,explode=explode,housing=housing)

def still_light():
    sky('c6d3e6',.27)
    soft('Silk',(-2.1,-1.1,2.7),T,(3.8,1.7),243,'f9f9fb',32)
    soft('Linear',(1.3,1.84,1.85),T,(.36,3.31),148,'ffffff',-27)
    soft('Kick',(1.2,-2,-1.85),T,(1.42,.69),222,'bbdafa',12)
    soft('Aperture',(-2,3,-.72),T,(1.3,4.27),289,'deebff',56)
    soft('Gold',(-1.8,-.5,-1.84),T,(.18,1.76),108,'ffab59',-6)
    soft('Sky strip',(1.76,-.67,2.2),T,(.183,2.63),60,'f7eae0',62)

def make(a,scene):
    u=hub(scale=.012,quality=2)
    still_light()
    scene.view_settings.look='AgX - High Contrast'
    scene.view_settings.exposure=-.49
    if a.shot not in ('orbit','exploded'):
        sky('272629',.52)
    def sample(t):
        if a.shot=='label':
            j=round(t*11)
            u.root.rotation_euler=(rad((-1,-24,16)[j//4]),rad((-54,-67,-61,-49)[j%4]),rad((21,-15,12,0)[j%4]))
            u.front.rotation_euler.z=rad(-15+9*j)
            lens((0,0,5.14),T,56,(-.23,0),focus=4.85,aperture=4.5)
        elif a.shot in ('entry','sweep'):
            # The orbital move continues while the separated rows hang almost still.
            b=0 if a.shot=='sweep' else t
            q=smooth(.345,.751,b);w=smooth(.032,.31,b)
            boom=smooth(.604,.994,b)
            spread=smooth(.072,.295,b)*(1-smooth(.373,.59,b))
            u.explode(.846*spread)
            x=13-21*smooth(.182,.47,b)+8*smooth(.47,.698,b)
            y=-55-30*w+18*smooth(.14,.53,b)+67*q
            rz=18-11*w-7*smooth(.399,.735,b)
            u.root.rotation_euler=(rad(x),rad(y),rad(rz))
            u.front.rotation_euler.z=rad(57+72*smooth(0,.279,b)+6*spread+92*smooth(.358,.754,b))
            z=5.72+2.56*smooth(.020,.24,b)-4.70*smooth(.41,.673,b)-4.45*boom
            sx=-.226+.216*smooth(.027,.304,b)+.010*smooth(.388,.68,b)
            sy=-.055+.055*smooth(.037,.522,b)
            lens((0,0,z),(0,0,z-1),56-20*smooth(.44,.928,b),(sx,sy),-5.7*sin(b*pi/.74)**2 if b<.74 else 0,max(.15,z-.336),5.7)
        elif a.shot=='studio':
            y=rad(-55+55*smooth(.125,.644,t)-14*sin(pi*smooth(0,.39,t)))
            x=rad(13-13*smooth(.09,.635,t)-23*sin(pi*smooth(0,.58,t)))
            u.root.rotation_euler=(x,y,rad(18-18*smooth(0,.64,t)))
            u.front.rotation_euler.z=rad(57+105*smooth(0,.67,t))
            z=mix(5.72,3.35,smooth(0,.56,t))-3.96*smooth(.49,1,t)
            lens((0,0,z),(0,0,z-1),mix(56,36,smooth(.39,.93,t)),(-.226*(1-smooth(.15,.62,t)),-.055*(1-smooth(.08,.56,t))),focus=max(.1,z-.35),aperture=6.3)
        else:
            if a.shot=='orbit':
                rot=rad(-207 + 160*t)
                u.root.rotation_euler=(rad(-18+16*sin(t*pi)),rot,rad(172+17*sin(pi*t)))
                lens((0,0,5.57+.19*sin(pi*t)),T,69,(-.059+.129*t+.081*sin(pi*t),-.035-.028*t+.092*sin(pi*t)))
            else:
                u.root.rotation_euler=(rad(-18+11*t),rad(-47-16*t),rad(172-4*t))
                u.explode(t)
                lens((0,0,5.57+6.32*t),T,69,(.070+.01*t,-.063+.005*t))
    return sample
