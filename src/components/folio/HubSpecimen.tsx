"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "./guidedShots";
import styles from "./HubSpecimen.module.css";

const last = 75;
const frameUrl = (n:number) => "/portfolio/folio/hub-motion/hub-" + String(n).padStart(3,"0") + ".webp";
const bound = (n:number) => Math.max(0, Math.min(last, Math.round(n)));

export function HubSpecimen({lang}:{lang:Locale}) {
  const root = useRef<HTMLElement>(null);
  const english = lang === "en";

  useEffect(() => {
    const figure = root.current!;
    const stage = figure.closest<HTMLElement>("[data-motion-stage]")!;
    const range = figure.querySelector("input")!;
    const canvas = figure.querySelector("canvas")!;
    const context = canvas.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const cache = new Map<number,HTMLImageElement>();
    const loading = new Set<number>();
    let target = 0, rendered = -1, direction = 1, manual = false, active = false, disposed = false;
    let raf = 0, drag: {start:number; frame:number; span:number; id:number} | null = null;

    function draw(index:number) {
      const image = cache.get(index);
      if (!context || !image || rendered === index) return;
      context.clearRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0,canvas.width,canvas.height);
      figure.dataset.frame = String(index);
      rendered = index;
    }

    // Decode a short moving window. A complete sequence would occupy ~290 MiB on a phone.
    function warm() {
      if (disposed || !active) return;
      const ahead = [0,1,2,3,5,7,-1,-2];
      for (const offset of ahead) {
        if (loading.size >= 4) break;
        const index = bound(target + offset * direction);
        if (loading.has(index) || cache.has(index)) continue;
        loading.add(index);
        const image = new Image();
        image.src = frameUrl(index);
        image.decode().then(() => {
          loading.delete(index);
          if (!active || disposed) return;
          cache.set(index,image);
          if (rendered < 0 || Math.abs(target-index) < Math.abs(target-rendered)) draw(index);
          for (const key of cache.keys()) if (Math.abs(target-key) > 7) cache.delete(key);
          warm();
        }).catch(() => { loading.delete(index); });
      }
    }
    function move(value:number) {
      const i = bound(value);
      if (target !== i) direction = Math.sign(i-target);
      target = i;
      range.value = String(i);
      figure.style.setProperty("--split", String(i / last));
      draw(i);
      warm();
    }
    function follow() {
      if (!active || manual) return;
      const time = stage.style.getPropertyValue("--chapter-progress");
      move(!time || still.matches ? 0 : Number(time) * last);
    }
    const track = new MutationObserver(follow);
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) {
        track.observe(stage,{attributes:true,attributeFilter:["style"]});
        follow();
        warm();
      } else {
        track.disconnect();
        cache.clear();
        cancelAnimationFrame(raf);
      }
    },{rootMargin:"680px 0px"});
    observer.observe(figure);

    function takeOver() {
      manual = true;
      cancelAnimationFrame(raf);
    }
    function scrub() { takeOver(); move(range.valueAsNumber); }
    function toggle(e:MouseEvent) {
      const button = (e.target as Element).closest("button");
      if (!button) return;
      takeOver();
      const end = Number(button.value), start = target, t0 = performance.now();
      const duration = 350 + Math.abs(end-start) * 10;
      function play(now:number) {
        const p = still.matches ? 1 : Math.min(1, (now-t0)/duration);
        move(start+(end-start)*p*p*(3-2*p));
        if (p < 1) raf = requestAnimationFrame(play);
      }
      raf = requestAnimationFrame(play);
    }
    function down(e:PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      takeOver();
      drag = {start:e.clientX,frame:target,span:canvas.clientWidth*.55,id:e.pointerId};
      canvas.setPointerCapture(e.pointerId);
    }
    function slide(e:PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      move(drag.frame + (e.clientX-drag.start)*last/drag.span);
    }
    function up(e:PointerEvent) {
      if (drag?.id === e.pointerId) drag = null;
    }
    canvas.addEventListener("pointerdown",down);
    canvas.addEventListener("pointermove",slide);
    canvas.addEventListener("lostpointercapture",up);
    range.addEventListener("input",scrub);
    figure.addEventListener("click",toggle);
    return () => {
      disposed = true;
      observer.disconnect();
      track.disconnect();
      cancelAnimationFrame(raf);
      cache.clear();
      canvas.removeEventListener("pointerdown",down);
      canvas.removeEventListener("pointermove",slide);
      canvas.removeEventListener("lostpointercapture",up);
      range.removeEventListener("input",scrub);
      figure.removeEventListener("click",toggle);
    };
  },[]);

  return <figure ref={root} className={styles.figure} data-reading-static="">
    <figcaption>{english ? "Gen 3 wheel hub unit" : "第三代轮毂轴承单元"}</figcaption>
    <div className={styles.view}>
      <canvas width="1120" height="896" aria-hidden="true" />
    </div>
    <div className={styles.dial}>
      <button type="button" value="0">{english ? "Assemble" : "合拢"}</button>
      <input type="range" min="0" max={last} defaultValue="0" aria-label={english ? "Separate the hub components" : "拖动查看轮毂分解过程"}/>
      <button type="button" value={last}>{english ? "Explode" : "分解"}</button>
    </div>
  </figure>;
}
