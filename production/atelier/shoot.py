"""Offline stills and shot ranges. No desktop window or production credentials."""
import argparse, traceback
import os,sys,time,subprocess

def yield_requested():
    """An optional list applies only to this render, never to the host."""
    names={n.strip().casefold() for n in os.getenv('STUDIO_YIELD_TO','').split(',') if n.strip()}
    if not names:return False
    import psutil
    return any((p.info.get('name') or '').casefold() in names for p in psutil.process_iter(['name']))

def admit():
    # The renderer shares a workstation. Check available memory before
    # importing Blender as well as between shots. Stay off a busy GPU.
    import psutil
    while True:
        if yield_requested():
            time.sleep(18)
            continue
        try:
            line=subprocess.check_output(['nvidia-smi','--query-gpu=memory.free,temperature.gpu,utilization.gpu','--format=csv,noheader,nounits'],creationflags=0x08000000 if os.name=='nt' else 0,text=True)
            free,temp,use=map(int,line.splitlines()[0].split(','))
        except (OSError,ValueError,subprocess.CalledProcessError):
            return
        if free>3400 and use<48 and temp<78 and psutil.virtual_memory().available>2.13*1024**3:return
        print('Waiting for idle resources',free,temp,use,flush=True)
        time.sleep(16)

if __name__=='__main__' and 'CPU' not in sys.argv and '--draft' not in sys.argv:
    admit()
from stage import *
import stage
def parser():
    p=argparse.ArgumentParser()
    p.add_argument('shot')
    p.add_argument('--frames',default='0',help='0,0.5,1 or inclusive 0:75[:delta] indices')
    p.add_argument('--total',type=int,default=0)
    p.add_argument('--w',type=int,default=912);p.add_argument('--h',type=int,default=0)
    p.add_argument('--samples',type=int,default=8)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--blur',type=float,default=0)
    p.add_argument('--device',default='OPTIX');p.add_argument('--threads',type=int,default=3)
    for key in ['alpha','raw','oidn','clay','inspect','draft','skip']:
        p.add_argument('--'+key,action='store_true')
    return p.parse_args()

def render(a):
    scene,camera=init(a)
    if a.shot in ('studio','entry','orbit','exploded','sweep','jewel','label'):
        import unit
        sample=unit.make(a,scene)
    elif a.shot in ('rebound','shade','sheaf'):
        import lightmeter
        sample=lightmeter.make(a,scene)
    elif a.shot=='dial':
        import timepiece
        sample=timepiece.make(a,scene)
    elif a.shot=='swatches':
        import swatches
        sample=swatches.make(a,scene)
    elif a.shot=='platter':
        import platter
        sample=platter.make(a,scene)
    elif a.shot in ('folio','bound','hold'):
        import stationery
        sample=stationery.make(a,scene)
    elif a.shot in ('pocket','leads'):
        import pocket
        sample=pocket.make(a,scene)
    elif a.shot=='balance':
        import balance
        sample=balance.make(a,scene)
    elif a.shot in ('adrift','waterline','drop'):
        import roads
        sample=roads.make(a,scene)
    elif a.shot in ('gauge','signoff'):
        import packing
        sample=packing.gauge(a,scene)
    elif a.shot in ('tray','stores','lineside'):
        import packing
        sample=packing.make(a,scene)
    elif a.shot.startswith(('shop','gantry','takt','bench','paper','aisle','late')):
        import hall
        sample=hall.make(a,scene)
    else:
        import desk
        sample=desk.make(a,scene)
    a.out.mkdir(parents=True,exist_ok=True)
    if ':' in a.frames:
        k=[int(x) for x in a.frames.split(':')]
        frames=[(i,i/(a.total or k[1] or 1)) for i in range(k[0],k[1]+1,k[2] if len(k)>2 else 1)]
    else:frames=list(enumerate(map(float,a.frames.split(','))))
    print('BUILD',len(bpy.data.objects),'objects',len(bpy.data.materials),'materials',len(bpy.data.meshes),'meshes',flush=True)
    if a.clay:
        over=mat('Porcelain','c1c2c0',0,.61)
        for o in list(bpy.data.objects):
            if o.type=='MESH' and o.data.materials and not o.data.materials[0].name.startswith(('Light','Glass','Glass.','Sky','Sun')):
                o.data.materials[0]=over
    if a.inspect:
        from audit import report
        report(scene,a.out/(a.shot+'.json'))
    actors=[]
    if a.blur>0 and a.total:
        # Bake true subframe camera/rig motion. Only moving rigid transforms need keys.
        actors=[o for o in scene.objects if o==camera or o.name in ('Axis X','Axis Z','Axis X.001','Axis Z.001','Gauge sweep','Blue Fern','Transfer vehicle','Driven hub • five studs','Wheel flange','Wheel seal','Outboard row','Inboard row','Stationary outer ring','Pressed race','Encoder','Fill sweep')]
        stage.R.use_motion_blur=True;stage.R.motion_blur_shutter=a.blur
        scene.frame_start=0;scene.frame_end=a.total
        for i in range(0,a.total+1):
            sample(i/a.total)
            for o in actors:
                for p in ['location',('rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler')]:
                    o.keyframe_insert(data_path=p,frame=i)
            for p in ['lens','shift_x','shift_y','dof.focus_distance','dof.aperture_fstop']:
                camera.data.keyframe_insert(data_path=p,frame=i)
    for i,t in frames:
        out=a.out/(a.shot+'-%04d.png'%i)
        if a.skip and out.is_file() and out.stat().st_size>5000:
            with open(out,'rb') as ref:
                ref.seek(-8,2)
                if ref.read()==b'IEND\xaeB`\x82':continue
        if len(frames)>8 and a.device!='CPU':
            import psutil
            if yield_requested():
                print('PARK',i,'Priority to foreground',flush=True)
                raise SystemExit(75)
            # Relaunch the worker after a snapshot when the foreground needs
            # memory. The launcher stays small, without importing Blender.
            try:
                av=psutil.virtual_memory().available
                line=subprocess.check_output(['nvidia-smi','--query-gpu=memory.free,temperature.gpu','--format=csv,noheader,nounits'],creationflags=0x08000000 if os.name=='nt' else 0,text=True)
                unused,celsius=map(int,line.splitlines()[0].split(','))
                if unused<2450 or celsius>=80 or av<900*1024**2:
                    print('PARK',i,unused,celsius,round(av/2**20),flush=True)
                    raise SystemExit(75)
            except (OSError, ValueError,subprocess.CalledProcessError):pass
            time.sleep(.156)
        ts=time.monotonic()
        if actors:scene.frame_set(i)
        else:sample(t)
        if not a.draft:
            stage.R.filepath=str(out.absolute())
            bpy.ops.render.render(write_still=True)
        print('FRAME',out.name,'%.6f'%t,'%.2f s'%(time.monotonic()-ts),flush=True)
if __name__=='__main__':render(parser())
