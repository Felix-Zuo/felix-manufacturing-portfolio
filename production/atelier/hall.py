"""Aisle dolly, cycle panel, indicator and the traveler match, in metres."""
from stage import *
from shopfit import *
import stage,plant,evidence
# x y z, target xyz, focal length, shift, roll, focus and f-stop.
wide=(-8.24,4.159,1.519, 3.74,1.18,2.36,21.92,0,0,10.54,4.1)
panel=(-1.375,1.537,1.902, -1.033,.568,1.686,30.58,-.143,0,1.054,3.91)
paper=(1.808,2.044,1.659,1.81,1.55,.948,39.79,0,0,.912,6.07)
def rail(t,steps):
    x,y,z,u,v,w,f,s,r,focus,ap=po(t,steps)
    lens((x,y,z),(u,v,w),f,(s,0),r,focus,ap)

def setup(night=False):
    m=finish_set()
    plant.shell();plant.outside()
    if night:
        import evening
        evening.illuminate(stage.S)
        with Kit('Interlocked cell') as held:
            turning(beacon=False)
    else:plant.illumination(stage.S)
    with Kit('Turning cell') as machine:
        hmi=turning()
    for i in range(7):
        inst=(held if night and i==0 else machine).at((i*3.6,0,0),(0,0,pi))
        if not i:first=inst
        hoses(i*3.6,-2.18)
        type3('VT   /   %02d'%(i+4),(i*3.6-.883,.084,2.602),.115,m.ink,None,(pi/2,0,pi))
        if i in (2,4,6):machine.at((i*3.6,7.94,0))
    bridge=gantry();carrier=loader(bridge)
    feeder=loader(bridge,(10.8+.107,-.873,0),False)
    loader(bridge,(18.107,-.873,0),False)
    vehicle=plant.handling();plant.services()
    note,code=evidence.handover()
    l=soft('Inspection lamp',(2.24,1.05,1.943),(1.63,1.526,.949),(.43,.118),3.95,'fff3df',8,73)
    block('Bench light',(0,0,.036),(.476,.158,.061),m.frame,l,.012)
    block('Light • lens',(0,0,.006),(.44,.131,.009),mat("Light • work strip","fffbf1",.04,.3,.67),l,.004)
    rod('G clamp',(2.183,1.205,.843),(2.183,1.205,1.65),.023,m.frame)
    rod('Support',(2.183,1.205,1.65),(2.278,1.005,2.025),.017,m.chrome)
    rod('Joint',(2.278,1.005,2.025),(2.24,1.05,1.952),.016,m.cast)
    for v in [(2.183,1.205,1.65),(2.278,1.005,2.025)]:sphere('Elbow',v,.034,m.coal)
    return first,hmi,carrier,vehicle,note,code,feeder
def make(a,scene):
    first,hmi,carrier,vehicle,note,code,feeder=setup(a.shot=='late')
    if a.shot=='late':
        import evening
        beacon=evening.beacon()
    scene.cycles.transparent_max_bounces=9
    bpy.context.view_layer.update()
    card=code.matrix_world
    center=card@V((0,0,.00003))
    # Use the same handwritten focus marks when dollying forward and back.
    def pose(t):
        leg=a.shot
        z=3.25
        car=9.22
        feed=0
        if leg=='aisle':
            q=1-(1-t)**2.4
            car-=1.72*(q-1)
            rail(q,[(0,-12.06,4.72,1.65,6.065,3.973,2.132,27.,0,-3.2,1.35,2.8),(.52,-10.08,4.52,1.281,4.54,2.54,2.16,22.16,0,-1.62,6.1,3.4),(1,*wide)])
        elif leg=='shop':
            car-=3.81*t
            q=.08*t+.92*s1(t)
            feed=3.60*smooth(.005,.8,t)
            z=3.25+.084*sin(pi*smooth(.04,.783,t))-.534*smooth(.81,1,t)
            rail(q,[(0,*wide),
                (.271,-5.42,3.436,1.32,2.827,.392,2.645,21.2,0,-1.25,6.62,3.7),
                (.476,-3.184,2.626,1.653,1.746,.032,2.561,21.04,-.016,-2.86,4.76,3.86),
                (.688,-1.996,2.164,1.888,-.108,.098,1.986,22.88,-.082,-1.32,2.86,3.3),
                (.886,-1.519,1.697,1.946,-.96,.469,1.744,27.54,-.135,.29,1.367,3.13),
                (1,*panel)])
        elif leg in ['takt','bench']:
            if leg=='takt':t=0
            car=5.41-2.86*t
            feed=3.60;z=2.716
            q=.086*t+.914*s1(t)
            rail(q,[(0,*panel),
              (.18,-1.186,1.776,1.852,-.617,.531,1.557,29.92,-.114,.62,1.46,4.0),
              (.409,-.21,2.252,1.679,1.318,.836,1.242,34.02,-.054,1.72,2.02,3.65),
              (.655,1.209,2.096,1.38,1.924,1.572,1.159,42.,-.036,-2.71,.898,3.8),
              (.812,1.602,2.019,1.441,1.91,1.549,1.118,43.05,-.009,-1.45,.596,4.33),
              (1,*paper)])
        elif leg=='paper':
            car=2.55;feed=3.60;z=2.716
            # The camera travels in the optical frame of the code. The print's centre
            # stays in-frame throughout, including the singular vertical view.
            q=.06*t+.94*s1(t)+.06*(1-t)*(1-smooth(0,.104,1-t))
            start=aim(paper[:3],paper[3:6])
            offset=start.inverted()@(V(paper[:3])-center)
            w=smooth(0,.835,t)
            orientation=start.slerp(Q(Z,pi+rad(6)),w)
            f=mix(paper[6],46.,q)
            distance=offset.z*exp(math.log(.067/offset.z)*q)
            drift=distance*paper[6]/(f*offset.z)
            c=stage.C;c.rotation_mode='QUATERNION'
            c.rotation_quaternion=orientation@Q(Z,rad(-5)*sin(pi*q)**2)
            c.location=center+c.rotation_quaternion@V(((offset.x*(1-w)-.037*sin(pi*w))*drift,offset.y*(1-w)*drift,distance))
            c.data.lens=f;c.data.shift_x=0;c.data.shift_y=0
            c.data.dof.use_dof=True;c.data.dof.aperture_fstop=paper[10]+6.6*q
            c.data.dof.focus_distance=distance*(1+(paper[9]/offset.z-1)*(1-w))
        elif leg in ['gantry','late']:
            # Only descend with X aligned over an open loading hatch.
            x=10.8-3.6*(smooth(.055,.332,t)-smooth(.616,.915,t))
            dz=(smooth(.350,.485,t)-smooth(.494,.599,t))
            feeder(x,3.341-.76*dz)
            if leg=='gantry':
                z=3.25-.611*(smooth(.116,.314,t)-smooth(.398,.683,t))
                rail(0,[(0,*wide),(1,*wide)])
            else:
                beacon(t,a.total);evening.camera(t)
                feed=3.6;z=2.976
        carrier(feed,z)
        vehicle.location=(car,3.62,0)
        if t in (0,1):
            print('FRAME MAP',leg,t,'HMI',instance_corners(first,hmi,(.538,.331),.001),'NOTE',horizon(note,(.21,.296),.0069),'BAR',horizon(code,(.089,.029),.00003))
    return pose
