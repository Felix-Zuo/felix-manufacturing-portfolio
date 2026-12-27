"""Render only the requested plates, serially. A worker never owns the
GPU while waiting for free resources. A completed frame is a checkpoint.
Run with the same interpreter as shoot.py. See docs/shift-17.md.
"""
from pathlib import Path
import subprocess as sp
import time,argparse,sys,os

# Last inclusive index, time denominator, sample count, width, extra arguments.
SHOTS={
    'entry':(285,285,48,2304,'--alpha'),
    'aisle':(110,110,48,2048,'--inspect'),
    'shop':(190,190,48,2048,''),
    'bench':(174,174,48,2048,''),
    'paper':(80,80,52,2048,''),
    'office':(115,115,53,2048,''),
    'journal':(166,166,52,2048,''),
    'rebound':(4,4,56,2048,'--blur 0'),
    'shade':(0,1,64,2048,'--blur 0'),
    'sheaf':(0,1,64,2048,'--blur 0'),
    'gauge':(299,300,37,1920,''),
    'signoff':(299,300,44,1920,''),
    'gantry':(359,360,36,1920,''),
    'late':(374,375,42,1920,''),
    'balance':(449,450,29,1920,''),
    'adrift':(449,450,38,1920,''),
    'drop':(160,160,33,1920,''),
}
def proofs(d):
    """Clay passes for the five precise landing frames, in route order."""
    from master import still
    base=d.parent/'clay'
    target=Path('public/portfolio/folio/factory-film')
    for i,(shot,t) in enumerate([('shop',0),('shop',1),('bench',1),('office',1),('journal',1)]):
        folder=base/str(i)
        argv=[sys.executable,'-u',str(Path(__file__).with_name('shoot.py')),shot,
              '--frames',str(t),'--w','2048','--samples','42','--skip','--clay','--out',str(folder)]
        print('CLAY',i,shot,t,time.strftime('%H:%M:%S'),flush=True)
        with open(base.parent/('proof%d.log'%i),'ab') as f:
            sp.run(argv,stdout=f,stderr=sp.STDOUT,check=True,creationflags=0x08000000 if os.name=='nt' else 0)
        still(['-i',folder/(shot+'-0000.png')],target/('structure-%d.webp'%i))
    print('FINISH proofs',time.strftime('%H:%M:%S'),flush=True)

def render(d,name):
    if name=='proofs':return proofs(d)
    n,den,s,w,flags=SHOTS[name]
    argv=[sys.executable,'-u',str(Path(__file__).with_name('shoot.py')),name,'--frames','0:'+str(n),'--total',str(den),'--w',str(w),'--samples',str(s),'--blur','.31','--skip','--out',str(d),*flags.split()]
    log=d.parent/(d.name+'-'+name+'.log')
    while True:
        print('START',name,time.strftime('%H:%M:%S'),flush=True)
        with open(log,'ab') as f:
            status=sp.call(argv,stdout=f,stderr=sp.STDOUT,creationflags=0x08000000 if os.name=='nt' else 0)
        if status==75:
            print('Released resources',name,flush=True)
            time.sleep(18)
            continue
        if status:raise SystemExit(name+' exited with '+str(status))
        break
    count=len(list(d.glob(name+'-*.png')))
    if count!=n+1:raise ValueError((name,count,n+1))
    print('FINISH',name,count,time.strftime('%H:%M:%S'),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('path',type=Path)
    p.add_argument('names',nargs='+',choices=[*SHOTS,'proofs'])
    args=p.parse_args()
    args.path.mkdir(parents=True,exist_ok=True)
    for name in args.names:render(args.path,name)