// Original still-light fields. The product moves independently on the alpha film.
import sharp from 'sharp';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
const dir=process.argv[2];
await mkdir(dir,{recursive:true});
const fields=[
 ['#c0c1bf','#e5e6e4','#f3f3f1','#c5c6c5','#a6a6a2','#53565c','#ffffff'],
 ['#111113','#161617','#2b2c30','#19191b','#111112','#000000','#aba6a4']
];
for(const [i,colors] of fields.entries()) {
 const [a,b,c,d,e,black,white]=colors;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2304" height="1296" viewBox="0 0 2304 1296">
  <defs>
   <linearGradient id="s" x1="-.1" y1="0" x2=".96" y2=".63">
    <stop stop-color="${a}"/><stop offset=".205" stop-color="${b}"/>
    <stop offset=".594" stop-color="${c}"/><stop offset=".92" stop-color="${d}"/><stop offset="1" stop-color="${e}"/>
   </linearGradient>
   <filter id="light" x="-30%" width="160%" y="-40%" height="180%"><feGaussianBlur stdDeviation="89"/></filter>
  </defs>
  <rect width="2304" height="1296" fill="url(#s)"/>
  <g filter="url(#light)"><path fill="${black}" opacity=".21" d="M-381 1560H2100V1050L-500 1300Z"/>
    <path fill="${white}" opacity="${i?'.107':'.61'}" d="M1601 -300H2296L609 1721H-220Z"/>
    <path opacity=".19" fill="${black}" d="M2500 251V1513H1180Z"/>
  </g></svg>`;
 const bg=join(dir,'studio'+i+'.png');
 await sharp(Buffer.from(svg)).png().toFile(bg);
}
