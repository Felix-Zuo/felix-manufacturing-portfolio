"""P-100, a teaching example for an offline, multi-level bill of material.
Millimetres. Four passes of the same orthographic rig, no perspective drift.
"""
from stage import *
import stage
from unit import outline, loop, thread, brushed
from types import SimpleNamespace as Stock

PINS=[(x,y) for x in (-58,58) for y in (-33,33)]

def path(w,h,corner):
    points=[]
    for i in range(4):
        x,y=[(1,1),(-1,1),(-1,-1),(1,-1)][i]
        for j in range(13):
            a=(i+j/12)*pi/2
            points.append((x*(w*.5-corner)+corner*cos(a),y*(h*.5-corner)+corner*sin(a)))
    return points

def material():
    case=brushed("Bead blasted aluminium","afafb2",.376,.08,4)
    satin=brushed("Turned silver lip","d4d2d1",.206,.025,6)
    thread=brushed("Passivated steel","b3aba2",.261,.027,9)
    return Stock(case=case,satin=satin,screw=thread,
        black=mat('Indent','11100e',.3,.47),
        gasket=mat('O-ring','171717',.04,.59),
        foil=mat('Hard gold','fcbb53',.85,.22),
        metal=mat('Tin','c3c6cc',.79,.249),
        barrel=mat("Plating","6a3927",.32,.39),
        mask=worn(mat('Solder mask','1b1717',.21,.35,coat=.073),4,.39,.55,.04,.000018),
        copper=mat('Through resist','a97147',.73,.32),
        silk=mat('Legend','eae6dd',.02,.49),
        body=worn(mat('Epoxy','1b191b',.018,.402),5,.31,.58,.126,.000018),
        ceramic=mat('Multilayer ceramic','92614a',.08,.383),led=mat('Pilot','ee440c',.6,.254,.046,.6))

def shell(parent,m):
    outline("P-100", [path(138,88,6)],0,2.8,m.case,parent,.62)
    # Single continuous milled cavity, perimeter slot for the o-ring and
    # the narrower light-catching land along the outer lip.
    outline("Rim",[path(138,88,6),path(131,81,4)],2.8,13.3,m.case,parent,.077)
    outline("Seal",[path(135.8,85.8,4.9),path(133,83,4.5)],13.3,13.64,m.gasket,parent,.117)
    outline("Chamfer",[path(137.5,87.5,5.75),path(135.8,85.8,5)],13.3,13.53,m.satin,parent,.067)
    for x,y in PINS:
        collar("Standoff",4.4,1.62,2.8,9,m.case,parent,.22,56,(x,y,0))
        collar("Thread insert",2.84,1.49,9,9.4,m.foil,parent,.075,42,(x,y,0))
        disk("Bore",(x,y,3),1.55,.05,m.black,parent)
    # Stiffening webs and isolation pads
    for x in (-32,32):
        block('Web',(x,0,4.3),(3.4,81,3),m.case,parent,.34)
    for y in [-30.4,30.4]:
        block('Land',(0,y,4.3),(60.6,3.4,3),m.case,parent,.34)
    for x in (-41,41):
        for y in (-24,24):
            disk('Stop',(x,y,5.85),2.48,6.1,m.case,parent,32,.22)
            disk('Elastomer',(x,y,9.15),2.13,.5,m.gasket,parent,32,.13)
    # Laser mark and four small indexing marks in the alloy.
    type3("P  —  100",(0,-44.001,8.5),5.2,m.black,parent,face)
    for i in range(4):
        block('Index',(-60+i*2.54,-44.005,7.4),(1.55,.016,5),m.gasket if i else m.led,parent,.006)
    for i in range(10):
        block("Stamp",(69.007,-29+i*2.85,6.65),(.016,.85 if i%3 else 1.67,6.2),m.black,parent)
    type3("04",(69.01,4.4,6.75),3.96,m.black,parent,(pi/2,0,pi/2))

def smd(x,y,p,m,wide=False,rot=0,kind=0):
    q=null('SMD',(x,y,0),p,(0,0,rot))
    w,h,z=(4.3,2.34,1.65) if wide else (2.42,1.24,.89)
    block('Core',(0,0,z/2+.07),(w-.65,h,z),[m.ceramic,m.body,m.led][kind],q,.143)
    for k in [-1,1]:
        block('Solder',(k*w*.397,0,.003),(w*.37,h+.37,.078),m.metal,q,.045)
        block('Cap',(k*(w-.32)*.5,0,z/2+.08),(.36,h+.09,z+.07),m.metal,q,.07)
    if kind==1 and wide:type3('012',(0,0,z+.08),1.45,m.silk,q)

def route(p,way,m,w=.103,z=0):
    line('Routing',[(x,y,z) for x,y in way],w,m,p,False,1)
def socket(p,m,n=20):
    # 80 pins on 1.25 pitch. Align pads with each gull wing.
    for i in range(n):
        x=(i-(n-1)*.5)*1.25
        block("Pad",(x,-15.27,.02),(.71,2.67,.062),m.foil,p,.022)
        ex=x+(-1 if x<0 else 1)*4
        y=-17-((n-1)*.5-abs(i-(n-1)/2))*.67
        route(p,[(x,-16.55),(x,y),(ex,y-4),(ex,-27)],m.copper)
        collar("Via",.281,.138,.01,.074,m.foil,p,.01,12,(ex,-27,0))
    route(p,[(-13,-13),(13,-13),(13,13)],m.silk,.072)

def board(p,m):
    holes=[loop(1.96,48,x,y) for x,y in PINS]
    outline("FR-4",[path(128,78,4.45)]+holes,-1.72,-.09,m.barrel,p,.053)
    outline("Resist",[path(128,78,4.45)]+holes,-.09,0,m.mask,p,.016)
    for x,y in PINS:
        collar("Gold land",3.92,1.96,.0,.105,m.foil,p,.026,64,(x,y,0))
        collar("Keep out",4.48,4.36,0,.048,m.silk,p,0,64,(x,y,0))
    block("Thermal pad",(0,0,.025),(22.35,22.35,.064),m.foil,p,.034)
    for i in range(4):
        socket(null('Bus',T,p,(0,0,i*pi/2)),m)
    for i in range(7):
        for j in range(7):
            disk("Thermal via",(-9+3*i,-9+3*j,.066),.394,.016,m.copper,p,12)
    # Local bypass capacitors and resistor arrays
    for r in [0,pi]:
        q=null('Populated end',T,p,(0,0,r))
        for x in (-31.8,):
            for j in range(9):smd(x,j*3.44-13.75,q,m,j%4==0,0,1 if j in (0,2,3,4,5,7) else 0)
        for i in range(12):
            smd(-23+i*3.94,-31.95,q,m,i%3!=1,pi*.5,0 if i%3 else 1)
            x=-19+i*3.5
            route(q,[(x,-29.8),(x,-28.74),(x+.64,-28.1),(x+1.8,-28.1)],m.copper)
        for j in range(9):
            x=-52+j*1.16
            y=21.44+j*.716
            route(q,[(x,-8),(x,y-4),(x+4,y),(-20-j*.96,y),(-18-j*.96,y-2)],m.copper)
        for j in range(5):
            smd(29.5+j*4.14,-32.55,q,m,True,pi*.5,1 if j%2==0 else 0)
        for j in range(6):
            x=-36-j*2.97
            smd(x,-21.9,q,m,False,pi*.5,1)
        type3("C27",(-17.23,-36.48,.042),2.35,m.silk,q)
        type3("R14",(32,-36.55,.042),2.29,m.silk,q)
        # SO-16 with tinned leads
        z=null("Driver",(-47,-9,0),q)
        block("Driver",(0,0,1.12),(7.56,14.67,1.84),m.body,z,.28)
        for i in range(8):
            for d in [-1,1]:
                y=(i-3.5)*1.74
                block('Lead',(d*4.19,y,.85),(1.08,.661,.27),m.metal,z,.075)
                block('Lead',(d*4.73,y,.57),(.28,.661,.78),m.metal,z,.087)
                block('Anchor',(d*5.43,y,.156),(1.61,.678,.3),m.metal,z,.11)
        type3("8D26",(0,0,2.053),2.55,m.silk,z,(0,0,pi/2))
        disk('Dimple',(-2.36,-5.99,2.049),.66,.02,m.black,z,24)
        for j in range(6):
            smd(58,6.13+j*3.42,q,m,True,0,2 if not j else 0)
        for j in range(18):
            block("Edge pad",(-24.64+j*2.8,37.28,.063),(2,3.23,.121),m.foil,q,.052)
        for j in range(18):
            collar('Pilot',.57,.36,0,.112,m.foil,q,.01,16,(61.85,-25+j*1.68,0))
    type3("S – 200",(-40,-31.72,.036),4.07,m.silk,p)
    type3("REV 03",(40,31.72,.036),3.25,m.silk,p)
    disk('Pin 1',(-15.4,-15.42,.1),.74,.09,m.silk,p)


def package(q,m):
    block('Moulding',(0,0,1.8),(26,26,3.16),m.body,q,.59)
    block('Seam',(0,0,1.56),(26.1,26.1,.24),m.black,q,.096)
    disk('Index',(-10.45,-10.45,3.395),.683,.04,m.silk,q,32,.008)
    type3("IC – 1",(-9,2.42,3.407),4.95,m.silk,q,align='LEFT')
    type3("QFP  80",(-8.88,-2.27,3.406),2.73,m.case,q,align='LEFT')
    for i in range(22):
        block("Trace",(-8.69+i*.63,-5.89,3.409),(.38 if i%3 else .17,2,.01),m.case,q)
    for j in range(4):
        p=null("Lead frame",T,q,(0,0,j*pi/2))
        for i in range(20):
            x=(i-9.5)*1.25
            way=[(x,-12.91,1.56),(x,-13.908,1.56),(x,-14.55,.173),(x,-16.22,.173)]
            for v,w in zip(way,way[1:]):strut("Finger",v,w,.567,.215,m.metal,p,.062)

def screw(p,m):
    for x,y in PINS:
        q=null('M3',(x,y,0),p)
        disk("Shoulder",(0,0,-3.12),1.35,6.42,m.screw,q,32,.1)
        thread("M3",q,(0,0,-6),1.35,5.67,.5,m.screw,24)
        outline("Socket",[loop(2.98,48),loop(1.54,6)],.0,2.32,m.screw,q,.135)
        disk("Recess",(0,0,1.05),1.57,.138,m.black,q,24,.025)
        collar("Washer",3.37,1.6,-.44,0,m.satin,q,.069,48)
def make(a,scene):
    m=material()
    base=null("Exploded view",scale=.001)
    # Registration per layer. Chip underside sits on the board, the board
    # on the four standoffs and the washers on the annular copper lands.
    transforms=[]
    for k,model in enumerate((shell,board,screw,package)):
        if a.shot=='leads' and model!=package:continue
        z=[0,67,121,135][k]
        q=null("Layer "+str(k+1),(0,0,z),base)
        before=set(scene.objects)
        model(q,m)
        transforms.append([q,z,set(scene.objects)-before])
    sky("fff9f2",.42)
    soft("Key",(-.18,-.14,.29),T,(.24,.31),2.9,'fff9f3')
    soft("Wall",(.179,.253,.12),T,(.176,.067),4.33,'ffe2c0')
    soft("Strip R",(.226,-.12,.144),T,(.062,.197),1.82,'e2e9ff')
    soft("Grazing",(-.24,.235,.082),T,(.038,.43),1.15,'ffe7c5')
    az,el=rad(30),rad(23)
    c=V((0,0,.064))
    lens(c+V((sin(az)*cos(el),-cos(az)*cos(el),sin(el)))*.7,c)
    stage.C.data.type='ORTHO'
    stage.C.data.ortho_scale=.194
    if a.shot=='leads':
        # The first view is registered on the centre of the moulding in the
        # vertical stack. At the exit all twenty gull-wing leads are head-on.
        c=V((0,0,.1368))
        stage.C.data.ortho_scale=.0476
        def macro(t):
            u=s1(t); theta=az*(1-u)+rad(11)*sin(pi*u)**2
            lift=el+(rad(4.2)-el)*u+rad(10)*sin(pi*u)**2
            stage.C.location=c+V((sin(theta)*cos(lift),-cos(theta)*cos(lift),sin(lift)))*.7
            stage.C.rotation_quaternion=aim(stage.C.location,c)
        return macro
    def sample(t):
        for j,(o,z,items) in enumerate(transforms):
            o.location.z=z if t!=5 else [0,11.12,11.665,11.12][j]
            for piece in items:piece.hide_render=t not in (0,j+1,5)
    return sample
