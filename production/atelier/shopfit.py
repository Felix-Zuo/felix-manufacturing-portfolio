"""Modular CNC cell in metres. Machine faces local -Y, transfer in X, service in +Y."""
from stage import *
from types import SimpleNamespace
from functools import cache
@cache
def finish_set():
    return SimpleNamespace(
        enamel=worn(mat('Oyster lacquer','dfdfdb',.16,.29,coat=.24),77,.29,.415,.085,.00019),
        side=mat('Service door','b1b6b5',.3,.355,coat=.14),
        accent=mat('Anodized orange','d47928',.27,.31,coat=.27),
        amber=mat('Signal yellow','ffb416',.1,.33,coat=.17),
        frame=worn(mat('Graphite lacquer','373d40',.44,.34),121,.266,.47,.22,.00018),
        coal=worn(mat('Bed','292c2f',.32,.49),49,.29,.55,.32,.00055),
        graphite=mat('Screen seal','181b20',.11,.32),
        black=mat('Black polyurethane','13161b',.13,.39),
        chrome=worn(mat('Satin shaft','d6dadc',.945,.212),106,.13,.29,.05,.00009,(.34,1,1.3)),
        cast=worn(mat('Cast iron','737677',.79,.347),19,.194,.501,.23,.00041),
        alu=mat('Rail aluminium','aeb5b7',.77,.3),
        red=mat('Push stop','bf291d',.12,.245,coat=.32),
        green=mat('Reset','307c63',.22,.229,coat=.3),
        on=mat('Light • enabled','45faad',.03,.2,3.4),
        warning=mat('Light • held','ff8e23',.05,.2,4.1),
        tube=mat('Light • linear','edf4ff',.05,.19,7.8),
        smoke=glass('anti-spatter','344755',.105,.23),
        steel=mat('Insulated rail','505255',.66,.3),
        glow=mat('Light • work','fff6d6',.08,.42,4.5),
        ink=mat('Marker','292e30',.08,.44))
def bolt(p,xyz,r=.007,axis=face):
    m=finish_set()
    disk('Captive button head',xyz,r,.76*r,m.chrome,p,12,0,axis)
    disk('Socket',V(xyz)+Euler(axis).to_matrix()@V((0,0,.383*r)),r*.54,.06*r,m.graphite,p,6,0,axis)
def lamp(p,loc,hold=False):
    m=finish_set()
    q=null('Stack light',loc,p)
    disk('Gland',(0,0,.033),.051,.066,m.ink,q)
    disk('Post',(0,0,.118),.017,.17,m.chrome,q)
    for i,c in enumerate([m.green if hold else m.on,m.warning if hold else m.amber,m.red]):
        z=.238+i*.073
        disk('Lens',(0,0,z),.041,.07,c,q,24,.005)
        disk('Rib',(0,0,z-.037),.042,.007,m.ink,q)
        for j in [-1,0,1]:disk('Prism',(0,0,z+j*.016),.0417,.004,m.smoke,q,24)
    disk('Buzzer',(0,0,.450),.042,.06,m.frame,q,24,.006)
def controls(panel):
    m=finish_set()
    f=mat('Light • screen','171f26',.15,.26,.35)
    ivory=mat('Light • HMI type','f4fbff',.05,.4,1.3)
    muted=mat('Light • HMI type low','9cafb3',.03,.45,.9)
    track=mat('Light • HMI rail','38444a',.05,.4,.25)
    high=mat('Light • HMI target','f99932',.02,.36,1.26)
    graph=mat('Light • HMI trace','8ddfca',.03,.49,.9)
    block('Cast console',(0,-.066,-.045),(.668,.739,.113),m.frame,panel,.024,seg=5)
    block('Aluminium inset',(0,-.067,.013),(.654,.71,.026),m.enamel,panel,.017,seg=4)
    block('Gasket',(0,.076,.027),(.574,.376,.028),m.black,panel,.011)
    block('Touch glass',(0,.076,.0415),(.538,.331,.006),f,panel,.003)
    q=null('HMI',(0,.076,.045),panel)
    def label(t,x,y,h,col=ivory,align='LEFT'):
        type3(t,(x,y,.0018),h,col,q,align=align)
    def bar(x,y,w,h,col):return rectplate('Trace',(x,y,.0009),(w,h),col,q)
    label('Cycle time',-.236,.098,.033)
    label('C4   /   04',.229,.098,.016,muted,'RIGHT')
    bar(0,.066,.468,.001,track)
    rectplate('Mode',(-.217,.141,.001),(.041,.0132),graph,q)
    label('AUTO',-.217,.141,.0102,f,'CENTER')
    label('Running',-.185,.141,.0124,graph)
    label('T 04     |     G 54     |     1 820 rpm',.23,.141,.0118,muted,'RIGHT')
    for j,(tag,val) in enumerate([('A',20),('B',36),('C',24)]):
        y=.034-.052*j
        label(tag,-.232,y,.022,muted)
        bar(-.014,y,.326,.012,track)
        w=val*.00842
        rectplate('Cycle',(-.177+w/2,y,.00145),(w,.012),high if j==1 else graph,q)
        label(str(val)+' s',.232,y,.024,high if j==1 else ivory,'RIGHT')
    rectplate('Pitch',(.026,-.021,.00164),(.00085,.156),ivory,q)
    label('24 s',.026,-.111,.014,muted,'CENTER')
    bar(0,-.123,.468,.00088,track)
    for i,t in enumerate(['Status','Cycle','Offset','Monitor','Alarm']):
        label(t,-.193+i*.097,-.141,.014,graph if i==1 else muted,'CENTER')
    rectplate('Page',(-.097,-.156,.001),(.074,.002),graph,q)
    for j in range(9):
        x=-.177+j*.0408
        rectplate('Tick',(x,-.098,.001),(.00085,.007 if j%2==0 else .004),muted,q)
    shader(f).inputs['Coat Weight'].default_value=.172
    shader(f).inputs['Coat Roughness'].default_value=.202
    for x in (-.30,.30):
        for y in [-.378,-.133,.247]:bolt(panel,(x,y,.0258),.0065,T)
    block('Switch bank',(0,-.276,.028),(.55,.224,.012),m.coal,panel,.012)
    for x in range(7):
        for y in range(3):
            xx=-.235+.046*x;yy=-.303+.043*y
            col=m.side if x<5 else (m.green if y==2 else m.frame)
            block('Selector',(xx,yy,.04),(.037,.032,.017),col,panel,.0035)
            type3(str(y*3+x+1) if x<3 else (('0','.','C','+'),('X','Y','Z','-'),('F','S','M','>'))[y][x-3],(xx,yy,.0486),.013,m.ink if x<5 else m.enamel,panel)
    for x,t in [(-.189,'JOG'),(-.065,'FEED')]:type3(t,(x,-.345,.036),.014,m.enamel,panel)
    for x,c in [(.091,m.on),(.138,m.black),(.185,m.red)]:
        disk('Cap',(x,-.198,.036),.013,.012,c,panel,20,.002)
    for j,x in enumerate((.109,.209)):
        y=-.29
        disk('Bezel',(x,y,.038),.043,.013,m.alu if not j else m.amber,panel,40,.003)
        disk('Switch stem',(x,y,.054),.028,.032,m.black,panel,40)
        disk('Handle',(x,y,.079),.033,.033,m.black if not j else m.red,panel,48,.006)
    for k in range(18):
        a=k*tau/18
        rod('Knurl',(.109+.032*cos(a),-.29+.032*sin(a),.067),(.109+.032*cos(a),-.29+.032*sin(a),.09),.00165,m.coal,panel,6)
    type3('OVERRIDE',(.109,-.353,.036),.0115,m.enamel,panel)
    type3('E-STOP',(.209,-.353,.036),.0115,m.enamel,panel)
    for x in (-.36,.36):
        for y in (-.269,.101):rod('Clamp',(x*.909,y,-.071),(x,y,.003),.013,m.chrome,panel,18)
        rod('Handle',(x,-.279,0),(x,.111,0),.016,m.frame,panel,24)
    for j in range(3):disk('Status',(-.232+.016*j,-.136,.027),.004,.004,m.on if j==0 else m.cast,panel,12)
    type3('CNC   04',(.269,-.135,.0275),.016,m.ink,panel,align='RIGHT',spacing=1.12)
    return q


def turning(extended=False,beacon=True):
    m=finish_set()
    root=null('Vertical turning module')
    def b(name,loc,dims,c=None,r=.009,rot=None):
        return block(name,loc,dims,c or m.enamel,root,r,rot)
    # Leveling pads, cast base and chip pan. The workholding axis sits directly below the hatch.
    for x in (-1.14,1.14):
        for y in (.31,2.23):
            disk('Pad',(x,y,.054),.116,.095,m.black,root,20,.012)
            disk('Foot',(x,y,.131),.082,.113,m.chrome,root,16)
    b('Bed',(0,1.3,.337),(2.78,2.48,.405),m.coal,.055)
    b('Apron',(.0,.033,.46),(2.85,.16,.33),m.frame,.028)
    b('Tray',(-.345,.37,.636),(1.92,1.05,.156),m.cast,.035)
    b('Lip',(-.342,-.127,.715),(1.9,.057,.063),m.alu,.01)
    b('Service rail',(.0,.075,.238),(2.81,.097,.1),m.frame,.012)
    for s in (-1,1):
        x=s*1.386
        b('Side panel',(x,1.365,1.66),(.127,2.465,2.313),r=.032)
        for y in (.44,1.67):
            b('Inset',(s*1.453,y+.165,1.641),(.026,.88,1.78),m.side,.006)
            for z in [1.17,1.29,1.41,1.53,1.65]:b('Vent',(s*1.47,y+.165,z),(.028,.55,.036),m.frame,.006)
        b('Sill',(x,1.24,2.79),(.147,2.28,.107),m.side,.019)
    b('Top cover',(0,1.956,2.751),(2.65,1.215,.128),m.side,.012)
    b('Hatch front',(0,.266,2.76),(2.69,.456,.116),m.alu)
    b('Hatch left',(-.95,.908,2.757),(.88,.829,.126),m.side)
    b('Hatch right',(.833,.908,2.757),(1.127,.829,.126),m.side)
    b('Fan case',(-.29,2.219,2.971),(1.31,.545,.46),m.frame,.027)
    b('Roof beacon cable',(-.12,1.914,2.96),(1.04,.064,.042),m.cast)
    b('Backbone',(0,2.386,1.532),(2.75,.35,2.182),m.frame,.03)
    b('Work light',(-.34,.381,2.3),(1.25,.185,.085),m.tube)
    for x in (-.887,.656):
        b('Vertical ways',(x,1.461,1.62),(.19,.32,1.88),m.cast)
        b('Ground way',(x,1.285,1.62),(.104,.049,1.782),m.chrome)
    # Telescoping way cover and inspection lines behind the safety glass.
    for s in [-1,1]:
        xx=.786 if s==1 else -1.012
        for j in range(15):
            b('Bellows',(xx,1.164-j*.004,1.017+j*.083),(.421,.093,.081),m.cast if j%6==0 else m.steel,.006)
        for j in range(3):
            y=.876+.089*j
            rod('Lubrication',(1.174*s,y,.806),(1.174*s,y,2.204),.018,m.chrome,root,16)
        b('Shield',(s*1.274,.737,1.579),(.07,.874,1.519),m.steel,.022)
    b('Spindle head',(-.16,.94,2.008),(1.16,.579,.445),m.steel,.042)
    for z,r,h,c in [(1.821,.289,.304,m.cast),(1.59,.202,.208,m.alu),(1.468,.123,.155,m.chrome),(1.327,.138,.172,m.coal),(1.235,.155,.099,m.chrome),(.738,.405,.184,m.coal),(.879,.371,.149,m.cast),(.992,.32,.143,m.chrome)]:
        disk('Chuck',(-.107,.874,z),r,h,c,root,40,.009)
    for j in range(3):
        a=j*tau/3
        b('Jaw',(-.107+.16*cos(a),.874+.16*sin(a),1.091),(.193,.061,.093),m.frame,.006,(0,0,a))
    for d in (-1,1):
        line('Coolant',[(-.107+d*.52,1.21,2.18),(-.107+d*.37,.59,1.963),(-.107+d*.364,.58,1.553),(-.107+d*.21,.62,1.331)],.024,m.black,root)
        rod('Jet',(-.107+d*.21,.62,1.331),(-.107+d*.16,.652,1.216),.021,m.accent,root)
    # Real opening through both guards, no opaque block behind the window.
    b('Headstock skin',(-1.282,.052,1.475),(.344,.228,1.768),r=.034)
    b('Control cabinet',(1.001,.09,1.478),(.894,.268,1.741),r=.037)
    b('Bridge skin',(0,.058,2.56),(2.904,.25,.43),r=.047)
    b('Beltline',(0,-.077,2.372),(2.83,.036,.039),m.steel,.005)
    b('Marker',(-1.27,-.077,2.526),(.057,.037,.257),m.accent,.009)
    for x in [-1.095,.545]:
        b('Door spine',(x,-.035,1.528),(.13,.172,1.618),m.frame,.012)
    for z in (.796,2.275):b('Guard seal',(-.275,-.048,z),(1.668,.17,.156),m.frame,.013)
    for x in (-.69,.14):
        for xx in [-.337,.337]:b('Stile',(x+xx,-.132,1.543),(.152,.129,1.48),m.frame,.019)
        for z in [1.008,2.076]:b('Sliding door',(x,-.122,z),(.682,.13,.432),m.frame,.017)
        rectplate('Wired observation glass',(x,-.147,1.542),(.536,.656),m.smoke,root,face)
        for xx in [-.26,.26]:b('Trim',(x+xx,-.192,1.546),(.026,.043,.656),m.black,.006)
        for z in (1.236,1.855):b('Trim',(x,-.192,z),(.54,.044,.035),m.black,.006)
        for z in [1.163,1.929]:
            for xx in [-.28,.28]:bolt(root,(x+xx,-.193,z),.0095)
        b('Sash',(x,-.211,1.018),(.614,.042,.029),m.cast,.006)
        if extended:
            for j in range(3):b('Slat',(x,-.202,.934-.044*j),(.465,.041,.024),m.steel,.004)
    for x in (-.356,-.194):
        rod('Door handle',(x,-.322,1.146),(x,-.322,1.912),.024,m.chrome,root,24)
        for z in (1.183,1.865):b('Bracket',(x,-.264,z),(.056,.152,.082),m.black,.011)
    # The small reference drawing and lockout pictogram live on the
    # right guard, clear of the shaft and the sliding handles.
    plaque=null('Machine information',(.189,-.1888,2.036),root,face)
    rectplate('Card',(0,0,0),(.248,.155),m.enamel,plaque)
    rectplate('Bar',(0,.062,.0002),(.248,.031),m.amber,plaque)
    type3('ROTATING PARTS',(-.104,.061,.00037),.018,m.ink,plaque,align='LEFT')
    rectplate('Line',(-.044,-.006,.00022),(.002,.096),m.ink,plaque)
    for j,caption in enumerate(('Keep guard','closed during','operation')):
        type3(caption,(-.022,.021-.023*j,.00032),.016,m.ink,plaque,align='LEFT')
    for j in range(3):
        theta=j*tau/3
        rectplate('Jaw',(-.084+.021*cos(theta),-.016+.021*sin(theta),.00033),(.022,.01),m.cast,plaque,(0,0,theta))
    disk('Spindle',(-.084,-.016,.00045),.014,.0004,m.ink,plaque,24)
    b('Door interlock',(-.274,-.206,2.213),(.34,.137,.062),m.coal,.014)
    b('Interlock signal',(-.186,-.284,2.219),(.118,.023,.022),m.on,.004)
    b('Safety decal',(-1.261,-.066,1.758),(.158,.015,.267),m.ink,.004)
    b('Hazard',(-1.261,-.077,1.846),(.146,.012,.079),m.amber,.003)
    type3('!',(-1.261,-.084,1.845),.087,m.ink,root,face)
    for j in range(7):b('Print',(-1.26,-.075,1.778-j*.019),(.113-.009*(j%3),.006,.006),m.side,.001)
    b('Tag',(-1.261,-.066,.811),(.15,.013,.078),m.cast,.003)
    for z in [1.138,1.26,1.381]:b('Latch',(-1.285,-.09,z),(.098,.051,.061),m.cast,.013)
    b('Breaker',(1,-.055,1.405),(.49,.054,1.39),m.side,.009)
    b('Cabinet latch',(1.339,-.09,1.33),(.052,.094,.28),m.frame,.011)
    for j in range(9):b('Intake',(1.02,-.087,.796+.037*j),(.435,.035,.022),m.steel,.003)
    for i in range(4):
        x=-1.292+i*.856
        for z in [.359,.551,2.422]:bolt(root,(x,-.058 if z<1 else -.072,z),.012)
    # Articulated control arm is fastened at both ends.
    b('Arm post',(1.141,-.194,2.409),(.235,.391,.149),m.frame,.026)
    disk('Elbow',(1.14,-.359,2.284),.087,.207,m.chrome,root,24,.015)
    rod('Post',(1.14,-.359,2.59),(1.14,-.359,1.556),.043,m.alu,root)
    b('VESA',(1.067,-.381,1.68),(.35,.145,.208),m.black,.021)
    panel=null('CNC panel',(1.029,-.512,1.644),root,(rad(86),0,rad(-4)))
    display=controls(panel)
    if beacon:lamp(root,(-1.17,.185,2.78))
    return display


def gantry(first=-1.72,last=24,offset=0,dir=1):
    m=finish_set();rail=null('Overhead transfer',(0,offset,0))
    def b(n,x,y,z,w,d,h,c,bevel=.004):
        return block(n,(x,y*dir,z),(w,d,h),c,rail,bevel)
    center=(first+last)/2;length=last-first
    for i in range(18):
        x=first+.12+i*3.6
        if x>last:break
        for y in (-1.86,-.27):
            b('Anchor',x,y,.041,.299,.434,.082,m.steel)
            b('Guard foot',x,y,.43,.229,.25,.816,m.amber,.02)
            b('Column',x,y,2.279,.169,.178,3.572,m.side,.012)
            for iy in [-.162,.162]:
                for ix in (-.10,.10):disk('Anchor nut',(x+ix,(y+iy)*dir,.093),.024,.031,m.cast,rail,6)
            strut('Gusset',(x,(y-.043)*dir,3.52),(x,(y+(.48 if y<-1 else -.216))*dir,4.01),.125,.11,m.alu,rail)
        # Split saddles give the moving Z ram an uninterrupted slot.
        b('Head beam',x,-1.698,4.046,.228,1.07,.147,m.steel)
        b('Head beam',x,-.32,4.046,.228,.522,.147,m.steel)
    for y in (-1.268,-.46):
        b('Bridge girder',center,y,4.259,length,.238,.30,m.enamel,.015)
        b('Outside stripe',center,y+.12,4.30,length,.012,.087,m.accent,.002)
        b('Steel way',center,y,4.435,length,.112,.064,m.chrome)
        b('Rack',center,y+.1,4.128,length,.038,.036,m.alu)
    b('Harness rail',center,-.267,4.187,length,.132,.093,m.alu)
    for y,z in [(-.265,4.27),(-.257,4.295),(-.232,4.27)]:
        rod('Air line',(first,y*dir,z),(last,y*dir,z),.011,m.black,rail,10)
    for i in range(int(length/.68)):
        x=first+.29+i*.68
        b('Mount',x,-.393,4.314,.062,.196,.142,m.steel)
        bolt(rail,(x,-.395*dir,4.342),.016,(rad(-90*dir),0,0))
    return rail
def loader(parent,loc=(.107,-.873,0),blank=True):
    m=finish_set()
    root=null('Axis X',loc,parent)
    for d in [-.404,.404]:
        block('Shoe',(0,d,4.519),(.72,.248,.158),m.coal,root,.016)
        block('Carriage',(0,d,4.679),(.858,.302,.204),m.enamel,root,.014)
        for i in (-.274,0,.274):bolt(root,(i,d+.15,4.669),.016,(-pi/2,0,0))
    block('Saddle',(.225,0,4.675),(.31,.916,.236),m.frame,root,.013)
    block('Bridge',(-.325,0,4.651),(.236,.965,.156),m.chrome,root,.019)
    block('Motor',(.281,.032,4.969),(.176,.301,.439),m.frame,root,.018)
    for h in [-.135,.135]:
        disk('Drive',(0,h,4.759),.072,.65,m.cast,root,24,.008)
    q=null('Axis Z',parent=root)
    for d in [-.134,.134]:
        disk('Guide',(0,d,1.567),.041,2.877,m.chrome,q,24,.003)
    block('Crossbar',(0,0,3.004),(.178,.423,.091),m.cast,q,.014)
    block('Ram',(0,0,1.502),(.137,.166,2.89),m.amber,q,.011)
    block('Mark',(0,.089,1.672),(.068,.015,.334),m.graphite,q,.001)
    block('Crosshead',(0,0,.234),(.181,.389,.16),m.frame,q,.018)
    disk('Wrist',(0,0,.148),.085,.127,m.chrome,q,36,.008)
    block('Gripper',(0,0,.074),(.215,.10,.072),m.cast,q,.01)
    for j in (-1,1):
        block('Jaw',(j*.081,0,.023),(.021,.057,.069),m.frame,q,.004)
        block('Pad',(j*.076,0,-.006),(.011,.032,.017),m.ink,q,.002)
        for k in (-1,1):
            disk('Coupler',(j*.048,k*.096,.234),.017,.118,m.chrome,q,16,.001,face)
            line('Tube',[(j*.048,k*.138,.234),(j*.128,k*.176,.298),(j*.102,k*.105,.64),(j*.058,k*.084,1.22)],.009,m.black,q)
    if blank:
        collar('Turned wheel flange',.071,.018,-.012,.005,m.chrome,q,.002,64)
        collar('Receiver',.029,.018,-.064,-.011,m.cast,q,.002,48)
    line('Wire loop',[(.33,.004,5.14),(.45,.19,5.422),(.632,.48,5.136),(.551,.552,4.951),(.434,.414,4.662)],.027,m.coal,root)
    def position(x,z):
        root.location.x=x+.107
        q.location.z=z
    position(loc[0]-.107,3.341)
    return position
def hoses(x,y):
    m=finish_set()
    p=null('Cabinet return',(x,y,0))
    block('Mist collector',(.383,-1.685,3.926),(.849,.359,.353),m.frame,p,.021)
    disk('Outlet',(.214,-1.704,4.015),.157,.247,m.steel,p,48,.014)
    rod('Stack',(.214,-1.704,3.998),(.214,-1.704,6.32),.113,m.alu,p)
    for i in range(3):
        line('Extraction',[(.14+.25*i,0,2.99),(.14+.25*i,0,3.57),(.14+.25*i,-.74,3.92),(.14+.25*i,-1.67,3.92)],.098 if not i else .035,m.alu if not i else m.coal,p)
    for i in range(6):disk('Ferrule',(.14,0,3.19+.05*i),.102,.014,m.frame,p,20)
