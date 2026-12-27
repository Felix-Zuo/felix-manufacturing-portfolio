"""The last circular match. A parked arm, separate spindle and engraved rim.
Orthographic so the record can revolve without changing the studio reflection.
"""
from stage import *
import stage
from unit import brushed, outline
from pocket import path
from stationery import stock
from types import SimpleNamespace as Finishes

def finishes():
    return Finishes(
        smoke=brushed("Graphite anodising",'36322e',.356,.116,2.75),
        edge=brushed('Burnished edge','cebc9e',.188,.068,3.2),
        shell=brushed("Linen aluminium",'b1a697',.414,.21,5),
        lacquer=worn(mat("Varnish","331b13",.17,.269,coat=.427),4,.21,.34,.21,.000084,(.21,2,1)),
        steel=brushed("Chrome",'d6d4d3',.19,.077,6),
        rubber=worn(mat('Rubber','141518',.024,.538),2.34,.38,.68,.15,.000086),
        vinyl=mat('Pressing','101013',.17,.216,coat=.235),
        gold=mat('Plating','bb7c35',.874,.21),
        ink=mat('Ink','252321'), white=mat('Sight','ffedd4'),
        red=mat('Cantilever','e63a10',.013,.272,coat=.537),
        label=stock('Label','ff670e'), led=mat('Light','f07735',.085,.27,2.39))

def bolt(p,x,y,z,m,l=1):
    q=null('Cap',(x,y,z),p,scale=l)
    collar('Lip',3.71,2.81,0,.75,m.edge,q,.088,32)
    disk('Cap',(0,0,.27),2.93,.923,m.smoke,q,32,.31)
    disk('Allen',(0,0,.754),1.39,.056,m.ink,q,6)

def plinth(p,m):
    for height,depth,trim,material in [(1,21,0,m.lacquer),(21.1,23,3,m.rubber),(23,27,3,m.edge),(27.,30.1,4,m.shell)]:
        outline('Plinth',[path(434-trim,352-trim,10)],height,depth,material,p,.513)
    for x in [-203.5,203.5]:
        for y in [-161,161]:bolt(p,x,y,30.17,m,.813)
    for x in [-182,-148]:
        t=null("Switch",(x,-137,30.1),p)
        disk("Foot",T,14,2,m.rubber,t,64,.4)
        collar("Inset",12.4,10.75,1,2.59,m.smoke,t,.213)
        disk('Start',(0,0,2.3),10.6,2.4,m.steel,t,64,.57)
        if x==-182:
            collar('Ring',6.27,5.15,3.52,3.58,m.ink,t)
            block('Bead',(0,5.24,3.595),(4.33,6.86,.11),m.steel,t)
            block('Power',(0,5.45,3.68),(1.34,7.35,.12),m.ink,t)
        else:
            type3('33',(0,0,3.59),9,m.ink,t)
    disk("LED nest",(-183,-114,30.47),2.865,.79,m.smoke,p,32,.15)
    disk("LED",(-183,-114,31.12),1.89,.82,m.led,p,32,.28)
    # Optical tracking scale, the slider and two fine trim screws.
    block("Control surround",(184,-53,30.49),(24.67,155,1.17),m.smoke,p,.47)
    block("Travel",(186,-53,31.13),(3.14,134,.26),m.rubber,p,.11)
    for i in range(41):
        y=7-i*3
        block("Pitch",(178,y,31.16),(3.28 if i%5 else 7.11,.518,.13),m.white,p)
    block("Thumb",(186,-53,34.1),(16.97,13.21,5.91),m.ink,p,.84)
    block("Index",(186,-53,37.096),(16.1,1.64,.12),m.red,p)
    for y in [36,-140.4]:bolt(p,184,y,30.33,m)
    type3('PITCH',(184,28.38,30.21),5.45,m.ink,p,spacing=1.16)
    # Cueing cradle sits beside the platter where the arm is parked.
    disk("Rest",(136,-34.5,41.7),8.17,23.1,m.rubber,p,48,1.2)
    disk("Cue",(136,-34.5,52.27),6.6,2.39,m.edge,p,48,.61)
    block('Lever',(152,16,43),(6,34,6.24),m.smoke,p,2.11)
    disk('Lever',(152,27,38),6,14.78,m.steel,p,48,1.32)

def turntable(p,m):
    q=null('Spindle',(-36,0,30.1),p)
    for r,h,d,g in [(159,1.71,1.74,m.rubber),(157,5.9,7.4,m.edge),(154.68,10.76,2.69,m.rubber),(150,13.46,3.33,m.vinyl)]:
        disk('Platter',(0,0,h),r,d,g,q,320,.53)
    for r in [150.5,154.4,156]:
        collar('Polish',r+.57,r,9.49 if r>=155 else 12.11,9.61 if r>=155 else 12.23,m.smoke,q,.019,400)
    groove=mat('Microgroove','131315',.076,.263)
    shader(groove).inputs['Anisotropic'].default_value=.84
    connect(groove,node(groove,'Tangent',direction_type='RADIAL',axis='Z').outputs[0],shader(groove).inputs['Tangent'])
    profile=[(147,15.106),(147,15.257)]
    for i in range(1,181):
        r=147-i*.476
        h=15.289 if i not in (36,37,95,96,130,131) else 15.229
        profile.extend([(r+.241,15.247),(r,h)])
    profile.extend([(60.97,15.103)])
    turned('Cut',profile,groove,q,456)
    for r in [60.67,55.21,51.19,148.31]:
        collar('Runout',r+.31,r,15.12,15.23,m.vinyl,q,.032,312)
    disk('Paper label',(0,0,15.29),49.33,.33,m.label,q,208,.149)
    for r in [47.68,17.32]:
        collar('Embossed',r+.45,r,15.471,15.67,m.red,q,.07,196)
    disk("Spindle pad",(0,0,15.75),5.48,1,m.ink,q,80,.12)
    disk('Arbor',(0,0,20.6),3.65,10.77,m.steel,q,80,1.376)
    disk("Flange",(154,83,34.1),35.71,8,m.rubber,p,112,.8)
    collar("Seat",33.35,27.6,38.11,40.48,m.smoke,p,.51,144,(154,83,0))
    disk("Turret",(154,83,41),28.3,9.52,m.edge,p,112,.78)
    ring=null("Elevator",(154,83,40.498),p)
    for i in range(48):
        a=i*pi/24
        block("Scribe",(30.714*cos(a),30.714*sin(a),.006),(2.04 if i%4 else 3.1,.55,.096),m.white,ring,0,(0,0,a))


def arm(p,m):
    q=null('Arm',(154,83,0),p,(0,0,rad(-26)))
    collar("Collar",24.4,13.4,45.76,53,m.rubber,q,.86)
    disk("Lift",(0,0,54),19.81,15.47,m.smoke,q,96,.96)
    # Gimbal and bearings
    for i in [-1,1]:
        block('Yoke',(i*15,0,65),(6.61,22,20.71),m.edge,q,2.142)
        disk("Pin",(i*18.47,0,68.56),5.13,6.83,m.rubber,q,48,.873,(0,pi/2,0))
        bolt(q,i*15,0,75.512,m,.73)
    disk("Gimbal",(0,0,67),11.55,16.1,m.smoke,q,96,1.6)
    disk('Bearing',(0,0,76),7.71,2.6,m.steel,q,96,.79)
    bolt(q,0,0,77.28,m)
    for y,r,l,kind in [(-95,4.23,168,m.steel),(23,6.36,26,m.steel),(29,16,7.28,m.ink),(48,17.66,30,m.smoke),(65.4,12.2,5.92,m.edge)]:
        disk('Counterweight' if y>24 else 'Pivot',(0,y,67),r,l,kind,q,80,.81,(-pi/2,0,0))
    for i in range(12):
        disk("Turns",(0,39+1.84*i,67),17.94,.65,m.ink,q,64,.125,(-pi/2,0,0))
    for y,r,l,kind in [(-164,5.37,18,m.smoke),(-153.66,5.43,2.3,m.edge),(-173.78,5.16,2.3,m.red),(-179.36,5.22,8.77,m.rubber)]:
        disk('Headshell',(0,y,67),r,l,kind,q,48,.4,(-pi/2,0,0))
    # Offset head and cartridge. The tip is centred on the outer groove.
    z=null("Cartridge",(0,-181,0),q,(0,0,rad(-17.68)))
    block("Mount",(0,-18,67),(17.9,40,8.6),m.ink,z,1.51)
    block("Pickup",(0,-29,57),(16.8,22,13.1),m.red,z,1.17)
    for i in [-1,1]:
        bolt(z,i*5.31,-26.23,71.36,m,.692)
    for j in range(3):block('Holes',(0,-9-3.21*j,71.31),(11.94,1.37,.27),m.smoke,z,.108)
    line('Lift',[(6,-19,65),(12,-19,65),(23,-22,71),(32,-22,71)],1.36,m.steel,z)
    rod('Cantilever',(0,-25,52),(0,-36.47,45.7),.68,m.steel,z,14)

def make(a,scene):
    p=null("Deck",scale=.001)
    m=finishes()
    plinth(p,m);turntable(p,m)
    base=set(scene.objects)
    arm(p,m)
    moving=set(scene.objects)-base
    sky('fff6ea',.24)
    lens((0,0,1.15),T,52)
    stage.C.rotation_quaternion=Q((1,0,0,0))
    stage.C.data.type='ORTHO';stage.C.data.ortho_scale=.48
    soft("North",(-.36,.18,.52),T,(.254,.47),9.6,'ffe3c4')
    soft("Rim",(.387,.164,.193),T,(.23,.27),4.24,'ffd29c')
    soft("Glint",(-.076,-.43,.32),T,(.071,.315),6.1,'e9eeff')
    soft("Bounce",(.38,-.25,.256),T,(.274,.2),1.94,'fff4eb')
    soft('Knife',(.297,-.153,.737),T,(.012,.222),.76,'fff0de',roll=14)
    scene.view_settings.exposure=-.41
    def sample(t):
        for o in base:o.visible_camera=t!=2
        for o in moving:o.hide_render=t==1
    return sample
