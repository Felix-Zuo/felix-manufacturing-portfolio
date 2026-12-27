"""The very same CNC and rail as the aisle footage, now presented en face.

Three machines under one bridge. The carriers move with X at clearance only.
Work is exchanged inside the covered transfer opening, never in mid-air.
"""
from stage import *
from shopfit import *
import stage
def make(a,scene):
    m=finish_set()
    dark=mat('Factory datum','222325',.17,.53)
    with Kit('Machining centre') as bay:
        turning()
    for i,c in enumerate('CBA'):
        bay.at((3.6*i,0,0),(0,0,pi))
        # The text is a station designation, independent of reading language.
        type3('C4   /   '+c,(i*3.6-.876,.08,2.611),.143,dark,None,(pi/2,0,pi))
        block('Upright',(i*3.6-.658,-2.72,1.451),(.841,.532,2.84),m.coal,None,.078)
        for y in [0,1]:
            x=i*3.6+(.312*y)
            line('Return',[(x,-2.33,3.07),(x,-2.33,3.565),(x-.41,-2.71,3.55),(i*3.6-.748+y*.22,-2.71,2.712)],.077,m.alu if y else m.black)
        for j in range(5):
            block('Vent',(i*3.6-.143+j*.068,-2.285,3.212),(.051,.334,.022),m.steel,None,.005)
    rail=gantry(-1.72,9.374);place=loader(rail)
    blank=bpy.data.objects['Turned wheel flange']
    neck=bpy.data.objects['Receiver']
    # The vertical transfer ends 24 cm inside the port. The corresponding
    # part is hidden only after its entire contour is behind the enclosure.
    floor=mat('Neutral cyclorama','e7e7df',.12,.53,.368)
    block('Floor',(3.,0,-.204),(104.,113.,.402),floor)
    sky('f1f3fb',.733)
    soft('Low sky',(6.246,5.013,6.531),(4,0,2.3),(4.16,5.806),565,'f3f8ff')
    soft('Back wall',(2.81,-4.7,5.144),(3.,-2.,1.03),(13.4,1.72),598,'eef5ff')
    soft('Spot',(10.81,.253,5.971),(6.,-.212,1.87),(2.9,4.68),238,'ffe5c4')
    soft('Floor',(-2.2,2.24,3.11),(-.14,-2,1.54),(3.84,5.12),156,'fffef2')
    sun((7.,-6.,9.),2.08,3.24,'fff4dd')
    soft('Background',(3.698,-8.,7.),(3.698,-12.,0.),(31.,8.),1198,'eef5ff')
    scene.view_settings.look='AgX - High Contrast'
    scene.view_settings.exposure=-.517
    stage.C.data.type='ORTHO';stage.C.data.ortho_scale=13.434
    def pose(t):
        x=7.2-3.6*(smooth(.144,.426,t)-smooth(.619,.901,t))
        z=3.338-.913*(1.-smooth(.012,.128,t)+smooth(.431,.507,t)-smooth(.527,.613,t)+smooth(.908,.997,t))
        place(x,z)
        for ob in (blank,neck):
            ob.hide_render=.518<t<.988
            if a.total:ob.keyframe_insert('hide_render',frame=round(t*a.total))
        lens((3.698,27.04,9.536),(3.698,-.6,3.167),44)
    return pose