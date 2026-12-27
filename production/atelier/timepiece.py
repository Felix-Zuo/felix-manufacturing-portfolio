"""A world-time desk clock. The hub is a cutaway ball race.
The coast, map pins and moving hands share the 416 mm face coordinates.
"""
from stage import *
import stage
from unit import brushed
import mapbox_earcut as ear
import numpy as np
import re
from xml.etree import ElementTree

def stamp(p,edge,word,coords,base,rise):
    points=np.array(coords,np.float64)
    count=len(points)
    indices=ear.triangulate_float64(points,np.array([len(points)],np.uint32))
    if len(indices)<3:return
    vv=[(x,y,z) for z in (base,base+rise) for x,y in points]
    ff=[]
    for i,j,k in np.int32(indices).reshape((-1,3)):
        ff+=[(int(i)+count,int(j)+count,int(k)+count),(int(k),int(j),int(i))]
    for i in range(count):
        j=(i+1)%count
        ff.append((i,j,j+count,i+count))
    return mesh(word,vv,ff,edge,parent=p)

def graticule(p,relief,wire,sea):
    paths=ElementTree.parse(Path(__file__).with_name('atlas.svg')).getroot()
    def pos(a):return ((a[0]-520)*.262,(245-a[1])*.262)
    for record in paths[1].get("d").split("M")[1:]:
        pts=np.array([int(i) for i in re.findall(r'-?\d+',record)])
        if 'H' in record:pts=np.append(pts,pts[1])
        line("Meridian",[(*pos(a),.034) for a in pts.reshape(-1,2)],.131,wire,p,False,1)
    for record in paths[0].get('d').split('M')[1:]:
        pts=np.array([int(i) for i in re.findall(r'-?\d+',record)]).reshape(-1,2)
        coords=np.cumsum(pts,axis=0)
        lake=tuple(coords[0])==(630,109)
        stamp(p,sea if lake else relief,"Inland sea" if lake else "Land",[pos(a) for a in coords],.467 if lake else .01,.017 if lake else .455)
    monogram=[
        [(9.5,1),(44,1),(39.1,9.5),(17.2,9.5),(15.9,14.5),(34.7,14.5),(29.8,23),(13.8,23),(10.3,37),(0,37)],
        [(48.9,1),(75,1),(73.08,8.5),(44.6,28.4),(68.3,28.4),(66.1,37),(27,37),(28.99,29.28),(57.6,9.5),(44,9.5)]]
    for points in monogram:stamp(p,wire,"FZ",[((x-37.5)*.479,101+(19-y)*.479) for x,y in points],.03,.78)

def make(a,scene):
    p=null('World time',scale=.001)
    ring=brushed("Case • silk",'988e82',.325,.151,3)
    steel=brushed("Polished bevel",'ddd8d0',.157,.092,5)
    nickel=brushed("Indexes",'cdc6b9',.225,.11,4)
    graphite=brushed("Flutes",'51483d',.32,.116,5)
    relief=brushed("Raised continents",'907d65',.327,.184,2)
    face=worn(mat("Oxide dial",'1c1a1b',.0,.639),5,.47,.60,.147,.000044)
    shader(face).inputs['IOR'].default_value=1.136
    black=mat("Engraving",'121212',.17,.326)
    abs=mat("Trim",'221e1b',.01,.495)
    shader(abs).inputs['IOR'].default_value=1.164
    lum=mat("Ceramic white",'ede4d2',.048,.28,.014)
    red=mat("Vermilion",'f04015',.079,.256,.052,coat=.36)
    brass=brushed("Counterweight",'c89050',.28,.13,4)
    # The thin diamond-cut lips turn the rectangular softboxes into arcs.
    turned('Body',[(187,-34),(193,-32),(199,-23),(199,8),(193,14),(189,14),
         (187,12.7),(184,11),(181,6),(180,-12),(176,-31)],ring,p,384)
    collar('Gasket',189.7,183.7,11.6,12.2,black,p,.19,384)
    collar('Rim',194.5,190.2,12.05,14.52,steel,p,.65,384)
    collar('Shoulder',189,187.65,12.25,13.86,graphite,p,.373,384)
    turned('Inner flank',[(185,2),(186.4,5),(186.7,11.5),(184.5,13),(181,13),
        (176.1,6),(176.1,1.38),(179,-1)],nickel,p,384)
    collar('Knife',178,175.5,5.2,6.2,steel,p,.28,384)
    disk('Dial',(0,0,-3),179,6,face,p,384,.3)
    collar('Scale',175.8,154.1,0,.71,abs,p,.254,384)
    collar('Minute path',154,153.5,0,1.04,nickel,p,.18,384)
    collar('Tension ring',175.7,174.6,.008,2.5,black,p,.41,384)
    for j in range(240):
        u=null('Index',T,p,(0,0,-j*tau/240))
        block("Grip",(0,198.58,-6),(1.8,2.6,26),graphite,u,.46)
        if j%4:
            block('Subdivision',(0,172.51,.756),(.374,2.95,.27),nickel,u)
        elif j%20:
            block("Tick",(0,170.65,.832),(1.014,6.2,.26),lum,u)
        else:
            block("Raised index",(0,165.86,2.916),(6.1,16.27,3.78),steel,u,.78)
            block("Inlay",(0,165.076,4.82),(3.76,12.84,.466),lum if j else red,u,.16)
            hh=j//20 or 12
            type3(str(hh),(142*sin(j*tau/240),142*cos(j*tau/240),.92),16.03 if j%60==0 else 13.42,lum,p,deep=.13)
    for j in range(11):
        r=176.95+j*.26
        collar("Brushing",r+.098,r,5.98,6.215,ring,p,.03,384)
    for k in range(8):
        angle=(k+.5)*tau/8
        u=null("Flat head",(181.8*sin(angle),181.8*cos(angle),13),p,(0,0,.32+angle))
        disk('Seat',T,3.06,1.05,black,u,32,.24)
        disk('Insert',(0,0,.438),2.61,1.36,nickel,u,32,.35)
        block('Slot',(0,0,1.12),(.82,4.81,.28),black,u,.065)
    graticule(p,relief,nickel,face)
    collar('Hub',18,11.7,.51,3.52,steel,p,.52,96)
    collar('Groove',12.8,9,.497,3.21,black,p,.21,96)
    collar('Bearing',9.6,4.8,.733,4,brass,p,.64,96)
    for k in range(13):
        a0=k*tau/13
        sphere('Ball',(11.2*cos(a0),11.2*sin(a0),3.35),1.66,nickel,p,16)
    disk("Axle",(0,0,3),5.21,6,steel,p,64,.32)
    base=set(scene.objects)
    # Three hands in a common plate, centred on x = -72, 0 and 72.
    for index,(x,reach,width) in enumerate([(-72,94.5,6.4),(0,138,4),(72,170,1.03)]):
        u=null("Staff",(x,0,13),p)
        if index==2:
            block("Sweep",(0,reach*.5-22,1),(width*2,reach+44,1.5),red,u,.36)
            collar('Counterpoise',6.1,3.0,.9,3.5,red,u,.21,32,loc=(0,-37,0))
            disk('Spindle',(0,0,1.82),5.98,4.5,red,u,48,.77)
            disk('Jewel',(0,0,4.42),2.88,1.1,nickel,u,40,.46)
            continue
        w=width
        pts=[(-w*.58,-18),(w*.58,-18),(w,28),(w*.64,reach-11),(0,reach),(-w*.64,reach-11),(-w,28)]
        stamp(u,graphite,'Back',pts,0,.49)
        stamp(u,steel,'Polish',[(x*.98,y) for x,y in pts],.5,.99)
        stamp(u,nickel,'Brushed half',[(0,-18),*pts[1:5]],1,1.11)
        strip=[(-w*.44,22),(w*.44,22),(w*.345,reach-16),(0,reach-10),(-w*.345,reach-16)]
        stamp(u,lum,'Lume',strip,1.18,1.88)
        disk("Balance",(0,0,.7),8.61 if not index else 6.88,3.66,steel,u,48,.52)
        disk("Axle",(0,0,2.41),5.61,.6,graphite,u,36,.28)
    pointers=set(scene.objects)-base
    sky('fffbf8',.118)
    lens((0,0,1.03),T,52)
    stage.C.rotation_quaternion=Q((1,0,0,0))
    stage.C.data.type='ORTHO'
    stage.C.data.ortho_scale=.416
    soft("Long strip",(-.315,.261,.52),T,(.186,.513),6.7,'ffefd6',roll=32)
    soft("Cool rim",(.34,.15,.268),T,(.315,.162),3.1,'eff0ff')
    soft('Silver',(-.081,-.31,.32),T,(.064,.336),4.67,'f8fbff',roll=44)
    soft('Knife',(.225,-.201,.58),T,(.023,.326),1.3,'fff1cd',roll=18)
    soft('Velvet',(-.12,.014,.65),T,(.172,.63),1.27,'fff6e8',roll=44)
    scene.view_settings.exposure=-1.01
    def sample(t):
        for ob in pointers:ob.hide_render=t==0
        for ob in base:
            if ob.type!='CAMERA':ob.hide_render=t==1
    return sample