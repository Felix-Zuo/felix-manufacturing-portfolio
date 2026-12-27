// The map, Gantt chart and dated receipt use measured marks on the live
// document. All locations are read once, then the scroll clock owns the move.
type Point={x:number;y:number};
type Cut={draw:(t:number)=>void;dispose:()=>void};
const mix=(a:number,b:number,k:number)=>a+(b-a)*k;
const ramp=(t:number,a:number,b:number)=>{
  const p=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
};
const xy=(x:number,y:number)=>"translate3d("+x+"px,"+y+"px,0)";

function centre(node:Element){
  const r=node.getBoundingClientRect();
  return {x:r.left+r.width/2,y:r.top+r.height/2};
}

export function planningMatch(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number):Cut|null {
  if(b.id!=="methods" && b.id!=="erp")return null;
  const plot=(b.id==="methods"?b:a).querySelector<SVGSVGElement>("[data-gantt]");
  const m=plot?.getScreenCTM();
  if(!plot || !m || h<380)return null;
  const bars=Array.from(plot.querySelectorAll<SVGRectElement>(":scope > rect")).slice(1);
  if(bars.length!==4)return null;
  function project(bar:SVGRectElement,fraction:number):Point {
    return new DOMPoint(bar.x.baseVal.value+bar.width.baseVal.value*fraction,bar.y.baseVal.value+bar.height.baseVal.value/2).matrixTransform(m!);
  }
  const restore:(()=>void)[]=[];
  function hold(node:HTMLElement|SVGElement) {
    const {opacity,transform,translate,clipPath}=node.style;
    restore.push(()=>Object.assign(node.style,{opacity,transform,translate,clipPath}));
    return node.style;
  }
  function copy(incoming:HTMLElement,selector:string) {
    const layers=Array.from(incoming.querySelectorAll<HTMLElement>(selector),hold);
    return (amount:number,dy:number)=>layers.forEach((item,i)=>{
      const p=ramp(amount,.05*i,1);
      item.opacity=String(1-p);
      item.translate="0px "+(p*dy)+"px";
    });
  }
  function cut(draw:Cut["draw"]){return {draw,dispose:()=>restore.forEach(fn=>fn())};}

  if(b.id==="methods"){
    const pins=Array.from(a.querySelectorAll('[data-motion-stage="market-atlas"] g[data-active] > circle:last-of-type'),centre)
      .sort((u,v)=>u.x-v.x);
    if(pins.length!==5)return null;
    const gate=plot.querySelector<SVGGElement>("[data-dispatch]")?.getScreenCTM();
    const last=gate?new DOMPoint(0,0).matrixTransform(gate):project(bars.at(-1)!,1);
    const ends=bars.map(bar=>project(bar,0)).concat(last);
    const overlay=document.createElementNS("http://www.w3.org/2000/svg","svg");
    overlay.setAttribute("aria-hidden","true");
    overlay.style.cssText="position:fixed;z-index:4;pointer-events:none;left:0;top:"+top+"px;width:"+w+"px;height:"+h+"px;overflow:hidden";
    const trail=document.createElementNS(overlay.namespaceURI,"path");
    trail.setAttribute("stroke","#ed995f");
    trail.setAttribute("fill","none");
    trail.setAttribute("stroke-width","1.5");
    overlay.append(trail);
    const dots=pins.map(()=>{
      const dot=document.createElementNS(overlay.namespaceURI,"circle");
      dot.setAttribute("r",String(w<780?3:5));
      dot.setAttribute("fill","#faa569");
      overlay.append(dot);
      return dot;
    });
    document.body.append(overlay);
    restore.push(()=>overlay.remove());
    const leave=copy(a,'[data-motion-stage="prior-programs"] > [data-vanish],[data-motion-stage="market-atlas"] > [data-copy]');
    const enter=copy(b,'[data-motion-stage="management"] > :first-child,[data-gantt] ~ *,[data-approach]');
    const grid=hold(plot);
    return cut(t=>{
      const coords=pins.map((start,i)=>{
        const k=ramp(t,.075+.027*i,.76+.026*i);
        const x=mix(start.x,ends[i].x,k);
        const y=mix(start.y,ends[i].y,k)-Math.sin(k*Math.PI)*h*(.095-.012*i)-top;
        dots[i].setAttribute("transform","translate("+x+" "+y+")");
        return {x,y};
      });
      let d="M"+coords[0].x+" "+coords[0].y;
      for(let i=1;i<coords.length;i++){
        const u=coords[i-1],v=coords[i],bend=bars[i-1].width.baseVal.value*m.a;
        const turn=mix((v.x+u.x)*.5,u.x+bend,ramp(t,.22,.81));
        d+=" C"+turn+" "+u.y+" "+turn+" "+v.y+" "+v.x+" "+v.y;
      }
      trail.setAttribute("d",d);
      trail.setAttribute("opacity",String(ramp(t,.25,.67)*.72));
      overlay.style.opacity=String(ramp(t,.015,.2)*(1-ramp(t,.81,1)));
      b.style.opacity=String(ramp(t,.09,.68));
      grid.opacity=String(ramp(t,.45,.83));
      leave(ramp(t,0,.35),-28);
      enter(1-ramp(t,.54,1),32);
    });
  }

  const desk=b.querySelector<HTMLElement>("[data-docket]");
  const card=b.querySelector<HTMLElement>("[data-supply-date]");
  if(!desk || !card)return null;
  const last=project(bars[3],.5),target=centre(card);
  const area=desk.getBoundingClientRect(),ticket=card.getBoundingClientRect();
  const place=hold(desk);
  const leave=copy(a,'[data-motion-stage="management"] > :first-child,[data-gantt] ~ *,[data-approach]');
  const enter=copy(b,"[data-copy]");
  const bg=b.style.backgroundColor;
  const surface=document.createElement("div");
  surface.setAttribute("aria-hidden","true");
  surface.style.cssText="position:absolute;inset:0;z-index:-1;will-change:opacity;pointer-events:none";
  surface.style.backgroundColor=getComputedStyle(b).backgroundColor;
  b.append(surface);
  b.style.backgroundColor="transparent";
  restore.push(()=>{surface.remove();b.style.backgroundColor=bg;});
  const startWidth=Math.min(ticket.width,bars[3].width.baseVal.value*m.a),sh=bars[3].height.baseVal.value*m.d;
  const borders=[target.y-area.top-sh/2,area.right-target.x-startWidth/2,area.bottom-target.y-sh/2,target.x-area.left-startWidth/2];
  return cut(t=>{
    const bend=ramp(t,.05,.78),open=ramp(t,.10,.83);
    const x=mix(last.x,target.x,bend)-target.x;
    const y=mix(last.y,target.y,bend)-target.y-h*.07*Math.sin(Math.PI*bend);
    const edges=borders.map((v,i)=>Math.max(0,v)*(1-(i%2?open:ramp(t,.09,.91))));
    place.transform=xy(x,y);
    place.opacity=String(ramp(t,0,.19));
    place.clipPath="inset("+edges.join("px ")+"px round "+(1-open)*7+"px)";
    surface.style.opacity=String(ramp(t,.28,.79));
    leave(ramp(t,0,.35),-24);
    enter(1-ramp(t,.53,.99),36);
  });
}
