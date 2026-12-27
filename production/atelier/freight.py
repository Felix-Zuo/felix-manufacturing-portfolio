"""The fictional Blue Fern. All distances are metres, X positive towards the bow.

Dimensions informed by the class of 150 m x 24.5 m regional feeders, not a
specific operator's vessel. The identity, loading plan and voyage are synthetic.
"""
from stage import *
import stage
import numpy as np
from types import SimpleNamespace
from functools import cache

@cache
def coatings():
    return SimpleNamespace(
        hull=worn(mat('Ink drydock enamel','343b41',.236,.371,coat=.17),2.91,.27,.714,.129,.015,(1.,1,.11)),
        rust=worn(mat('Oxide boot top','973b29',.2,.34),.51,.33,.56,.14,.01),
        oxide=worn(mat('Deck red','833322',.18,.56),3.81,.34,.64,.12,.002),
        rail=mat('Painted tube','c5c4b6',.39,.36),
        white=mat('Deckhouse','e9e6dd',.15,.264,coat=.26),
        tan=mat('Wire rope','646058',.6,.431),
        stand=mat('Signal yellow','e49d27',.2,.43),
        win=mat('Bronze glass','16202c',.68,.101,coat=.3),
        steel=mat('Galvanized','b5b5b4',.76,.41),
        orange=mat('Enclosed lifeboat','dc4814',.21,.29,coat=.23),
        light=mat('Light • catwalk','ffcb7b',.2,.23,3.21))

def cabin_box(col,idx):
    """The ridges, rear locking bars, doors and corner castings catch light even
    on a distant container. All repeats instance this collection."""
    m=coatings()
    coat=worn(mat('Container paint '+str(idx),col,.22,.49),1.36,.36,.61,.133,.017,(1.,1.,.322))
    with Kit('40 foot '+str(idx)) as box:
        block('ISO freight crate',(0,0,1.299),(12.107,2.349,2.452),coat,None,.037)
        for d in [-1,1]:
            for j in range(37):
                block('Fold',(-5.68+.316*j,1.173*d,1.302),(.143,.081,2.355),coat,None,.031)
            for j in range(9):
                block('Fold',(6.049*d,-.93+.233*j,1.31),(.06,.104,2.36),coat,None,.013)
            for z in [.065,2.529]:
                block('Top rail',(0,d*1.169,z),(12.177,.102,.126),coat)
                block('End member',(d*6.046,0,z),(.102,2.43,.126),coat)
            for e in [-1,1]:
                block('Corner',(e*6.014,d*1.154,1.29),(.135,.119,2.53),coat)
                block('Corner eye',(e*6.015,d*1.154,2.536),(.156,.13,.113),m.tan)
            block('ID',(-4.29,1.218*d,2.075),(1.776,.016,.27),m.rail if idx!=4 else m.tan)
            block('Warning',(5.324,1.222*d,1.512),(.44,.018,.398),m.stand)
            block('Placard',(4.626,1.222*d,1.62),(.76,.02,.212),m.rail)
            for j in range(2):block('Lock',(6.086,(.18+.806*j)*d,1.294),(.041,.05,2.35),m.steel)
        for j in range(30):
            block('Channel',(j*.389-5.65,0,2.528),(.15,2.22,.073),coat,None,.015)
    return box

def sheer(u):
    return 5.668+2.44*smooth(50,75,u)+.482*smooth(52,76,-u)

def hull(ship):
    # Waterlines, topsides and a raked stem. Consecutive pairs along a
    # strake share topology. There are no primitive boxes behind the bow.
    from scipy.interpolate import PchipInterpolator as curve
    m=coatings()
    stations=[-75,-72,-68,-62,-53,-39,-25,12,34,45,52,58,63,68,72,74.5,75.1]
    beam=curve(stations,[7.98,9.38,10.5,11.59,12.13,12.25,12.25,12.25,12.25,12,11.65,10.65,9.15,6.74,3.78,.73,.078])
    v=[];f=[];mids=[]
    nx=171
    xx=np.linspace(-75,75.1,nx)
    def edges(u):
        t=smooth(38.,76.,u);a=smooth(45.,75.,-u)
        h=float(beam(u));r=sheer(u)
        w=h*(1-.128*t-.091*a)
        return [
            (u+7.6*a-4.92*t,w*.7,-8.01), (u+6.75*a-4.85*t,w*.86,-7.461),
            (u+5.21*a-4.73*t,w*.971,-6.19),(u+3.4*a-4.52*t,w,-3.5),
            (u+1.31*a-4.22*t,w,-.781),(u+.77*a-3.88*t,w+.034,.49),
            (u+.51*a-3.62*t,w+.05,.979),(u+.16*a-3.01*t,mix(w,h,.286),2.008),
            (u-1.82*t,mix(w,h,.612),.584*r),(u-.66*t,mix(w,h,.91),r-.76),
            (u,h,r-.27),(u,h,r)]
    method=len(edges(-45))
    for u in xx:
        edge=edges(float(u))
        v+=edge+[(x,-y,z) for x,y,z in reversed(edge)]
    m2=method*2
    for i in range(nx-1):
        for j in range(m2):
            k=m2*i+j;r=m2*i+(j+1)%m2
            f.append((k,r,r+m2,k+m2))
            zone=min(j,m2-j-2)
            mids.append(2 if j==method-1 else 1 if zone<6 else 0)
    f.extend([tuple(range(m2)),tuple(reversed(range((nx-1)*m2,nx*m2)))])
    body=mesh('Welded shell',v,f,m.hull,parent=ship,smooth=True)
    body.data.materials.append(m.rust);body.data.materials.append(m.oxide)
    for p,j in zip(body.data.polygons,mids+[0,0]):
        p.material_index=j
        if j==2:p.use_smooth=False
    for d in [-1,1]:
        for l,r in [(-74.9,-51.),(-51.,48.),(48.,74.993)]:
            points=[(u,d*float(beam(u)),sheer(u)) for u in np.linspace(l,r,round((r-l)/1.85)+1)]
            for x,y,z in points:
                rod('Stanchion',(x,y,z-.08),(x,y,z+.949),.038,m.rail,ship,8)
            for h in [.52,.939]:
                line('Rail',[(x,y,z+h) for x,y,z in points],.028,m.rail,ship,False,1)
            line('Gunwale',points,.118,m.steel,ship,False,2)
        # Boarding marks, pilot door and scupper line on the straight run.
        for x in np.arange(-47,45.,3.35):
            block('Scupper',(x,d*(float(beam(x))+.011),5.309),(.44,.089,.16),m.win,ship,.029)
        for j in range(8):
            block('Draft',(-21+.14*(j%2),d*12.263,.61+j*.29),(.241,.044,.064),m.white,ship)
        block('Pilot door',(-25.91,d*12.268,3.7),(1.54,.132,2.58),m.tan,ship,.055)
        for j in range(2):
            block('Pilot hatch',(-26.23+.67*j,d*12.332,3.72),(.63,.066,2.33),m.hull,ship)
        for z in [1.514,1.666,1.818,1.97,2.122]:
            block('Freeboard',(3.22,d*12.265,z),(.432,.061,.068),m.white,ship)
        block('Fairlead strip',(3.,d*12.277,4.71),(65.4,.074,.061),m.rust,ship)
        type3('B L U E     F E R N',(26,d*12.273,3.143),1.548,m.white,ship,(pi/2,0,0 if d<0 else pi),spacing=1.065,deep=.009)
    # Forward deck, fairleads, hydraulic mooring winches, mast and lookouts.
    def local(u,d,z):
        e=np.float64(edges(u))
        return V((np.interp(z,e[:,2],e[:,0]),d*np.interp(z,e[:,2],e[:,1]),z))
    for d in [-1,1]:
        # A conforming hawse surround and a stockless anchor at the bow.
        center=local(69.41,d,4.9)
        fwd=(local(69.51,d,4.9)-center).normalized()
        up=(local(69.41,d,5.)-center).normalized()
        normal=(fwd.cross(up)*(-d)).normalized()
        rot=normal.to_track_quat('Z','Y')
        disk('Hawse plate',center+normal*.029,1.012,.167,m.tan,ship,48,.023,rot)
        disk('Chain locker',center+normal*.122,.703,.071,m.hull,ship,40,.021,rot)
        strut('Shank',center+normal*.18+up*.28,center+normal*.28-up*1.18,.385,.316,m.hull,ship,.053)
        toe=center+normal*.28-up*1.17
        for s in [-1,1]:
            strut('Arm',toe,toe+fwd*1.17*s,.396,.461,m.hull,ship,.076)
            strut('Fluke',toe+fwd*.944*s,center+fwd*1.009*s+normal*.327-up*.29,.48,.303,m.hull,ship,.055)
        for i in range(10):
            a=local(63.4,d,1.23+i*.305)
            b=local(63.78,d,1.23+i*.305)
            strut('Draft increment',a+normal*.066,b+normal*.066,.079,.077,m.white,ship)
        for i in range(5):
            u=65.316-1.374*i
            loc=local(u,d,sheer(u)-.793)
            disk('Chock',loc,.322,.256,m.win,ship,20,.061,(pi/2,0,d*.36))
        for x in [55.83,58.13,60.43]:
            y=5.31*d
            disk('Capstan',(x,y,sheer(x)+.64),.49,1.38,m.hull,ship,32,.049)
            disk('Bitt',(x,y,sheer(x)+1.3),.62,.167,m.tan,ship,32,.036)
        for j in range(3):
            x=64.16-j*3.11
            block('Bedplate',(x,d*2.88,sheer(x)+.256),(2.34,2.36,.623),m.oxide,ship,.088)
            disk('Winch',(x,d*2.88,sheer(x)+1.09),.632,1.984,m.tan,ship,24,.043,face)
            for k in [-1,0,1]:
                disk('Shoulder',(x,d*2.88+k*.953,sheer(x)+1.09),.903,.083,m.oxide,ship,32,.018,face)
        rod('Stay',(57.3,d*7.5,6.21),(68.2,0,14.73),.019,m.steel,ship)
        rod('Guy',(68.2,0,14.73),(71.,d*4.,8.1),.016,m.steel,ship)
    disk('Foremast',(68.2,0,11.36),.166,8.3,m.rail,ship,16)
    for h,w in [(14.1,3.4),(12.68,4.9)]:
        block('Yard',(68.2,0,h),(.19,w,.17),m.rail,ship)
        block('Day sign',(68.2,-w*.31,h+.424),(.08,.74,.824),m.hull,ship)
    disk('Forward lamp',(68.2,0,15.63),.226,.314,m.light,ship,16)

def hotel(ship):
    m=coatings()
    q=null('Accommodation',(-45.14,0,5.659),ship)
    for i in range(6):
        h=2.766*i
        # Recess the accommodation on upper floors to expose real access decks.
        depth=9.96-(i>2)*1.34
        b=16.92-(i>1)*2.713
        block('Lower deckhouse',(.06,0,h+1.37),(depth,b,2.753),m.white,q,.154)
        block('Deck edge',(0,0,h+2.73),(11.67,17.84,.226),m.rail,q,.057)
        for j in [-1,1]:
            for v in range(5):
                block('Window reveal',(-3.04+v*1.561,j*b/2,h+1.579),(.79,.177,.71),m.win,q,.082)
            for t in range(10):
                block('Window reveal',(j*depth/2+.06,-5.85+t*1.3,h+1.583),(.17,.79,.702),m.win,q,.101)
            if i<5:
                for x in [-5.6,-2.64,.33,3.14,5.6]:
                    rod('Baluster',(x,j*8.75,h+2.75),(x,j*8.75,h+3.741),.047,m.rail,q,8)
                for z in [3.34,3.726]:
                    rod('Handrail',(-5.61,j*8.75,h+z),(5.621,j*8.75,h+z),.052,m.rail,q,8)
                block('Ladder',(j*5.425,-2.62,h+1.407),(.714,3.771,.172),m.steel,q,.022,(.765,0,0))
    block('Bridge wings',(.3,0,16.64),(12.31,24.04,.56),m.white,q,.057)
    block('Bridge',(.7,0,18.169),(10.42,15.31,2.57),m.white,q,.17)
    block('Brow',(.856,0,19.539),(11.383,16.36,.364),m.white,q,.089)
    for d in (-1,1):
        for i in range(12):
            block('Bridge front',(.75+d*5.198,(i-5.5)*1.24,18.598),(.44,1.093,1.404),m.win,q,.063,(0,d*.136,0))
        for i in range(8):
            block('Bridge glass',(-3.588+i*1.253,d*7.64,18.596),(1.177,.194,1.411),m.win,q,.046)
        block('Rail cover',(5.84,d*9.786,17.5),(.423,4.342,1.296),m.white,q,.043)
        block('Navigation bridge',(4.78,d*10.69,17.48),(1.639,2.48,1.224),m.white,q,.041)
        block('Bridge side',(.038,d*11.86,17.484),(11.64,.35,1.39),m.white,q,.037)
        disk('Outriggers',(.536,d*5.61,21.702),.417,4.394,m.white,q)
        o=sphere('Dome',(.536,d*5.61,24.003),.956,m.white,q)
        o.scale.z=1.181
        block('Enclosed boat',(-2.96,d*9.99,6.135),(5.564,2.387,2.322),m.orange,q,1.1,seg=6)
        block('Boat hood',(-3.24,d*9.99,6.991),(2.318,2.06,1.295),m.orange,q,.436)
        block('Access',(-3.15,d*11.02,7.082),(1.51,.021,.456),m.win,q)
        for k in [-1,1]:
            strut('Davit',(-3.14+1.799*k,d*8.78,3.733),(-3.14+1.799*k,d*10.48,8.121),.324,.264,m.steel,q)
        strut('Maststay',(.34,d*2.52,19.62),(.34,0,26.08),.181,.18,m.rail,q)
        for r in range(7):
            disk('Aerial',(-3.66+r*1.24,d*7.44,20.89),.039,2.551+r*.125,m.tan,q,8)
    block('Exhaust uptake',(-3.09,0,22.),(3.998,5.06,5.347),m.oxide,q,.344,(0,-.12,0))
    block('Funnel cap',(-3.406,0,24.576),(4.19,5.274,.94),m.hull,q,.224)
    for y in [-1.389,0,1.389]:
        collar('Stack',.499,.32,0,1.16,m.tan,q,.018,32,(-3.563,y,24.931))
    disk('Main mast',(.34,0,24.29),.192,9.51,m.white,q,18)
    for h,w in [(22.61,6.798),(25.19,5.032),(27.117,3.174)]:
        block('Radar',(.456,0,h),(.46,w,.192),m.rail,q)
        for d in [-1,1]:
            disk('Lamp',(.46,d*w*.48,h+.222),.132,.31,m.light,q,12)
    disk('Masthead',(.34,0,29.292),.054,1.608,m.tan,q,12)

def lading(ship):
    m=coatings()
    colors=['a23720','b44a2e','cc6328','325563','dfd7c5','7e362a','283944','a59267','705d51']
    boxes=[cabin_box(c,i) for i,c in enumerate(colors)]
    rng=random.Random(771)
    for j,x in enumerate([-60.5,-32.25,-19.46,-6.67,6.12,18.91,31.7,44.49]):
        block('Hatch coaming',(x,0,5.92),(12.432,20.96 if j==0 else 22.54,.643),m.tan,ship,.069)
        block('Covered hold',(x,0,6.31),(12.479,21.01 if j==0 else 22.612,.241),m.oxide,ship,.05)
        for k in range(-4,5):
            if j==0 and abs(k)==4:continue
            n=[3,4,4,4,4,4,3,3][j]
            n-=rng.random()<(.32 if abs(k)==4 else .14)
            r=rng.randrange(8); y=k*2.488
            for i in range(n):
                if rng.random()<.62:r=rng.choices(range(len(colors)),[14,13,9,13,17,9,9,2,3])[0]
                boxes[r].at((x,y,6.436+2.615*i),parent=ship)
    for i in range(6):
        x=-25.856+12.79*i
        for d in (-1,1):
            strut('Cell guide',(x,d*11.387,6.17),(x,d*11.387,11.452),.247,.208,m.rail,ship)
            strut('Brace',(x,d*11.38,11.379),(x,d*10.035,6.337),.105,.102,m.rail,ship)
            block('Platform',(x,d*11.368,11.412),(.621,.861,.124),m.stand,ship)
            for t in [-1,1]:
                rod('Tie',(x,d*11.332,6.215),(x+t*4.81,d*11.272,8.822),.037,m.steel,ship)
    for y in [-6.2,6.2]:
        block('Aft locker',(-70.41,y,6.68),(3.41,4.028,1.661),m.white,ship,.094)
        disk('Aft capstan',(-73.,y,6.808),.369,.981,m.hull,ship,16)
def make_vessel():
    ship=null('Blue Fern')
    hull(ship);hotel(ship);lading(ship)
    return ship