import {freightMatch} from "./FreightMatch";
import { pressMatch } from "./PressMatch";
import { framePlayer } from "./hubFrames";
import { closingMatch } from "./ClosingMatch";
import { printMatch } from "./PrintMatch";
import { planningMatch } from "./PlanningMatch";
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
// final notebook page. The room and the page are driven by ONE projective camera.
function monitor(root:HTMLElement,room:HTMLElement,spread:HTMLElement,top:number,w:number,h:number):Move|null {
  const still = room.querySelector<HTMLElement>('img[src*="stop-4.webp"]');
  if (!still || room.dataset.stop!=="4") return null;
  const box=still.getBoundingClientRect();
  const s=Math.max(box.width/1920,box.height/1080);
  const px=box.x+(box.width-1920*s)/2, py=box.y+(box.height-1080*s)/2;
  const screen=product([s,0,px,0,s,py,0,0,1],[801.445351,-167.420567,797.599976,1.277907,326.872337,306.299988,-.00072155,-.16862875,1]);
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
  // Pick up the floating product at its current position, including the
  // slight lift that might already be in progress when a wheel event arrives.
  const face=src.getBoundingClientRect(),initial=getComputedStyle(src);
  const pose=new DOMMatrixReadOnly(initial.transform==="none"?undefined:initial.transform);
  const startX=face.left+face.width/2,startY=face.top+face.height/2;
  const startAngle=Math.atan2(pose.b,pose.a)*180/Math.PI+(parseFloat(initial.rotate)||0);
  const startScale=Math.hypot(pose.a,pose.b);
  const endX=last.left+last.width/2,endY=last.top+last.height/2;
  if (!src.naturalWidth || width<1 || endWidth<1) return null;
  const plate=document.createElement("div");
  plate.style.cssText="pointer-events:none;contain:strict;position:fixed;left:0;top:0;z-index:4;transform-origin:center;will-change:transform;width:"+width+"px;height:"+width*.8+"px";
  plate.setAttribute("aria-hidden","true");
  plate.style.background="url("+src.src+") center / contain no-repeat";
  document.body.append(plate);
  const text=a.querySelector<HTMLElement>('[data-motion-stage="program-intro"] > :first-child');
  const incoming=b.querySelector<HTMLElement>("[data-copy]");
  const signature=[text,incoming].map(el=>el?.style.opacity??"");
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
      const scale=mix(startScale,endWidth/width,t)+.517*arc;
      plate.style.transform=`translate3d(${x}px,${y}px,0) rotate(${startAngle*(1-t)}deg) scale(${scale})`;
      // Lock the optical background. Only the part comes forward. Blending
      // two moving full-viewport surfaces, the plan and the sliding index
      // was spending over half the frame budget before decoding the hub.
      b.style.opacity=String(band(t,.16,.62));
      if(text)text.style.opacity=String(1-band(t,.037,.243));
      if(incoming)incoming.style.opacity=String(band(t,.567,.92));
      if(plate.childElementCount>0 && plate.style.background)plate.style.background="";
      const carrying=(plate.childElementCount>0 || t<.8) && t>.001 && t<.999;
      src.style.visibility=dest.style.visibility=carrying?"hidden":"visible";
      plate.style.visibility=carrying?"visible":"hidden";
    },
    dispose() {
      angle?.dispose();pieces?.dispose();plate.remove();
      src.style.visibility=dest.style.visibility="";
      if(text)text.style.opacity=signature[0];
      if(incoming)incoming.style.opacity=signature[1];
    }
  };
}

// The marked word in the open book is "shift". Its highlight opens into
// the real factory clip. Only one native-size crop changes; enlarging two
// pages plus a second circular mask caused long frames on software renderers.
function carry(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Move|null {
  if(b.id!=="profile" && b.id!=="experience")return null;
  const identities='[data-motion-stage="profile-aperture"] > :first-child,[data-inline-film] > :last-child';
  const covers=(plane:HTMLElement,selector:string)=>{
    const nodes=Array.from(plane.querySelectorAll<HTMLElement>(selector));
    const before=nodes.map(el=>({opacity:el.style.opacity,translate:el.style.translate}));
    return {
      fade(k:number,drift:number){
        nodes.forEach((node,i)=>{
          const n=band(k,i*.045,1);
          node.style.opacity="calc("+(1-n)+" * var(--ink-opacity,1))";
          node.style.translate="0 "+(drift*n)+"px";
        });
      },
      restore(){nodes.forEach((el,i)=>Object.assign(el.style,before[i]));}
    };
  };
  const box=(el:HTMLElement)=>{
    const r=el.getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.top+r.height/2-top,w:r.width,h:r.height};
  };
  if(b.id==="profile"){
    const book=a.querySelector<HTMLElement>("[data-artwork]");
    const ink=book?.querySelector<HTMLElement>("mark");
    const media=b.querySelector<HTMLElement>("[data-inline-film] > :first-child");
    if(!book || !ink || !media)return null;
    const mark=box(ink),frame=box(media);
    if(mark.w<4 || mark.y<0 || mark.y>h)return null;
    // Register the crop with the lens in the lit tower or the centre pin of
    // the dial. The film is a centre-cropped 16:9 plate, even in portrait.
    const dial=!!b.querySelector('[data-reply="15"]');
    const px=Math.max(frame.w/1920,frame.h/1080);
    const x=frame.x+((dial ? .663 : .615)-.5)*1920*px;
    const y=frame.y+((dial ? .493 : .454)-.5)*1080*px;
    if(x<mark.w/2 || x>w-mark.w/2 || y<0 || y>h)return null;
    const bounds=book.getBoundingClientRect(),height=b.offsetHeight;
    const leave=covers(a,"[data-copy],[data-extras],figcaption");
    const enter=covers(b,identities);
    const {transform,transformOrigin,willChange}=book.style;
    const origin=b.style.transformOrigin;
    // Match the *physical* part of the shot to the printed word first.
    // The inspection face sits inside a brass rim. The other ending has
    // a narrow band of red light between the tower's two black caps.
    const rim=px*413;
    const corner=2+Math.hypot(Math.max(x,w-x),Math.max(y,height-y));
    const shade=document.createElement("div");
    shade.setAttribute("aria-hidden","true");
    const centre=mark.x+"px "+mark.y+"px";
    const cast=dial?"#f0dab800 7%,#422a1c63 39%,#0d0e11cd 84%":"#ff5d1c61 0%,#ab350820 18%,#23182394 37%,#080b13fa 77%";
    shade.style.cssText="position:absolute;pointer-events:none;inset:0;z-index:2;opacity:0;will-change:opacity;background:radial-gradient(ellipse farthest-corner at "+centre+","+cast+")";
    a.append(shade);
    b.style.transformOrigin=x+"px "+y+"px";
    book.style.transformOrigin=(mark.x-bounds.left)+"px "+(mark.y+top-bounds.top)+"px";
    book.style.willChange="transform";
    return {draw(t){
      const k=band(t,.03,.77),straight=band(t,.035,.405);
      const dx=x-mark.x,dy=y-mark.y;
      const touch=band(t,0,.356);
      shade.style.opacity=String(band(t,.054,.58));
      if(dial){
        const radius=mix(mark.h*.36,rim,touch)+(corner-rim)*band(t,.405,.956);
        b.style.clipPath="circle("+radius+"px at "+x+"px "+y+"px)";
      }else{
        const across=1-band(t,.27,.736),down=1-band(t,.42,.931);
        const half=mix(mark.w*.51,px*87,touch),line=mix(mark.h*.31,px*63,touch);
        const mask=[(y-line)*down,(w-x-half)*across,(height-y-line)*down,(x-half)*across];
        b.style.clipPath="inset("+mask.join("px ")+"px)";
      }
      b.style.opacity=String(band(t,.013,.13));
      b.style.transform="translate3d("+(dx*(k-1))+"px,"+(dy*(k-1))+"px,0) rotate("+(-4.2*(1-straight))+"deg)";
      const drift=k/(1+1.78*k);
      book.style.transform="translate3d("+(dx*drift)+"px,"+(dy*drift)+"px,0) rotate("+(straight*4.2)+"deg) scale("+(1+.19*k)+")";
      leave.fade(band(t,0,.37),-32);
      enter.fade(1-band(t,.55,.97),24);
    },dispose(){
      shade.remove();
      b.style.transformOrigin=origin;
      Object.assign(book.style,{transform,transformOrigin,willChange});
      leave.restore();enter.restore();
    }};
  }
  // Frame the footage itself as the timeline print. The destination page
  // stays put so names and dates never scale across the masthead.
  const media=a.querySelector<HTMLElement>("[data-inline-film] > :first-child");
  const print=b.querySelector<HTMLElement>("[data-chronicle]");
  if(!media || !print)return null;
  const src=box(media),dst=box(print);
  if(Math.min(src.w,dst.w)<140 || dst.y>h || !src.h || !dst.h)return null;
  const scale=Math.max(dst.w/src.w,dst.h/src.h);
  const cropW=dst.w/scale,cropH=dst.h/scale;
  const edges=[src.y-cropH/2,w-src.x-cropW/2,a.offsetHeight-src.y-cropH/2,src.x-cropW/2];
  const leave=covers(a,identities);
  const enter=covers(b,"h2, h2 + p, [data-career]");
  a.style.zIndex="4";
  return {draw(t){
    const k=band(t,.02,.90),s=mix(1,scale,k),arc=Math.sin(k*Math.PI);
    const dx=mix(src.x,dst.x,k)-src.x*s;
    const dy=mix(src.y,dst.y,k)-src.y*s-arc*h*.047;
    a.style.transform="translate3d("+dx+"px,"+dy+"px,0) scale("+s+")";
    a.style.clipPath="inset("+edges.map(px=>Math.max(0,px*k)).join("px ")+"px)";
    a.style.opacity=String(1-band(t,.68,.96));
    leave.fade(band(t,0,.28),-24);
    enter.fade(1-band(t,.35,1),34);
  },dispose(){leave.restore();enter.restore();}};
}

// The plan and count cards sit on the same photographed desk. The lens
// stays put while one stack leaves and the next slides under the caliper.
function swapDockets(a:HTMLElement,b:HTMLElement,registered:boolean):Move|null {
  const left=a.querySelector<HTMLElement>("[data-late]");
  const right=b.querySelector<HTMLElement>("[data-late]");
  const old=a.querySelector<HTMLElement>("[data-copy]");
  const next=b.querySelector<HTMLElement>("[data-copy]");
  if(!left||!right||!old||!next)return null;
  const nodes=[left,right,old,next];
  if(registered)b.dataset.overlaySheet="";
  const saved=nodes.map(el=>({translate:el.style.translate,rotate:el.style.rotate,opacity:el.style.opacity}));
  return {
    draw(t){
      const lift=band(t,.05,.86),place=1-band(t,.09,.97);
      const out=band(t,.03,.44),into=1-band(t,.47,.97);
      // Pass the second sheet *over* the first. Their desk stays stationary.
      // On narrow screens they occupy different rows and cross at the edge.
      left.style.translate=(-31*lift)+"% "+(-40*lift)+"%";
      left.style.rotate=(-14*lift)+"deg";
      left.style.opacity=String(1-band(t,.44,.80));
      right.style.translate=(53*place)+"% "+(24*place)+"%";
      right.style.rotate=(12*place)+"deg";
      right.style.opacity=String(band(t,.03,.43));
      old.style.translate="0 "+(-32*out)+"px";
      old.style.opacity=String(1-out);
      next.style.translate="0 "+(39*into)+"px";
      next.style.opacity=String(1-into);
      if(registered)b.style.setProperty("--desk-exposure",String(band(t,.75,.99)));
      else b.style.opacity=String(band(t,.18,.71));
    },
    dispose(){
      nodes.forEach((el,i)=>Object.assign(el.style,saved[i]));
      if(registered){
        delete b.dataset.overlaySheet;
        b.style.removeProperty("--desk-exposure");
      }
    }
  };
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
    id==="profile"?focus('[data-artwork]',.69,.46):
    id==="experience"?focus('[data-inline-film]',.68,.4):[cx,cy];
  const radius=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
  const book=id==="management";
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
    if(id==="market-atlas") {
      outgoing.transform=pivot(x,y,`scale(${1+1.26*t*t}) rotate(${t*9}deg)`);
      incoming.transform=pivot(x,y,`scale(${1+.47*p}) rotate(${p*-5}deg)`);
      incoming.clipPath=`circle(${t*radius*1.06}px at ${x}px ${y}px)`;
    } else if(book) {
      const side=-1;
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
    freightMatch(from,to,top,w,h) || pressMatch(from,to,w,h,light) ||
    planningMatch(from,to,top,w,h) ||
    (from.id==="erp" && to.id==="stocktake" && swapDockets(from,to,w>=950&&!offsetA&&!offsetB)) ||
    (from.id==="stocktake" && to.id==="shipping" && !offsetA && !offsetB && portMatch(from,to,top,h,light)) ||
    printMatch(from,to,top,w,h,light) || closingMatch(from,to,top,h,light) || (!offsetA && !offsetB && carry(from,to,top,w,h)) || change(from,to,top,w,h,light);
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
