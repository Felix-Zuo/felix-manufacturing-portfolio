// Reversible match cuts. All positions are measured once, after both pages
// have been registered to the same viewport by the reading controller.
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (t: number, a: number, b: number) => {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const shift = (x: number, y: number) => `translate3d(${x}px,${y}px,0)`;
const file = '[data-motion-stage="handover-notes"]';
const frame = '[data-motion-stage="lighting-study"]';
const art = '[data-offhours] > :first-child';
const media = `${art} [data-inline-film] > :first-child, ${art} [data-playing] > button`;
type Cut = {draw(t: number): void; dispose(): void};

export function closingMatch(from: HTMLElement, to: HTMLElement, top: number, height: number, light:boolean): Cut | null {
  const width = from.clientWidth;
  if (width < 920 || height < 480) return null;
  const pair = from.id + "/" + to.id;
  const anchors: Record<string, [string, string]> = {
    "experience/judgment": ['[data-motion-stage="career-timeline"] > :first-child > div[aria-hidden]', file],
    "judgment/study": [file, frame],
    "study/offhours": [frame, art],
    "offhours/contact": [art, ":scope > div:first-child"],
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
  // Move the contact sheet, record and film together, around the centre of
  // the media itself. Controls below the art are outside the optical area.
  const a = bounds(from.querySelector<HTMLElement>(media) ?? one);
  const b = bounds(to.querySelector<HTMLElement>(media) ?? two);
  const originA = a.y + top - one.getBoundingClientRect().top;
  const originB = b.y + top - two.getBoundingClientRect().top;
  if (Math.min(a.w, b.w) < 200 || Math.min(a.h, b.h) < 100) return null;
  const cx = width / 2, cy = height / 2;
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
  const notes = ":scope > div > :first-child, article > :first-child";
  const gallery = ':scope > :first-child, figure > figcaption, figure > :last-child, [data-motion-stage="lighting-study"] > div:has(+ input)';
  const interests = "[data-offhours] > :last-child, [data-inline-film] > :last-child, [data-playing] > :not(button)";

  if (pair === "experience/judgment") {
    // Slide the sheet out from under the photograph like a document in a
    // folder. The print stays in frame until the paper has covered its centre.
    const leave = extras(from, "h2, h2 + p, [data-career]");
    const enter = extras(to, notes);
    const h = Math.min(height * .68, width * .43);
    return cut(t => {
      const lift=ramp(t,0,.53),settle=ramp(t,.48,1),swing=Math.sin(Math.PI*t);
      const x=mix(a.x,cx-width*.08,lift)-width*.18*settle;
      const y=mix(a.y,cy-height*.065,lift)+height*.12*settle;
      one.style.transform=`${shift(x-a.x,y-a.y)} perspective(1900px) rotateZ(${-9*lift}deg) rotateY(${-14*swing}deg) scale(${mix(1,h/a.h,lift)})`;
      one.style.opacity=String(1-ramp(t,.42,.8));
      const dx=(cx-b.x+width*.065)*(1-settle)+width*.28*(1-ramp(t,.12,.61));
      const dy=(cy-b.y+height*.038)*(1-settle)+height*.25*(1-ramp(t,.17,.58));
      two.style.transform=`${shift(dx,dy)} perspective(1900px) rotateZ(${10*(1-settle)}deg) rotateX(${-16*swing}deg) scale(${mix(h/b.h,1,settle)})`;
      to.style.opacity=String(ramp(t,.085,.44));
      leave(ramp(t, 0, .45), 55, -76);
      enter(1 - ramp(t, .53, 1), -65, 35);
    });
  }
  if (pair === "judgment/study") {
    // Keep the real document in front of the incoming photograph. Fading
    // just its backing avoids cutting a moving polygon out of a full screen.
    const leave = extras(from, notes);
    const enter = extras(to, gallery);
    const paper = document.createElement("span");
    const before = from.style.backgroundColor;
    paper.setAttribute("aria-hidden","true");
    paper.style.cssText = "position:absolute;inset:-1px 0 0;z-index:-1;will-change:opacity;pointer-events:none";
    paper.style.backgroundColor = getComputedStyle(from).backgroundColor;
    from.style.backgroundColor = "transparent";
    from.style.zIndex = "4";
    from.append(paper);
    restore.push(() => {
      paper.remove();
      from.style.backgroundColor = before;
    });
    return cut(t => {
      const drift = ramp(t, 0, .64), lift = ramp(t, .36, .97);
      const dx = (cx - a.x) * drift + width * .37 * lift;
      const dy = (cy - a.y) * drift - height * 1.36 * lift;
      const scale = 1 + drift * .43, angle = -.15 * drift + .36 * lift;
      one.style.transform = `${shift(dx,dy)} rotate(${angle}rad) scale(${scale})`;
      paper.style.opacity = String(1 - ramp(t, .12, .46));
      const reveal = 1 - ramp(t, .35, 1);
      two.style.transform = `${shift((cx - b.x)*reveal, (cy - b.y)*reveal)} scale(${1 + .23*reveal})`;
      leave(ramp(t, 0, .33), -80, 0);
      enter(1 - ramp(t, .60, 1), 0, 44);
    });
  }
  if (pair === "study/offhours") {
    // Align the two physical 16:9 surfaces and advance them by one frame.
    const leave = extras(from, gallery);
    const enter = extras(to, interests);
    const w = width;
    return cut(t => {
      const push = ramp(t, 0, .36), settle = ramp(t, .64, 1);
      const advance = ramp(t, .27, .73);
      const ax = mix(a.x, cx, push) - advance * (w + 16);
      const bx = mix(cx, b.x, settle) + (1 - advance) * (w + 16);
      one.style.transform = `${shift(ax - a.x, (cy - a.y)*push)} scale(${mix(1, w / a.w, push)})`;
      two.style.transform = `${shift(bx - b.x, (cy - b.y)*(1-settle))} scale(${mix(w / b.w, 1, settle)})`;
      const edge = mix(width, 0, advance);
      const seam = Math.max(0, Math.min(width, bx - w / 2 - 8));
      const mask = Math.min(1, push, 1 - settle);
      to.style.clipPath = `inset(0 0 0 ${mix(edge, seam, mask)}px)`;
      leave(ramp(t, 0, .27), -64, -38);
      enter(1 - ramp(t, .73, 1), 76, 22);
    });
  }
  // Take the optical centre of the sleeve into the bore of the final hub.
  const leave = extras(from, interests);
  const enter = extras(to, ":scope > :nth-child(2), :scope > :last-child");
  const vinyl = one.querySelector<HTMLElement>('[data-playing] > button > span:first-child');
  const focal = vinyl ? bounds(vinyl) : a;
  one.style.transformOrigin = `${a.w / 2 + focal.x - a.x}px ${originA + focal.y - a.y}px`;
  if(light) {
    // The first visible part is the bright shoulder of the spline, aligned
    // with the disc or book spine. Reveal the shaded centre with the text.
    const shoulder=width*.735;
    const edge=Math.min(height*.455,width*.25);
    restore.push(()=>two.style.removeProperty("--shading"));
    return cut(t => {
      const grow=ramp(t,.04,.66), settle=ramp(t,.44,.99), drift=ramp(t,.08,.88);
      const dx=(focal.x-shoulder)*(1-drift), dy=(focal.y-cy)*(1-drift);
      const r=grow*edge;
      const crop=[cy,width-shoulder,cy,shoulder].map(d=>Math.max(0,d-r)*(1-settle));
      to.style.transform=shift(dx,dy);
      to.style.clipPath=`inset(${crop.join("px ")}px round ${r*(1-settle)}px)`;
      two.style.setProperty("--shading",String(ramp(t,.38,.86)));
      leave(ramp(t,0,.51),46,-9);
      enter(1-ramp(t,.64,.995),0,51);
    });
  }
  // Carry the unshaded steel teeth through the opening. The footer's own
  // exposure takes over as the camera passes through the bore.
  const edge = Math.hypot(width,height);
  const rim = document.createElement("div");
  rim.setAttribute("aria-hidden","true");
  rim.style.cssText=`position:fixed;left:0;top:${top}px;width:${edge}px;height:${edge}px;z-index:4;pointer-events:none;contain:paint;will-change:transform;transform-origin:center;border-radius:50%;background:#0c0b0b center/cover url("/portfolio/folio/entry-75/spline.webp")`;
  document.body.append(rim);
  restore.push(() => rim.remove());
  return cut(t => {
    const align = ramp(t, 0, .76);
    const x = mix(focal.x, cx, align), y = mix(focal.y, cy, align);
    const open = ramp(t, .12, .93);
    const scale=.12+.94*open;
    one.style.transform = `${shift(x - focal.x, y - focal.y)} scale(${1 + .74 * align}) rotate(${-5 * align}deg)`;
    two.style.transform = `${shift(x - b.x, y - b.y)} scale(${1 + .26*(1-t)}) rotate(${(1-t)*-16}deg)`;
    // Grow a single rounded texture on the compositor. Keep the interactive
    // contact page flat instead of re-clipping the full live DOM every tick.
    rim.style.transform = `${shift(x-edge*.5,y-edge*.5)} scale(${scale}) rotate(${(1-open)*-32}deg)`;
    rim.style.opacity = String(ramp(t,.12,.31)*(1-ramp(t,.68,.87)));
    to.style.opacity=String(ramp(t,.60,.73));
    leave(ramp(t, 0, .56), 58, -10);
    enter(1 - ramp(t, .46, 1), 0, 65);
  });
}
