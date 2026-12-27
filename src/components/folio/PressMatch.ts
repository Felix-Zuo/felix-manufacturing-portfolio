// Unit, bill of materials, physical shipment, and the inspection bench.
// Work in viewport space once. Every in-between pose is a pure function
// of the camera position so a direction change never needs a second clip.
type Move = { draw:(t:number)=>void; dispose:()=>void };
const ramp=(t:number,a:number,b:number)=>{
  const v=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return v*v*(3-2*v);
};
const position=(x:number,y:number)=>x+"px "+y+"px";
function layer(node:HTMLElement,selector:string) {
  const item=node.querySelector<HTMLElement>(selector);
  if(!item)return null;
  const box=item.getBoundingClientRect();
  const {translate,scale,rotate,opacity,willChange,transformOrigin}=item.style;
  const restore=()=>Object.assign(item.style,{translate,scale,rotate,opacity,willChange,transformOrigin});
  return {item,style:item.style,x:box.left+box.width/2,y:box.top+box.height/2,w:box.width,h:box.height,restore};
}

export function pressMatch(a:HTMLElement,b:HTMLElement,w:number,h:number,light:boolean):Move|null {
  const from=a.dataset.plane||a.id, to=b.dataset.plane||b.id;
  const setup=to==="revision"?["[data-hub-plate]","[data-revision-drawing]"]:
    from==="revision"&&to==="market-atlas"?["[data-revision-drawing]",'[data-timepiece]']:
    to==="receipt"?["[data-docket]","[data-pack]"]:
    from==="receipt"&&to==="stocktake"?["[data-pack]","[data-docket]"]:
    to==="trials"?["[data-artwork]","[data-lab]"]:null;
  if(!setup)return null;
  const first=layer(a,setup[0]),last=layer(b,setup[1]);
  if(!first||!last||first.h<2||last.h<2)return null;
  const near=first.y>h*-.19 && first.y<1.19*h && last.y<h*1.23;
  const trimmed=w<820||h<448||light||!near;
  const outgoing=Array.from(a.querySelectorAll<HTMLElement>("[data-copy], [data-extras], [data-vanish]"));
  const incoming=Array.from(b.querySelectorAll<HTMLElement>("[data-copy], [data-extras], [data-vanish]"));
  const saved=[...outgoing,...incoming].map(e=>[e.style.translate,e.style.opacity]);
  const src=first.style,dest=last.style;
  src.willChange=dest.willChange="transform,opacity";
  const shift=trimmed ? .58 : 1;
  const matte=(to==="receipt"||from==="receipt") ? document.createElement("div") : null;
  const carrier=to==="receipt"?b:a;
  const stock=to==="stocktake"?b.querySelector("[data-seal-tray]")?.getBoundingClientRect():null;
  if(matte){
    // The tray stays opaque while its yellow sweep changes the light.
    // Keeping the paperwork beneath the tray also works in reverse.
    const color=getComputedStyle(carrier).backgroundColor;
    matte.style.cssText="position:absolute;inset:-14%;pointer-events:none;z-index:-1;will-change:transform;box-shadow:0 8px 38px #28150640;background:"+color;
    carrier.style.backgroundColor="transparent";
    carrier.style.zIndex="4";
    carrier.append(matte);
  }
  function draw(t:number){
    const k=ramp(t,.015,.96);
    const dx=last!.x-first!.x;
    const dy=last!.y-first!.y;
    const arc=Math.sin(t*Math.PI);
    const length=to==="revision"||to==="trials"?1:-1;
    outgoing.forEach((el,i)=>{
      const amount=ramp(t,.034*i,.29+.026*i);
      el.style.translate=position(-length*amount*w*.04,-h*.01*amount);
      el.style.opacity=String(1-amount);
    });
    incoming.forEach((el,i)=>{
      const delay=1-ramp(t,(from==="receipt"?.63:.5)+.04*i,.93+.011*i);
      el.style.translate=position(length*delay*w*.028,h*.024*delay);
      el.style.opacity=String(1-delay);
    });
    if(to==="revision"){
      // WebP frame 75 turned by -20° has ink bounds .714w across.
      // Its centroid sits .021w left and .028w above the aperture centre.
      const l=last!.w, f=Math.min(first!.w,first!.h*1.25);
      const ratio=Math.min(2.46,Math.max(.46,l*1.327/f));
      const z=1+(ratio-1)*k+arc*.13*shift;
      src.scale=String(z);
      src.translate=position((dx+.0206*f*z)*k, (dy+.0282*f*z)*k - .052*h*arc);
      src.rotate=-20*k+"deg";
      dest.scale=String(z/ratio);
      dest.translate=position(-dx*(1-k), -dy*(1-k) - .052*h*arc);
      dest.rotate=(20-20*k)+"deg";
      b.style.clipPath="inset(0 "+(100*(1-ramp(t,.12,.838)))+"% 0 0)";
    } else if(from==="revision"){
      // Start the world-time dial edge-on inside the highlighted seal.
      // The screen-space centre comes from the engineering plate (1740×890).
      const pin=first!.w*(1205/1740-.5);
      const cx=dx-pin;
      const phase=ramp(t,.016,.93);
      const turn=ramp(t,.155,.85);
      const diameter=Math.max(.17,Math.min(.68,first!.h*.375/last!.w));
      src.transformOrigin="69.25% 50%";
      src.translate=position(phase*cx,phase*dy-h*.046*arc*shift);
      src.scale=String(1+.484*phase*shift);
      src.opacity=String(1-ramp(t,.171,.457));
      const size=diameter+(1-diameter)*turn+.083*arc*shift;
      dest.translate=position(-cx*(1-phase),-dy*(1-phase)-h*.046*arc*shift);
      dest.scale=(size*(.354+.646*turn))+" "+size;
      dest.rotate=(-12*(1-turn)*shift)+"deg";
      b.style.opacity=String(ramp(t,.111,.428));
    } else if(to==="receipt"){
      const toss=ramp(t,.01,.993);
      const turn=ramp(t,.034,.92);
      src.scale=String(1+.36*turn);
      src.translate=position(-.032*w*turn,.016*h*turn);
      dest.translate=position(-dx*(1-toss),(-dy+.48*h)*(1-toss)-.12*h*arc);
      dest.rotate=(-39*shift*(1-toss))+"deg";
      dest.scale=String(.64+.36*toss+.4*arc);
      dest.opacity=String(ramp(t,.018,.205));
      matte!.style.transform="translate3d(0,"+(1-ramp(t,.076,.706))*100+"%,0) rotate("+(-11*arc)+"deg)";
    } else if(to==="stocktake"){
      const pass=ramp(t,0,.923);
      const offsetX=stock && near ? stock.left+stock.width*.21-first!.x : dx;
      const offsetY=stock && near ? stock.top+stock.height*.5-first!.y : dy;
      src.translate=position(offsetX*pass,offsetY*pass-h*arc*.143);
      src.rotate=9*shift*pass+"deg";
      const carton=stock && near ? Math.min(.44,stock.width*.532/first!.w) : .155;
      src.scale=String(1-(1-carton)*pass+.153*arc);
      src.opacity=String(1-ramp(t,.713,.924));
      matte!.style.transform="translate3d("+(-ramp(t,.059,.715)*100)+"%,0,0) rotate("+(8*arc)+"deg)";
      // Do not zoom the live count sheet. Bring the pack down to the scale
      // of the printed inventory and let the yellow sweep uncover the desk.
      dest.translate=position((1-pass)*.024*w,0);
    } else {
      src.translate=position(w*.12*t,-h*.056*arc);
      if(!light)src.scale=String(1+.38*t*shift);
      b.style.opacity=String(ramp(t,.12,.61));
      dest.transformOrigin="75% 30%";
      // The gauge fills the screen. When under sustained frame pressure,
      // carry it on the same axis without enlarging a full video texture.
      if(light)dest.translate=position(w*.074*(1-t),h*.013*(1-t));
      else dest.scale=String(1+.39*(1-t)*shift);
      // Keep the scale marks upright. Rotating a full-screen video plane
      // forces an extra resampling pass for every part of the zoom.
    }
  }
  return {draw,dispose(){
    first.restore();last.restore();
    if(matte){matte.remove();carrier.style.removeProperty("background-color");}
    [...outgoing,...incoming].forEach((e,i)=>{
      [e.style.translate,e.style.opacity]=saved[i];
    });
  }};
}
