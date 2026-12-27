"""An office next to the plant. Independent box set entered through a printed traveler."""
from stage import *
from shopfit import finish_set, bolt
from evidence import stocks, bar_code, pencil
from functools import cache
from types import SimpleNamespace as Bag
import stage
@cache
def timber():
    m=mat('Quarter-sawn ash','96633a',.05,.4,coat=.195)
    q=tex(m)
    d=node(m,'VectorMath',q,(.86,35.4,16),operation='MULTIPLY').outputs[0]
    n=node(m,'TexNoise',d);n.inputs['Detail'].default_value=7;n.inputs['Scale'].default_value=3.8
    n.inputs['Distortion'].default_value=.152
    s=shader(m)
    connect(m,lerp(m,n.outputs[0],'72462e','c89a70'),s.inputs['Base Color'])
    b=node(m,'Bump')
    b.inputs['Distance'].default_value=.00065;b.inputs['Strength'].default_value=.17
    connect(m,n.outputs[0],b.inputs['Height']);connect(m,b.outputs[0],s.inputs['Normal'])
    return m
@cache
def office():
    return Bag(silk=mat('Glass • backlight','121824',.17,.27,.22),
        paper=mat('Light • screen white','fcf9f2',.01,.58,1.37),
        soft=mat('Light • screen neutral','b7b6ae',.03,.58,1.15),
        type=mat('Light • dark pixel','26262b',.06,.69,.38),
        hot=mat('Light • amber','ef7d33',.02,.58,1.24),
        lens=mat('Glass • monitor','16191b',.05,.166,coat=.35),
        skin=worn(mat('Grey ABS','48494b',.17,.38),135,.245,.499,.131,.00017),
        cotton=worn(mat('Felt','555354',.03,.749),491,.46,.85,.31,.00076),
        stainless=worn(mat('Extruded aluminium','cbcac5',.925,.265),43,.106,.382,.11,.00016,(.45,15,1)))
def console(desk):
    m=finish_set();c=office()
    base=null('Office workstation',(-.237,.168,0),desk)
    block('Foot',(0,0,.012),(.286,.214,.022),c.stainless,base,.009)
    block('Neck',(0,.058,.203),(.075,.038,.358),c.stainless,base,.012)
    block('Mount',(0,.04,.321),(.131,.06,.132),m.ink,base,.013)
    panel=null('LCD',(0,-.024,.362),base,(rad(85.3),0,rad(-4)))
    block('Shell',(0,0,-.024),(.664,.396,.047),m.frame,panel,.012)
    block('Metal trim',(0,0,-.004),(.663,.392,.009),c.stainless,panel,.004)
    block('Edge',(0,0,.003),(.662,.391,.008),c.lens,panel,.0035)
    disk('Ready',(.293,-.187,.0071),.0014,.00044,m.tube,panel,12)
    block('Chin',(0,-.184,.0071),(.661,.018,.0019),m.frame,panel,.0008)
    type3('F / Z',(0,-.1844,.00812),.008,c.stainless,panel)
    screen=null('ERP',(0,.006,.0072),panel)
    rectplate('LCD',(0,0,0),(.638,.353),c.paper,screen)
    def txt(t,x,y,h,col=c.type,align='LEFT'):
        type3(t,(x,y,.00036),h,col,screen,align=align)
    def draw(x,y,w,h,col=c.soft):rectplate('Rule',(x,y,.00016),(w,h),col,screen)
    draw(0,.1528,.638,.0475,c.type)
    txt('Factory ERP',-.293,.153,.0245,c.paper)
    txt('Planning',-.072,.153,.0146,c.paper)
    txt('Inventory',.024,.153,.0146,c.soft)
    txt('Delivery',.129,.153,.0146,c.soft)
    txt('FZ',.282,.153,.0169,c.hot,'RIGHT')
    draw(-.046,.132,.058,.0027,c.hot)
    txt('Material planning',-.293,.082,.0456)
    txt('Order  C4-017      /      Hub unit      /      120 pcs',-.289,.035,.017)
    code=bar_code(screen,c.paper,c.type,1.067,(.235,.083,.00021))
    txt('C4    017    0416',.235,.061,.0106,c.type,'CENTER')
    draw(0,.009,.575,.0016,c.type)
    for x,head,v in [(-.287,'Part','Outer seal'),(-.109,'Required','128'),(.019,'On hand','80'),(.16,'Short','48')]:
        txt(head,x,-.021,.0178)
        txt(v,x,-.066,.044 if x>-.195 else .028,c.hot if v=='48' else c.type)
    draw(.025,-.098,.145,.007,c.soft);draw(-.166,-.098,.238,.007,c.type)
    draw(.19,-.098,.064,.007,c.hot)
    txt('16 Apr     /     Assembly',-.286,-.14,.0148)
    txt('18 Apr     /     64 due',-.049,-.14,.0148)
    txt('2 packs of 25',.164,-.14,.0148)
    line('Video',[(.083,.031,.334),(.087,.087,.178),(.109,.099,.049),(.168,.089,.005),(.231,.182,.004),(.225,.219,-.028)],.0034,m.ink,base)
    disk('Grommet',(.225,.219,.001),.038,.004,m.black,base,36)
    return screen,code

def keyboard(desk):
    m=finish_set();c=office()
    block('Desk pad',(-.231,-.234,.0029),(.818,.383,.0056),c.cotton,desk,.0024,(0,0,rad(-2)))
    kb=null('Keys',(-.267,-.233,.006),desk,(0,0,rad(-3)))
    block('Keyboard slab',(0,0,.011),(.446,.142,.022),c.stainless,kb,.0081,seg=6)
    block('Well',(0,0,.022),(.439,.136,.006),m.black,kb,.0029)
    for i,row in enumerate([['esc']+['F'+str(n) for n in range(1,13)]+['del'],list('`1234567890-=')+['back'],['tab']+list('QWERTYUIOP[]'),['caps']+list("ASDFGHJKL;'")+['enter'],['shift']+list('ZXCVBNM,./')+['shift'],['ctrl','fn','alt',' ','alt','ctrl']]):
        x=-.213;y=.054-.021*i
        for j,mark in enumerate(row):
            w={'shift':.041,'back':.041,'enter':.042,'caps':.033,'tab':.031,'ctrl':.032,'fn':.025,'alt':.026,' ':.144}.get(mark,.0207)
            if i==0:w=.0221
            color=m.accent if mark=='esc' else m.frame if len(mark)>1 else c.skin
            block('Key',(x+w/2,y,.028),(w-.0021,.018,.009),color,kb,.0023)
            if mark!=' ':type3(mark,(x+w/2,y,.0328),.00584,m.enamel,kb)
            x+=w
    for j in range(3):
        for i in range(6):
            x=.151+j*.021;y=.053-.021*i
            block('Key',(x,y,.028),(.018,.018,.009),c.skin,kb,.0023)
            type3('7894561230-.+*/ENT'[i*3+j],(x,y,.0328),.0054,m.enamel,kb)
    for x,y in [(.095,-.051),(.116,-.051),(.116,-.03),(.137,-.051)]:
        block('Arrow',(x-.009,y,.028),(.018,.018,.009),m.steel,kb,.0024)
    mouse=null('Optical mouse',(.072,-.231,.006),desk,(0,0,rad(-6)))
    for z,col,r in [(.010,m.ink,.010),(.014,m.side,.0178)]:
        o=sphere('Mouse housing',(0,0,z),1,col,mouse,48);o.scale=(.032,.056,r)
    o=sphere('Scroll wheel',(0,.027,.028),1,m.ink,mouse,24);o.scale=(.0035,.0105,.006)
    line('Split',[(0,.013,.0315),(0,.042,.026),(0,.055,.018)],.0005,m.frame,mouse)


def drawing(desk):
    u=stocks();m=finish_set()
    p=null('Working sketch',(.524,-.17,0),desk,(0,0,rad(-8)))
    board=worn(mat('Linen','48342b',.02,.63),484,.43,.69,.37,.00063)
    block('Cover',(0,0,.006),(.497,.338,.012),board,p,.005)
    for i in range(4):
        block('Drawing stock',(i*.0006,0,.0124+i*.00062),(.473,.314,.0006),u.sheet,p,.00015,(0,0,rad((3-i)*.31)))
    r=null('Figure',(0,0,.0147),p)
    def ln(points,size=.00024,c=u.dark):
        line('Pen',[(x,y,.00014) for x,y in points],size,c,r,False,0)
    def cir(x,y,rad,w=.00037,c=u.dark):
        ln([(x+rad*cos(tau*i/96),y+rad*sin(tau*i/96)) for i in range(97)],w,c)
    def txt(t,x,y,h,col=u.dark,align='LEFT'):
        type3(t,(x,y,.00022),h,col,r,align=align)
    for i in range(29):
        rectplate('Dot grid',(0,.14-.01*i,.00004),(.45,.000077),u.grid,r)
    for i in range(45):
        rectplate('Dot grid',(-.22+.01*i,0,.00005),(.000077,.28),u.grid,r)
    # A front elevation and a double-row section, with registration marks.
    cx=.089;cy=.004
    for radius,width in [(.114,.00068),(.111,.00028),(.068,.00057),(.063,.00042),(.056,.00032),(.049,.00041),(.04,.00029),(.023,.00026)]:
        cir(cx,cy,radius,width)
    ln([(cx-.134,cy),(cx+.133,cy)],.00021,u.red)
    ln([(cx,cy-.13),(cx,cy+.13)],.00021,u.red)
    for j in range(5):
        a=j*tau/5+rad(18)
        x,y=cx+.091*cos(a),cy+.091*sin(a)
        for d in [.00985,.0082]:cir(x,y,d)
        ln([(x-.0145,y),(x+.0145,y)],.00019)
        ln([(x,y-.0145),(x,y+.0145)],.00019)
    def section(s):
        return [(cx+r*cos(a),cy+r*sin(a)) for a,r in s]
    ln(section([(tau*j/120,.025 if j%4 in (0,1) else .0284) for j in range(121)]),.00041)
    for j in range(4):
        a=j*pi/2+rad(42)
        x,y=cx+.077*cos(a),cy+.077*sin(a)
        cir(x,y,.007,.00038,u.grid)
    ln(section([(tau*j/180,.067+.028*max(0,cos(2*(tau*j/180-rad(42))))**2.6) for j in range(181)]),.00033,u.grid)
    txt('Wheel hub',-.196,.109,.023)
    txt('Bearing unit     /     Gen 3',-.194,.082,.011)
    ln([(-.196,.069),(-.052,.069)],.00035)
    for d in (-1,1):
        def trace(path,w=.00044,ink=u.dark):
            ln([(-.138+z*.00107,d*r*.00107-.020) for z,r in path],w,ink)
        outer=[(-27,35),(-27,39),(-17,39),(-17,51),(-3,51),(-3,40),(19,40),(19,35),(14,35)]
        inner=[(-35,16),(32,16),(34,27),(49,27),(49,33),(36,33),(36,71),(25,71),(25,33),(17,33),(17,25),(15,25)]
        for axis in [8.6,-9.1]:
            # The flanks of both races follow the contact arcs.
            outer+=[(axis+7.68*cos(i*pi/18),30+7.68*sin(i*pi/18)) for i in range(4,15)]
            inner+=[(axis+7.68*cos(i*pi/18),30-7.68*sin(i*pi/18)) for i in range(3,16)]
            x=-.138+axis*.00107
            cir(x,d*.0321-.02,.00736,.00045);cir(x,d*.0321-.02,.00676,.00018)
        trace(outer+[(-22,35),(-27,35)]);trace(inner+[(-20,25),(-32,24),(-35,22),(-35,16)])
        trace([(36,50),(69,50),(73,52),(73,61),(69,63),(36,63)])
        trace([(-31,19),(28,19)],.00025,u.red)
        for j in range(5):
            trace([(26+j*1.8,35),(35,44-j*1.8)],.00016,u.grid)
            trace([(26+j*1.8,60),(35,69-j*1.8)],.00016,u.grid)
            trace([(-16+j*2,42),(-9+j*1.32,49-j*.68)],.00016,u.grid)
    ln([(-.201,-.02),(-.051,-.02)],.00021,u.red)
    txt('A     /     A',-.194,-.111,.0084)
    txt('Double row',-.112,-.111,.0084)
    ln([(.103,.038),(.139,.115),(.178,.115)],.00038,u.red)
    txt('Spline',.145,.121,.00735,u.red)
    ln([(.058,-.069),(.011,-.115),(-.026,-.115)],.00031)
    txt('Flange',-.025,-.109,.00735)
    ln([(-.182,-.075),(-.182,-.095),(-.101,-.095)],.00022,u.grid)
    txt('C4-017',.207,-.124,.0085,u.red,'RIGHT')
    # No crossovers between paper, caliper and lead.
    for j in range(17):
        y=.121-j*.015
        disk('Punch',(-.221,y,.00024),.0024,.00048,m.ink,r,16)
        line('Wire',[(-.22,y,.00045),(-.223,y,.006),(-.24,y,.005),(-.24,y,-.007)],.00061,m.chrome,r)
    pencil(desk,(.835,-.204,.0047),rad(11))
    return r
def tools(desk):
    m=finish_set();c=office();u=stocks()
    p=null('Vernier',(.504,.151,.014),desk,(0,0,rad(7)))
    block('Case',(0,0,-.007),(.331,.164,.013),m.ink,p,.006)
    block('Beam',(.005,.008,.007),(.265,.018,.005),c.stainless,p,.0009)
    for j in range(149):
        x=-.092+.0014*j
        h=.007 if j%10==0 else (.005 if j%5==0 else .003)
        block('Division',(x,.016-h/2,.0096),(.00015,h,.00014),u.dark,p)
        if j%10==0:type3(str(j),(x,.004,.0099),.0034,u.dark,p)
    for i,x in enumerate((-.109,-.032)):
        block('Jaw',(x,-.01,.006),(.012,.082,.008),c.stainless,p,.0012)
        s=1 if i==0 else -1
        strut('Knife',(x,0,.005),(x+s*.006,-.066,.005),.008,.008,m.chrome,p,.0007)
        strut('Knife',(x,.004,.005),(x-s*.014,.054,.005),.006,.007,m.chrome,p,.0007)
    block('Vernier slide',(-.02,.005,.013),(.055,.041,.019),m.frame,p,.003)
    block('Display',(-.02,.010,.023),(.044,.016,.002),m.side,p,.0006)
    type3('64.98',(-.02,.01,.0242),.0114,u.dark,p)
    for j in range(3):disk('Button',(-.041+j*.011,-.007,.023),.0027,.002,[m.red,m.amber,m.black][j],p,16)
    disk('Wheel',(-.01,-.019,.011),.005,.018,m.cast,p,24,.001,side)
    mug=mat('Ceramic','eee8d5',.015,.221,coat=.47)
    coffee=mat('Coffee','341d12',.04,.108,coat=.42)
    o=null('Cup',(.817,.232,.0),desk,(0,0,-.37))
    disk('Cork',(0,0,.003),.059,.006,u.board,o,60,.0015)
    turned('Cup',[(.036,.006),(.038,.008),(.043,.098),(.042,.101),(.039,.101),(.038,.099),(.034,.018),(.002,.018),(.002,.006)],mug,o,84)
    disk('Coffee',(0,0,.05),.037,.059,coffee,o,72,.0006)
    line('Handle',[(.037,0,.08),(.067,0,.083),(.071,0,.059),(.061,0,.038),(.035,0,.026)],.006,mug,o)


def shelves(x,y,n):
    m=finish_set();u=stocks();c=office();rng=random.Random(n)
    o=null('Cabinet',(x,y,0))
    block('Case',(0,0,.525),(1.273,.446,1.051),m.side,o,.014)
    for d in (-1,1):
        block('Door',(d*.31,-.228,.527),(.61,.027,.892),m.enamel,o,.007)
        block('Handle',(d*.089,-.251,.764),(.095,.023,.014),c.stainless,o,.005)
    block('Cap',(0,0,1.062),(1.29,.474,.032),timber(),o,.011)
    for k in range(2):
        x=-.571+k*.623
        for j in range(rng.randint(2,6)):
            h=.292+.028*rng.random()
            block('Ring binder',(x+j*.069,-.034,1.078+h/2),(.065,.293,h),rng.choice([m.ink,c.skin,m.enamel,m.steel]),o,.003)
            block('Label',(x+j*.069,-.183,1.296),(.049,.004,.117),u.sheet,o,.0018)
            disk('Eyelet',(x+j*.069,-.184,1.14),.016,.007,c.stainless,o,16,.002,face)
            disk('Opening',(x+j*.069,-.188,1.14),.011,.001,m.black,o,16,0,face)

def room(scene):
    import plant
    m=finish_set();u=stocks();c=office()
    ivory=worn(mat('Interior finish','e1dfdc',0,.709),26,.47,.78,.04,.0007)
    block('Carpet',(0,-1,-.072),(9,9,.144),c.cotton)
    block('Ceiling',(0,-1,3.42),(9,9,.154),m.enamel)
    block('Wall',(-4.41,-1,1.785),(.174,9,3.58),ivory)
    block('Wall',(4.41,-1,.522),(.174,9,1.044),ivory)
    block('Lintel',(4.41,-1,3.243),(.174,9,.334),ivory)
    for i in range(8):block('Mullion',(4.36,-4+i*1.031,2.048),(.097,.044,2.09),m.frame)
    for i in range(12):block('Louvre',(4.372,-1.061,1.24+i*.157),(.066,8.989,.018),m.side,None,.004,(0,rad(15),0))
    block('Low wall',(0,3.36,.416),(9,.15,.832),ivory)
    block('Sill',(0,3.34,.866),(9,.28,.076),m.enamel)
    block('Lintel',(0,3.36,3.206),(9,.154,.426),ivory)
    block('Wall',(-2.946,3.327,1.958),(3.077,.166,2.152),ivory)
    for i in range(5):
        x=-1.42+i*1.44
        block('Frame',(x,3.31,2),(.057,.12,2.24),m.frame,None,.008)
    for i in range(21):
        block('Blind',(.02,3.212,2.976-i*.0666),(2.764,.074,.008),m.side,None,.001,(rad(-27),0,0))
    for x in [-1.05,1.096]:rod('Cord',(x,3.21,1.665),(x,3.21,3.121),.003,m.ink)
    rectplate('Window',(1.432,3.327,1.946),(5.784,2.12),glass('Window','b4c7dc',.142,.105),rot=face)
    for i in range(7):
        x=-6.2+i*2.03;h=2.8+.72*cos(i*7.2)
        block('Industrial park',(x,11.5,.32),(1.996,3.27,h),m.side)
        block('Ribbon',(x,9.84,.54),(1.98,.075,.419),m.frame)
        for j in range(5):block('Mullion',(x-.81+j*.42,9.79,.534),(.046,.034,.521),m.alu)
        block('Flashing',(x,11.5,.32+h*.5),(2.02,3.38,.106),m.frame)
    cloud=rectplate('Light • horizon',(0,16,4),(50,26),plant.sky_panel('90b6de'),rot=face)
    cloud.visible_shadow=False;cloud.visible_diffuse=False
    for i in range(4):shelves(-2.77+i*1.36,2.793,33+i)
    # A low dividing screen with adjacent desks on the same grid.
    for x in (-2.02,0,2.02):
        d=null('Desk',(x,0,.751))
        block('Worktop',(0,0,-.021),(1.999,.978,.042),timber(),d,.009)
        for side in (-1,1):
            block('Standing leg',(.907*side,.023,-.396),(.084,.58,.708),m.steel,d,.015)
        block('Felt screen',(0,.466,.221),(1.98,.042,.621),c.cotton,d,.017)
        for x0 in (-.89,.89):block('Desk clamp',(x0,.442,.027),(.06,.027,.105),c.stainless,d,.007)
        if not x:
            desk=d
            continue
        block('Monitor',(0,.103,.384),(.665,.084,.415),m.ink,d,.015)
        block('Stand',(0,.143,.159),(.064,.06,.302),m.steel,d,.01)
        block('Foot',(0,.143,.012),(.27,.24,.022),m.alu,d,.008)
        block('Keys',(0,-.118,.012),(.43,.153,.024),m.frame,d,.006)
    # Cut light across the drafting page, leaving the monitor in cool skylight.
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=-.56
    sky('c7dbf6',.63)
    sun((4.41,1.07,1.768),4.72,.754,'ffdfba')
    soft('North window',(.555,3.075,2.204),(0,.019,.722),(3.7,1.56),178,'cadeff')
    soft('Overhead',(-.571,.54,2.821),(.04,0,.782),(2.08,.97),24,'fff4e0')
    soft('Bounce',(-1.886,-1.235,1.921),(-.296,.16,1.117),(1.296,1.59),18,'ffe1c8')
    details(desk)
    return desk

def make(a,scene):
    desk=room(scene)
    screen,code=console(desk);keyboard(desk)
    leaf=drawing(desk);tools(desk)
    bpy.context.view_layer.update()
    pivot=code.matrix_world@V((0,0,.000032))
    orientation=code.matrix_world.to_quaternion()
    hero=(-.046,-.943,1.334,-.233,.14,1.10,32.14,-.125,0,1.019,4.3)
    book=(.33,-.692,1.505,.402,-.17,.766,33.13,-.013,0,.933,5.88)
    def pose(t):
        from hall import rail
        if a.shot=='office':
            # The barcode occupies the same optical field on paper and on the LCD.
            start=aim(hero[:3],hero[3:6])
            offset=start.inverted()@(V(hero[:3])-pivot)
            q=.066*t*smooth(0,.077,t)+.934*s1(t);w=smooth(.061,1,t)
            f=mix(46,hero[6],q)
            z=.067*1.067*(offset.z/(.067*1.067))**q
            drift=z*hero[6]/(f*offset.z)
            c=stage.C;c.rotation_mode='QUATERNION'
            c.rotation_quaternion=orientation.slerp(start,w)@Q(Z,rad(-5.38)*sin(pi*q)**2)
            c.location=pivot+c.rotation_quaternion@V((offset.x*drift*w,offset.y*drift*w,z))
            c.data.lens=f;c.data.shift_x=hero[7]*w;c.data.shift_y=0
            c.data.dof.use_dof=True;c.data.dof.aperture_fstop=12.-(12.-hero[10])*q
            c.data.dof.focus_distance=z*(1+(hero[9]/offset.z-1)*w)
        else:
            q=.09*t+.91*s1(t)
            rail(q,[(0,*hero),
              (.27,-.023,-.986,1.315,-.166,.136,1.088,31.35,-.128,-1.32,1.137,3.7),
              (.52,.103,-.846,1.07,.319,.055,.877,36.02,-.061,-2.084,.989,2.8),
              (.747,.261,-.618,.963,.451,-.095,.783,43.89,-.024,.85,.591,3.45),
              (1,*book)])
        if t in (0.,1.):
            print('FRAME MAP',a.shot,t,'ERP',horizon(screen,(.638,.353),0),'BAR',horizon(code,(.089,.029),.000032),'BOOK',horizon(leaf,(.455,.291),.00025))
    return pose


def details(desk):
    m=finish_set();c=office();u=stocks()
    # Cork memo strip, small steel clips and blank revision cards.
    tape=mat('Tape','d4b37a',0,.76)
    blue=mat('Archive','5e717c',.24,.37)
    for i,(x,z,col) in enumerate([(-.706,.36,u.sheet),(-.568,.38,tape),(.24,.341,m.enamel),(.381,.371,u.sheet),(.644,.33,blue)]):
        p=null('Drawing record',(x,.434,z),desk,(pi/2,rad((i-1.3)*3),0))
        block('Paper',(0,0,0),(.114,.151,.002),col,p,.00024)
        block('Clip',(0,.075,.0014),(.047,.021,.003),tape,p,.00042)
        for j in range(8):rectplate('Type',(-.005,.044-.011*j,.00133),(.058+(.027 if j%3 else 0),.00184),u.grid,p)
        type3('C4   /   %02d'%(17+i),(-.043,.055,.00126),.0087,u.dark,p,align='LEFT')
    h=null('Pen holder',(.196,.279,0),desk)
    disk('Foot',(0,0,.007),.05,.013,c.stainless,h,60,.003)
    collar('Wall',.046,.044,.011,.107,m.steel,h,.00054,72)
    collar('Band',.047,.044,.096,.106,m.chrome,h,.0004,64)
    for j in range(6):
        a=j*tau/6
        q=null('Marker',(.016*cos(a),.016*sin(a),.012),h,(rad(1),rad(10),a))
        disk('Marker',(0,0,.083),.0051,.166,[m.red,m.amber,m.frame,c.stainless,blue,u.sheet][j],q,18,.00044)
        disk('Cap',(0,0,.151),.0059,.031,m.ink if j%2 else m.side,q,20,.001)
    books=null('Reference',(-.764,.135,0),desk,(0,0,rad(-6)))
    for j,col in enumerate((m.steel,m.ink,u.board)):
        k=null('Project record',(0,0,j*.041),books,(0,0,rad(5*j)))
        block('Pages',(0,0,.022),(.248,.256,.038),u.sheet,k,.0017)
        for z in (.002,.04):block('Cover',(0,0,z),(.256,.261,.003),col,k,.00066)
        block('Spine',(0,-.133,.021),(.253,.012,.041),col,k,.003)
        type3(['Inspection','Components','Assembly'][j],(-.104,-.14,.021),.014,u.sheet,k,face,'LEFT')
    block('Tray',(.519,.343,.017),(.328,.119,.034),m.frame,desk,.009)
    for i in range(3):block('Tag',(.421+i*.09,.344,.041),(.082,.084,.017),[u.sheet,tape,u.board][i],desk,.003)
    # A small working lamp and lead, separate from the physical drawing.
    base=null('Task lighting',(-.529,.326,0),desk)
    disk('Lamp foot',(0,0,.014),.087,.028,m.frame,base,48,.007)
    rod('Mast',(0,0,.018),(0,0,.621),.0105,m.ink,base)
    rod('Arm',(0,0,.573),(.153,-.276,.622),.011,m.steel,base)
    for xyz in [(0,0,.573),(.153,-.276,.622)]:sphere('Pivot',xyz,.018,m.frame,base)
    block('Task lamp',(.316,-.278,.627),(.357,.051,.024),m.frame,base,.011)
    block('Light • strip',(.316,-.278,.615),(.308,.038,.004),m.glow,base,.001)
