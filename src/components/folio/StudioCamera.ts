import { framePlayer } from "./hubFrames";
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

// The two product photographs have the same optical axis at the join.
// Move a single transparent plate independently of the typography.
function orbit(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Move|null {
  const src=a.querySelector<HTMLImageElement>("[data-orbit] img");
  const dest=b.querySelector<HTMLElement>("[data-hub-plate]");
  if (!src || !dest) return null;
  const box=src.parentElement!.getBoundingClientRect(), last=dest.getBoundingClientRect();
  if (box.bottom<top || last.top>top+h) return null;
  const width=Math.min(box.width,box.height*1.25), endWidth=Math.min(last.width,last.height*1.25);
  const startX=box.left+box.width/2,startY=box.top+box.height/2;
  const endX=last.left+last.width/2,endY=last.top+last.height/2;
  if (!src.naturalWidth || width<1 || endWidth<1) return null;
  const plate=document.createElement("div");
  plate.style.cssText="pointer-events:none;contain:strict;position:fixed;left:0;top:0;z-index:4;transform-origin:center;will-change:transform;width:"+width+"px;height:"+width*.8+"px";
  plate.setAttribute("aria-hidden","true");
  plate.style.background="url("+src.src+") center / contain no-repeat";
  document.body.append(plate);
  const shape=Number(dest.closest("figure")?.dataset.frame)||0;
  const split=1-.42*(shape/75);
  let angle:ReturnType<typeof framePlayer> | undefined;
  // On a return trip the hub might be partly or fully open. Carry that pose
  // back to its assembled state before resuming the turn around the spindle.
  let pieces:ReturnType<typeof framePlayer> | undefined;
  return {
    draw(t) {
      if (t<=split || !shape) {
        pieces?.dispose();
        pieces=undefined;
        angle??=framePlayer(plate,"orbit");
        angle.move(Math.round(t/split*90));
      } else {
        angle?.dispose();
        angle=undefined;
        pieces??=framePlayer(plate,"motion");
        pieces.move(Math.round(shape*(t-split)/(1-split)));
      }
      const arc=Math.sin(Math.PI*t);
      const x=mix(startX,endX,t)-arc*w*.15-width*.5, y=mix(startY,endY,t)-width*.4;
      const scale=mix(1.08,endWidth/width,t)+.38*arc;
      plate.style.transform=`translate3d(${x}px,${y}px,0) rotate(${-8*(1-t)}deg) scale(${scale})`;
      a.style.transform=`translate3d(${-w*.19*t}px,0,0)`;
      a.style.opacity=String(1-band(t,.08,.53));
      b.style.transform=pivot(endX,endY-top,`scale(${1.12-.12*t}) translateX(${(1-t)*w*.15}px)`);
      b.style.opacity=String(band(t,.32,.70));
      if(plate.childElementCount>0 && plate.style.background)plate.style.background="";
      const carrying=(plate.childElementCount>0 || t<.8) && t>.001 && t<.999;
      src.style.visibility=dest.style.visibility=carrying?"hidden":"visible";
      plate.style.visibility=carrying?"visible":"hidden";
    },
    dispose() {
      angle?.dispose();pieces?.dispose();plate.remove();
      src.style.visibility=dest.style.visibility="";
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
  const magnify=index ? 1.25 : print ? .74 : 1.6;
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
  const incomingTitles=index?Array.from(b.querySelectorAll<HTMLElement>(
    '[data-motion-stage="profile-aperture"] > :first-child,[data-inline-film] > :last-child,[data-motion-stage="profile-evidence"]'
  )):[];
  const after=incomingTitles.map(el=>el.style.opacity);
  const windowAt=(r:typeof u,p:number,height:number)=>`inset(${(r.y-r.h*.5)*p}px ${(w-r.x-r.w*.5)*p}px ${(height-r.y-r.h*.5)*p}px ${(r.x-r.w*.5)*p}px round ${p*6}px)`;
  if(turn) {
    // The right side of the monitor and the left side of the next page share
    // a spine. At mid-turn both faces occupy real screen area, never two edges.
    const width=Math.min(w*.78,Math.max(u.w,v.w)*1.12);
    const spine=(x:number,y:number,r:typeof u,angle:number,side:number,amount:number)=>{
      const scale=mix(1,Math.min(width/r.w,h*.83/r.h),amount);
      return `translate3d(${x}px,${y}px,0) perspective(${w*1.76}px) rotateY(${angle}deg) scale(${scale}) translate3d(${-r.x-side*r.w/2}px,${-r.y}px,0)`;
    };
    return {draw(t){
      const fold=band(t,0,.46), unfold=1-band(t,.54,1);
      const x=mix(mix(u.x+u.w/2,w*.5,fold),v.x-v.w/2,1-unfold);
      const y=mix(mix(u.y,h*.5,fold),v.y,1-unfold);
      const turn=88*band(t,.015,.985);
      a.style.transform=spine(x,y,u,-turn,1,fold);
      b.style.transform=spine(x,y,v,88-turn,-1,unfold);
      a.style.clipPath=windowAt(u,band(t,0,.26),oldHeight);
      b.style.clipPath=windowAt(v,1-band(t,.74,1),newHeight);
      a.style.opacity=String(1-band(t,.68,.85));
      b.style.opacity=String(band(t,.15,.32));
    },dispose(){}};
  }
  if(print) {a.style.zIndex="3";b.style.zIndex="2";}
  return {draw(t){
    const left=band(t,0,.63),right=1-band(t,.36,1);
    const curve=Math.sin(Math.PI*t);
    const roll=index?-9:print?12:4;
    titles.forEach(node=>{node.style.opacity=String(1-band(t,0,.26));});
    incomingTitles.forEach(node=>{node.style.opacity=String(band(t,.68,.97));});
    a.style.transform=pose(u,left,curve*roll);
    b.style.transform=pose(v,right,curve*roll);
    if(print) {
      // The plant seen behind the portrait becomes a print in the timeline.
      b.style.opacity=String(band(t,0,.35));
      a.style.clipPath=windowAt(u,band(t,.04,.51),oldHeight);
      a.style.opacity=String(1-band(t,.43,.77));
    } else {
      const iris=1-band(t,.45,.99);
      b.style.clipPath=windowAt(v,iris,newHeight);
      b.style.opacity=String(index?band(t,.32,.44):band(t,.31,.55));
      a.style.opacity=String(1-band(t,.6,.93));
    }
  },dispose(){
    titles.forEach((node,i)=>{node.style.opacity=save[i];});
    incomingTitles.forEach((node,i)=>{node.style.opacity=after[i];});
  }};
}

function change(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number,light:boolean):Move {
  const id=b.dataset.plane||b.id;
  const cx=w*.5,cy=h*.5;
  const focus = (selector:string,fx:number,fy:number) => {
    const box=a.querySelector(selector)?.getBoundingClientRect();
    return box && box.height && box.top<top+h && box.bottom>top ?
      [box.left+box.width/2,Math.min(h*.78,Math.max(h*.22,box.top-top+box.height/2))]:[w*fx,h*fy];
  };
  const [x,y]= id==="market-atlas"?focus("[data-hub-plate]",.73,.48):
    id==="work"?focus("[data-chart-camera]",.39,.5):
    id==="profile"?focus('[data-motion-stage="project-sample"]',.69,.46):
    id==="experience"?focus('[data-inline-film]',.68,.4):[cx,cy];
  const radius=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
  const book=id==="practice"||id==="management";
  if(light && id==="market-atlas") {
    // Register the map's centre with the bearing, then open the page around
    // it. Separate the two sets of titles so labels never cross in the hole.
    const map=b.querySelector('[data-motion-stage="market-atlas"] svg')?.getBoundingClientRect();
    const mx=Math.max(1,Math.min(w-1,map?map.left+map.width/2:x));
    const my=map?Math.max(h*.2,Math.min(h*.8,map.top-top+map.height/2)):y;
    const limit=Math.min(mx,w-mx,my,h-my,(map?.height??h)*.48);
    const earlier=Array.from(a.querySelectorAll<HTMLElement>('[data-motion-stage="hub-specimen"] > div:first-child'));
    const later=Array.from(b.querySelectorAll<HTMLElement>(
      '[data-motion-stage="prior-programs"] > :is(h3,ul),[data-motion-stage="market-atlas"] > div:first-child'));
    const nodes=[...earlier,...later];
    const opacity=nodes.map(el=>el.style.opacity);
    return {draw(t){
      const r=limit*band(t,0,.46), fill=band(t,.35,.995), drift=1-band(t,.08,.9);
      const edges=[my,w-mx,h-my,mx].map(d=>Math.max(0,d-r)*(1-fill));
      b.style.transform=`translate3d(${(x-mx)*drift}px,${(y-my)*drift}px,0)`;
      b.style.clipPath=`inset(${edges.join("px ")}px round ${r*(1-fill)}px)`;
      earlier.forEach(el=>{el.style.opacity=String(1-band(t,.02,.4));});
      later.forEach(el=>{el.style.opacity=String(band(t,.64,.975));});
    },dispose(){nodes.forEach((el,i)=>{el.style.opacity=opacity[i];})}};
  }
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
  const light=root.hasAttribute("data-light-camera");
  const cut=(from.id==="factory" && monitor(root,from,to,top,w,h)) ||
    (to.dataset.plane==="hub-specimen" && orbit(from,to,top,w,h)) ||
    (from.id==="erp" && to.id==="shipping" && !offsetA && !offsetB && portMatch(from,to,top,h,light)) ||
    closingMatch(from,to,top,h,light) || (!offsetA && !offsetB && carry(from,to,top,w,h)) || change(from,to,top,w,h,light);
  return {draw:cut.draw,dispose(){
    cut.dispose();
    delete root.dataset.lens;
    for(const [i,plane] of planes.entries()) {
      delete plane.dataset.cameraPlane;
      delete plane.dataset.landed;
      for(const [prop,value] of before[i]) plane.style.setProperty(prop,value);
    }
  }};
}
