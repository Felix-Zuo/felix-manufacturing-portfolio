"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "./guidedShots";
import styles from "./HubSpecimen.module.css";
import { useHorizontalScrub } from "./useHorizontalScrub";
import {primeOrbit,framePlayer} from "./hubFrames";

const last = 75;
const bound = (n:number) => Math.max(0, Math.min(last, Math.round(n)));

export function HubSpecimen({lang}:{lang:Locale}) {
  const root = useRef<HTMLElement>(null);
  const english = lang === "en";
  const slider = useRef<HTMLInputElement>(null);
  const scrubTouch = useHorizontalScrub(slider, n => {
    const el=slider.current!;
    el.valueAsNumber=n;
    el.dispatchEvent(new Event("input",{bubbles:true}));
  });

  useEffect(() => {
    const figure = root.current!;
    const stage = figure.closest<HTMLElement>("[data-motion-stage]")!;
    const range = figure.querySelector("input")!;
    const plate = figure.querySelector<HTMLElement>("[data-hub-plate]")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let player:ReturnType<typeof framePlayer> | null=null;
    let target=0, manual=false, active=false;
    let raf=0, drag:{start:number; y:number; horizontal:boolean; frame:number; span:number; id:number}|null=null;

    function move(value:number) {
      const i=bound(value);
      if(target===i && player)return;
      target=i;
      range.value=String(i);
      figure.style.setProperty("--split",String(i/last));
      player??=framePlayer(plate,"motion",n=>{figure.dataset.frame=String(n);});
      player.move(i);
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
        figure.dataset.nearArt="";
        track.observe(stage,{attributes:true,attributeFilter:["style"]});
        if(manual)move(target);else follow();
      } else {
        track.disconnect();
        player?.dispose();player=null;
        cancelAnimationFrame(raf);
      }
    },{rootMargin:Math.min(680,Math.round(innerHeight*.69))+"px 0px"});
    observer.observe(figure);
    const intro=figure.closest("#programs")?.querySelector("[data-orbit]");
    const prep=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){primeOrbit();prep.disconnect();}
    },{rootMargin:"0px"});
    if(intro)prep.observe(intro);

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
      drag = {start:e.clientX, y:e.clientY, horizontal:false, frame:target, span:plate.clientWidth*.55, id:e.pointerId};
      plate.setPointerCapture(e.pointerId);
    }
    function slide(e:PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.horizontal) {
        const dx=Math.abs(e.clientX-drag.start),dy=Math.abs(e.clientY-drag.y);
        if (dy>5 && dy>=dx) { drag=null; return; }
        if (dx<5) return;
        drag.horizontal=true;
        drag.frame=target;
        takeOver();
      }
      move(drag.frame + (e.clientX-drag.start)*last/drag.span);
    }
    function up(e:PointerEvent) {
      if (drag?.id === e.pointerId) drag = null;
    }
    plate.addEventListener("pointerdown",down);
    plate.addEventListener("pointermove",slide);
    plate.addEventListener("lostpointercapture",up);
    range.addEventListener("input",scrub);
    figure.addEventListener("click",toggle);
    return () => {
      observer.disconnect();
      prep.disconnect();
      track.disconnect();
      cancelAnimationFrame(raf);
      player?.dispose();
      plate.removeEventListener("pointerdown",down);
      plate.removeEventListener("pointermove",slide);
      plate.removeEventListener("lostpointercapture",up);
      range.removeEventListener("input",scrub);
      figure.removeEventListener("click",toggle);
    };
  },[]);

  return <figure ref={root} className={styles.figure} data-reading-static="">
    <figcaption data-vanish="">{english ? "Gen 3 wheel hub unit" : "第三代轮毂轴承单元"}</figcaption>
    <div className={styles.view}>
      <div data-hub-plate="" data-scrub-axis="" aria-hidden="true" />
    </div>
    <div className={styles.dial} data-vanish="">
      <button type="button" value="0">{english ? "Assemble" : "合拢"}</button>
      <span className={styles.track} data-scrub-axis="" {...scrubTouch}>
        <input ref={slider} type="range" min="0" max={last} defaultValue="0" aria-label={english ? "Separate the hub components" : "拖动查看轮毂分解过程"}/>
      </span>
      <button type="button" value={last}>{english ? "Explode" : "分解"}</button>
    </div>
  </figure>;
}
