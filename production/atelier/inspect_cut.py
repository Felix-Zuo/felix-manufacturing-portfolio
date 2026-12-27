"""Inspect encoded movement for single-frame occlusion and jumps; also check source plates."""
import numpy as np
import cv2,sys,os
from pathlib import Path
cv2.setNumThreads(1)

def frames(path):
    if path.is_dir():
        for f in sorted(path.glob("*.png")):
            frame=cv2.imread(str(f), cv2.IMREAD_REDUCED_COLOR_4)
            if frame is None:raise ValueError(f)
            yield f.name,frame
    else:
        s=cv2.VideoCapture(str(path),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,2])
        assert s.isOpened(),str(path)
        fps=s.get(5)
        shape=(s.get(3),s.get(4))
        n=int(s.get(7))
        print(path.name,shape,fps,n)
        assert abs(fps-75)<.03
        i=0
        while True:
            ok,x=s.read()
            if not ok:break
            yield i,x
            i+=1
        assert i==n,(i,n)
        s.release()
def inspect(stream):
    last,older=None,None
    names=[]; totals=[]; ts=[]
    for name,frame in stream:
        sample=cv2.resize(frame,(208,117),interpolation=cv2.INTER_AREA).astype('f')
        v=float(sample.mean())
        names.append(name);totals.append(v)
        diff=np.abs(sample-last).mean() if last is not None else 0
        ts.append(diff)
        if older is not None:
            pivot=np.abs(sample-older).mean()
            if min(ts[-2:])>max(5,pivot*1.58):
                print('BLIP',names[-2],*[round(float(v),2) for v in [*totals[-3:],*ts[-2:],pivot]])
        older,last=last,sample
    if len(names)>5:
        peak=np.argsort(ts)[-4:][::-1]
        print('MEANS',round(min(totals),1),names[np.argmin(totals)],round(max(totals),1),'DIFF',[(names[i],round(float(ts[i]),1))for i in peak])
if __name__=='__main__':
    for name in sys.argv[1:]:inspect(frames(Path(name)))
