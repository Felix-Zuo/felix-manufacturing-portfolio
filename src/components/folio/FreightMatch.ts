// Register the physical vessel in the chart with the first gate of the
// overhead camera. Magnify a single photograph, never the document or its SVG.
const at=(a:number,b:number,k:number)=>a+(b-a)*k;
function band(t:number,a:number,b:number) {
  const p=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
}
const move=(x:number,y:number)=>"translate3d("+x+"px,"+y+"px,0)";
export function freightMatch(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number) {
  if(a.id!=="shipping" || b.id!=="landfall")return null;
  const photo=a.querySelector<HTMLImageElement>("[data-terminal]");
  const vessel=a.querySelector<SVGImageElement>("[data-ship] image");
  const hold=b.querySelector<HTMLElement>("[data-artwork]");
  const matrix=vessel?.getScreenCTM();
  if(!matrix || !hold || !vessel || !photo?.naturalWidth || w<820)return null;
  const map=photo.getBoundingClientRect(),frame=photo.parentElement!.getBoundingClientRect();
  const dst=hold.getBoundingClientRect();
  const x=matrix.e,y=matrix.f-top;
  if(y<6 || y>h-6 || !dst.height)return null;
  const initialWidth=104*Math.hypot(matrix.a,matrix.b);
  const startAngle=Math.atan2(matrix.b,matrix.a)*180/Math.PI;
  const cover=Math.max(dst.width,dst.height*16/9);
  const first=!b.querySelector("[data-ambient-reel]:not([hidden])") && b.dataset.diving==="true";
  const dx=dst.left+cover*(first?.60:.624)+(dst.width-cover)*.59;
  const dy=dst.top-top+cover*9/16*(first?.453:.482)+(dst.height-cover*9/16)*.47;
  const mag=cover*(first?.435:.556)/Math.max(1,initialWidth);
  const angle=first?-54:12;

  const gate=document.createElement("div");
  gate.setAttribute("aria-hidden","true");
  gate.style.cssText="position:fixed;pointer-events:none;contain:strict;overflow:hidden;background:#13262a;z-index:4;inset:"+top+"px 0 0;";
  function plate(url:string,rx:number,ry:number,width:number,height:number){
    const image=document.createElement("img");
    image.src=url;
    image.style.cssText="position:absolute;display:block;max-width:none;pointer-events:none;left:0;top:0;transform-origin:"+rx+"px "+ry+"px;will-change:transform;width:"+width+"px;height:"+height+"px";
    gate.append(image);
    return image;
  }
  const berths=plate(photo.currentSrc||photo.src,x-map.left,y+top-map.top,map.width,map.height);
  const ship=plate(vessel.href.baseVal,initialWidth/2,initialWidth*167/1000,initialWidth,initialWidth*.334);
  document.body.append(gate);

  const labels=Array.from(b.querySelectorAll<HTMLElement>("[data-copy],[data-extras]"));
  const inks=labels.map(node=>[node.style.opacity,node.style.translate]);
  return {
    draw(t:number){
      const pull=band(t,0,.88);
      const cx=at(x,dx,pull),cy=at(y,dy,pull);
      const tilt=at(startAngle,angle,band(t,.127,.826));
      const z=Math.pow(mag,pull);
      const crop=1-band(t,.019,.532);
      gate.style.clipPath="inset("+[frame.top-top,w-frame.right,top+h-frame.bottom,frame.left].map(n=>Math.max(n*crop,0)).join("px ")+"px)";
      const ang=(tilt-startAngle)*.29;
      berths.style.transform=move(cx+map.left-x,cy+map.top-top-y)+" rotate("+ang+"deg) scale("+z+")";
      ship.style.transform=move(cx-initialWidth/2,cy-initialWidth*.167)+" rotate("+tilt+"deg) scale("+z+")";
      gate.style.opacity=String((ship.complete&&berths.complete?band(t,0,.166):0)*(1-band(t,first?.743:.484,first?.876:.82)));
      b.style.opacity=String(band(t,.372,.56));
      labels.forEach((el,i)=>{
        const k=band(t,.687+i*.046,.965+i*.013);
        el.style.opacity=String(k);
        el.style.translate="0 "+((1-k)*24)+"px";
      });
    },
    dispose(){
      gate.remove();
      labels.forEach((node,i)=>{[node.style.opacity,node.style.translate]=inks[i];});
    }
  };
}