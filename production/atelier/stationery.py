"""Two overhead portraits, a shop floor clipboard and a sewn binding.
The content on top of the paper is selectable, localized HTML.
"""
from stage import *
import stage
from pocket import path
from unit import outline, loop, brushed
from random import Random

def zinc():
    return brushed("Zinc","d0d1d0",.226,.03,1.6)

def stock(name,tint,scale=5):
    m=worn(mat(name,tint,.007,.69),scale,.48,.8,.28,.000088)
    q=node(m,"TexNoise",tex(m))
    q.inputs["Scale"].default_value=scale*.67
    q.inputs["Detail"].default_value=3.3
    base=rgba(tint)
    connect(m,lerp(m,q.outputs[0],rgba(tuple(c*.78 for c in base[:3])),rgba(tuple(c*1.1 for c in base[:3]))),shader(m).inputs['Base Color'])
    return m
def prop_light(width):
    lens((0,0,1.1),T,45)
    stage.C.rotation_quaternion=Q((1,0,0,0))
    stage.C.data.type='ORTHO';stage.C.data.ortho_scale=width
    sky('e7e8ff',.41)
    soft("North window",(-.49,.302,.408),T,(.216,.283),7.91,'fff7ed')
    soft("Bounce",(.234,-.34,.486),T,(.42,.37),2.47,'f8ecd6')
    soft("Rim",(.31,.137,.14),T,(.08,.37),1.69,'fff7f0')
    sun((-.95,.61,.85),1.98,6.4,'fff7ef')
    deck=block('Shadow', (0,0,-.003),(1,1,.006),mat('Matte','7c573a',0,.7))
    deck.is_shadow_catcher=True

def pencil(p):
    hard=mat("Graphite","151617",.6,.32)
    zinc_color=zinc()
    rubber=mat("Grip","241c1a",.03,.61)
    paint=mat("Enamel","19191a",.32,.305,coat=.21)
    bright=mat("Ink","f4d7b3",.09,.315)
    vermilion=mat("Advance","e14313",.13,.26,coat=.32)
    m=null("Pencil", (184,2,6.25),p,(0,0,-.161))
    axis=null("Axis",T,m,(-pi/2,0,0))
    disk("Upper barrel",(0,0,14.65),5.88,101.3,paint,axis,6,.132)
    disk("Nut",(0,0,65.88),5.46,3,vermilion,axis,32,.3)
    disk("Guide",(0,0,70),4.72,5.3,hard,axis,24,.21)
    disk("Cap",(0,0,76.3),4.66,7.5,zinc_color,axis,40,.52)
    disk("Eraser",(0,0,81),3.8,2.25,vermilion,axis)
    disk("Knurled grip",(0,0,-53),6.21,35,zinc_color,axis,72,.64)
    for i in range(20):
        y=-68+i*1.59
        collar('Turn',6.25,6.13,y,y+.6,hard if i in (0,1,18,19) else zinc_color,axis,.041,48)
    for i in range(28):
        a=i*tau/28
        line('Knurl',[(6.24*cos(a+.145*j),6.24*sin(a+.145*j),-64.73+j*1.73) for j in range(15)],.088,zinc_color,axis,False,1)
    turned("Nose",[(1.3,-82),(1.83,-81.4),(5.48,-73),(5.48,-70.46),(.6,-70.46),(.6,-82)],zinc_color,axis)
    disk('Sleeve',(0,0,-84),1.02,4.28,zinc_color,axis,36,.125)
    disk('Lead',(0,0,-87),.47,2.1,hard,axis,16)
    block("Tongue",(0,48,7.07),(4.4,36,1.5),zinc_color,m,.7)
    block("Fold",(0,65,4.17),(4.16,1.78,6.37),zinc_color,m,.57)
    block("Return",(0,31.8,6.44),(3.63,2.68,1.89),hard,m,.78)
    type3("0.5    /    HB",(.02,-6,5.11),3.82,bright,m,(0,0,pi/2))

def clip_board(p):
    cork=stock("Vulcanised fibre","754027",3)
    back=stock("Pressed fibre","2f2824",1.7)
    metal=zinc()
    clip=mat("Enamelled clamp","252221",.56,.258,coat=.38)
    white=stock("Foolscap","f9f5e9")
    mid=stock("Leaves","e8ddc6")
    brass=mat("Rivet","d58323",.846,.25)
    kraft=stock("Kraft","ebb171")
    register=null("Schedule",(-119,-1,.23),p,(0,0,rad(4.5)))
    outline("Kraft", [path(156,267,2)]+[loop(1.49,24,-72,-123+8.48*j) for j in range(30)],-.15,.15,kraft,register,.046)
    carrier=null("Backer",(33,-3,.42),p)
    outline("Backer",[path(250,320,9.4)],0,4.37,cork,carrier,.46)
    outline("Working surface",[path(249.3,319.3,9.2)],4.37,5.02,back,carrier,.235)
    for k in range(9):
        leaf=null("Sheets",(0,-1.8,5.02+.261*k),carrier,(0,0,rad([.1,-1.39,.4,.85,.512,-.72,.24,-.5,0][k])))
        outline("Offset paper",[path(228,276,.95)],0,.258,white if k%2==0 else mid,leaf,.035)
    fixture=null("Clip",(0,134,7.393),carrier)
    outline("Base",[path(115,26,4.16)],0,2.13,metal,fixture,.29)
    outline("Hanger",[path(34,32,5),loop(5.55,48,0,9)],-1.5,.04,metal,
            null("Slide",(0,14,0),fixture),.283)
    for k in (-1,1):
        disk('Pressed rivet',(48*k,5,2.55),4.3,.95,clip,fixture,36,.38)
        collar('Collar',4.05,1.36,2.92,3.33,metal,fixture,.122,36,(48*k,5,0))
        for i in [-1,1]:
            a=31*k+7*i
            block("Flange",(a,0,6.3),(1.83,14.86,11.5),metal,fixture,.69)
        disk("Pin",(31*k,0,9.25),2.54,20.55,clip,fixture,32,.29,(0,pi/2,0))
        coil=[(31*k-5+i/16,4*cos(i*tau/24),9.3+4*sin(i*tau/24)) for i in range(161)]
        line("Coil",coil,.705,metal,fixture,False,2)
        for u in [-1,1]:
            disk("Pivot",(31*k+u*10.5,0,9.25),3.48,1.56,brass,fixture,32,.23,(0,pi/2,0))
        line("Grip",[(38*k,0,9.25),(45*k,-1,9.04),(48*k,-5,7.73),(50*k,-16,3.86),(48*k,-19,2.4),(43*k,-19,2.4)],1.67,metal,fixture)
        block("Foot",(43*k,-19,2.53),(14,6.83,5.35),clip,fixture,1.33)
    rod("Bail",(-43,-19,2.37),(43,-19,2.37),1.65,metal,fixture,36)
    block("Finger plate",(0,1,12.08),(43.55,21.19,4.12),clip,fixture,1.45,(-.2,0,0))
    for i in range(5):
        block("Rib",(0,-4+i*2.46,15.28-.49*i),(34.54,1.17,.82),clip,fixture,.386)
    pencil(p)


def make(a,scene):
    p=null('Work surface',scale=.001)
    if a.shot=='hold':
        prop_light(.300);tag(p)
    elif a.shot=='folio':
        prop_light(.44);clip_board(p)
    else:
        prop_light(.44);binding(p)
    return lambda t:None


def binding(p):
    linen=worn(mat('Bookcloth','762d20',rough=.47,coat=.148),1.3,.33,.64,.39,.00023,(1,5,1))
    gilded=mat('Impression','ba843c',.71,.325)
    paper=[stock('Page',d,4.2) for d in ['ebd8b6','d3b898','f0e3ca','fcf4dd','fff5df']]
    satin=worn(mat('Satin','93251b',.28,.38),2,.24,.63,.27,.000136,(5,1,1))
    ribbon=mat('Selvedge','c85028',.18,.42)
    b=null('Binding',(0,17,.21),p)
    rng=Random(17011)
    for s in [-1,1]:
        cover=null('Boards',(s*94.2,0,0),b)
        outline("Cover",[path(182.6,239,5)],0,5.7,linen,cover,1.35)
        outline('Blind rule',[path(180,236,4.28),path(179.13,235.13,4)],5.703,5.838,gilded,cover,.023)
        outline('Endpaper',[path(176.26,232,3.56)],5.69,6.24,paper[0],cover,.19)
        # Each signature has a rolled gutter. The fore edge fans a little
        # as the book opens. No per-pixel warp is applied to the text.
        for leaf in range(34):
            w=168.58+leaf*.26+1.32*rng.random()
            h=112+rng.random()*.98
            f=leaf/33
            off=rng.uniform(-.88,.88)
            v=[];faces=[]
            for i in range(81):
                u=i/80
                z=6.42+leaf*.675+f*(8.8*(1-exp(-u*9.5))-5.4*pow(u,1.53)-7.54*exp(-u*25))
                x=s*(1.35+w*u)
                for y,dz in [(-h,0),(h,0),(h,.665),(-h,.665)]:
                    v.append((x,y+off,dz+z))
                if i:
                    j=4*i
                    for k in range(4):
                        r=(k+1)%4
                        face=(j-4+k,j-4+r,j+r,j+k)
                        faces.append(face if s>0 else face[::-1])
            faces+=[(0,3,2,1),(320,321,322,323)] if s>0 else [(1,2,3,0),(323,322,321,320)]
            # Quad normals on the page top point towards the camera.
            mesh('Leaves',v,faces,paper[4 if leaf==33 else rng.randrange(4)],parent=b)
    block('Backbone',(0,0,4.15),(11.73,238.55,6.34),linen,b,2.63)
    block('Thread',(0,0,11.5),(2.69,224.3,16.2),paper[1],b,1.75)
    block('Gutter',(0,0,20.04),(2.7,224,1.74),paper[0],b,.86)
    # Bookmark at the head of the notes page with a stitched selvedge.
    v=[];f=[];n=51
    strips=[-6.9,-5.89,0,5.89,6.9]
    for i in range(n):
        u=i/(n-1)
        for k,x in enumerate(strips):
            y=119-u*63+(4.96 if k==2 else 0)*u**9
            z=35.56+2.65*exp(-((u-.166)*9)**2)-11.36*exp(-u*27)+.251*sin(x*1.4+u)
            v.append((x+132+5.7*(1-u),y,z))
            if i and k:
                j=i*5+k
                f.append((j-6,j-1,j,j-5))
    o=mesh('Ribbon',v,f,satin,parent=b,smooth=True)
    o.data.materials.append(ribbon)
    for face in o.data.polygons:face.material_index=1 if face.index%4 in (0,3) else 0
    o.modifiers.new("Weave","SOLIDIFY").thickness=.26
    lens((0,-.254,1.1),T,45)


def tag(p):
    # String loop passes down through the eye and around the back. All knots
    # and eyelets are lit together, not screen-space strokes.
    bpy.data.objects['Shadow'].hide_render=True
    stage.S.view_settings.exposure=-.62
    tag=stock("Luggage card","ff540b",2.7)
    rim=mat('Bright Brass','cab18a',.89,.255)
    dark=mat('Nickel','444448',.88,.227)
    under=stock('Edge','743313')
    ivory=[stock("Cord",k) for k in ('f4dfb6','ded3be','e8d7b2')]
    graph=[(80,49),(55,74),(-55,74),(-80,49),(-80,-137),(80,-137)]
    outer=[graph,loop(6.5,80,0,55)]
    outline("Laminate",outer,.01,.64,under,p,.06)
    outline("Hold",outer,.64,.915,tag,p,.057)
    collar("Kraft dot",13.16,6.41,.92,1.26,under,p,.076,96,(0,55,0))
    collar("Eyelet",9.59,5.94,1.26,2.4,rim,p,.41,96,(0,55,0))
    collar("Collar",6.5,5.93,-.21,1.26,dark,p,.048,96,(0,55,0))
    collar("Lip",7.67,6.7,2.39,2.61,rim,p,.077,96,(0,55,0))
    for i in range(28):
        x=12.45+i*1.78
        block('Cut',(x,-128.3,1.002),(.64 if i%3 else 1.55,6.3,.14),dark,p,.04)
    for x in range(37):block('Perforation',(-75+4.12*x,-119,1.0),(1.75,.32,.133),under,p,.04)
    # Braided cellulose, four ends. Two threads twist and return to the back.
    for side in [-1,1]:
        for i in range(3):
            way=[]
            for j in range(230):
                u=j/229
                v=tau*i/3+u*73.45
                y=163-104*u
                x=(2.3+.5*sin(u*16.2)+1.46*(1-smooth(0,.8,u)))*side
                z=5.32+1.67*sin(u*pi)+1.47*(1-smooth(.81,1,u))
                way.append((x+.97*sin(v),y,z+.97*cos(v)))
            x=2.41*side+.81*sin(i*tau/3)
            way.extend([(x,55.4,4.2+.86*cos(i*tau/3)),(x,54+i*.62,.11),(x,54.9,-3),(x,62,-4),(side*3.71,75,-3),(side*1.91,93,1.28)])
            line('Plait',way,1.061,ivory[i],p,False,2)
    for i in range(6):
        y=90+i*2.33
        line('Binding',[(6.23*sin(u*tau/40),y+.4*cos(u*tau/40)+.32*sin(u*tau/40),5.4+4.12*cos(u*tau/40)) for u in range(41)],1.31,ivory[i%3],p,False,2)
