import { conserveData } from "./clipBuffer";
import { needsLightComposition } from "./motionPace";

type Kind = "motion" | "orbit";
type Frame = { bytes:Uint8Array<ArrayBuffer> };
type Strip = {
  // Expose completed pictures during the download, including both end poses.
  pictures: Map<number, Uint8Array<ArrayBuffer>>;
  ready: Promise<void>;
  done: boolean;
  compact: boolean;
  notify: () => void;
};
const strips = new Map<Kind, Strip>();
const sizes = { motion:76, orbit:91 };
const root = "/portfolio/folio/hub-";
const frameURL = (kind:Kind, n:number) => root + kind + "/hub-" + String(n).padStart(3,"0") + ".webp";
const singleFrames = () => conserveData() || matchMedia("(prefers-reduced-motion: reduce)").matches;

// Header: sorted byte offsets. Every record starts with the original frame
// number. Sparse poses arrive first so a slow connection still gets motion.
function strip(kind:Kind) {
  const cached = strips.get(kind);
  if (cached) return cached;
  const link=(navigator as Navigator & {connection?:{effectiveType?:string;downlink?:number;rtt?:number}}).connection;
  const compact=innerWidth<820 || needsLightComposition() || (link?.downlink??100)<9 || (link?.rtt??0)>460 ||
    /(^|-)2g|3g/.test(link?.effectiveType??"");
  const pack:Strip = {pictures:new Map(),ready:Promise.resolve(),done:false,compact,notify:()=>{}};
  function signal() {
    pack.notify();
    pack.ready = new Promise(resolve => { pack.notify=resolve; });
  }
  signal();
  strips.set(kind,pack);
  const controller = new AbortController();
  const deadline = window.setTimeout(()=>controller.abort(),15000);
  void (async()=>{
    try {
      const r = await fetch(root + kind + (compact?"-lite":"") + ".frames",{signal:controller.signal,priority:"low"});
      if (!r.ok || !r.body) return;
      const stream = r.body.getReader();
      const n=sizes[kind], first=(n+1)*4;
      let buffer = new Uint8Array(first), used=0, i=0;
      let offsets:Uint32Array|undefined;
      while(i<n) {
        const {value,done} = await stream.read();
        if(done) break;
        let start=0;
        if(!offsets) {
          const size=Math.min(first-used,value.byteLength);
          buffer.set(value.subarray(0,size),used);
          start=size;
          used+=size;
          if(used<first)continue;
          offsets=new Uint32Array(buffer.buffer);
          if(offsets[0]!==first || offsets[n]>16*1024*1024 || offsets.some((end,j)=>j>0 && end<offsets![j-1]+14))return;
          buffer=new Uint8Array(offsets[n]);
        }
        buffer.set(value.subarray(start),used);
        used+=value.byteLength-start;
        const before=i;
        while(i<n && used>=offsets[i+1]) {
          const j=offsets[i], id=buffer[j];
          if(id>=n || buffer[j+9]!==87 || pack.pictures.has(id))return;
          pack.pictures.set(id,buffer.subarray(j+1,offsets[++i]));
        }
        if(i>before)signal();
      }
    } catch {
      // An interrupted strip will fall back to the existing individual WebPs.
    } finally {
      clearTimeout(deadline);
      pack.done=true;
      pack.notify();
    }
  })();
  return pack;
}

export function primeOrbit() {
  if(!singleFrames())void strip("orbit");
}

async function bytesFor(kind:Kind,index:number):Promise<Frame|null> {
  if(singleFrames() || index===0)return null;
  const pack=strip(kind);
  while(!pack.done && !pack.pictures.has(index))await pack.ready;
  const bytes=pack.pictures.get(index);
  return bytes?{bytes}:null;
}

async function readFrame(kind:Kind,index:number,needed:()=>boolean,original=false) {
  const frame=original?null:await bytesFor(kind,index);
  if(!needed())return;
  const im=new Image();
  im.decoding="async";
  im.alt="";
  im.draggable=false;
  im.style.cssText="display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none";
  if(frame) {
    const url=URL.createObjectURL(new Blob([frame.bytes],{type:"image/webp"}));
    try {
      im.src=url;
      await im.decode();
      return im;
    } catch {
      if(!needed())return;
    } finally { URL.revokeObjectURL(url); }
  }
  im.src=frameURL(kind,index);
  await im.decode();
  return im;
}

// The decoded Image itself travels to the screen. A full-size drawImage on
// every decode can re-rasterize several megapixels between two display ticks.
export function framePlayer(node:HTMLElement, kind:Kind, onPaint?:(frame:number)=>void) {
  const cache = new Map<number, HTMLImageElement>();
  const pending = new Set<number>(), failed = new Set<number>();
  let target=-1, shown=-1, dir=1, stopped=false, raf=0, refine=0;
  // During a scrub, prioritise motion. At rest, a single original resolves the
  // fine detail, even when a slow strip hasn't reached the chosen frame yet.
  function settle(index:number){
    clearTimeout(refine);
    if(kind!=="motion" || !index || singleFrames())return;
    const pack=strip(kind);
    refine=window.setTimeout(()=>{
      const endpoint=index===sizes.motion-1;
      if(stopped || target!==index || (pack.pictures.has(index) && (!pack.compact || endpoint)))return;
      void readFrame(kind,index,()=>!stopped && target===index,true).then(im=>{
        if(!im || stopped || target!==index)return;
        cache.set(index,im);
        if(shown===index)node.replaceChildren(im);
        else present();
      }).catch(()=>{ /* Retain the latest decoded pose. */ });
    },480);
  }
  function present() {
    raf=0;
    let best=target;
    if(!cache.has(best)) {
      for(const i of cache.keys()) {
        if((shown<0 || (i-shown)*dir>0) && (target-i)*dir>=0 &&
           (best===target || (i-best)*dir>0))best=i;
      }
    }
    const image=cache.get(best);
    if (stopped || !image || shown===best)return;
    node.replaceChildren(image);
    shown=best;
    onPaint?.(shown);
  }
  const near = (n:number)=>Math.abs(n-target)<=8;
  function warm() {
    if(stopped || target<0)return;
    const single=singleFrames();
    const pack=single?null:strip(kind);
    const wanted= single ? [target] : [target,target+dir,target+2*dir,target+4*dir,target+6*dir,target-dir];
    if(pack && !pack.done) {
      // Use the nearest already received earlier pose while the exact one
      // travels. Count only actual decodes towards the rolling window.
      for(let d=1;d<=8;d++) {
        const i=target-dir*d;
        if(pack.pictures.has(i)){wanted.unshift(i);break;}
      }
    }
    for(const i of wanted) {
      if(pending.size>=4) break;
      if(i<0 || i>=sizes[kind] || cache.has(i) || pending.has(i) || failed.has(i))continue;
      if(pack && !pack.done && i!==target && !pack.pictures.has(i))continue;
      pending.add(i);
      readFrame(kind,i,()=>!stopped && near(i)).then(im=>{
        if(im && !stopped && near(i) && !cache.has(i)) {
          cache.set(i,im);
          if(!raf)raf=requestAnimationFrame(present);
        }
      }).catch(()=>failed.add(i)).finally(()=>{
        pending.delete(i);
        if(!stopped)warm();
      });
    }
  }
  return {
    move(n:number) {
      if(n===target || stopped)return;
      dir=target<0 ? (n>sizes[kind]/2?-1:1) : Math.sign(n-target);
      target=n;
      settle(n);
      for(const i of cache.keys()) if(!near(i)) cache.delete(i);
      // Stale requests never block a new destination after a quick reversal.
      for(const i of pending) if(!near(i))pending.delete(i);
      if(raf)cancelAnimationFrame(raf);
      present();
      warm();
    },
    dispose() {
      stopped=true;
      clearTimeout(refine);
      cancelAnimationFrame(raf);
      cache.clear();
    }
  };
}
