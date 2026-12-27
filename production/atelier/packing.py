"""Twin paperboard seal trays, each with 25 actual turned elastomer seals."""
from stage import *
import stage

def make(a,scene):
    kraft=worn(mat('Double wall / kraft','bd895c',.0,.73),483,.52,.84,.22,.00035)
    edge=worn(mat('Fold / fibres','e6be82',.0,.73),414,.56,.86,.34,.00069)
    lining=worn(mat('Partition / warm white','efe1c4',.0,.62),145,.38,.72,.3,.00033)
    label=mat('Label','f6f2ea',0,.67)
    ink=mat('Label / soot','181716',.03,.3)
    stamp=mat('Stamp','b62f1b',.0,.65)
    rubber=worn(mat('Bonded nitrile','27282b',.073,.265),252,.21,.33,.22,.00002)
    bead=worn(mat('Seal / lip','6d3424',.08,.27),123,.21,.42,.21,.000021)
    steel=mat('Spring / 304','999590',.94,.25)
    with Kit('Packed seal') as part:
        collar('Outer',.0352,.0321,.0001,.0083,rubber,None,.00052,112)
        collar('Cover',.0335,.026,.0001,.0044,rubber,None,.00067,112)
        collar('Groove',.0312,.0305,.0043,.00494,rubber,None,.0002,112)
        collar('Wiper',.027,.0248,.0006,.00822,bead,None,.00048,112)
        collar('Lip',.026,.02465,.00145,.00585,rubber,None,.00034,112)
        collar('Spring',.0285,.0267,.0046,.0066,steel,None,.00082,112)
        for i in range(16):
            t=i*tau/16
            block('Serration',(.0336*cos(t),.0336*sin(t),.00828),(.0017,.00034,.0004),rubber,rot=(0,0,t+.43))
    with Kit('Returnable box') as tray:
        d=.408
        block('Bottom',(0,0,.002),(d,d,.004),kraft,None,.00087)
        block('Liner',(0,0,.005),(d-.008,d-.008,.002),lining,None,.00025)
        for i in (-1,1):
            block('Crease / side',(i*.201,0,.017),(.006,d,.031),kraft,None,.00094)
            block('Crease / width',(0,i*.201,.017),(d-.012,.006,.031),kraft,None,.00094)
            block('Fold / side',(i*.201,0,.0324),(.0055,d-.001,.00052),edge,None,.00019)
            block('Fold / width',(0,i*.201,.0324),(d-.012,.0055,.00052),edge,None,.00019)
            block('Stock',(i*.1985,0,.015),(.002,.396,.022),lining,None,.00043)
        for n in (-1.5,-.5,.5,1.5):
            block('Divider',(0,n*.079,.015),(.395,.0013,.018),lining,None,.00021)
            for cell in range(-2,3):
                block('Side wall',(n*.079,cell*.079,.015),(.0013,.0777,.018),lining,None,.00017)
        for y in range(-2,3):
            for x in range(-2,3):
                part.at((x*.079,y*.079,.00597))
        p=null('Inventory ID',(0,-.2041,.017),rot=face)
        rectplate('Self-adhesive',(0,0,.00013),(.318,.023),label,p)
        rectplate('Marker',(-.148,0,.0002),(.022,.023),stamp,p)
        type3('B',(-.148,.00054,.00032),.019,label,p)
        type3('OUTER SEAL',(-.124,0,.00032),.014,ink,p,align='LEFT')
        type3('25     PCS',(-.005,0,.00032),.014,ink,p,align='CENTER')
        for i in range(56):
            rectplate('Bar',(.057+.00165*i,0,.00031),(.00053+(i*29%17)*.000056,.0135),ink,p)
        type3('25   /   25',(.20413,.035,.016),.018,ink,None,(pi/2,0,pi/2))
    if a.shot in ('stores','lineside'):
        full=a.shot=='stores'
        tray.at((-.321,.008,0),(0,0,rad(-1.12)))
        if full:tray.at((.116,.008,0),(0,0,rad(.74)))
        for j in range(4 if full else 6):
            x=(.409 if full else -.023)+.083*(j%2)
            y=(.045 if full else .09)-.087*(j//2)
            part.at((x,y,0))
        desk=rectplate('Desk shadow',(0,0,-.00016),(2,2),mat('Uncoated','c9b685',0,.78))
        desk.is_shadow_catcher=True
        sky('f6f6fa',.46)
        soft('Window',(-.52,.426,1.1),T,(.49,.34),42,'fff5ec')
        soft('Rail',(.274,-.031,.427),T,(.266,.545),4.55,'ffe3cd')
        soft('Back',(.37,.5,.35),T,(.46,.24),5.4,'e0e6ff')
        sun((-.44,.7,1),1.6,7,'fff1d6')
        stage.C.data.type='ORTHO'
        stage.C.data.ortho_scale=1.121
        lens((0,-.034,2),T)
        return lambda t:None
    bottom=tray.at((-.046,.06,0),(0,0,rad(-14)))
    upper=tray.at((.042,-.042,.03272),(0,0,rad(9)))
    floor=rectplate('Shadow receiver',(0,0,-.00016),(4,4),mat('Warm bounce','96763b',0,.69))
    floor.is_shadow_catcher=True
    sky('d7e5f3',.32)
    soft('Strip',(-.42,.01,.92),T,(.14,.86),13,'f9f4ee',12)
    soft('Edge',(.28,.53,.31),T,(.61,.18),8.72,'fff5ea',-30)
    soft('Window',(.68,-.06,.4),T,(.31,.78),5.5,'deebff',3)
    soft('Fill',(-.28,-.75,.2),T,(.39,.61),2.48,'fff5e0',12)
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=-.46
    def pose(t):
        upper.location.z=.03272+.028*t
        lens((.21,-.787,1.185),(.016,-.016,.032),60,focus=1.371,aperture=11)
    return pose


def gauge(a,scene):
    """A separate lens on the same gauge, not a raster crop of the fly-through."""
    import evidence
    parent=null("Stone bench",(-.196,-.022,0))
    part=evidence.stand(parent)
    slab=mat("Slate","232729",.42,.43)
    block("Bench",(0,0,-.056),(1.42,1.21,.112),slab,None,.004)
    for i in range(-6,7):
        block("T slot",(.046*i,-.25,-.0018),(.005,.69,.007),slab,None,.001)
    sky('585f65',.26)
    soft("Strip 1",(-.3,.074,.39),T,(.063,.49),2.73,'edf5ff',-6)
    soft("Strip 2",(.07,-.31,.32),(0,0,.28),(.116,.376),2.93,'ffb263',12)
    soft("Strip 3",(.39,.024,.43),(0,0,.169),(.38,.095),3.92,'ffedd3',0)
    soft("Bounce",(-.08,.37,.48),(0,0,.24),(.4,.19),2.43,'faf5ff',17)
    scene.view_settings.look='AgX - High Contrast'
    scene.view_settings.exposure=-.49
    if a.shot=='signoff':
        # The second possible reply is still conditional on final inspection.
        # Shoot into the check stand used in both of the earlier scenes.
        g=part.needle.parent
        rim=worn(mat("Fluted brass","ad8c56",.81,.265),425,.22,.36,.064,.000025)
        black=mat("Check ring","332d2b",.64,.27)
        collar("Bezel",.04465,.0399,.0178,.0198,rim,g,.00037)
        collar("Bezel insert",.04472,.0431,.0192,.0202,black,g,.00027)
        for j in range(188):
            a=j*tau/188
            block("Thumb grip",(.04438*sin(a),.04438*cos(a),.0166),(.00082,.00109,.0046),rim,g,.00018,(0,0,-a))
        # A shallow inset revolution counter, below the sweep of the hand.
        counter=null("Counter",(0,.0131,.01601),g)
        vermilion=mat("Vermilion lacquer","a83421",.12,.36)
        bone=mat("Counter / eggshell","e8dfd0",.02,.44)
        disk("Lower dial",(0,0,.000024),.00866,.000046,bone,counter,80)
        collar("Counter rim",.00866,.00837,.00005,.00008,black,counter,0)
        for j in range(50):
            angle=j*tau/50
            d=.00135 if j%5==0 else .00066
            block("Minor tick",((.00776-d/2)*sin(angle),(.00776-d/2)*cos(angle),.000084),(.00014,d,.00002),black,counter,0,(0,0,-angle))
            if j%10==0:
                type3(str(j//5),(.00496*sin(angle),.00496*cos(angle),.000101),.00248,black,counter)
        rod("Total",(-.0015,.00045,.000143),(.00624,-.00198,.000143),.000073,vermilion,counter,12)
        disk("Spindle",(0,0,.000143),.00076,.000122,rim,counter,20)
        for side in (-1,1):
            screw=null("Face fastener",(.01525*side,-.002,.01604),g,(0,0,rad(31+side*53)))
            disk("Sleeve",T,.00141,.00007,black,screw,44)
            disk("Screw",(0,0,.00015),.00114,.00027,rim,screw,44,.000084)
            block("Groove",(0,0,.000302),(.00025,.00205,.000048),black,screw)
        type3("10 mm",(0,-.01622,.01621),.0024,black,g)
        collar("Dial perimeter",.03911,.03899,.01609,.01614,black,g,0)
        disk("Pin", (0,0,.01811),.00124,.00042,rim,g,42,.00018)
        disk("Shield",(0,0,.01894),.0403,.00066,glass("Sapphire","dce5ea",.042,.039),g,128)
        for s in (-1,1):
            a=s*tau*.035
            tab=null("Movable limit",(.0405*sin(a),.0405*cos(a),.02006),g,(0,0,-a))
            block("Adjuster",(0,0,0),(.0034,.0059,.00082),black,tab,.00016)
            block("Tolerance mark",(0,-.00047,.00045),(.00068,.0042,.00012),rim,tab,0)
        bpy.context.view_layer.update()
        at=g.matrix_world@V((0,0,.01625))
        soft("Inspection light",(.106,.157,.385),at,(.021,.151),.325,"fff7ee",31)
        def check(t):
            angle=tau*t
            part.front.rotation_euler.z=angle
            part.needle.rotation_euler.z=.333+.099*sin(angle)+.033*sin(3*angle-.2)
            loc=at+V((-.116+.069*sin(angle),.237+.021*cos(angle),.036-.024*cos(angle)))
            lens(loc,at,49.6,(-.167,-.003),-5.6,(loc-at).length-.001,14.2)
        return check
    def pose(t):
        focus=(.003,.001,.246)
        # The hub turns under a stationary probe. The camera creeps on an arc.
        angle=tau*t
        part.front.rotation_euler.z=angle
        part.needle.rotation_euler.z=.12*sin(angle)+.035*sin(3*angle)
        loc=V((.051+.098*sin(angle),.574+.027*cos(angle),.413+.014*cos(angle)))
        lens(loc,focus,40.2,(-.212,.012),-4.2,(loc-V(focus)).length,5.85)
    return pose
