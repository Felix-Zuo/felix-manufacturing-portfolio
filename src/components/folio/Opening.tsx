"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowDownRight } from "lucide-react";
import { BufferedReel, type ReelPhase } from "./BufferedReel";
import { NoticeProof } from "./NoticeProof";
import { folioName } from "./folioIdentity";
import framing from "../../../public/portfolio/folio/opening-en/framing.json";
import styles from "./Opening.module.css";

const reels = "/portfolio/folio/opening-en/";
const film = "/portfolio/folio/opening-en-75/";
const portraitMedia = "(max-width: 780px), (max-aspect-ratio: 6/5)";
type Scene = "cover" | "forward" | "notice" | "reverse";

export function Opening({ english, onLanguage, returnTo, returnLabel, toolsHref, erpHref }: {
  english: boolean; onLanguage: () => void; returnTo?: string;
  returnLabel?: string; toolsHref?: string; erpHref?: string;
}) {
  const [scene, setScene] = useState<Scene>("cover");
  const [format, setFormat] = useState<"desktop" | "portrait">("desktop");
  const state = useRef<Scene>("cover");
  const stage = useRef<HTMLElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLDivElement>(null);
  const entry = useRef<HTMLButtonElement>(null);
  const lastWheel = useRef(0);
  const jump = useCallback((next: Scene) => {
    if (next === "forward" || next === "reverse") {
      setFormat(window.matchMedia(portraitMedia).matches ? "portrait" : "desktop");
    }
    state.current = next;
    setScene(next);
  }, []);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const enter = useCallback(() => {
    if (state.current === "cover") jump(reduced() ? "notice" : "forward");
  }, [jump]);
  const exit = useCallback(() => {
    if (state.current === "notice") {
      if (stage.current && stage.current.getBoundingClientRect().top < -2) {
        stage.current.scrollIntoView({ behavior: "instant", block: "start" });
      }
      jump(reduced() ? "cover" : "reverse");
    }
  }, [jump]);
  const skip = useCallback(() => {
    if (state.current === "forward") jump("notice");
    if (state.current === "reverse") jump("cover");
  }, [jump]);

  useEffect(() => {
    const camera = gate.current!, root = stage.current!;
    const selectFraming = window.matchMedia(portraitMedia);
    // Size the actual HTML document to the last encoded frame on layout
    // changes only. The browser decodes the entire move, including docking.
    const align = () => {
      const { width, height } = camera.getBoundingClientRect();
      const view = selectFraming.matches ? framing.portrait : framing.desktop;
      const contain = getComputedStyle(camera).getPropertyValue("--fit").trim() === "contain";
      const scale = (contain ? Math.min : Math.max)(width / view.width, height / view.height);
      const [x, y, pageW] = view.sheet;
      root.style.setProperty("--paper-x", ((width - view.width * scale) / 2 + x * scale) + "px");
      root.style.setProperty("--paper-y", ((height - view.height * scale) / 2 + y * scale) + "px");
      root.style.setProperty("--paper-w", (pageW * scale) + "px");
      root.style.setProperty("--shot-h", height + "px");
    };
    const resized = new ResizeObserver(align);
    resized.observe(camera);
    const changeFormat = () => { align(); skip(); };
    selectFraming.addEventListener("change", changeFormat);
    align();
    return () => { resized.disconnect(); selectFraming.removeEventListener("change", changeFormat); };
  }, [skip]);

  useEffect(() => {
    const gate = stage.current!;
    let burst = 0;
    let lastDirection = 0;
    let consumed = false;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const now = performance.now(), direction = Math.sign(event.deltaY);
      const sameGesture = now - lastWheel.current < 190 && direction === lastDirection;
      if (!sameGesture) { burst = 0; consumed = false; }
      lastWheel.current = now;
      lastDirection = direction;
      const atTop = Math.abs(gate.getBoundingClientRect().top) < 3;
      if (!atTop) return;
      if (state.current === "cover" && direction > 0) {
        event.preventDefault();
        burst += Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
        if (burst >= 6) { consumed = true; enter(); }
      } else if (state.current === "notice") {
        if (direction < 0) { event.preventDefault(); exit(); }
        else if (consumed) event.preventDefault();
      } else if (state.current !== "cover") {
        consumed = true;
        event.preventDefault();
      }
    };
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || Math.abs(gate.getBoundingClientRect().top) > 3) return;
      if (event.target instanceof Element && event.target.closest("input,select,textarea,[contenteditable=true]")) return;
      const onControl = event.target instanceof Element && !!event.target.closest("a,button");
      if (state.current === "cover" && (event.key === "PageDown" || event.key === "ArrowDown" || (!onControl && event.key === " "))) {
        event.preventDefault(); enter();
      } else if (state.current === "notice" && !onControl && (event.key === "PageUp" || event.key === "ArrowUp")) {
        event.preventDefault(); exit();
      } else if (event.key === "Escape") {
        if (state.current === "notice") exit(); else skip();
      }
    };
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changeMotion = () => { if (mediaQuery.matches) skip(); };
    const navigated = () => { if (window.location.hash && window.location.hash !== "#top") skip(); };
    gate.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", keys);
    window.addEventListener("hashchange", navigated);
    mediaQuery.addEventListener("change", changeMotion);
    return () => {
      gate.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("hashchange", navigated);
      mediaQuery.removeEventListener("change", changeMotion);
    };
  }, [enter, exit, skip]);

  const onPhase = useCallback((phase: ReelPhase) => {
    if (phase === "ended" && state.current === scene) {
      if (scene === "forward") jump("notice");
      if (scene === "reverse") jump("cover");
    }
  }, [jump, scene]);

  const lastScene = useRef<Scene>("cover");
  useEffect(() => {
    const within = stage.current?.contains(document.activeElement) || document.activeElement === document.body;
    if (within && lastScene.current !== scene && stage.current!.getBoundingClientRect().top >= -4) {
      if (scene === "notice") article.current?.focus({ preventScroll: true });
      if (scene === "cover") entry.current?.focus({ preventScroll: true });
    }
    lastScene.current = scene;
  }, [scene]);

  const inMotion = scene !== "cover" && scene !== "notice";
  const cover = reels + (format === "portrait" ? "notice-portrait-cover.webp" : "cover.webp");
  const docked = reels + "notice-" + format + "-docked.webp";
  const base = "/cinematic-lab/folio?lang=" + (english ? "en" : "zh");
  const filmReturn = returnTo || base + "&station=handover#factory";
  return (
    <section className={styles.stage} id="top" ref={stage} data-scene={scene} aria-label={english ? "Production notice workbench" : "生产通知单工作台"}>
      <div className={styles.camera} ref={gate}>
        <picture><source media={portraitMedia} srcSet={reels + "notice-portrait-cover.webp"} />
        <img src={reels + "cover.webp"} width="1600" height="900" fetchPriority="high" alt="" /></picture>
        <picture><source media={portraitMedia} srcSet={reels + "notice-portrait-docked.webp"} />
        <img className={styles.docked} src={reels + "notice-desktop-docked.webp"} alt="" loading="lazy" /></picture>
        {inMotion && <BufferedReel key={scene + format}
          src={film + "notice-" + format + (scene === "reverse" ? "-reverse" : "") + ".mp4"}
          poster={scene === "forward" ? cover : docked} end={scene === "forward" ? docked : cover}
          english={english} play onPhase={onPhase}
          alt={english ? "Production notice on the planning desk" : "计划办公室桌面上的生产通知单"} />}
      </div>
      <div className={styles.grade} aria-hidden="true" />
      <header className={styles.header}>
        <a className={styles.author} href={filmReturn} translate="no">{folioName[english ? "en" : "zh"]}</a>
        <nav aria-label={english ? "Portfolio" : "作品集导航"}>
          <a href={filmReturn}>{returnLabel || (english ? "Film" : "影片")}</a>
          <a href={erpHref || base+"#erp"}>ERP</a>
          <a href={toolsHref || base+"#work"}>{english ? "Work" : "作品"}</a>
          <button type="button" onClick={onLanguage} lang={english ? "zh-CN" : "en"}
            aria-label={english ? "切换为中文" : "Switch to English"}>{english ? "中文" : "EN"}</button>
        </nav>
      </header>
      <div className={styles.titles} inert={scene !== "cover"}>
        <h1 className={styles.noticeName} lang={english ? "en" : "zh-CN"}>
          {english ? <>Production<br /><em>Notice</em></> : <>生产<br /><em>通知单</em></>}
        </h1>
        <p>{english ? <>The order, the material and the due date,<br />on one sheet for the next shift.</> :
          <>把工单、物料和交期放在同一张纸上，<br />交给下一班同事。</>}</p>
      </div>
      <div className={styles.foot} inert={scene !== "cover"}>
        <button ref={entry} type="button" className={styles.enter} onClick={enter}>
          <span className={styles.arrow}><ArrowDown strokeWidth={1.45} size={21} /></span>
          {english ? "Open the production notice" : "翻开生产通知单"}
        </button>
        <a href={filmReturn} className={styles.visit}>
          {returnLabel || (english ? "Back to film" : "返回影片")}<ArrowDownRight aria-hidden size={17} />
        </a>
      </div>
      {scene === "notice" && <div ref={article} className={styles.article} tabIndex={-1} aria-label={english ? "Production handover" : "生产交接"}>
        <NoticeProof english={english} onReturn={exit} indexHref={toolsHref || base+"&view=read&shot=2#work"} />
      </div>}
      {inMotion && <button type="button" onClick={skip} className={styles.skipFilm}>{scene==="reverse" ? (english?"Back to the desk":"回到工作台") : (english?"Skip to the sheet":"直接看单据")}</button>}
    </section>
  );
}
