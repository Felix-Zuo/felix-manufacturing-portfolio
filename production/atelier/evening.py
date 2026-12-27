"""One station is on hold. Navy glazing, a red stack light and a moving focus pull."""
from shopfit import *
import stage

def illuminate(s):
    s.view_settings.look='AgX - Medium High Contrast'
    s.view_settings.exposure=-1.29
    sky('25426f',.152)
    for ob in bpy.data.materials:
        if ob.name.startswith('Sky •'):
            shader(ob).inputs['Emission Strength'].default_value=.092
            for n in ob.node_tree.nodes:
                if n.type=='VALTORGB':
                    for e,code in zip(n.color_ramp.elements,['314874','936473']):e.color=rgba(code)
    for x in [-7,8.1,23.3,33]:
        soft('Blue hour',(x,19.8,5.8),(x-2,0,1.07),(15.2,6.3),1090,'6f95ff')
        soft('Glass wall',(x,-13.73,6.05),(x,1,1.07),(15.2,6.65),938,'7390eb')
        for y in (-1.18,5.18,15.23):
            soft('Night shift',(x,y,7.16),(x+.16,y+.04,0),(14,.51),261,'f2f8ff')
    for x in range(0,34,5):
        soft('Door light',(x,-13.78,2.94),(x,-11,.5),(2.96,.13),118,'ffbb55')
    soft('Amber return',(7.69,6.431,4.28),(9.22,3.62,.6),(4.18,.37),98,'ff8f36')
    soft('Warm line',(3.81,.15,4.01),(.1,0,2.72),(2.91,.22),54,'ff9d49',-26)
    soft('Edge',(.17,-2,4.31),(1.16,-.2,3.1),(3.61,.45),84,'8abaff')
    soft('Reflection',(.073,1.235,3.414),(1.16,-.2,3.1),(.48,1.27),11.3,'fafaff',-7)

def beacon():
    m=finish_set()
    q=null('Interlock beacon',(1.17,-.185,2.815))
    disk('Base',(0,0,.016),.059,.032,m.frame,q,64,.003)
    disk('Washer',(0,0,.034),.052,.005,m.alu,q,64,.001)
    disk('Stem',(0,0,.111),.018,.165,m.chrome,q,64,.002)
    for i in range(3):
        a=i*tau/3
        bolt(q,(.041*cos(a),.041*sin(a),.038),.006,(0,0,0))
    disk('Grommet',(0,0,.173),.034,.043,m.black,q,64,.004)
    disk('Housing',(0,0,.198),.050,.039,m.frame,q,64,.003)
    ferrule=glass('Lens cover','ced7df',.11,.075)
    f=mat('Held • frosted lens','ff1e09',.1,.21,5.5)
    led=mat('Held • diodes','ff4d0d',.1,.27,22.)
    dim=mat('Unlit diode','b79b71',.58,.25)
    for i,c in enumerate([mat('Lower','193d32',.26,.17),mat('Middle','68351a',.26,.17),f]):
        z=.248+i*.076
        disk('Diffuser',(0,0,z),.0396,.071,c,q,84,.002)
        disk('O-ring',(0,0,z-.037),.051,.006,m.black,q,84,.001)
        disk('Gasket',(0,0,z-.033),.049,.0025,m.chrome,q,84,.0005)
        collar('Sleeve',.0485,.0473,z-.033,z+.034,ferrule,q,0,88)
        for k in range(32):
            a=k*tau/32
            block('Emitter',(.04*cos(a),.04*sin(a),z),(.002,.0028,.049),led if i==2 else dim,q,0,(0,0,a))
        for j in range(9):
            center=z-.029+j*.0072
            collar('Lens fluting',.0495,.044,center,center+.0029,m.smoke,q,0,92)
    disk('Lip',(0,0,.438),.0515,.009,m.black,q,88,.001)
    disk('Cap',(0,0,.454),.051,.028,m.frame,q,88,.004)
    for y in range(-2,3):
        block('Sound port',(0,.009*y,.468),(.052-.005*abs(y),.003,.001),m.black,q,.0004)
    light=bpy.data.lights.new('Alarm cast','POINT')
    light.energy=2.81;light.color=rgba('ff2609')[:3];light.shadow_soft_size=.084
    link('Alarm cast',light,(1.143,-.108,3.191))
    def animate(t,total):
        # A solid hold light, subtly brighter twice per cycle, never a flash.
        pulse=.5-.5*cos(tau*2*t)
        for lit,lo,hi in [(f,4.1,9.8),(led,13.,26.)]:
            power=shader(lit).inputs['Emission Strength']
            power.default_value=mix(lo,hi,pulse)
            if total:power.keyframe_insert(data_path='default_value',frame=round(t*total))
        light.energy=2.8+4.12*pulse
        if total:light.keyframe_insert(data_path='energy',frame=round(t*total))
    return animate

def camera(t):
    aimpt=V((1.17,-.185,3.215))
    a=t*tau
    arc=.5-.5*cos(a)
    loc=V((.035-.982*arc,-.687+.014*sin(a),3.29+.354*arc))
    # The nearest lamp remains at 68% of the gate as we track past the line.
    r=(loc-aimpt).length
    diopters=(1-.88*arc)/r+.88*arc/9.19
    lens(loc,aimpt,43.-8*arc,(-.117,-.026),-1.6+1.47*sin(a),1/diopters,2.5)
