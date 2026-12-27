import {conserveData} from "./clipBuffer";

type Strip = {bitmap: ImageBitmap; readers: number; retained: boolean};
const ready = new WeakMap<HTMLElement, Strip>();

function discard(strip: Strip) {
  if (!strip.retained && strip.readers === 0) strip.bitmap.close();
}

// The first drawImage on an offscreen HTMLImageElement can synchronously
// decode all 56 poses a second time. Keep one decoded texture near the
// assembly and pin it only until the last active turn has finished.
export function nearbyChip(stage: HTMLElement) {
  if (conserveData() || matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof createImageBitmap !== "function") return;
  let controller: AbortController | undefined;
  const clear = () => {
    controller?.abort();
    controller = undefined;
    const strip = ready.get(stage);
    if (strip) {
      ready.delete(stage);
      strip.retained = false;
      discard(strip);
    }
  };
  const watch = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) { clear(); return; }
    if (controller) return;
    controller = new AbortController();
    const {signal} = controller;
    void fetch("/portfolio/folio/press/leads.webp", {signal, priority:"low"})
      .then(async response => {
        if (!response.ok || signal.aborted) return;
        const blob = await response.blob();
        if (signal.aborted) return;
        const bitmap = await createImageBitmap(blob);
        if (signal.aborted || bitmap.width !== 4096 || bitmap.height !== 2016) {
          bitmap.close();
          return;
        }
        ready.set(stage, {bitmap, readers:0, retained:true});
      })
      .catch(() => {}); // Use the original package if the macro isn't ready.
  }, {rootMargin:"165% 0px"});
  watch.observe(stage);
  return () => { clear(); watch.disconnect(); };
}

type Box={x:number;y:number;w:number;h:number};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ramp=(t:number,l:number,h:number)=>{
  const v=Math.min(1,Math.max(0,(t-l)/(h-l)));
  return v*v*(3-2*v);
};

export function leadFrame(outgoing:HTMLElement,top:number,pin:Box,stop:Box,w:number,h:number,light:boolean) {
  const stage=outgoing.querySelector<HTMLElement>("[data-chip-stack]");
  const original=stage?.querySelector<HTMLImageElement>("[data-chip]");
  if(!stage||!original)return;
  const strip=ready.get(stage);
  const image=strip?.bitmap;
  const measured=stage.getBoundingClientRect().width;
  const before=original.style.visibility;
  const lens=document.createElement("div");
  lens.setAttribute("aria-hidden","true");
  lens.dataset.leadFrame="";
  lens.style.cssText="position:fixed;z-index:4;left:0;top:0;pointer-events:none;will-change:transform,opacity;width:512px;height:288px;transform-origin:center;contain:strict;";
  const view=document.createElement("canvas");
  view.width=512;view.height=288;
  const ctx=image && view.getContext("2d",{alpha:true});
  const turn=!!ctx && !!image;
  if(turn && strip) {
    strip.readers++;
    lens.append(view);
  }
  else {
    const item=original.cloneNode(false) as HTMLImageElement;
    item.removeAttribute("data-chip");
    // Registered crop from the same camera. The source crop is a little
    // larger than a macro plate, including a fully transparent margin.
    item.style.cssText="position:absolute;left:-7.06%;top:-5.84%;width:114.12%;height:122.35%;max-width:none";
    lens.append(item);
  }
  original.style.visibility="hidden";
  document.body.append(lens);
  let displayed=-1;
  // P-100 is 194 mm wide in frame. The inner subject has a 47.6 mm
  // field, 20 contacts on each side and 1.25 mm between their centres.
  const source=measured*47.6/194;
  const target=Math.min(stop.w*47.6/25,Math.min(w*1.42,h*1.57));
  const hero=Math.min(Math.max(target*.94,w*.64),w*.98,h*1.33)*(light ? .85 : 1);
  const x=w*.5,y=h*.47;
  return {
    draw(t:number) {
      const inView=ramp(t,.015,.50),land=ramp(t,.45,.75);
      const size=mix(mix(source,hero,inView),target,land);
      const px=mix(mix(pin.x,x,inView),stop.x,land);
      const py=mix(mix(pin.y,y,inView),stop.y-target*.041,land);
      const pose=Math.round(55*Math.max(0,Math.min(1,(t-.026)/.655)));
      if(ctx && image && pose!==displayed) {
        ctx.clearRect(0,0,512,288);
        ctx.drawImage(image,(pose%8)*512,Math.floor(pose/8)*288,512,288,0,0,512,288);
        displayed=pose;
      }
      lens.style.transform="translate3d("+(px-256)+"px,"+(py+top-144)+"px,0) scale("+(size/512)+")";
      lens.style.opacity=String(1-ramp(t,turn ? .67 : .41,turn ? .823 : .62));
    },
    dispose(){
      original.style.visibility=before;
      lens.remove();
      view.width=0;
      if(turn && strip) {
        strip.readers--;
        discard(strip);
      }
    }
  };
}
