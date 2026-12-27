"""Orthographic ink plates from the *same* evaluated meshes as the film.
Usage: python production/atelier/drawing.py path/to/work-cache
Depth test, object ownership and a normal pass retain hidden-line details.
"""
from pathlib import Path
import sys, math, argparse
import numpy as np
from numba import njit
import cv2 as cv
from PIL import Image
from functools import lru_cache

@njit
def project(points,faces,ids,field,owner,normal):
    height,width=owner.shape
    for i in range(faces.shape[0]):
        a,b,c=faces[i]
        x,y,z=points[a]
        u,v,w=points[b]-points[a]
        r,s,t=points[c]-points[a]
        det=u*s-v*r
        if det<.000001: continue
        nx=v*t-w*s
        ny=w*r-u*t
        length=math.sqrt(nx*nx+ny*ny+det*det)
        for py in range(max(0,int(y+min(0.,v,s))),min(height,int(y+max(0.,v,s))+1)):
            for px in range(max(0,int(x+min(0.,u,r))),min(width,int(x+max(0.,u,r))+1)):
                m=(s*(px-x)-r*(py-y))/det
                n=(u*(py-y)-v*(px-x))/det
                if m>=-.00002 and n>=-.00002 and m+n<=1.00002:
                    d=z+m*w+n*t
                    if field[py,px]<d:
                        field[py,px]=d;owner[py,px]=ids[i]
                        normal[py,px,0]=nx/length
                        normal[py,px,1]=ny/length
                        normal[py,px,2]=det/length

@lru_cache(maxsize=1)
def workshop():
    import bpy,stage,unit
    bpy.ops.wm.read_factory_settings(use_empty=True)
    stage.S=bpy.context.scene
    return unit.hub(scale=.001,quality=2)

def geometry(path,opening):
    if not path.exists():
        import bpy
        obj=workshop()
        obj.explode(opening)
        bpy.context.view_layer.update()
        dg=bpy.context.evaluated_depsgraph_get()
        points=[];indices=[];ids=[];names=[];base=0
        for item in dg.object_instances:
            part=item.object
            if part.type!='MESH': continue
            m=part.to_mesh()
            m.calc_loop_triangles()
            v=np.zeros(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',v)
            p=np.array(item.matrix_world,np.float32)*1000
            points.append(v.reshape(-1,3)@p[:3,:3].T+p[:3,3])
            f=np.zeros(len(m.loop_triangles)*3,np.int32)
            m.loop_triangles.foreach_get('vertices',f)
            indices.append(f.reshape(-1,3)+base);base+=len(m.vertices)
            names.append(part.name.split('.')[0]);ids.append(np.full(len(f)//3,len(names),np.int16))
            part.to_mesh_clear()
        np.savez(path,P=np.vstack(points),F=np.vstack(indices),I=np.hstack(ids),N=names)
    return np.load(path,allow_pickle=False)

def drawing(dest,name,g,angle=0,tilt=0,roll=0,wh=(2560,1870),pad=.027):
    def rotate(x,y,z):return cv.Rodrigues(np.radians([x,y,z]).astype(float))[0]
    w,h=wh
    # +y is up in Blender. Mirror after projection, retaining the winding test.
    r=rotate(0,0,roll)@rotate(0,angle,0)@rotate(tilt,0,0)
    P=np.float32(g['P']@r.T)
    if name=='assembly':
        # Same perspective as exploded frame 75. The sheet rolls level.
        P=P/(1-P[:,2:3]*(.012/11.89))
    k=(1-pad*2)*min(w/np.ptp(P[:,0]),h/np.ptp(P[:,1]))
    P-=.5*(P.max(axis=0)+P.min(axis=0))
    P=P*k+np.float32([w*.5,h*.5,0])
    field=np.full((h,w),-1e5,np.float32)
    owner=np.zeros((h,w),np.int16)
    normal=np.zeros((h,w,3),np.float32)
    project(P,g['F'],g['I'],field,owner,normal)
    pen=np.zeros((h,w),np.float32)
    for axis in (0,1):
        n=1
        depth=np.abs(field-np.roll(field,n,axis))
        boundary=owner!=np.roll(owner,n,axis)
        dot=np.sum(normal*np.roll(normal,n,axis),2)
        edge=np.select([depth>1e4,boundary,depth>16,(dot<.88)&(owner>0)],[1,.91,.66,.59],0)
        pen=np.maximum(pen,edge)
    # The wheel seal and its formed lip share an identifying vermilion ink.
    seal=np.isin(owner,[i+1 for i,n in enumerate(g["N"]) if n in ["Seal","Seal return","Dust shield"]])
    shadow=np.clip((.5*normal[:,:,0]-.7*normal[:,:,1]-.44*normal[:,:,2])+.39,0,1)
    paper=np.where(owner>0,shadow*.162+.014,0)
    lines=cv.dilate(pen.astype('float32'),cv.getStructuringElement(cv.MORPH_ELLIPSE,(3,3)))
    lines=np.maximum(lines,cv.dilate((pen>.93).astype('float32'),cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5))))
    alpha=np.maximum(paper,lines)
    ink=np.zeros((h,w,4),np.uint8)
    ink[:,:,:3]=[25,32,34];ink[:,:,3]=(alpha*255).astype('uint8')
    ink[seal,:3]=[201,53,24]
    ink[seal,3]=np.maximum(ink[seal,3],172)
    target=dest/(name+'.webp')
    target.parent.mkdir(exist_ok=True,parents=True)
    out=Image.fromarray(ink[::-1])
    out=out.resize((w//2,h//2),Image.Resampling.LANCZOS)
    out.save(target,lossless=True,method=5)
    print(target,target.stat().st_size)
    if np.any(seal):
        ys,xs=np.where(seal[::-1])
        print('Seal box',np.round([xs.min()/w,ys.min()/h,xs.max()/w,ys.max()/h],3))

if __name__=='__main__':
    cv.setNumThreads(1)
    p=argparse.ArgumentParser()
    p.add_argument('cache',type=Path);p.add_argument('--public',default='public/portfolio/folio/press',type=Path)
    args=p.parse_args();dest=args.public
    folded=geometry(args.cache/'closed.npz',0)
    drawing(dest,'flange',folded,0,0,0,(2280,2280))
    drawing(dest,'section',folded,-90,0,0,(1740,2010))
    openunit=geometry(args.cache/'spread.npz',1)
    drawing(dest,'assembly',openunit,-63,-7,188,(3480,1780))
