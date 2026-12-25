"use client";

import {useEffect, useRef} from "react";
import type {Locale} from "./guidedShots";
import styles from "./FolioMotionUI.module.css";

function trackReading(root: HTMLElement, meter: HTMLElement, readout: HTMLElement) {
  const firstSection = root.querySelector("#programs");
  const mast = meter.closest("header");
  if (!firstSection || !mast) return;

  let start = 0;
  let distance = 1;
  let frame = 0;
  let previous = -1;
  function paint(y:number) {
    const value = Math.round(100 * Math.max(0, Math.min(1, (y - start) / distance)));
    if (value === previous) return;
    previous = value;
    mast!.style.setProperty("--folio-reading-fraction", String(value / 100));
    meter.style.setProperty("--dial-angle", `${value * 1.72 - 86}deg`);
    meter.setAttribute("aria-valuenow", String(value));
    readout.textContent = String(value).padStart(2, "0") + "%";
  }
  function camera(event:Event){
    paint((event as CustomEvent<number>).detail);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(()=>{
      frame=0;
      if(!root.dataset.lens)paint(window.scrollY);
    });
  }
  function measure() {
    start = firstSection!.getBoundingClientRect().top + window.scrollY - mast!.offsetHeight;
    distance = Math.max(1, document.documentElement.scrollHeight - window.innerHeight - start);
    schedule();
  }

  const resize = new ResizeObserver(measure);
  root.addEventListener("folio-camera",camera);
  root.addEventListener("folio-jump",schedule);
  resize.observe(root);
  resize.observe(mast);
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", measure);
  measure();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    root.removeEventListener("folio-camera",camera);
    root.removeEventListener("folio-jump",schedule);
    mast!.style.removeProperty("--folio-reading-fraction");
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", measure);
  };
}

function magneticPointer(root: HTMLElement, follower: HTMLElement) {
  const eligible = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  let previous: HTMLElement | null = null;
  let box: DOMRect | undefined;
  let frame = 0;
  let x = 0, y = 0;
  let drawnX = 0, drawnY = 0, lastFrame = 0;
  const clear = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    previous = null;
    box = undefined;
    delete follower.dataset.shown;
  };
  function paint(now: number) {
    frame = 0;
    const follow = 1 - Math.exp(-Math.min(60, now - lastFrame) / 42);
    drawnX += (x - drawnX) * follow;
    drawnY += (y - drawnY) * follow;
    lastFrame = now;
    follower.style.transform = `translate3d(${drawnX}px,${drawnY}px,0)`;
    follower.dataset.shown = "";
    if (Math.abs(x - drawnX) + Math.abs(y - drawnY) > .18) {
      frame = requestAnimationFrame(paint);
    }
  }
  function move(event: PointerEvent) {
    if (!eligible.matches || event.pointerType !== "mouse" || !(event.target instanceof Element)) {
      if (previous) clear();
      return;
    }
    const target = event.target.closest<HTMLElement>("button:not(:disabled),a[href]");
    if (target !== previous) {
      clear();
      previous = target;
      if (target && getComputedStyle(target).getPropertyValue("--folio-magnet").trim() === "1") {
        box = target.getBoundingClientRect();
        drawnX = event.clientX;
        drawnY = event.clientY;
        const origin = 100 * (event.clientX - box.left) / Math.max(1, box.width);
        target.style.setProperty("--wash-origin", `${Math.max(8, Math.min(92, origin))}%`);
      }
    }
    if (!box) return;
    // Pull the secondary ring towards the control; the native hit target never moves.
    x = event.clientX + Math.max(-10, Math.min(10, (box.left + box.width / 2 - event.clientX) * .30));
    y = event.clientY + Math.max(-6, Math.min(6, (box.top + box.height / 2 - event.clientY) * .30));
    if (!frame) frame = requestAnimationFrame(paint);
  }
  root.addEventListener("pointermove", move, {passive:true});
  root.addEventListener("pointerleave", clear);
  root.addEventListener("pointerdown", clear);
  window.addEventListener("scroll", clear, {passive:true});
  window.addEventListener("blur", clear);
  document.addEventListener("keydown", clear);
  document.addEventListener("visibilitychange", clear);
  eligible.addEventListener("change", clear);
  return () => {
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", clear);
    root.removeEventListener("pointerdown", clear);
    window.removeEventListener("scroll", clear);
    window.removeEventListener("blur", clear);
    document.removeEventListener("keydown", clear);
    document.removeEventListener("visibilitychange", clear);
    eligible.removeEventListener("change", clear);
    clear();
  };
}

export function FolioMotionUI({lang}: {lang: Locale}) {
  const meter = useRef<HTMLSpanElement>(null);
  const value = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const instrument = meter.current!;
    const parent = instrument.parentElement!;
    // In the portfolio the instrument sits beside the masthead name. A standalone
    // exhibit may mount it in its own root to opt into just the button treatment.
    const root = parent.matches("header") ? parent.parentElement! : parent;
    root.classList.add(styles.scope);
    const stopReading = trackReading(root, instrument, value.current!);
    const stopPointer = magneticPointer(root, cursor.current!);
    return () => {
      stopReading?.();
      stopPointer();
      root.classList.remove(styles.scope);
    };
  }, []);

  return <>
    <span ref={meter} className={styles.instrument} role="meter"
      aria-label={lang === "zh" ? "正文阅读进度" : "Reading progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true">
        <path className={styles.scale} d="M3 17a13 13 0 0 1 26 0 M3 17h3 M6.1 8.6l2.2 1.8 M16 4v3 M25.9 8.6l-2.2 1.8 M29 17h-3"/>
        <path className={styles.needle} d="M16 17V6.2"/>
        <circle cx="16" cy="17" r="1.5" fill="currentColor"/>
      </svg>
      <span ref={value} className={styles.readout} aria-hidden="true">00%</span>
    </span>
    <span ref={cursor} className={styles.cursor} aria-hidden="true"><i/></span>
  </>;
}
