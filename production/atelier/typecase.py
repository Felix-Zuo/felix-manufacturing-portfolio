"""Pack the four passes without paying for millions of transparent pixels."""
from PIL import Image
from pathlib import Path
import argparse
from math import ceil,floor

def pocket(folder):
    labels=('case','pcb','studs','chip')
    bounds=((7,58,93,100),(10,26,90,66),(11,2,89,43),(36,5,64,23))
    root=Path('public/portfolio/folio/press')
    layers = []
    for i,(name,frame) in enumerate(zip(labels,bounds)):
        image=Image.open(folder/('pocket-%04d.png'%i)).convert("RGBA")
        w,h=image.size
        assert abs(w/h-194/182)<.002
        x,y,r,b=image.getbbox()
        l,t,a,q=frame
        assert l*w/100<=x and t*h/100<=y and a*w/100>=r and q*h/100>=b,(name,x,y,r,b,w,h)
        trim=image.crop((floor(l*w/100),floor(t*h/100),ceil(a*w/100),ceil(q*h/100)))
        trim.save(root/('p100-'+name+'.webp'),quality=96,method=6)
        layer=Image.new('RGBA',image.size)
        layer.paste(trim,(floor(l*w/100),floor(t*h/100)))
        layers.append(layer)
        print(name,trim.size)
    test=Image.new('RGBA',layers[0].size,'#ef7133')
    for layer in layers:test.alpha_composite(layer)
    test.thumbnail((720,676))
    test.convert("RGB").save(folder/'catalog.jpg',quality=93)
def paper(folder,name):
    import numpy as np
    image=Image.open(folder/(name+'-0000.png')).convert("RGBA")
    w,h=image.size
    # Ease out the very last traces of the desk shadow. The crop is beyond
    # the model: in particular do not mask the registration perforations.
    ramp=.067 if name=='bound' else .02
    def window(n):
        x=np.minimum(np.arange(n),np.arange(n)[::-1])/(n*ramp)
        f=np.clip(x,0,1)
        return (3-2*f)*f*f
    opacity=np.asarray(image.getchannel('A'),dtype='f')
    opacity=np.clip(opacity-2,0,253)*255/253
    opacity*=window(w)[None,:]*window(h)[:,None]
    image.putalpha(Image.fromarray(opacity.round().astype('uint8')))
    image.save('public/portfolio/folio/press/'+name+'.webp',quality=94,method=6)
    bg=Image.new("RGB",image.size,"#913b2b" if name=='folio' else "#e2c8ac")
    bg.paste(image,(0,0),image.getchannel('A'))
    bg.thumbnail((568,488));bg.save(folder/'catalog.jpg',quality=95)

def leads(folder):
    """A single decoded, small texture holds 56 macro views.
    Keep a full alpha gutter around each chip for bilinear sampling.
    """
    grid=Image.new("RGBA",(4096,2016))
    for i in range(56):
        with Image.open(folder/('leads-%04d.png'%i)) as im:
            frame=im.convert('RGBA').resize((512,288),Image.Resampling.LANCZOS)
            x,y,r,b=frame.getbbox()
            if min(x,y,512-r,288-b)<2:raise ValueError((i,x,y,r,b))
            grid.paste(frame,((i%8)*512,(i//8)*288))
    out=Path('public/portfolio/folio/press/leads.webp')
    grid.save(out,method=6,quality=93)
    print(out,out.stat().st_size)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path)
    parser.add_argument('kind',nargs='?',default='pocket',choices=['bound','folio','pocket','leads'])
    args=parser.parse_args()
    if args.kind=='leads':leads(args.source)
    elif args.kind=='pocket':pocket(args.source)
    else:paper(args.source,args.kind)
