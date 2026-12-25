import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";

// The public frames remain usable individually when a strip is unavailable.
// Header = count + 1 little-endian uint32 byte offsets, followed by the WebPs.
const dir=join(process.cwd(),"public","portfolio","folio");
for(const [kind,count] of [["orbit",91],["motion",76]]) {
  const folder="hub-"+kind;
  const offsets=Buffer.alloc(4*(count+1));
  let tail=offsets.length;
  // A sparse first pass gives slow connections both endpoints and intermediate poses.
  const order=[0,count-1];
  for(const step of [8,4,2,1]) {
    for(let n=step;n<count-1;n+=step) if(!order.includes(n))order.push(n);
  }
  const frames=order.map((n,slot)=>{
    const frame=readFileSync(join(dir,folder,"hub-"+String(n).padStart(3,"0")+".webp"));
    if(frame.toString("ascii",8,12)!=="WEBP") throw Error("Unexpected frame "+n);
    offsets.writeUInt32LE(tail,slot*4);
    tail+=frame.length+1;
    return Buffer.concat([Buffer.from([n]),frame]);
  });
  offsets.writeUInt32LE(tail,4*count);
  writeFileSync(join(dir,folder+".frames"),Buffer.concat([offsets,...frames],tail));
}
