// The negative space between the caliper jaws is picked up by the gap
// between two quay cranes. Both photographs already live in the page.
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
function ease(t: number, start: number, end: number) {
  const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

type Lens = {x: number; y: number; scale: number; rotation: number};

export function portMatch(desk: HTMLElement, voyage: HTMLElement, top: number, height: number, light:boolean) {
  const bench = desk.querySelector<HTMLElement>('[data-docket]');
  const folder = bench?.querySelector<HTMLElement>("[data-late]");
  const camera = voyage.querySelector<SVGGElement>("[data-chart-camera]");
  const chart = camera?.ownerSVGElement;
  const aerial = voyage.querySelector<HTMLImageElement>("[data-terminal]");
  const width = desk.getBoundingClientRect().width;
  if (width < 920 || height < 440 || !bench || !folder || !chart || !camera || !aerial) return null;

  const plate = bench.getBoundingClientRect();
  const sea = chart.getBoundingClientRect();
  if (!plate.width || !sea.width || !sea.height) return null;

  // Match the cover crop, including the background-only dolly in ErpCase.
  const bg = getComputedStyle(bench, "::before");
  const transform = bg.transform === "none" ? new DOMMatrix() : new DOMMatrix(bg.transform);
  const [ox, oy] = bg.transformOrigin.split(" ").map(parseFloat);
  const k = Math.max(plate.width / 1122, plate.height / 1402);
  const x = (plate.width - 1122 * k) * .77 + k * 960.25;
  const y = (plate.height - 1402 * k) * .36 + k * 550.75;
  const jawX = ox + (x - ox) * transform.a;
  const jawY = oy + (y - oy) * transform.d;
  const nativeScale = k * transform.a;
  const margin = (plate.width - jawX) / nativeScale;
  if (margin < 75 || !Number.isFinite(margin)) return null;

  // The two native plates are 1122 × 1402 and 1672 × 941. Tie points
  // are measured in source pixels, never in a particular browser size.
  const magnification = Math.max(.00203 * width, (.28 * width + .085 * height) / margin, height * .00235);
  const deskLens: Lens = {
    x: plate.left + jawX, y: plate.top - top + jawY,
    rotation: 8, scale: magnification / nativeScale,
  };
  if (light) {
    // The caliper jaws open onto the cranes. Keep both images at their
    // native scale until the berth reaches its final screen position.
    const x = sea.left + sea.width * 1209.75 / 1672;
    const y = sea.top - top + sea.height * 353 / 941;
    const paper = folder.style.transform;
    const title = chart.parentElement?.previousElementSibling as HTMLElement|null;
    const controls = title ? [chart,title] : [chart];
    const opacities = controls.map(node=>node.style.opacity);
    const labels = Array.from(voyage.querySelectorAll<HTMLElement>("[data-copy]"));
    const leave = desk.querySelector<HTMLElement>("[data-copy]");
    const labelAlphas=labels.map(node=>node.style.opacity),alpha=leave?.style.opacity??"";
    const edges = [y,width-x,height-y,x];
    const berth = [sea.top-top, width-sea.right, height-(sea.bottom-top), sea.left];
    return {
      draw(t:number) {
        const part=ease(t,.025,.56), open=ease(t,0,.41), dock=ease(t,.21,.94);
        const dx=(deskLens.x-x)*(1-dock), dy=(deskLens.y-y)*(1-dock);
        const inset=edges.map((edge,i)=>Math.max(0,mix(edge,berth[i],i%2?part:open))*(1-ease(t,.48,.975)));
        folder.style.transform=`translate3d(${-60 * part}%,${9 * part}%,0) rotate(${-1 - 4 * part}deg)`;
        voyage.style.transform=`translate3d(${dx}px,${dy}px,0)`;
        voyage.style.clipPath=`inset(${inset.join("px ")}px)`;
        if(leave)leave.style.opacity=String(1-ease(t,.12,.48));
        const type=String(ease(t,.74,.979));
        labels.forEach(el=>{if(el.style.opacity!==type)el.style.opacity=type;});
        const readout=String(ease(t,.53,.91));
        controls.forEach(node=>{if(node.style.opacity!==readout)node.style.opacity=readout;});
      },
      dispose(){
        folder.style.transform=paper;
        controls.forEach((node,i)=>{node.style.opacity=opacities[i];});
        labels.forEach((el,i)=>{el.style.opacity=labelAlphas[i];});
        if(leave)leave.style.opacity=alpha;
      }
    };
  }

  // The chart can receive a final chapter update in a mutation observer,
  // after this transition was initialized. Read its SVG transform without
  // forcing layout or accidentally measuring our own parent transform.
  const seaLens: Lens = {x: 0, y: 0, rotation: -12.29, scale: 1};
  // A live 10x SVG with its grid, type and controls can reach 16,000 px
  // across. During the close-up only move the original terminal photograph.
  const gate=document.createElement("div");
  gate.style.cssText=`position:fixed;pointer-events:none;contain:strict;overflow:hidden;left:0;top:${top}px;width:${width}px;height:${height}px;z-index:4;`;
  gate.setAttribute("aria-hidden","true");
  const photo=new Image();
  photo.alt="";
  photo.src=aerial.currentSrc || aerial.dataset.source!;
  photo.style.cssText=`position:absolute;top:0;left:0;display:block;width:${sea.width}px;height:${sea.height}px;transform-origin:0 0;will-change:transform;`;
  // An isolated photographic plate is cheaper than enlarging an entire page
  // of tiny digits and individual seals. Start it under the count sheet.
  const macro=document.createElement("div");
  macro.setAttribute("aria-hidden","true");
  macro.style.cssText="position:absolute;pointer-events:none;contain:strict;inset:0;z-index:-1;transform-origin:0 0;will-change:transform;";
  macro.style.background=bg.background;
  const overflow=bench.style.overflow;
  bench.style.overflow="visible";
  bench.prepend(macro);
  gate.append(photo);
  document.body.append(gate);
  const toLocal="translate3d("+(-plate.left)+"px,"+(top-plate.top)+"px,0) ";
  const toWorld=" translate3d("+plate.left+"px,"+(plate.top-top)+"px,0)";
  const seaCrop=[sea.top-top,width-sea.right,height+top-sea.bottom,sea.left];
  let registration="";
  let cameraState: string | undefined;
  function focusCrane(group: SVGGElement) {
    const state = group.getAttribute("transform") || "";
    if (state === cameraState) return;
    cameraState = state;
    const list = group.transform.baseVal;
    const m = new DOMMatrix();
    for (let j = 0; j < list.numberOfItems; j++) m.multiplySelf(list.getItem(j).matrix);
    seaLens.x = sea.left + sea.width * (m.e / 1000 + m.a * 1209.75 / 1672);
    seaLens.y = sea.top - top + sea.height * (m.f / 562.5 + m.d * 353 / 941);
    seaLens.scale = magnification / (.66311 * sea.width * m.a / 1672);
    registration=`translate3d(${sea.left+sea.width*m.e/1000}px,${sea.top-top+sea.height*m.f/562.5}px,0) scale(${m.a},${m.d})`;
  }
  // Keep the SVG, clock, tables and type at native size under the pull-back.
  const labels: (HTMLElement|SVGSVGElement)[]=[chart,...voyage.querySelectorAll<HTMLElement>("[data-copy]")];
  const caption=chart.parentElement?.previousElementSibling;
  if(caption instanceof HTMLElement)labels.push(caption);
  const leave=desk.querySelector<HTMLElement>("[data-copy]");
  const saved=[...labels,folder,...(leave?[leave]:[])].map(node=>{
    const {opacity,transform,translate,willChange}=node.style;
    return ()=>Object.assign(node.style,{opacity,transform,translate,willChange});
  });
  folder.style.willChange="transform,opacity";
  const paper=folder.style.transform;

  function fly(lens: Lens, phase: number, t: number) {
    if (phase === 0) return "none";
    const scale = lens.scale ** phase;
    const amount = (scale - 1) / (lens.scale - 1);
    const cx = mix(lens.x, width * (.744 - .038 * (t - .5)), amount);
    const cy = mix(lens.y, height * (.485 + .052 * (t - .5)), amount);
    const turn = lens.rotation * amount + (t - .5) * 13 * amount;
    // A brief oblique view aligns the arms of both cranes with the steel
    // edges. This is the residual of a four-point affine fit after rotation.
    const r = lens === seaLens ? 1 - ease(t, .49, .71) : 0;
    const tilt = r ? `matrix(${1 - .07566*r},${.12579*r},${.23228*r},${1 - .09226*r},0,0)` : "";
    return `translate3d(${cx}px,${cy}px,0) rotate(${turn}deg) scale(${scale}) ${tilt} translate3d(${-lens.x}px,${-lens.y}px,0)`;
  }

  return {
    draw(t: number) {
      focusCrane(camera);
      const release=ease(t,0,.26);
      folder.style.transform=release===0?paper:
        `translate3d(${-93*release}%,${14*release}%,0) rotate(${-1-6*release}deg)`;
      folder.style.opacity=String(1-ease(t,.055,.176));
      if(leave){
        leave.style.translate=(-width*.149*release)+"px 0";
        leave.style.opacity=String(1-ease(t,.003,.084));
      }
      if(t<.59)macro.style.transform=toLocal+fly(deskLens,ease(t,.04,.47),t)+toWorld;
      const blend=ease(t,.424,.562);
      const closeup=photo.complete && photo.naturalWidth>0;
      // In both directions the last pixel of the animated crop is registered
      // to the live chart. Its ship is already moving when the overlay clears.
      const approach=1-ease(t,.53,.938);
      const alpha=closeup?blend*(1-ease(t,.938,.973)):0;
      if(alpha>0){
        photo.style.transform=fly(seaLens,approach,t)+" "+registration;
        const trim=ease(t,.61,.938);
        gate.style.clipPath="inset("+seaCrop.map(n=>Math.max(0,n*trim)).join("px ")+"px)";
      }
      gate.style.opacity=String(alpha);
      voyage.style.opacity=String(closeup?ease(t,.562,.61):blend);
      desk.style.opacity=t>.61?"0":"1";
      for(const [i,el] of labels.entries()){
        const visible=ease(t,i===0?.885:.676+Math.min(i,6)*.023,i===0?.998:.947+Math.min(i,6)*.007);
        el.style.opacity=String(visible);
      }
    },
    dispose() {
      macro.remove();
      bench.style.overflow=overflow;
      saved.forEach(restore=>restore());
      gate.remove();
    },
  };
}
