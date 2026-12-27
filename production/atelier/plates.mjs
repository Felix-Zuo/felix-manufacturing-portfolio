// Encode from the original transparent plates. The matching pose is written only once.
import sharp from 'sharp';
import {join} from 'node:path';
import {mkdir,copyFile,stat} from 'node:fs/promises';
const input=process.argv[2];
const output=process.argv[3] ?? 'public/portfolio/folio';
sharp.concurrency(1);
sharp.cache(false);
for(const [prefix,kind,n] of [['orbit','orbit',91],['exploded','motion',76]]) {
  const dir=join(output,'hub-'+kind);await mkdir(dir,{recursive:true});
  let bytes=0;
  for(let i=0;i<n;i++){
    const dest=join(dir,'hub-'+String(i).padStart(3,'0')+'.webp');
    if(kind==='motion' && !i)await copyFile(join(output,'hub-orbit','hub-090.webp'),dest);
    else await sharp(join(input,prefix+'-'+String(i).padStart(4,'0')+'.png'))
       .resize(1240).webp({quality:84,alphaQuality:91,effort:4,smartSubsample:true}).toFile(dest);
    bytes+=(await stat(dest)).size;
  }
  console.log(kind,n,bytes);
}
