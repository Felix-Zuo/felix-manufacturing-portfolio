"""Conform 75 Hz camera plates, including the coaxial and barcode matches.

Each reverse is encoded directly from the corresponding master frames. No
video seeking, optical flow, generated in-betweens, or reversed lossy copies.
"""
from pathlib import Path
import subprocess as sp
import os,sys,shutil,argparse
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
def run(*args):
    sp.run([FF,'-hide_banner','-loglevel','error','-y','-filter_threads','2','-filter_complex_threads','2',*map(str,args)],check=True)
def sequence(folder,name,a=0):
    return ['-threads','2','-framerate','75','-start_number',a,'-i',folder/(name+'-%04d.png')]
def destination(path):
    path.parent.mkdir(parents=True,exist_ok=True)
    return path
def still(args,file,filters='null',quality=93,width=1920):
    run(*args,'-vf',filters+f',scale={width}:-2:flags=lanczos,format=yuv420p','-frames:v','1','-c:v','libwebp','-quality',quality,'-compression_level',5,destination(file))
def cover(d,p,field):
    run('-i',d/field,'-i',d/'entry-0000.png','-filter_complex','[0][1]overlay=format=rgb:alpha=straight,format=yuv420p','-frames:v','1','-c:v','libwebp','-quality',95,'-compression_level',5,destination(p/'entry-75'/'cover.webp'))
    # A separate transparent still keeps the live type independent of the film.
    run('-i',d/'entry-0000.png','-frames:v','1','-c:v','libwebp','-quality',93,'-compression_level',5,destination(p/'entry-75'/'part.webp'))
    still(['-i',d/field],p/'entry-75'/'field.webp',quality=89)
def conform(d,field):
    # From frames 175–216 the central opening is inside a 530 px square.
    # Its four corners are covered by actual steel. At 217, the outside of
    # the flange has cleared every edge, so the full reverse plate can run.
    seq=sequence(d,'entry')+['-framerate',75,'-loop',1,'-i',d/field]+sequence(d,'aisle')
    chain=';'.join([
        '[2]scale=2304:1296:flags=lanczos,format=rgb24,split=2[wide][detail]',
        '[detail]crop=530:530:887:383,format=rgba,fade=in:s=0:n=12:alpha=1,setpts=PTS+175[aperture]',
        '[wide]setpts=PTS+175[aisle]',
        '[1][aperture]overlay=x=887:y=383:format=rgb:alpha=straight[back]',
        "[back][aisle]overlay=format=rgb:enable='gte(n,218)'[world]",
        '[world][0]overlay=format=rgb:alpha=straight:shortest=1,scale=2048:1152:flags=lanczos,format=rgb24[plate]'
    ])
    directory=d/'cut'
    directory.mkdir(parents=True,exist_ok=True)
    run(*seq,'-filter_complex',chain,'-map','[plate]','-threads',2,'-frames:v',286,'-compression_level',1,'-start_number',0,directory/'in-%04d.png')
def workdir(d,clip):
    return d/'cut'/'density' if clip=='2' else d/'cut'
def publish(d,p,clip):
    home=workdir(d,clip)
    if clip=='in':
        f='intro-0';folder=p/'entry-75';first=d/'cut'/'in-0000.png'
        still(['-i',d/'cut'/'in-0211.png'],folder/'spline.webp',quality=91)
    else:
        f='move-'+clip;folder=p/'factory-film-75';first=home/(clip+'-0000.png')
    frames=sorted(home.glob(clip+'-*.png'))
    assert frames and first==frames[0],(clip,len(frames))
    if clip!='in':
        i=int(clip)
        if i==0:still(['-i',first],folder/'stop-0.webp')
        still(['-i',frames[-1]],folder/('stop-'+str(i+1)+'.webp'))
        for v in [folder/('stop-'+str(k)+'.webp') for k in [i,i+1]]:
            if v.exists():shutil.copy2(v,destination(p/'factory-film'/v.name))
    print('EDIT',clip,len(frames),flush=True)
    for reverse in ([False] if clip=='in' else [False,True]):
        # A succession of temporary hardlinks makes reverse conform constant-memory.
        if reverse:
            for j,v in enumerate(reversed(frames)):link(v,home/('r'+clip+'-%04d.png'%j))
        seq=sequence(home,('r' if reverse else '')+clip)
        a=destination(folder/(('back-'+clip if reverse else f)+'.mp4'))
        b=destination(folder/'mobile'/a.name)
        encode(seq,a,b,len(frames))
def encode(seq,a,b,frames,crf=17.4):
    def params(dest,crf,profile,cap,gop):
        return ['-map',profile,'-an','-c:v','libx264','-threads',3,'-preset','medium','-crf',crf,
                '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                '-maxrate',str(cap)+'k','-bufsize',str(cap*2)+'k','-g',gop,'-bf',2,
                '-x264-params','aq-mode=3:aq-strength=0.84:scenecut=0','-movflags','+faststart','-frames:v',frames,dest]
    filt='[0:v]split=2[x][y];[x]scale=1920:1080:out_color_matrix=bt709:flags=lanczos,format=yuv420p,unsharp=5:5:.195:3:3:0[large];[y]scale=1024:576:out_color_matrix=bt709:flags=lanczos,format=yuv420p[small]'
    run(*seq,'-filter_complex',filt,*params(a,crf,'[large]',26400,32),*params(b,19.5,'[small]',7950,30))
    print(a.name,a.stat().st_size,b.stat().st_size,flush=True)
def link(src,dest):
    if dest.is_file():
        if os.path.samefile(src,dest):return
        raise ValueError('Conflicting frame '+str(dest))
    os.link(src,destination(dest))
def density(d):
    # The identical barcode is printed on paper first, then displayed
    # on a monitor. Match the two black and white points as they meet.
    # Keep the path, focus and original lines of every individual frame.
    import cv2, numpy as np
    cv2.setNumThreads(1)
    x,y=[cv2.imread(str(d/f),cv2.IMREAD_COLOR)[::5,::5].reshape(-1,3).astype('f')
         for f in ['office-0000.png','paper-0080.png']]
    s=((x-x.mean(0))*(y-y.mean(0))).sum(0) / ((x-x.mean(0))**2).sum(0)
    k=y.mean(0)-s*x.mean(0)
    values=np.arange(256,dtype=np.float32).reshape(256,1)
    def correct(source,out,delta):
        ratio=max(0,1-abs(delta)/19)
        blend=ratio**2*(3-2*ratio)*.5
        curve=(values-k)/s if delta<=0 else values*s+k
        table=np.clip(np.rint(values+(curve-values)*blend),0,255).astype('uint8')
        img=cv2.LUT(cv2.imread(str(source)),table.reshape(256,1,3))
        ok=cv2.imwrite(str(destination(out)),img,[cv2.IMWRITE_PNG_COMPRESSION,1])
        if not ok:raise ValueError(str(out))
    return correct

def edit(d,sections):
    for clip,seq in sections.items():
        ix=0
        apply=density(d) if clip=='2' else None
        home=workdir(d,clip)
        for name,a,b in seq:
            for j in range(a,b+1):
                v=d/(name+'-%04d.png'%j)
                out=home/(clip+'-%04d.png'%ix)
                if apply and abs(ix-80)<19:apply(v,out,ix-80)
                else:link(v,out)
                ix+=1
def metrology(d,n=300):
    """The control stays on the same cycle page. A line on the panel tracks
    the three samples. Work in its plane so the scan follows the perspective."""
    import cv2 as cv, numpy as np
    cv.setNumThreads(1)
    orig=cv.imread(str(d/'shop-0190.png'))
    assert orig.shape[:2]==(1152,2048)
    # All corner marks refer to a 1920 × 1080 display plate, while the
    # camera originals are oversampled. Keep the scan inside the glass.
    scale=orig.shape[1]/1920.
    left,top,right,bottom=[round(x*scale) for x in (856,177,1701,799)]
    area=np.s_[top:bottom,left:right]
    box=np.float32([[886.2,217.5],[1672.9,222.0],[1636.4,783.6],[887.5,680.1]])*np.float32(scale)
    uv=cv.getPerspectiveTransform(box,np.float32([[0,0],[1,0],[1,1],[0,1]]))
    x,y=np.meshgrid(np.arange(left,right),np.arange(top,bottom))
    xy=cv.perspectiveTransform(np.float32(np.dstack([x,y])),uv)
    u=xy[:,:,0]*538-269;v=165.5-xy[:,:,1]*331
    base=orig[area].astype('f')
    inside=(abs(u)<262)&(abs(v)<161)
    bands=abs(v[:, :]+18)
    rail=np.where((bands<6)|(abs(bands-52)<6),1.,0.)
    allowed=(u>-177)&(u<149)&(bands<74)
    col=np.float32([.62,.89,1.])
    blink=np.exp(-((u+217)**2+(v-141)**2)/350.)
    a=orig.copy()
    dst=d/'control'
    dst.mkdir(exist_ok=True)
    for i in range(n):
        t=i/n
        p=2*np.pi*t
        e=(1-np.cos(p))/2
        at=373*t-196
        f=np.abs(at-u)
        line=np.maximum(0,1.-f/1.6)
        gain=(np.maximum(0,1-(f/31))**3*(2.3+rail*20.)+line*(37.+rail*9.))*allowed
        glint=np.maximum(0,1-np.abs(u-v*.17-122+215*e)/172)**3
        energy=(gain+5.3*glint+14*blink*(.5-.5*np.cos(3*p)))*inside*min(1,e*20)
        a[area]=np.clip(base+energy[:,:,None]*col,0,255).astype('uint8')
        cv.imwrite(str(dst/('takt-%04d.png'%i)),a,[cv.IMWRITE_PNG_COMPRESSION,1])
    return dst

def idle(d,p,name):
    stem={'bench':'move-1','office':'move-2','journal':'move-3','gauge':'indicator','gantry':'intro-0','takt':'move-0'}.get(name,name)
    folder=metrology(d) if name=='takt' else d
    if name in ('bench','office','journal'):
        from held_light import passes
        folder=passes(d,name)
    original=sorted(folder.glob(name+'-*.png'))
    assert len(original)>74 and original[0].stem.endswith('-0000') and int(original[-1].stem[-4:])+1==len(original)
    target=p/'at-rest-75'
    encode(sequence(folder,name),destination(target/(stem+'.mp4')),destination(target/'mobile'/(stem+'.mp4')),len(original),17.6)
    if name in ['gauge','adrift','balance']:
        still(['-i',original[0]],p/'press'/(stem+'.webp'))
    if name=='drop':
        still(['-i',original[0]],p/'press'/'passage.webp')
    if name in ('late','signoff'):
        for path,width in [(p/'chapters-75',1920),(p/'chapters-75'/'mobile',1024)]:
            still(['-i',original[0]],path/(stem+'-end.webp'),width=width)
def main():
    p=argparse.ArgumentParser()
    p.add_argument('input',type=Path)
    p.add_argument('cuts',nargs='+')
    p.add_argument('--public',default='public/portfolio/folio',type=Path)
    p.add_argument('--field',default='studio0.png')
    a=p.parse_args()
    d=a.input;p=a.public
    sections={'0':[('shop',0,190)],'1':[('bench',0,174)],'2':[('paper',0,80),('office',1,115)],'3':[('journal',0,166)]}
    for clip in a.cuts:
        if clip in ('bench','office','journal','gantry','takt','late','signoff','gauge','adrift','drop','balance'):idle(d,p,clip)
        elif clip=='cover':cover(d,p,a.field)
        elif clip=='in':
            conform(d,a.field);publish(d,p,'in')
        else:
            edit(d,{clip:sections[clip]})
            publish(d,p,clip)
if __name__=='__main__':main()
