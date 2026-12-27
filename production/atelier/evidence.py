"""In-world paper, instrument and screen components. No customer data."""
from stage import *
from shopfit import finish_set, bolt
from functools import cache
@cache
def stocks():
    from types import SimpleNamespace as Bag
    return Bag(sheet=worn(mat('Uncoated paper','f1ecdf',.02,.69),48,.53,.75,.032,.0003),
           board=worn(mat('Bakelite','904e34',.06,.43),64,.3,.55,.12,.0007),
           dark=mat('Carbon ink','232831',0,.76),
           red=mat('Marking dye','ad3820',0,.72),
           grid=mat('Rule','979088',0,.72),
           lead=mat('Graphite tip','2b292c',.1,.28),
           wood=mat('Sharpened cedar','c79d69',.03,.62))
def bar_code(parent,paper,ink,ratio=1,loc=T):
    o=null('Traveler ID',loc,parent,scale=ratio)
    rectplate('Stock',(0,0,.00001),(.089,.029),paper,o)
    rng=random.Random(125)
    x=-.039
    while x<.039:
        w=rng.choice((.00032,.00032,.00054,.0008,.0009,.00117))
        rectplate('Bar',(x+w/2,0,.000032),(w,.0163),ink,o)
        x+=w+rng.choice((.00037,.00055,.001,.00054))
    return o
def paper(parent,loc=T,angle=0):
    m=finish_set();u=stocks()
    q=null('Production notice',loc,parent,(0,0,angle))
    block('Binder',(0,0,.003),(.229,.345,.005),u.board,q,.002)
    for j in range(3):
        block('Sheet',(-.0006*j,-.0027*j,.0057+j*.00027),(.210,.297,.00025),u.sheet,q,.00006,(0,0,.007*(2-j)))
    block('Top sheet',(0,-.007,.00674),(.21,.297,.00029),u.sheet,q,.00005)
    o=null('Print',(0,-.007,.0069),q)
    def txt(t,x,y,s=5.1,c=u.dark,align='LEFT'):
        type3(t,(x/1000,y/1000,.00003),s/1000,c,o,align=align)
    def rule(x,y,w,h=.31,c=u.grid):
        rectplate('Keyline',(x/1000,y/1000,.000014),(w/1000,h/1000),c,o)
    txt('Manufacturing',-89,128,4.4);txt('C4    /    017',89,128,4.7,u.dark,'RIGHT')
    rule(0,119,178,.97,u.dark)
    txt('Production notice',-90,102,14.2)
    txt('A-17',88,102,10.1,u.red,'RIGHT')
    rule(0,88,178)
    for x,a,b in [(-89,'PART','Hub unit'),(-8,'QUANTITY','120 pcs'),(53,'DUE','16 APR')]:
        txt(a,x,78,4.5);txt(b,x,64,7.3)
    rule(0,53,178,.7,u.dark)
    txt('Material check',-89,39,8.)
    for i,(a,b,c) in enumerate([('Item','Required','Available'),('Outer seal    (+8 spare)','128','80'),('Inner ring','120','132'),('Encoder','120','124')]):
        y=23-i*15
        for x,s in zip((-89,5,52),(a,b,c)):txt(s,x,y,5.35,u.red if s=='80' else u.dark)
        rule(0,y-6.35,178)
    txt('Checked by',-89,-45);txt('Shift',13,-45)
    rule(-45,-64,87);rule(51,-64,78)
    rule(0,-82,178,.59,u.dark)
    txt('Material hold',-89,-101,8.4,u.red)
    txt('C4-017',-89,-118,5.3)
    bc=bar_code(o,u.sheet,u.dark,1,(.044,-.107,.00002))
    txt('C4   017    0416',43,-126,4.2,u.dark,'CENTER')
    # Spring clamp fastened outside printed area.
    block('Spring plate',(0,.149,.009),(.096,.034,.004),m.chrome,q,.0017)
    for d in (-1,1):
        bolt(q,(.038*d,.152,.0117),.003,T)
        rod('Hinge',(d*.028,.144,.018),(d*.046,.144,.018),.004,m.cast,q)
        block('Claw',(d*.045,.136,.012),(.009,.019,.01),m.coal,q,.002)
    line('Wire',[(-.039,.144,.018),(-.045,.129,.011),(-.039,.126,.010),(.04,.126,.010),(.045,.132,.014),(.041,.144,.018)],.0015,m.chrome,q,False)
    return q,bc
def pencil(parent,loc,angle=0):
    m=finish_set();u=stocks()
    o=null('Pencil',loc,parent,(pi/2,0,angle))
    disk('Lacquer',(0,0,0),.0046,.149,m.amber,o,6,.00023)
    disk('Ferrule',(0,0,-.079),.0047,.009,m.chrome,o,24,.00021)
    disk('Rubber',(0,0,-.0875),.00418,.0078,u.red,o,20,.0004)
    turned('Cedar',[(.00455,.0741),(.00081,.0884),(.00038,.0884),(.00038,.0741)],u.wood,o,18)
    disk('Lead',(0,0,.086),.00094,.0076,u.lead,o,24,.00012)
    type3('HB   2',(.00423,.001,-.024),.0026,m.ink,o,(0,pi/2,0))
def stand(parent):
    m=finish_set();u=stocks()
    import unit
    granite=worn(mat('Lapped granite','35383a',.14,.28),243,.22,.49,.154,.00048)
    p=null('Runout fixture',(.196,.022,0),parent,(0,0,rad(12)))
    for i in (-1,1):
        for j in (-1,1):disk('Pad',(.122*i,.105*j,.007),.017,.014,m.black,p)
    block('Surface plate',(0,0,.042),(.32,.26,.057),granite,p,.0054)
    block('Gauge plate',(.068,-.074,.088),(.092,.076,.035),m.cast,p,.0037)
    seat_z,hub_z=.0707,.07045
    face_z=seat_z+hub_z+.036
    tip_r,probe_drop=.00075,.1438
    dial_z=face_z+probe_drop+tip_r
    mount_z=dial_z+.042
    # All coordinates are local to the granite, never mixed with the fixture's origin.
    assert abs(dial_z-probe_drop-tip_r-face_z)<1.e-7 and mount_z+.019<.395
    disk('Post',(.068,-.074,.244),.012,.302,m.chrome,p,48,.0006)
    disk('Upright lock',(.068,-.074,mount_z-.001),.023,.037,m.steel,p,36,.003)
    rod('Upright bar',(.068,-.074,mount_z),(-.017,-.015,mount_z),.0086,m.chrome,p,24)
    disk('Thumb screw',(.069,-.1,mount_z-.001),.016,.029,m.coal,p,24,.002,face)
    # Probe contacts the wheel face between witness lines, clear of all studs.
    q=null('Master seat',(-.048,.012,seat_z),p)
    collar('Locating shoulder',.051,.036,0,.034,m.alu,q,.002)
    collar('Support',.04,.035,.03,.043,m.chrome,q,.001)
    part=unit.hub(q,(0,0,hub_z),rot=(0,0,rad(13)),quality=2)
    a=rad(-49)
    f=null('Gauge',(-.048+.043*cos(a),.012+.043*sin(a),dial_z),p,(pi/2,0,pi))
    rod('Dial probe',(0,-.1435,0),(0,-.085,0),.00255,m.chrome,f,20)
    sphere('Carbide tip',(0,-probe_drop,0),tip_r,m.cast,f,16)
    rod('Stem',(0,-.097,0),(0,-.038,0),.00635,m.cast,f,18)
    rod('Arm attach',(-.0198,-.05,dial_z),(-.0198,-.026,dial_z),.008,m.cast,p,20)
    rod('Back',(-.0198,-.05,dial_z),(-.0198,-.05,mount_z),.009,m.steel,p,20)
    rod('Bar end',(-.017,-.015,mount_z),(-.0198,-.05,mount_z),.013,m.steel,p,20)
    rod('Lock',(0,.045,0),(0,.069,0),.0036,m.chrome,f,18)
    disk('Bezel',(0,0,0),.045,.026,m.steel,f,96,.003)
    disk('Dial',(0,0,.014),.041,.004,u.sheet,f,96,.001)
    collar('Polish',.044,.040,.012,.018,m.chrome,f,.0006)
    for j in range(100):
        a=j*tau/100;d=.006 if j%5==0 else .003
        block('Graduation',((.038-d/2)*sin(a),(.038-d/2)*cos(a),.0162),(.00028,d,.00022),u.dark,f,0,(0,0,-a))
        if j%10==0:type3(str(j),(.027*sin(a),.027*cos(a),.01623),.0048,u.dark,f)
    type3('0.01 mm',(0,-.012,.01625),.004,u.dark,f)
    needle=null('Gauge sweep',(0,0,.0169),f)
    rod('Needle',(-.003122,-.009,0),(.0111,.032,0),.00063,u.red,needle)
    part.needle=needle
    disk('Pivot',(0,0,.017),.0023,.002,m.ink,f,18)
    return part


def handover():
    m=finish_set()
    rubber=worn(mat('ESD mat','475256',.07,.41),94,.26,.55,.15,.0008)
    p=null('Outgoing inspection',(1.76,1.526,0))
    for x in (-.441,.441):
        for y in (-.297,.297):
            block('Tube',(x,y,.459),(.046,.046,.79),m.steel,p,.006)
            disk('Adjuster',(x,y,.045),.019,.083,m.chrome,p)
            disk('Leveling foot',(x,y,.016),.037,.03,m.black,p,20,.003)
        block('Cross rail',(x,0,.17),(.05,.63,.064),m.steel,p,.005)
    block('Bin shelf',(0,0,.208),(.915,.578,.027),m.cast,p,.007)
    block('Rail',(0,-.29,.766),(.901,.068,.139),m.frame,p,.006)
    block('Apron',(0,.295,.789),(.913,.04,.067),m.side,p,.005)
    block('Desk top',(0,0,.852),(.99,.70,.056),m.side,p,.007)
    block('Safety edge',(0,0,.883),(.993,.708,.016),m.amber,p,.005)
    block('Bench mat',(0,0,.896),(.98,.696,.012),rubber,p,.003)
    top=null('Work surface',(0,0,.902),p)
    q,bc=paper(top,(-.118,.037,0),pi+rad(6))
    stand(top)
    pencil(top,(-.271,.045,.0048),rad(-13))
    for i in range(2):
        block('Gauge case',(-.184+i*.213,-.235,.029),(.186,.10,.057),m.coal,top,.008)
        block('Lip',(-.184+i*.213,-.235,.051),(.186,.102,.004),m.steel,top,.001)
        block('Adhesive tape',(-.184+i*.213,-.235,.058),(.123,.055,.001),m.side,top)
        type3(['06    /    MASTER','07    /    LIMIT'][i],(-.184+i*.213,-.235,.05858),.011,m.ink,top,(0,0,pi))
    return q,bc
