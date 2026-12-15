import { closingMatch } from "./ClosingMatch";
import { portMatch } from "./PortMatch";

type Move = {draw(t:number):void; dispose():void};
const clamp = (v:number) => Math.max(0, Math.min(1,v));
function band(t:number, lo:number, hi:number) {
  const p = clamp((t-lo)/(hi-lo));
  return p*p*(3-2*p);
}
const mix = (a:number,b:number,p:number) => a+(b-a)*p;
const pivot = (x:number,y:number,transform:string) => `translate3d(${x}px,${y}px,0) ${transform} translate3d(${-x}px,${-y}px,0)`;

// Homographies use row-major order, CSS matrices use column-major order.
type Matrix = number[];
function product(a:Matrix,b:Matrix) {
  return a.map((_,i) => {
    const row=i-i%3, c=i%3;
    return a[row]*b[c]+a[row+1]*b[c+3]+a[row+2]*b[c+6];
  });
}
function inverse([a,b,c,d,e,f,g,h,i]: Matrix) {
  const det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
  return [e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d].map(v=>v/det);
}
function project(m: Matrix) {
  const [a,b,c,d,e,f,g,h]=m.map(v=>v/m[8]);
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${h},0,0,1,0,${c},${f},0,1)`;
}

// Register the incoming live page to the four measured inside edges of the
// final monitor. The room and the page are driven by ONE projective camera.
function monitor(root:HTMLElement,room:HTMLElement,spread:HTMLElement,top:number,w:number,h:number):Move|null {
  const still = room.querySelector<HTMLElement>('img[src$="stop-4.webp"]');
  if (!still || room.dataset.stop!=="4") return null;
  const box=still.getBoundingClientRect();
  const s=Math.max(box.width/1920,box.height/1080);
  const px=box.x+(box.width-1920*s)/2, py=box.y+(box.height-1080*s)/2;
  const screen=product([s,0,px,0,s,py,0,0,1],[667.247868,48.319992,587.706299,-6.746842,353.984583,352.578186,.115358572,.05028511,1]);
  const undo=inverse(screen);
  const flat=[w,0,0,0,h,top,0,0,1];
  const origin=[1,0,0,0,1,-top,0,0,1], size=[1/w,0,0,0,1/h,0,0,0,1];
  root.dataset.lens="monitor";
  const mast=root.querySelector<HTMLElement>(":scope > header");
  const inset=Math.max(0,spread.offsetHeight-h);
  return {
    draw(t) {
      const z=(Math.pow(3.7,t)-1)/2.7;
      const lens=screen.map((v,i)=>mix(v,flat[i],z));
      room.style.transform=project(product(lens,undo));
      spread.style.transform=project(product(origin,product(lens,size)));
      spread.style.clipPath=`inset(0 0 ${inset}px 0)`;
      spread.style.opacity=String(band(t,0,.28));
      room.style.setProperty("--room-visibility",String(1-band(t,0,.31)));
      mast?.style.setProperty("--mast-visibility",String(1-band(t,0,.18)+band(t,.92,1)));
    },
    dispose(){
      room.style.removeProperty("--room-visibility");
      mast?.style.removeProperty("--mast-visibility");
    }
  };
}

const orbitUrl=(frame:number)=>"/portfolio/folio/hub-orbit/hub-"+String(frame).padStart(3,"0")+".webp";
// The two product photographs have the same optical axis at the join.
// Move a single transparent plate independently of the typography.
function orbit(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Move|null {
  const src=a.querySelector<HTMLImageElement>("[data-orbit] img");
  const dest=b.querySelector<HTMLCanvasElement>("canvas");
  if (!src || !dest) return null;
  const box=src.parentElement!.getBoundingClientRect(), last=dest.getBoundingClientRect();
  if (box.bottom<top || last.top>top+h) return null;
  const width=Math.min(box.width,box.height*1.25), endWidth=Math.min(last.width,last.height*1.25);
  const startX=box.left+box.width/2,startY=box.top+box.height/2;
  const endX=last.left+last.width/2,endY=last.top+last.height/2;
  const canvas=document.createElement("canvas");
  canvas.width=1120;canvas.height=896;
  const ctx=canvas.getContext("2d");
  if (!ctx || !src.naturalWidth) return null;
  const sizes=`width:${width}px;height:${width*.8}px;`;
  canvas.style.cssText="pointer-events:none;position:fixed;left:0;top:0;z-index:4;transform-origin:center;"+sizes;
  canvas.setAttribute("aria-hidden","true");
  document.body.append(canvas);
  ctx.drawImage(src,0,0,1120,896);
  src.style.visibility=dest.style.visibility="hidden";
  const cache=new Map<number,HTMLImageElement>(), inflight=new Set<number>();
  let disposed=false, target=-1, shown=0, dir=1;
  function paint(n:number) {
    if (disposed || Math.abs(n-target)>=Math.abs(shown-target)) return;
    const im=cache.get(n);
    if (!im) return;
    ctx!.clearRect(0,0,1120,896);
    ctx!.drawImage(im,0,0);
    shown=n;
  }
  function warm() {
    if (disposed) return;
    for(const step of [0,1,2,3,4,6,8,10]) {
      if(inflight.size>=5) break;
      const n=target+dir*step;
      if(n<0||n>90||inflight.has(n)||cache.has(n)) continue;
      inflight.add(n);
      const image=new Image();
      image.src=orbitUrl(n);
      image.decode().then(()=>{
        inflight.delete(n);
        if(disposed) return;
        cache.set(n,image);
        paint(n);
        for(const i of cache.keys()) if(Math.abs(i-target)>11) cache.delete(i);
        warm();
      }).catch(()=>inflight.delete(n));
    }
  }
  return {
    draw(t) {
      const n=Math.round(t*90);
      if(n!==target) {
        dir=(target===-1 ? t>.5 : n<target) ? -1:1;
        if(target===-1 && dir===-1) {ctx!.clearRect(0,0,1120,896);ctx!.drawImage(dest,0,0);shown=90;}
        target=n;paint(n);warm();
      }
      const arc=Math.sin(Math.PI*t);
      const x=mix(startX,endX,t)-arc*w*.15-width*.5, y=mix(startY,endY,t)-width*.4;
      const scale=mix(1.08,endWidth/width,t)+.38*arc;
      canvas.style.transform=`translate3d(${x}px,${y}px,0) rotate(${-8*(1-t)}deg) scale(${scale})`;
      a.style.transform=`translate3d(${-w*.19*t}px,0,0)`;
      a.style.opacity=String(1-band(t,.08,.53));
      b.style.transform=pivot(endX,endY-top,`scale(${1.12-.12*t}) translateX(${(1-t)*w*.15}px)`);
      b.style.opacity=String(band(t,.32,.70));
      canvas.style.opacity=String(1-band(t,.88,1));
      dest.style.visibility=t>.88?"visible":"hidden";
      dest.style.opacity=String(band(t,.88,1));
    },
    dispose() {
      disposed=true;cache.clear();canvas.remove();
      src.style.visibility=dest.style.visibility=dest.style.opacity="";
    }
  };
}

// A live chart, screen or photographic print acts as the hinge. Both
// surround and subject travel through the same point at the optical join.
function carry(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Move|null {
  const pairs:Record<string,[string,string]> = {
    work:['[data-chart-camera]','[role=tabpanel]:not([hidden]) figure a'],
    practice:['[role=tabpanel]:not([hidden]) figure a','[data-motion-stage="project-sample"]'],
    profile:['[data-motion-stage="project-sample"]','[data-inline-film] > div:first-child'],
    experience:['[data-inline-film] > div:first-child','[data-motion-stage="career-timeline"] > :first-child > div[aria-hidden]']
  };
  const pair=pairs[b.id];
  if(!pair||w<900) return null;
  const src=a.querySelector(pair[0]),dst=b.querySelector(pair[1]);
  if(!src || !dst)return null;
  const first=src.closest('svg')??src;
  const rect=(node:Element)=>{
    const r=node.getBoundingClientRect();
    return {w:r.width,h:r.height,x:r.left+r.width/2,y:r.top-top+r.height/2};
  };
  const u=rect(first), v=rect(dst);
  if(Math.min(u.w,v.w)<180||Math.min(u.h,v.h)<110)return null;
  const turn=b.id==="practice", print=b.id==="experience", index=b.id==="profile";
  const midX=w*(index ? .685 : print ? .54 : .5),midY=h*(index ? .42 : .5);
  const magnify=turn ? 1.05 : index ? 1.25 : print ? .74 : 1.66;
  const joinW=Math.max(u.w,v.w)*magnify;
  const joinH=Math.min(h*1.15,joinW*.59);
  // Preserve image aspect on both sides. Only the framing rectangle changes.
  const pose=(r:typeof u,k:number,angle:number)=>{
    const scale=mix(1,Math.max(joinW/r.w,joinH/r.h),k);
    return `translate3d(${mix(r.x,midX,k)}px,${mix(r.y,midY,k)}px,0) perspective(${w*1.8}px) rotateY(${angle}deg) scale(${scale}) translate3d(${-r.x}px,${-r.y}px,0)`;
  };
  const oldHeight=a.offsetHeight,newHeight=b.offsetHeight;
  const titles = (print||index) ? Array.from(a.querySelectorAll<HTMLElement>(
    print?'[data-motion-stage="profile-aperture"] > :first-child, [data-inline-film] > :last-child':
    'article > :first-child, nav, h2'
  )) : [];
  const save = titles.map(el=>el.style.opacity);
  const windowAt=(r:typeof u,p:number,height:number)=>`inset(${(r.y-r.h*.5)*p}px ${(w-r.x-r.w*.5)*p}px ${(height-r.y-r.h*.5)*p}px ${(r.x-r.w*.5)*p}px round ${p*6}px)`;
  if(print) {a.style.zIndex="3";b.style.zIndex="2";}
  return {draw(t){
    const left=band(t,0,.63),right=1-band(t,.36,1);
    const curve=Math.sin(Math.PI*t);
    const roll=index?-9:print?12:4;
    titles.forEach(node=>{node.style.opacity=String(1-band(t,0,.26));});
    a.style.transform=pose(u,left,turn?Math.min(88,176*t):curve*roll);
    b.style.transform=pose(v,right,turn?-Math.min(88,176*(1-t)):curve*roll);
    if(print) {
      // The plant seen behind the portrait becomes a print in the timeline.
      b.style.opacity=String(band(t,0,.35));
      a.style.clipPath=windowAt(u,band(t,.04,.51),oldHeight);
      a.style.opacity=String(1-band(t,.43,.77));
    } else {
      const iris=1-band(t,.45,.99);
      if(turn)a.style.clipPath=windowAt(u,band(t,0,.52),oldHeight);
      b.style.clipPath=windowAt(v,iris,newHeight);
      b.style.opacity=String(turn?band(t,.45,.51):band(t,.31,.55));
      a.style.opacity=String(1-(turn?band(t,.49,.55):band(t,.6,.93)));
    }
  },dispose(){ titles.forEach((node,i)=>{node.style.opacity=save[i];}); }};
}

function change(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Move {
  const id=b.dataset.plane||b.id;
  const cx=w*.5,cy=h*.5;
  const focus = (selector:string,fx:number,fy:number) => {
    const box=a.querySelector(selector)?.getBoundingClientRect();
    return box && box.height && box.top<top+h && box.bottom>top ?
      [box.left+box.width/2,Math.min(h*.78,Math.max(h*.22,box.top-top+box.height/2))]:[w*fx,h*fy];
  };
  const [x,y]= id==="market-atlas"?focus("canvas",.73,.48):
    id==="work"?focus("[data-chart-camera]",.39,.5):
    id==="profile"?focus('[data-motion-stage="project-sample"]',.69,.46):
    id==="experience"?focus('[data-inline-film]',.68,.4):[cx,cy];
  const radius=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
  const book=id==="practice"||id==="management";
  return {draw(t) {
    const outgoing=a.style, incoming=b.style, p=1-t;
    if(id==="market-atlas" || id==="work") {
      // Lens through the flange, then later through the harbour chart.
      const through=id==="market-atlas";
      outgoing.transform=pivot(x,y,`scale(${1+(through?1.26:.8)*t*t}) rotate(${t*(through?9:-6)}deg)`);
      incoming.transform=pivot(x,y,`scale(${1+.47*p}) rotate(${p*(through?-5:3)}deg)`);
      incoming.clipPath=through ? `circle(${t*radius*1.06}px at ${x}px ${y}px)` :
        `ellipse(${w*t*1.25}px ${h*t*t*1.6}px at ${x}px ${y}px)`;
    } else if(book) {
      const side=id==="practice"?1:-1;
      outgoing.transform=pivot(cx,cy,`perspective(${w*1.55}px) translate3d(${-side*t*w*.26}px,0,${-t*w*.16}px) rotateY(${-side*24*t}deg)`);
      incoming.transform=pivot(cx,cy,`perspective(${w*1.7}px) translate3d(${side*p*w*.91}px,0,${-.28*p*w}px) rotateY(${side*-44*p}deg)`);
      incoming.opacity=String(band(t,0,.34));
      outgoing.opacity=String(1-band(t,.5,1));
    } else if(id==="erp") {
      outgoing.transform=pivot(w*.7,h*.31,`scale(${1+.4*t}) rotate(${-5*t}deg)`);
      incoming.transform=pivot(w*.69,cy,`perspective(${1.5*w}px) scale(${1+.55*p}) rotateZ(${p*11}deg) rotateX(${p*-23}deg)`);
      incoming.clipPath=`inset(${p*44}% ${p*20}% ${p*48}% ${p*61}% round ${p*20}px)`;
      incoming.opacity=String(band(t,0,.31));
    } else if(id==="profile" || id==="experience") {
      const side=id==="experience"?1:-1;
      outgoing.transform=pivot(x,y,`translateX(${side*t*w*.24}px) scale(${1+.72*t})`);
      incoming.transform=pivot(x,y,`translateX(${-side*p*w*.17}px) scale(${1+.31*p})`);
      incoming.clipPath=side>0 ? `inset(0 ${p*100}% 0 0)` : `inset(0 0 0 ${p*100}%)`;
    } else {
      outgoing.transform=pivot(cx,cy,`scale(${1+.19*t}) translateX(${-t*w*.13}px)`);
      incoming.transform=pivot(cx,cy,`scale(${1+.23*p}) translateX(${p*w*.15}px)`);
      incoming.opacity=String(band(t,.08,.89));
    }
  },dispose(){}};
}

export function studioCamera(root:HTMLElement,from:HTMLElement,to:HTMLElement,top:number,offsetA:number,offsetB:number) {
  const w=document.documentElement.clientWidth,h=innerHeight-top;
  const planes=[from,to];
  const boxes=planes.map(plane=>plane.getBoundingClientRect());
  const before=planes.map(plane=>["translate","transform","transform-origin","opacity","clip-path","z-index","position","isolation"].map(prop=>[prop,plane.style.getPropertyValue(prop)]));
  root.dataset.lens=to.dataset.plane||to.id;
  for (const [i,plane] of planes.entries()) {
    const y=plane.id==="factory"?0:top-(i?offsetB:offsetA);
    plane.dataset.cameraPlane="";
    Object.assign(plane.style,{position:"relative",isolation:"isolate",transformOrigin:"0px 0px",zIndex:String(i+2),translate:`0px ${y-boxes[i].top}px`});
  }
  const cut=(from.id==="factory" && monitor(root,from,to,top,w,h)) ||
    (to.dataset.plane==="hub-specimen" && orbit(from,to,top,w,h)) ||
    (from.id==="erp" && to.id==="shipping" && !offsetA && !offsetB && portMatch(from,to,top,h)) ||
    closingMatch(from,to,top,h) || (!offsetA && !offsetB && carry(from,to,top,w,h)) || change(from,to,top,w,h);
  return {draw:cut.draw,dispose(){
    cut.dispose();
    delete root.dataset.lens;
    for(const [i,plane] of planes.entries()) {
      delete plane.dataset.cameraPlane;
      for(const [prop,value] of before[i]) plane.style.setProperty(prop,value);
    }
  }};
}
