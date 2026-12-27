"""Crop the three moving hands to a narrow, pin-registered texture.
No change of scale between the still face and the rotating hand assets."""
from pathlib import Path
from PIL import Image
import sys

def split(src):
    base=Path('public/portfolio/folio/press')
    dial=Image.open(src/'dial-0000.png').convert('RGBA')
    parts=Image.open(src/'dial-0001.png').convert('RGBA')
    n,h=dial.size
    assert n==h and parts.size==dial.size
    dial.save(base/'dial.webp',quality=96,method=6)
    for loc,name in [(-72,'hour'),(0,'minute'),(72,'second')]:
        x=round(n*(.5+loc/416))
        w=round(n/32)
        region=parts.crop((x-w,0,x+w,n))
        l,t,r,b=region.getbbox()
        assert 0<l<r<2*w and 0<t<b<h
        print(name,(l,t,r,b))
        region.save(base/('hand-'+name+'.webp'),quality=97,method=6)
if __name__=='__main__':split(Path(sys.argv[1]))