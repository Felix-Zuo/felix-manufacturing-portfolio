"""Print small changes of illumination into the live holds.

Each response is the difference between two Cycles exposures of the same
rig. Only the light varies. Geometry, type and perspective remain registered.
"""
import cv2 as cv
import numpy as np
from math import sin,pi,cos,floor

def smooth(lo,hi,t):
    v=min(1,max(0,(t-lo)/(hi-lo)))
    return v*v*(3-2*v)

def read(d,name,index):
    frame=cv.imread(str(d/(name+'-%04d.png'%index)),cv.IMREAD_COLOR)
    if frame is None or frame.shape[:2]!=(1152,2048):raise ValueError((name,index))
    return frame

# Use only lighting differences above the path-tracing noise floor.
def response(ref,other,sigma=1.45):
    jump=cv.subtract(other,ref,dtype=cv.CV_32F)
    clean=cv.GaussianBlur(jump,(0,0),sigma)
    return cv.multiply(clean,np.clip(np.abs(clean)*.31-.3,0,1))

def inspect(d):
    ref=read(d,'bench',174)
    filters=[response(ref,read(d,'rebound',i)) for i in range(5)]
    def frame(t):
        x=4*smooth(.08,.707,t)
        i=min(3,floor(x))
        m=x-i
        exposure=.235*smooth(.01,.246,t)*(1-smooth(.53,.842,t))
        fill=cv.addWeighted(filters[i],1-m,filters[i+1],m,0)
        return cv.addWeighted(ref,1,fill,exposure,0,dtype=cv.CV_8U)
    return frame

def skylight(d,name):
    drawing=name=='journal'
    ref=read(d,name,166 if drawing else 115)
    fill=response(ref,read(d,'sheaf' if drawing else 'shade',0))
    # Keep small strokes in plane with the artwork. These are Cycles corners
    # projected at delivery size, with supersampling applied at the very end.
    corners=([[797.6,306.4],[1600.2,307.9],[1723.5,763.7],[758,761.5]] if drawing
        else [[743.8,232.7],[1718,241.1],[1684.7,816.7],[751.2,738.1]])
    w,h=(455,291) if drawing else (638,353)
    uv=cv.getPerspectiveTransform(np.float32([[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]]),
        np.float32(corners)*np.float32(2048/1920))
    def mark(pts):
        return np.rint(cv.perspectiveTransform(np.float32(pts)[None,:,:],uv)[0]*16).astype('int32')

    # Red pencil on the front elevation, and a hairline under two packs on
    # the monitor. No new text, counters or elements float above the scene.
    a=np.linspace(2.17,2.17+pi*2.14,280)
    ring=mark([ (89+cos(u)*(63.5+sin(u*3)*1.02),4+sin(u)*(63.5+cos(u*5)*.49)) for u in a])
    underline=mark([(u,-153.) for u in np.linspace(164.,251.,170)])
    outline=ring if drawing else underline
    x,y,w,h=cv.boundingRect((outline/16).astype('int32'))
    roi=np.s_[y-6:y+h+6,x-6:x+w+6]
    outline-=[16*(x-6),16*(y-6)]
    tone=(29,52,160) if drawing else (89,138,228)
    def frame(t):
        e=(.21 if drawing else .225)*(.5-.5*cos(2*pi*t))
        image=cv.addWeighted(ref,1,fill,e,0,dtype=cv.CV_8U)
        section=image[roi]
        n=int(smooth(.12,.46,t)*len(outline))
        if n>1:
            ink=section.copy()
            cv.polylines(ink,[outline[:n]],False,tone,3 if drawing else 2,cv.LINE_AA,4)
            q=(.835 if drawing else .987)*smooth(.12,.24,t)*(1.-smooth(.67,.931,t))
            cv.addWeighted(section,1.-q,ink,q,0,dst=section)
        return image
    return frame

def passes(d,name):
    cv.setNumThreads(1)
    folder=d/'control'
    folder.mkdir(exist_ok=True)
    frame=inspect(d) if name=='bench' else skylight(d,name)
    count={'bench':375,'office':300,'journal':450}[name]
    for i in range(count):
        dest=folder/(name+'-%04d.png'%i)
        ok=cv.imwrite(str(dest),frame(i/count),[cv.IMWRITE_PNG_COMPRESSION,1])
        if not ok:raise ValueError(str(dest))
    return folder
