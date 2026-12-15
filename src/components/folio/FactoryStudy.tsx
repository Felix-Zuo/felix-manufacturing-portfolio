"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";
import styles from "./FactoryStudy.module.css";

const frames = [
  { name: ["Machining hall", "机加工车间"] },
  { name: ["Machine panel", "机床面板"] },
  { name: ["Handover", "交接台"] },
  { name: ["Planning", "计划办公室"] },
  { name: ["Writing desk", "书桌"] },
] as const;

export function FactoryStudy({ english }: { english: boolean }) {
  const [{ scene, previous }, setView] = useState({ scene: 0, previous: 0 });
  const language = english ? 0 : 1;
  const frame = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const model = useRef<HTMLButtonElement>(null);
  const finished = useRef<HTMLButtonElement>(null);

  // The manually draggable divider and the chapter wipe share a single exposure.
  // Keep the native control's value in sync without rerendering the images.
  useEffect(() => {
    const stage = frame.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (stage.dataset.manual) return;
      const value = stage.style.getPropertyValue("--chapter-progress");
      const amount = value && !preference.matches && stage.closest("[data-chapters-ready]")
        ? Math.round(Number(value) * 100) : 100;
      if (range.current!.valueAsNumber !== amount) range.current!.valueAsNumber = amount;
      model.current!.setAttribute("aria-pressed", String(amount === 0));
      finished.current!.setAttribute("aria-pressed", String(amount === 100));
    };
    const observer = new MutationObserver(sync);
    observer.observe(stage, { attributes:true, attributeFilter:["style"] });
    preference.addEventListener("change", sync);
    sync();
    return () => {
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

  const plate = "/portfolio/folio/factory-film/";
  return <section id="study" className={styles.study} lang={english ? "en" : "zh-CN"} aria-labelledby="scene-study-title">
    <div className={styles.intro}>
      <h2 id="scene-study-title" data-reveal="title">{english ? "Factory light" : "车间光影"}</h2>
    </div>
    <figure data-reading-static="">
      <div ref={frame} className={styles.frame} data-sweep="false" data-motion-stage="lighting-study" data-chapter-stop="" data-chapter-duration="1750">
        <div className={styles.plates} data-entering={scene === 0 && previous !== 0} aria-hidden={scene !== 0}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={plate + "structure-0.webp"} width="1920" height="1080" loading="lazy"
            alt={english ? "Factory geometry before materials and lighting" : "车间添加材质和光照之前的建模结构"} />
          <div className={styles.finished}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={plate + "stop-0.webp"} width="1920" height="1080" loading="lazy"
              alt={english ? "The same machine hall in finished daylight" : "同一间机加工车间完成日光布置后的效果"} />
          </div>
        </div>
        {/* The wipe reveals the new angle over the last one, even between two desk views. */}
        {frames.map((shot, i) => i !== 0 && (i === scene || i === previous) &&
          <Image key={i} className={styles.shot} data-entering={i === scene} aria-hidden={i !== scene}
            alt={shot.name[language]} src={plate+"stop-"+i+".webp"} width={1920} height={1080} unoptimized/>)}
        <div hidden={scene > 0} className={styles.divider} aria-hidden="true"><span><MoveHorizontal size={19}/></span></div>
        <input hidden={scene > 0} ref={range} className={styles.scrubber} type="range" min="0" max="100" defaultValue="100"
          aria-label={english ? "Amount of the finished image shown, percent" : "成片在对照图中所占的百分比"}
          onPointerDown={e => compare(e.currentTarget.valueAsNumber, false)}
          onChange={e => compare(e.currentTarget.valueAsNumber, false)} />
      </div>
      <figcaption className={styles.captionBar} aria-live="polite">
        <h3>{frames[scene].name[language]}</h3>
        <div hidden={scene > 0} className={styles.switches} data-reveal="row" role="group" aria-label={english ? "Compare model and final image" : "对照场景的制作阶段"}>
          <button ref={model} type="button" aria-pressed={false} onClick={() => compare(0, true)}>{english ? "Bare model" : "白模"}</button>
          <button ref={finished} type="button" aria-pressed={true} onClick={() => compare(100, true)}>{english ? "Finished image" : "材质与光照"}</button>
        </div>
      </figcaption>
      <div className={styles.strip} role="group" aria-label={english ? "Camera positions" : "机位"}>
        {frames.map((shot,i) => <button key={shot.name[0]} type="button"
          onClick={() => { if (scene !== i) setView({ scene: i, previous: scene }); }}
          aria-label={shot.name[language]} aria-pressed={scene === i}>
          <Image src={plate+"stop-"+i+".webp"} width={256} height={144} alt="" unoptimized/>
        </button>)}
      </div>
    </figure>
  </section>;
}
