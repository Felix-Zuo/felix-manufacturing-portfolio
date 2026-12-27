"""Light-only Cycles passes. Camera and solids retain their exact landing pose.

Alternate illumination is stored at the same overscan as the moving plates.
Each plate records the cast shadows and glossy response of the actual geometry.
"""
from copy import copy
from stage import V, aim, soft

def make(args,scene):
    a=copy(args)
    a.shot={'rebound':'bench','shade':'office','sheaf':'journal'}[args.shot]
    if a.shot=='bench':
        import hall
        end=hall.make(a,scene)
    else:
        import desk
        end=desk.make(a,scene)
    end(1.)
    # A moving reflection from the robot passes the indicator bench. A large
    # apparent light source gives the five fasteners a connecting highlight.
    if a.shot=='bench':
        hub=(1.956,1.548,1.042)
        sunspot=soft('Bounced skylight',(1.72,.77,2.33),hub,(.665,.231),26.5,'e8f1ff')
        sunspot.rotation_mode='QUATERNION'
        def pose(t):
            at=V((1.24+t*1.395,.76,2.125))
            sunspot.location=at
            sunspot.rotation_quaternion=aim(at,hub)
    else:
        # A cloud moving in front of the warm direct source. Reflected sky
        # light is constant and the active display is self-illuminated.
        scene.objects['Sun'].data.energy*=.19
        def pose(t): pass
    return pose
