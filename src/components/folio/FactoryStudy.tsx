"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { useHorizontalScrub } from "./useHorizontalScrub";
import { projectPath } from "./projectCatalog";
import styles from "./FactoryStudy.module.css";

const frames = [
  { name: ["Machining hall", "机加工车间"], project: "", action: ["", ""] },
  { name: ["Machine panel", "机床面板"], project: "takt-simulator", action: ["Try the simulator", "试算生产节拍"] },
  { name: ["Handover", "交接台"], project: "notice-workbench", action: ["Inspect the notice", "查看生产通知单"] },
  { name: ["Planning", "计划办公室"], project: "erp", action: ["Check material supply", "核对物料缺口"] },
  { name: ["Writing desk", "书桌"], project: "six-sigma-study", action: ["Try Fly View", "体验飞阅"] },
] as const;
const film = "/portfolio/folio/factory-film-75/";
const still = (i:number) => film + "stop-" + i + ".webp";
const thumb = (i:number) => film + "rail-" + i + ".webp";

export function FactoryStudy({ english }: { english: boolean }) {
  const [{ scene, previous }, setView] = useState({ scene: 0, previous: 0 });
  const [pending, setPending] = useState<number | null>(null);
  const [originals, setOriginals] = useState<number[]>([]);
  const request = useRef(0);
  const drag = useRef<{id:number; start:number; y:number; left:number; pitch:number; last:number} | null>(null);
  const pulled = useRef(false);
  const shot = frames[scene];
  const href = shot.project && projectPath(shot.project, english ? "en" : "zh");
  const language = english ? 0 : 1;
  const frame = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const model = useRef<HTMLButtonElement>(null);
  const finished = useRef<HTMLButtonElement>(null);

  // The manually draggable divider and the chapter wipe share a single exposure.
  // Keep the native control's value in sync without rerendering the images.
  useEffect(() => {
    const stage = frame.current!;
    const strip = stage.closest("figure")!.querySelector<HTMLElement>("[data-filmstrip]")!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -1;
    const sync = () => {
      const value = stage.style.getPropertyValue("--chapter-progress");
      const live = value && !preference.matches && stage.closest("[data-chapters-ready]");
      strip.style.setProperty("--develop",live ? value : "1");
      if (stage.dataset.manual) return;
      const amount = live ? Math.round(Number(value) * 100) : 100;
      if (amount === last) return;
      last = amount;
      if (range.current!.valueAsNumber !== amount) range.current!.valueAsNumber = amount;
      model.current!.setAttribute("aria-pressed", String(amount === 0));
      finished.current!.setAttribute("aria-pressed", String(amount === 100));
    };
    const observer = new MutationObserver(sync);
    observer.observe(stage, { attributes:true, attributeFilter:["style"] });
    preference.addEventListener("change", sync);
    sync();
    return () => {
      request.current = 0;
      observer.disconnect();
      preference.removeEventListener("change", sync);
    };
  }, []);

  function compare(value: number, animated: boolean) {
    const stage = frame.current!;
    if (!stage.dataset.manual) {
      stage.style.setProperty("--lens-progress", stage.style.getPropertyValue("--chapter-progress") || "1");
    }
    stage.dataset.manual = "true";
    stage.dataset.sweep = String(animated);
    stage.style.setProperty("--lit", value + "%");
    if (range.current!.valueAsNumber !== value) range.current!.valueAsNumber = value;
    model.current!.setAttribute("aria-pressed", String(value === 0));
    finished.current!.setAttribute("aria-pressed", String(value === 100));
  }

  const scrub = useHorizontalScrub(range, n => compare(n, false));

  // An old download must never replace a newer choice. Keep the current
  // frame and its caption intact until the chosen image is ready to paint.
  async function select(i:number) {
    const token = ++request.current;
    const show = () => {
      if (token === request.current)
        setView(last => last.scene===i ? last : {scene:i, previous:last.scene});
    };
    if (!i || (i===scene && originals.includes(i))) {
      show();
      setPending(null);
      return;
    }
    setPending(i);
    const image = new window.Image();
    image.decoding = "async";
    image.src = still(i);
    const showPreview = () => {
      const thumbnails = frame.current?.closest("figure")?.querySelectorAll<HTMLImageElement>("[data-pending] img");
      if (thumbnails?.[i]?.naturalWidth) show();
    };
    // An already loaded thumbnail can open its project even if the larger
    // file is slow or missing. Resolution changes never restart the wipe.
    const timer = window.setTimeout(showPreview, 720);
    try {
      await image.decode();
      if (token !== request.current) return;
      setOriginals(list => list.includes(i) ? list : list.concat(i));
      show();
    } catch { showPreview(); }
    finally {
      clearTimeout(timer);
      if (token === request.current) setPending(null);
    }
  }

  return <section id="study" className={styles.study} lang={english ? "en" : "zh-CN"} aria-labelledby="scene-study-title">
    <div className={styles.intro}>
      <h2 id="scene-study-title" data-reveal="title">{english ? "The opening shot" : "开场的车间"}</h2>
    </div>
    <figure data-reading-static="" data-angle={scene} aria-busy={pending!==null}>
      <div ref={frame} className={styles.frame} data-sweep="false" data-reverse={scene<previous} data-motion-stage="lighting-study" data-chapter-stop="" data-chapter-duration="2480">
        <div className={styles.plates} data-entering={scene === 0 && previous !== 0} aria-hidden={scene !== 0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/portfolio/folio/factory-film/structure-0.webp" decoding="async" width="1920" height="1080" loading="lazy"
            alt={english ? "Factory geometry before materials and lighting" : "车间添加材质和光照之前的建模结构"} />
          <div className={styles.finished}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={still(0)} decoding="async" width="1920" height="1080" loading="lazy"
              alt={english ? "The same machine hall in finished daylight" : "同一间机加工车间完成日光布置后的效果"} />
          </div>
        </div>
        {frames.map((item, i) => i !== 0 && (i === scene || i === previous) &&
          <Image key={i} className={styles.shot} data-entering={i === scene} aria-hidden={i !== scene}
            alt={item.name[language]} src={originals.includes(i) ? still(i) : thumb(i)} width={1920} height={1080} loading="eager" unoptimized/>)}
        {href && <a href={href} data-project-room={shot.project} aria-haspopup="dialog" className={styles.open}
          aria-label={shot.action[language]}><ArrowUpRight aria-hidden size={23}/></a>}
        <div hidden={scene > 0} className={styles.divider} data-scrub-axis="" {...scrub} aria-hidden="true"><span><MoveHorizontal size={19}/></span></div>
        <input hidden={scene > 0} ref={range} className={styles.scrubber} type="range" min="0" max="100" defaultValue="100"
          aria-label={english ? "Amount of the finished image shown, percent" : "成片在对照图中所占的百分比"}
          onPointerDown={e => compare(e.currentTarget.valueAsNumber, false)}
          onChange={e => compare(e.currentTarget.valueAsNumber, false)} />
      </div>
      <figcaption className={styles.captionBar} aria-live="polite">
        <h3>{shot.name[language]}</h3>
        {scene===0 && <p>{english
          ?"I planned the camera move with a bare model first. Then came the brushed metal, the glass and the light from those tall windows."
          :"我先用白模走了一遍镜头，定好它从哪排机床旁经过。再加上金属、玻璃，还有从高窗照进来的光。"}</p>}
        {href && <a href={href} data-project-room={shot.project} aria-haspopup="dialog" className={styles.action}>
          {shot.action[language]} <ArrowUpRight aria-hidden size={19}/>
        </a>}
        <div hidden={scene > 0} className={styles.switches} data-reveal="row" role="group" aria-label={english ? "Compare model and final image" : "对照场景的制作阶段"}>
          <button ref={model} type="button" aria-pressed={false} onClick={() => compare(0, true)}>{english ? "Bare model" : "白模"}</button>
          <button ref={finished} type="button" aria-pressed={true} onClick={() => compare(100, true)}>{english ? "Finished image" : "材质与光照"}</button>
        </div>
      </figcaption>
      <div className={styles.strip} data-filmstrip="" role="group" aria-label={english ? "Camera positions" : "机位"}
        onKeyDown={e => {
          if (e.key!=="ArrowLeft" && e.key!=="ArrowRight") return;
          e.preventDefault();
          const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
          const next = (buttons.indexOf(e.target as HTMLButtonElement) + (e.key==="ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
          buttons[next].focus({preventScroll:true});
          void select(next);
        }}
        onPointerDown={e => {
          if (!e.isPrimary || e.button!==0) return;
          const button = (e.target as Element).closest("button");
          if (!button) return;
          const bounds = e.currentTarget.getBoundingClientRect();
          const width = button.offsetWidth;
          const pitch = (bounds.width-width)/(frames.length-1);
          const left = bounds.left + (width-pitch)/2;
          drag.current = {id:e.pointerId, start:e.clientX, y:e.clientY, left, pitch, last:-1};
          pulled.current = false;
          button.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          const grip = drag.current;
          if (!grip || grip.id!==e.pointerId) return;
          if (!pulled.current) {
            const dx = Math.abs(e.clientX-grip.start), dy = Math.abs(e.clientY-grip.y);
            if (dy > 5 && dy >= dx) { drag.current=null; return; }
            if (dx < 7) return;
          }
          pulled.current = true;
          const i = Math.max(0, Math.min(frames.length-1, Math.floor((e.clientX-grip.left)/grip.pitch)));
          if (i!==grip.last) { grip.last=i; void select(i); }
        }}
        onLostPointerCapture={e => { if(drag.current?.id===e.pointerId) drag.current=null; }}>
        {frames.map((item,i) => <button key={item.name[0]} type="button" data-pending={pending===i}
          onClick={e => { if(!e.detail || !pulled.current) void select(i); }}
          aria-label={item.name[language]} aria-pressed={scene===i}>
          <Image src={thumb(i)} width={320} height={180} alt="" draggable={false} unoptimized
            onError={e=>{if(!e.currentTarget.src.endsWith(still(i)))e.currentTarget.src=still(i);}}/>
          <span>{item.name[language]}</span>
        </button>)}
      </div>
    </figure>
  </section>;
}
