// Reversible match cuts. All positions are measured once, after both pages
// have been registered to the same viewport by the reading controller.
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, a: number, b: number) => {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const shift = (x: number, y: number) => `translate3d(${x}px,${y}px,0)`;
const frame = '[data-motion-stage="lighting-study"]';
type Cut = {draw(t: number): void; dispose(): void};

export function closingMatch(from: HTMLElement, to: HTMLElement, top: number, height: number, light:boolean): Cut | null {
  const width = from.clientWidth;
  if (width < 315 || height < 375) return null;
  const pair = from.id + "/" + to.id;
  const anchors: Record<string, [string, string]> = {
    "experience/study": ["[data-chronicle]",frame],
    "study/contact": [frame, "[data-vinyl]"],
  };
  if (!anchors[pair]) return null;
  const [previous, next] = anchors[pair];
  const one = from.querySelector<HTMLElement>(previous);
  const two = to.querySelector<HTMLElement>(next);
  if (!one || !two) return null;
  function bounds(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    return {x: r.left + r.width / 2, y: r.top - top + r.height / 2, w: r.width, h: r.height};
  }
  const a = bounds(one);
  const b = bounds(two);
  const originA = a.y + top - one.getBoundingClientRect().top;
  const originB = b.y + top - two.getBoundingClientRect().top;
  if (Math.min(a.w, b.w) < 200 || Math.min(a.h, b.h) < 100) return null;
  // A phone can land on the lower half of a long spread. An image that has
  // already scrolled past the lens must not reappear from outside the frame.
  if (a.y+a.h/2 < height*.08 || b.y-b.h/2 > height*.91) return null;
  const compact=width<920;
  const restore: Array<() => void> = [];
  // Restore only the properties we own. The ambient and chapter controllers
  // may legitimately change their own inline custom properties mid-flight.
  function hold(el: HTMLElement) {
    const {transform, opacity, translate, transformOrigin} = el.style;
    restore.push(() => Object.assign(el.style, {transform, opacity, translate, transformOrigin}));
  }
  hold(one);
  hold(two);
  one.style.transformOrigin = `50% ${originA}px`;
  two.style.transformOrigin = `50% ${originB}px`;
  function extras(root: HTMLElement, selector: string) {
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(selector));
    nodes.forEach(hold);
    return (p: number, x: number, y: number) => {
      nodes.forEach((node, i) => {
        const d = i / Math.max(1, nodes.length - 1) * .2;
        const k = ramp(p, d, 1);
        node.style.opacity = String(1 - k);
        node.style.translate = `${k * x}px ${k * y}px`;
      });
    };
  }
  const cut = (draw: Cut["draw"]): Cut => ({draw, dispose() {restore.forEach(fn => fn());}});
  const gallery = ':scope > :first-child, figure > figcaption, figure > :last-child, [data-motion-stage="lighting-study"] > div:has(+ input)';
  if (pair === "experience/study") {
    // The last timeline print is the same camera as the opening shot.
    // Register their centres throughout the move. Slide the lit surface off
    // to reveal the clay model; the arriving light pass runs on the same clock.
    const leave = extras(from, "h2, h2 + p, [data-career]");
    const enter = extras(to, gallery);
    const oldMask=one.style.clipPath;
    const oldUnfold=one.style.getPropertyValue("--unfold");
    const oldBg=from.style.backgroundColor;
    const mat=document.createElement("div");
    mat.style.cssText="position:absolute;inset:-1px 0 0;z-index:-1;will-change:opacity;pointer-events:none";
    mat.style.backgroundColor=getComputedStyle(from).backgroundColor;
    mat.setAttribute("aria-hidden","true");
    from.append(mat);
    from.style.backgroundColor="transparent";
    from.style.zIndex="4";
    restore.push(()=>{
      one.style.setProperty("--unfold",oldUnfold);
      one.style.clipPath=oldMask;
      mat.remove();
      from.style.backgroundColor=oldBg;
    });
    return cut(t=>{
      const p=ramp(t,0,.97), arc=Math.sin(p*Math.PI);
      const x=mix(a.x,b.x,p)+arc*width*(compact ? .025 : .105);
      const y=mix(a.y,b.y,p)-arc*height*.065;
      const span=mix(a.w,b.w,p)*(1+arc*.10);
      const tilt=arc*(light?1:3.5);
      one.style.transform=shift(x-a.x,y-a.y)+" scale("+(span/a.w)+") rotate("+tilt+"deg)";
      two.style.transform=shift(x-b.x,y-b.y)+" scale("+(span/b.w)+") rotate("+tilt+"deg)";
      // The timeline and print are both 16:9 on desktop. Phones crop
      // the timeline: dissolve its edges instead of stretching a photograph.
      one.style.setProperty("--unfold",String(ramp(t,.006,.37)));
      const wipe=ramp(t,.36,.89);
      mat.style.opacity=String(1-ramp(t,.06,.46));
      if(compact)one.style.opacity=String(1-wipe);
      else one.style.clipPath="inset(0 "+(wipe*100)+"% 0 0)";
      leave(ramp(t,0,.36),-44,-23);
      enter(1-ramp(t,.57,1),0,36);
    });
  }
  // Round the last photograph down to a circle. Its optical centre stays
  // locked to the spindle as the lacquer takes over from the image.
  const leave = extras(from, gallery);
  const enter = extras(to, "[data-signature],[data-home],[data-turntable]>:not([data-vinyl])");
  const paper = document.createElement("span");
  const before=from.style.backgroundColor;
  const oldClip=one.style.clipPath;
  paper.style.cssText="position:absolute;inset:0;z-index:-1;will-change:opacity;pointer-events:none";
  paper.setAttribute("aria-hidden","true");
  paper.style.backgroundColor=getComputedStyle(from).backgroundColor;
  from.append(paper);
  from.style.backgroundColor="transparent";
  from.style.zIndex="4";
  restore.push(()=>{
    paper.remove();
    from.style.backgroundColor=before;
    one.style.clipPath=oldClip;
  });
  const side=Math.min(a.w,a.h);
  return cut(t=>{
    const roll=ramp(t,.085,.94);
    const knot=Math.sin(Math.PI*roll);
    const x=mix(a.x,b.x,roll),y=mix(a.y,b.y,roll)-knot*.075*height;
    const diameter=mix(side,b.w,roll)*(1+.095*knot);
    const mask=ramp(t,0,.49);
    one.style.clipPath="inset(0 "+((a.w-side)*mask*.5)+"px round "+(mask*side*.5)+"px)";
    one.style.transform=shift(x-a.x,y-a.y)+" scale("+(diameter/side)+") rotate("+(mask*(light?3:8))+"deg)";
    two.style.transform=shift(x-b.x,y-b.y)+" scale("+(diameter/b.w)+")";
    paper.style.opacity=String(1-ramp(t,.05,.47));
    one.style.opacity=String(1-ramp(t,.40,.68));
    leave(ramp(t,0,.28),-75,10);
    enter(1-ramp(t,.56,1),42,17);
  });
}
