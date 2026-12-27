"""Steel frame, clerestories, access and service runs."""
from stage import *
from shopfit import finish_set,bolt,gantry,lamp
from functools import cache
def floorcoat():
    p=worn(mat('Ground epoxy','969b99',.125,.31,coat=.16),.915,.183,.55,.105,.0021)
    q=tex(p)
    n=node(p,'TexNoise',q)
    n.inputs['Scale'].default_value=22;n.inputs['Detail'].default_value=4.
    f=node(p,'TexNoise',q);f.inputs['Scale'].default_value=.7
    t=op(p,'ADD',op(p,'MULTIPLY',.75,f.outputs[0]),op(p,'MULTIPLY',.25,n.outputs[0]))
    connect(p,lerp(p,t,'656865','bcbeb6'),shader(p).inputs['Base Color'])
    return p
def sky_panel(color='83a6c2'):
    m=mat('Sky • high clouds','2a3036',0,.82,1.1)
    q=tex(m)
    warped=node(m,'VectorMath',q,(.021,.021,.106),operation='MULTIPLY').outputs[0]
    cloud=node(m,'TexNoise',warped);cloud.inputs['Scale'].default_value=2.45
    f=node(m,'ValToRGB',cloud.outputs[0])
    for e,r,col in zip(f.color_ramp.elements,[.38,.652],[color,'fffaf4']):
        e.position=r;e.color=rgba(col)
    connect(m,f.outputs[0],shader(m).inputs['Emission Color'])
    shader(m).inputs['Emission Strength'].default_value=2.32
    return m
def shell():
    m=finish_set()
    white=mat('Ceiling coat','dadad4',.22,.52)
    plaster=worn(mat('Porcelain wall','deded8',.025,.7),6,.51,.78,.084,.0005)
    web=mat('Structural steel','8a9093',.42,.393)
    trim=mat('Shadow line','4c5152',.49,.396)
    joint=mat('Sealant','595d59',.01,.57)
    paint=mat('Traffic stripe','edbb47',.14,.37,coat=.2)
    clear=glass('Low iron','dde8eb',.154,.071)
    floor=floorcoat()
    block('Bay floor',(10,4,-.12),(60,38,.24),floor)
    for x in range(-12,39,6):block('Joint',(x,4,.00016),(.013,37,.00024),joint)
    for y in [-7,-1.84,4.17,10,16]:block('Joint',(9.9,y,.00032),(58,.012,.00030),joint)
    for y in (2.76,5.66):
        for x,w in [(-13.9,9.2),(11.85,39.2),(35,4)]:
            block('Fork lane',(x,y,.00076),(w,.075,.00096),paint)
    for x in [i*2.4-14 for i in range(20)]:block('Center mark',(x,4.208,.00093),(1.08,.042,.00091),m.enamel)
    for x in (-8.62,12.76,27.1):
        for i in range(8):block('Crosswalk',(x,2.984+.354*i,.00129),(1.43,.172,.00134),m.enamel)
    for i in range(7):
        for y in (.21,2.244):
            for d in [-1,1]:
                if y<.3 and d==-1:continue
                block('Service mark',(i*3.6+1.491*d,y,.00176),(.391,.061,.00125),m.enamel)
                block('Service mark',(i*3.6+1.652*d,y+(.144 if y<.3 else -.144),.00179),(.062,.306,.00127),m.enamel)
    for y in (-14.6,20.77):
        block('Knee wall',(9.99,y,.972),(59,.36,1.944),plaster)
        block('Parapet',(9.99,y,9.55),(59,.39,1.19),plaster)
        block('Silicone rail',(10,y,2.003),(59,.447,.147),trim)
        for z in [3.79,5.54,7.29,8.981]:block('Horizontal mullion',(9.99,y,z),(59,.182,.082),web,None,.004)
        for i in range(39):block('Glazing bar',(-18+i*1.5,y,5.5),(.087,.208,7.0),trim,None,.006)
        rectplate('Clerestory',(10,y,5.493),(58,7.04),clear,rot=face)
    for x in (-18,38.5):
        block('End wall',(x,3.2,2.95),(.33,35.29,5.9),plaster)
        for y in range(-14,21):
            block('Stud',(x,y,7.8),(.23,.067,4.31),web)
            block('Cladding seam',(x-.17,y,3.984),(.025,.034,3.81),m.side)
        rectplate('Daylight band',(x,3,7.97),(34.78,4.24),clear,rot=(pi/2,0,pi/2))
        for z in (6.02,7.98,9.99):block('Header',(x,3.28,z),(.48,35.43,.216),trim)
        if x>0:
            for y in [-9,4.21,16.11]:
                block('Bay reveal',(x-.243,y,2.69),(.218,5.492,5.4),m.coal)
                block('Closed insulated door',(x-.37,y,2.51),(.142,5.1,5.013),web)
                for j in range(10):block('Panel',(x-.449,y,.23+.508*j),(.037,5,.487),m.alu,None,.016)
                type3('BAY   /   0'+str(1+[-9,4.21,16.11].index(y)),(x-.539,y,3.984),.51,m.ink,None,(pi/2,0,-pi/2))
                for j in range(5):block('Sight glass',(x-.469,y+(j-2)*.93,2.24),(.049,.733,.29),m.frame,None,.022)
                for s in [-1,1]:
                    for iy in range(3):disk('Bollard sleeve',(x-1.17,y+2.78*s,.21+iy*.399),.112,.4,m.amber if iy!=1 else m.ink,None,20)
    # Continuous closed roof deck. Deep triangular lattice girders.
    block('Roof deck',(10,3.11,10.14),(62,36.7,.275),white)
    for y in [i*.364-14.5 for i in range(98)]:block('Ribbed underside',(9.9,y,9.981),(59,.148,.091),white)
    for y in [-14.17,-10.04,-5.95,-1.97,2.06,6.21,10.21,14.2,18.3]:
        block('Longitudinal',(10,y,9.647),(58,.173,.526),web)
    with Kit('Cross truss') as truss:
        for z in (8.255,9.687):
            for x in [-.137,.137]:block('C-chord',(x,3.10,z),(.092,35.07,.167),web)
        for j in range(22):
            y=-14.29+j*1.575
            a=(0,y,8.25+1.43*(j%2));b=(0,y+1.575,8.25+1.43*(1-j%2))
            strut('Diagonal',a,b,.12,.132,web)
            if j%2==0:strut('Tie',a,(0,y,9.67),.087,.086,web)
    with Kit('Stanchion') as pier:
        block('Web',(0,0,4.03),(.078,.532,8.06),web)
        for d in [-1,1]:
            block('Flange',(0,.252*d,4.03),(.433,.039,8.06),web,None,.004)
            block('Foot guard',(0,.265*d,.69),(.428,.084,1.29),paint,None,.016)
            block('Kick',(0,.294*d,.196),(.448,.066,.197),m.ink)
            for x in (-.134,.134):
                for z in (2.15,5.655):disk('Gusset bolt',(x,.274*d,z),.031,.058,trim,None,6,0,face)
        block('Bearing plate',(0,0,8.101),(.56,.674,.147),web)
        block('Base',(0,0,.093),(.616,.764,.182),m.cast,None,.027)
        block('Shroud',(0,0,.674),(.388,.511,1.264),m.amber,None,.026)
    for x in (-16,-9,-2,5,12,19,26,33,38):
        truss.at((x,0,0))
        for y in [-14.09,-5.61,12.44,20.36]:pier.at((x,y,0))

    red=mat('Fire main','a94332',.4,.35)
    blue=mat('Air ring','6d8990',.36,.34)
    for y,z,r,c in [(-4.2,6.32,.324,m.alu),(-4.92,6.44,.137,red),(-3.62,6.23,.115,blue),(10.56,6.54,.362,m.side),(9.82,6.57,.126,red),(15.46,7.23,.319,m.alu),(1.66,7.89,.064,red)]:
        rod('Main',(-17,y,z),(38,y,z),r,c,None,32)
        for x in range(-16,38,3):
            disk('Band',(x,y,z),r+.019,.061,m.cast,None,24,0,side)
            if x%2==0:
                for d in [-1,1]:rod('Hanger',(x,y+(r+.029)*d,z-.019),(x,y+(r+.029)*d,9.86),.016,trim,None,8)
                block('Yoke',(x,y,z-r-.034),(.117,r*2+.165,.068),trim)
    for y in [-3.84,11.06]:
        for dy in (-.225,.225):block('Cable ladder',(10,y+dy,5.643),(56,.066,.167),trim)
        for j in range(66):block('Cable rung',(-14+j*.768,y,5.57),(.079,.5,.055),web)
        block('Flex trunk',(10,y,5.665),(55,.36,.116),m.coal,None,.018)
    for x in (.07,3.67,7.27,10.87,14.47,18.07,21.67):
        rod('Riser',(x,-3.91,3.91),(x,-3.91,6.23),.109,m.alu)
        disk('Damper',(x,-3.91,5.14),.158,.22,m.cast,None,24)
        rod('Branch',(x,-4.18,6.23),(x,-3.7,6.23),.139,m.cast)
    with Kit('Linear luminaire') as batten:
        for x in [-1.872,1.872]:rod('Tie',(x,0,.11),(x,0,2.46),.011,web)
        block('LED driver',(0,0,.106),(4.83,.253,.16),m.frame,None,.018)
        for y in (-.062,.062):block('Light • diffuser',(0,y,.016),(4.77,.098,.055),m.tube,None,.016)
    for y in [-9.79,-1.09,3.998,8.142,15.72]:
        for x in range(-14,38,6):batten.at((x,y,7.238))
    return floor

def outside():
    m=finish_set()
    distant=mat('Outside silo','bec6c8',.17,.64,glow=.31)
    window=mat('Glass wind','6c7a80',.26,.135,glow=.25)
    clouds=sky_panel()
    for loc,rot in [((79,0,17),(pi/2,0,pi/2)),((0,70,17),face),((0,-67,17),face)]:
        o=rectplate('Light • sky',loc,(199,55),clouds,rot=rot)
        o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
    for i in range(6):
        x=-25+12.8*i;y=-33+(i%3)*4.8;h=7.27+(i%4)*2.67
        block('Plant',(x,y,h/2),(11,7,h),distant)
        for j in range(3):
            block('Window',(x,y+3.51,h-1.5-2.35*j),(10.24,.023,1.09),window)
        block('Cap',(x,y,h+.086),(11.21,7.19,.18),m.frame)
        block('HVAC',(x+2,y,h+.56),(3.71,2.72,1.19),m.side)
        # Roof returns, louvres and housings on the facing bays.
        for a in range(7):
            block('Louvre',(x+2,y+1.38,h+.34+a*.095),(3.15,.085,.045),m.alu)
        for j in range(2):
            hx=x-3.08+1.47*j
            z=h+1.7+.6*(i%3)
            rod('Extract',(hx,y,h),(hx,y,z),.26,m.alu)
            disk('Cowl',(hx,y,z),.46,.29,m.frame,None,24,.046)
        for ix in range(9):
            block('Window mullion',(x-4+ix,y+3.546,h-3.46),(.076,.089,6.98),distant)
    for j in range(3):
        x=54+3.36*j
        disk('Tank',(x,12,7),1.32,14,distant,None,32,.23)
        for z in (3.2,8.9,13.1):disk('Band',(x,12,z),1.34,.19,m.alu,None,32)
    for i in range(4):
        block('Warehouse',(-15+14*i,38,5.44),(11.5,9.61,10.88),distant)
def illumination(s):
    s.view_settings.look='AgX - High Contrast'
    s.view_settings.exposure=-1.109
    sky('c9deff',.56)
    sun((-6,17,6.12),20.1,.50,'ffe5ba')
    for x in [-7.2,9.5,26]:
        soft('Window daylight',(x,19.8,5.8),(x-2,0,1.07),(15.2,6.3),2570,'e5efff')
        soft('Window reflection',(x,-13.73,6.05),(x,1,1.07),(15.2,6.65),2520,'e3edff')
        for y in (-1.18,5.18,15.23):
            soft('High bay',(x,y,7.16),(x+.16,y+.04,0),(14,.51),434,'fff8ec')
    soft('Arch',(-3.56,4.11,4.31),(1,0,1.5),(4.36,2.31),393,'e0efff')
    soft('Edge',(.17,-2,4.31),(-1.16,.3,1.5),(3.61,1.03),341,'fff1d9')


def handling():
    m=finish_set()
    with Kit('Carrier') as tray:
        block('Stacking tray',(0,0,.064),(.554,.363,.127),m.frame,None,.012)
        block('Top rim',(0,0,.131),(.571,.379,.023),m.steel,None,.009)
        for d in (-1,1):
            block('Pocket',(0,.184*d,.092),(.191,.011,.048),m.black,None,.004)
            for j in [-.246,-.224,-.184,-.125,.125,.184,.224,.246]:
                block('Web',(j,.182*d,.074),(.007,.013,.104),m.steel)
            for k in [-.129,-.091,.095,.128]:block('Rib',(.276*d,k,.069),(.018,.008,.113),m.steel)
        block('Ticket',(.159,.192,.078),(.105,.002,.061),m.enamel)
    with Kit('Pallet loads') as cargo:
        for z in range(4):
            for x in [-.294,.294]:
                for y in [-.194,.194]:tray.at((x,y,z*.144))
    with Kit('Line-side tool trolley') as cart:
        for d in (-1,1):
            for k in (-1,1):
                x,y=d*.338,k*.191
                disk('Tire',(x,y,.066),.064,.045,m.ink,None,20,.003,face)
                disk('Hubcap',(x,y,.066),.032,.052,m.alu,None,16,0,face)
                block('Fork',(x,y,.125),(.036,.044,.105),m.steel)
        block('Cabinet',(0,0,.52),(.827,.542,.685),m.frame,None,.019)
        block('Edge',(0,0,.899),(.852,.573,.068),m.coal,None,.014)
        block('Rubber mat',(0,0,.941),(.775,.489,.021),m.black,None,.006)
        for j in range(5):
            z=.271+j*.125
            block('Drawer',(0,.275,z),(.748,.026,.115),m.steel,None,.006)
            block('Handle',(0,.301,z+.029),(.712,.043,.021),m.alu,None,.006)
            block('Number',(-.261,.299,z-.024),(.169,.018,.055),m.enamel)
        for i in [-.137,.137]:rod('Push bar',(.394,i,.749),(.498,i,.873),.015,m.chrome)
        rod('Handle',(.497,.167,.874),(.497,-.167,.874),.018,m.black)
        for y in (-.137,.137):
            for x in [-.249,-.082,.082,.249]:
                collar('Insert',.066,.029,.943,1.006,m.chrome,None,.003,28,(x,y,0))
                collar('Boss',.051,.028,1.,1.027,m.cast,None,.002,24,(x,y,0))
    for i,k in enumerate([2,4]):
        cart.at((k*3.6+1.21,1.275,0),rot=(0,0,rad(3-i*5)))
    for x in [4.37,12.43,18.54]:cart.at((x,7.023,0),(0,0,pi))
    with Kit('Material racking') as rack:
        for x in [-2.67,-1.34,0,1.34,2.67]:
            for y in [-.49,.49]:
                block('Rack standard',(x,y,1.874),(.086,.089,3.748),m.frame)
                block('Foot',(x,y,.321),(.129,.13,.642),m.amber)
            for j in range(4):
                rod('Diagonal',(x,.454,.226+j*.833),(x,-.456,.853+j*.833),.018,m.alu,None,8)
        for j in range(4):
            for d in (-1,1):block('Beam',(0,d*.483,.269+j*.843),(5.44,.121,.115),m.accent)
            block('Shelf',(0,0,.329+j*.843),(5.34,.944,.033),m.side)
            for k in range(4):
                if j<2 or (k*3+j)%5<3:
                    for z in range(3):
                        block('Bin',((k-1.5)*1.34,0,.443+j*.843+.179*z),(1.157,.771,.159),m.steel if k%2 else m.frame,b=.01)
                        for d in [-1,1]:
                            block('Rib',((k-1.5)*1.34,.388*d,.503+j*.843+.179*z),(1.153,.032,.033),m.cast)
                            block('Tag',((k-1.5)*1.34+.271,.388*d,.427+j*.843+.179*z),(.21,.016,.071),m.enamel)
    for x,y in [(-6.84,-3.12),(29.66,-1.68),(29.66,8.815)]:
        rack.at((x,y,0))
    # Autonomous under-run trolley with a dedicated pallet following the marked travel lane.
    p=null('Transfer vehicle')
    for z,l,w,h,c in [(.139,1.49,.952,.167,m.ink),(.247,1.537,.983,.129,m.amber),(.348,1.489,.94,.102,m.frame),(.419,1.342,.91,.083,m.alu)]:
        block('Chassis',(0,0,z),(l,w,h),c,p,.04)
    for d in (-1,1):
        for x in (-.42,.42):
            disk('Drive',(x,.4*d,.123),.122,.128,m.ink,p,28,.017,face)
            disk('Wheel cap',(x,.47*d,.123),.058,.024,m.cast,p,28,.002,face)
        block('Running light',(-.762,d*.291,.199),(.044,.207,.037),m.tube,p,.007)
        block('Laser sensor',(-.744,d*.435,.296),(.117,.157,.134),m.black,p,.018)
        disk('Emergency stop',(.596,d*.452,.42),.045,.039,m.red,p,20,.005)
    block('Range finder',(-.778,0,.206),(.038,.244,.107),m.black,p,.01)
    block('Status',(-.798,0,.199),(.006,.156,.018),m.on,p,.003)
    cargo.at((0,0,.466),parent=p)
    return p

def services():
    m=finish_set()
    for i,x in enumerate([-.14,3.46,7.06,10.66,14.26,17.86,21.46]):
        root=null('Local hydraulics',(x-1.35,-1.05,0))
        block('Chiller',(-.234,.019,1.024),(.327,1.016,1.793),m.side,root,.021)
        block('Base',(-.228,0,.173),(.37,1.076,.276),m.frame,root,.019)
        for j in range(16):block('Vent',(-.407,-.119,.486+j*.041),(.022,.569,.027),m.steel,root,.003)
        block('Label plate',(-.414,.176,1.532),(.023,.264,.248),m.ink,root,.005)
        for j in range(5):block('Rating',(-.427,.177,1.594-j*.031),(.007,.196,.006),m.side,root)
        for j in range(3):
            y=.341-j*.229
            line('Hydraulic feed',[(-.266,y,1.924),(-.295,y,2.04),(-.199,y,2.232),(.078,y,2.253)],.022 if j else .034,m.ink,root)
            disk('Coupling',(-.256,y,1.941),.046,.058,m.chrome,root,8)
        # The flexible bundles land inside glands at both ends, including
        # from the much lower grazing angle of the stack-light close-up.
        block('Local isolator',(.47,-.906,2.899),(.334,.391,.214),m.frame,root,.013)
        block('Junction cover',(.47,-.906,3.009),(.349,.406,.025),m.cast,root,.009)
        block('Cable return',(.501,-2.53,5.61),(.219,.659,.119),m.steel,root,.006)
        for j in [0,1]:
            a=j*.077
            disk('Gland',(.42+a,-.882,3.031),.033,.072,m.chrome,root,8)
            line('Power',[(.42+a,-.882,3.024),(.42+a,-.882,3.148),(.45+a,-1.044,3.266),(.47+a,-1.708,3.577),(.47+a,-2.311,4.047),(.47+a,-2.311,5.612)],.023,m.black,root)
    for y,d in [(4.21,0),(-9,1),(16.11,2)]:
        type3('0'+str(d+1),(38.24,y+4.23,4.23),2.08,m.steel,None,(pi/2,0,-pi/2))
        block('Header',(37.77,y,5.511),(.236,5.64,.284),m.ink)
        for ix in (-1.73,1.73):block('Exit light',(37.587,y+ix,5.466),(.147,.834,.138),m.tube)
    for x in [6.17,19.88]:
        block('Sign',(x,4.188,5.442),(.166,2.91,.836),m.frame,None,.036)
        for y in [3.,5.36]:rod('Anchor',(x,y,5.72),(x,y,9.918),.022,m.alu)
        type3('C4     /     01' if x<12 else 'C4     /     02',(x-.088,4.12,5.467),.418,m.enamel,None,(pi/2,0,-pi/2))
        block('Flag',(x-.085,5.422,5.442),(.036,.228,.821),m.amber)
