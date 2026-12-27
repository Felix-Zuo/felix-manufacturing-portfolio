import { useEffect, useId, useRef } from "react";
import {useNearbyArt} from "./useNearbyArt";
import styles from "./ShippingCase.module.css";

const outerPassage = "M69 426 C191 416 240 272 364 269 C443 267 483 335 556 302";
const course = outerPassage + " C613 276 619 235 660 176";
const stops = [.23, .61, 1];
const smooth = (n: number) => n * n * (3 - 2 * n);

export function ShippingChart({ english, risk, waypoint, onReport, replay }: {
  english: boolean; risk: number; replay:number; waypoint: number | null; onReport: (index: number) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  useNearbyArt(viewport);
  const position = useRef<number | null>(null);
  const clip = useId();
  useEffect(() => {
    const chart = svg.current!;
    const stage = chart.closest<HTMLElement>("[data-chapter-stop]")!;
    const aerial = viewport.current!.querySelector<HTMLImageElement>("[data-terminal]")!;
    const line = chart.querySelector<SVGPathElement>("[data-track]")!;
    const boat = chart.querySelector<SVGGElement>("[data-ship]")!;
    const camera = chart.querySelector<SVGGElement>("[data-chart-camera]")!;
    const wake = chart.querySelector<SVGGElement>("[data-wake]")!;
    const bearing = chart.querySelector<SVGPathElement>("[data-bearing]")!;
    const length = line.getTotalLength();
    const anchor = bearing.getTotalLength() / length;
    // The camera, route and ship share one course measured in image coordinates.
    const samples = Array.from({ length: 257 }, (_, i) => line.getPointAtLength(length * i / 256));
    const heading = samples.map((_,i)=>{
      const a=samples[Math.max(0,i-1)],b=samples[Math.min(256,i+1)];
      return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let lastReport = -1;
    let frame = 0;
    function render(clock: number) {
      position.current = clock;
      const distance = clock < .54 ? (1-(1-clock/.54)**1.72) * anchor
        : clock < .66 ? anchor : anchor + (1 - anchor) * smooth((clock - .66) / .34);
      const at = distance * 256;
      const index = Math.min(255, Math.floor(at));
      const a = samples[index], b = samples[index + 1];
      const x = a.x + (b.x - a.x) * (at - index);
      const y = a.y + (b.y - a.y) * (at - index);
      const tangent = heading[index]+(heading[index+1]-heading[index])*(at-index);
      const zoom = 1 + .26 * smooth(distance);
      const focus = 120 + 435 * distance;
      // Pan the aerial photograph as a texture. Updating the ship, wake or
      // stroke no longer invalidates the full-resolution bitmap in the SVG.
      const dx = (1 - zoom) * focus, dy = (1 - zoom) * (348 - 119 * distance);
      aerial.style.transform = `translate3d(${dx/10}%,${dy/5.625}%,0) scale(${zoom})`;
      camera.setAttribute("transform", `translate(${dx} ${dy}) scale(${zoom})`);
      boat.setAttribute("transform", `translate(${x} ${y}) rotate(${tangent})`);
      line.setAttribute("stroke-dashoffset", String(1 - distance));
      const wakeStrength = clock < .54 ? Math.sin(Math.PI * clock / .54)
        : clock > .69 ? Math.sin(Math.PI * (clock - .69) / .31) : 0;
      wake.setAttribute("opacity", String(.85 * wakeStrength));
      const report = clock < .54 ? 0 : clock >= .993 ? 2 : 1;
      if (report !== lastReport && waypoint === null) { lastReport = report; onReport(report); }
    }

    function sync() {
      cancelAnimationFrame(frame);
      const progress = stage.style.getPropertyValue("--chapter-progress");
      if (waypoint === null) {
        const clock = !progress || motion.matches ? stops[2] : Number(progress);
        if (clock !== position.current) render(clock);
        return;
      }
      const target = stops[waypoint];
      const from = position.current;
      if (from === null || motion.matches || target === from) { render(target); return; }
      const start = performance.now();
      const travel = 570 + Math.abs(from - target) * 760;
      function move(now: number) {
        const t = Math.min(1, (now - start) / travel);
        render(from! + (target - from!) * smooth(t));
        if (t < 1) frame = requestAnimationFrame(move);
      }
      frame = requestAnimationFrame(move);
    }
    if(waypoint===null && replay && !motion.matches) {
      const start=performance.now(),from=position.current??1;
      const play=(now:number)=>{
        const k=Math.min(1,(now-start)/4380);
        if(motion.matches||document.hidden||!stage.hasAttribute("data-breath")){render(1);return;}
        render(k<.13 ? from*(1-smooth(k/.13)) : (k-.13)/.87);
        if(k<1)frame=requestAnimationFrame(play);
      };
      frame=requestAnimationFrame(play);
    }else sync();
    const observer = new MutationObserver(sync);
    if (waypoint === null && !replay) observer.observe(stage, { attributes: true, attributeFilter: ["style"] });
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, [onReport, waypoint,replay]);

  return <div ref={viewport} className={styles.water}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img data-terminal="" data-source="/portfolio/folio/cedar-terminal.webp"
      width={1672} height={941} alt="" decoding="async" draggable={false}/>
    <svg ref={svg} className={styles.chart} viewBox="0 0 1000 562.5" role="img"
    aria-label={english ? "Illustrative track from the outer passage via anchorage to Cedar Terminal." : "从外海经锚地驶入雪松码头的模拟航线。"}>
    <defs>
      <clipPath id={clip}><rect width="1000" height="562.5"/></clipPath>
      <linearGradient id={clip+"-foam"}><stop offset="0" stopColor="#effcff" stopOpacity="0"/><stop offset="1" stopColor="#effcff" stopOpacity=".8"/></linearGradient>
      <pattern id={clip+"-grid"} width="125" height="112.5" patternUnits="userSpaceOnUse"><path d="M125 0H0V112.5" fill="none" stroke="#e7f4f4" strokeOpacity=".12"/></pattern>
    </defs>
    <g clipPath={`url(#${clip})`}>
      <g data-chart-camera="">
        <path data-bearing="" d={outerPassage} fill="none"/>
        <path d={course} fill="none" stroke="#f9ede0" strokeOpacity=".66" strokeWidth="1.8" strokeDasharray="2 7"/>
        <path data-track="" d={course} pathLength="1" fill="none" stroke="#ffcf82" strokeWidth="3.2"
          strokeLinecap="round" strokeDasharray="1" strokeDashoffset=".16"/>
        <g className={styles.beacon} transform="translate(556 302)">
          <circle r="5"/><circle r="14"/><circle className={styles.pulse} r="14"/><path d="M-10 10L-26 28H-96"/>
          <text x="-99" y="48">{english ? "Anchorage" : "锚地"}</text>
        </g>
        <g className={styles.beacon} transform="translate(660 176)">
          <circle r="5"/><circle r="14"/><circle className={styles.pulse} r="14"/><path d="M-12 -12L-46 -49H-146"/>
          <text x="-146" y="-59">{english ? "Port waters" : "港区水域"}</text>
        </g>
        <g className={styles.layer} data-active={risk===0} fill="none" stroke="#ffd78a">
          <path className={styles.portEdges} d="M746 129l-56 81M695 217l-46 69M644 294l-38 52"/>
        </g>
        <g className={styles.layer} data-active={risk===1} transform="translate(-58 48)" fill="none" stroke="#effffc" strokeWidth="2">
          {[0,1,2,3].map(i=><path className={styles.windStrokes} key={i} transform={`translate(${i*17} ${-i*13})`} d="M295 166q31 -20 62 -16l-8 -8m8 8-10 6"/>)}
          <text x="286" y="204" className={styles.seaNote}>{english ? "Wind forecast" : "风力预报"}</text>
        </g>
        <g className={styles.layer} data-active={risk===2} fill="none" stroke="#f4f1db" strokeWidth="1.8">
          <path className={styles.carrierCourse} d="M130 443C241 451 326 413 404 375S462 334 531 314" strokeDasharray="3 5"/>
          <text x="275" y="446" className={styles.seaNote}>{english ? "Alternate call" : "备选挂靠港"}</text>
        </g>
        <g data-ship="" transform="translate(556 302) rotate(-30)">
          <g data-wake="" fill={`url(#${clip}-foam)`} opacity="0">
            <path d="M-51 -6Q-104 -16 -160 -35L-110 -17 -41 -3Z M-54 5Q-115 24 -167 33L-100 13 -46 3Z"/>
            <path d="M-50 -3L-157 -6 -151 4 -53 4Z" opacity=".62"/>
          </g>
          <image className={styles.hull} data-source="/portfolio/folio/press/fern.webp" x="-52" y="-17.4" width="104" height="34.8"/>
        </g>
      </g>
    </g>
    <rect width="100%" height="100%" fill={`url(#${clip}-grid)`}/>
    <g className={styles.compass} transform="translate(934 489)">
      <circle r="21"/><path d="M0 -25V25M-25 0H25M-6 6L0 -15 6 6 0 2Z"/><text textAnchor="middle" y="-31">{english ? "N" : "北"}</text>
    </g>
    </svg>
  </div>;
}
