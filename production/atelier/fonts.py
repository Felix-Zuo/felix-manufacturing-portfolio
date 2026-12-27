"""Subset OFL fonts against the public bilingual reading route, keeping variation axes."""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
root=Path(sys.argv[1])
out=Path('public/portfolio/folio/fonts')
glyphs=''.join(f.read_text('utf-8') for p in ['src/components/folio','src/data','src/app/cinematic-lab/folio'] for f in Path(p).rglob('*.ts*'))
for font,name in [('archivo','Archivo'),('notosanssc','NotoSC')]:
    t=TTFont(root/(font+'.ttf'))
    chars=list(range(32,255))+list(range(0x2000,0x206f)) if font=='archivo' else sorted({ord(c) for c in glyphs if ord(c)>=0x3000})
    opts=subset.Options()
    opts.hinting=False;opts.layout_features=['kern','liga','tnum','pnum','calt','locl'];opts.name_IDs=[0,1,2,3,4,5,6,13,14]
    v=subset.Subsetter(options=opts);v.populate(unicodes=chars);v.subset(t)
    t.flavor='woff2';f=out/(name+'.woff2');t.save(f)
    license_text=(root/(font+'.txt')).read_text(encoding='utf-8')
    (out/(name+'-OFL.txt')).write_text(''.join(line.rstrip()+'\n' for line in license_text.splitlines()),encoding='utf-8',newline='\n')
    print(f,len(chars),f.stat().st_size)
