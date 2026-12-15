// The negative space between the caliper jaws is picked up by the gap
// between two quay cranes. Both photographs already live in the page.
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
function ease(t: number, start: number, end: number) {
  const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

type Lens = {x: number; y: number; scale: number; rotation: number};

export function portMatch(desk: HTMLElement, voyage: HTMLElement, top: number, height: number) {
  const bench = desk.querySelector<HTMLElement>('[data-motion-stage="erp-order"]');
  const folder = bench?.querySelector<HTMLElement>("[data-late]");
  const camera = voyage.querySelector<SVGGElement>("[data-chart-camera]");
  const chart = camera?.ownerSVGElement;
  const width = desk.getBoundingClientRect().width;
  if (width < 920 || height < 440 || !bench || !folder || !chart || !camera) return null;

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
  // The chart can receive a final chapter update in a mutation observer,
  // after this transition was initialized. Read its SVG transform without
  // forcing layout or accidentally measuring our own parent transform.
  const seaLens: Lens = {x: 0, y: 0, rotation: -12.29, scale: 1};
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
  }
  // Only the clean aerial plate should be in the close-up. The interactive
  // route, labels and clock reappear on the pull-back, at their original scale.
  const hud = [
    ...chart.querySelectorAll<SVGElement>(':scope > rect, :scope > g:last-child, [data-chart-camera] > :not(image,[data-active="false"])'),
    chart.previousElementSibling,
  ].filter((el): el is HTMLElement | SVGElement => el instanceof HTMLElement || el instanceof SVGElement);
  const saved = hud.map(el => ({ opacity: el.style.opacity, transition: el.style.transition }));
  const paper = folder.style.transform;
  hud.forEach(el => { el.style.transition = "none"; });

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
      const release = ease(t, 0, .34);
      folder.style.transform = `translate3d(${-92 * release}%,${14 * release}%,0) rotate(${-1 - 9 * release}deg)`;
      const blend = ease(t, .425, .575);
      desk.style.opacity = blend === 1 ? "0" : "1";
      desk.style.transform = fly(deskLens, ease(t, 0, .475), t);
      voyage.style.opacity = String(blend);
      voyage.style.transform = fly(seaLens, 1 - ease(t, .523, 1), t);
      const reveal = ease(t, .75, .97);
      hud.forEach((el, i) => { el.style.opacity = reveal === 1 ? saved[i].opacity : String(reveal); });
    },
    dispose() {
      folder.style.transform = paper;
      hud.forEach((el, i) => { Object.assign(el.style, saved[i]); });
    },
  };
}
