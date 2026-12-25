"use client";

import { useEffect, useLayoutEffect, useRef, type PointerEvent } from "react";
import { ArrowDownRight, ArrowUpRight, X } from "lucide-react";
import type { CustomerProgram } from "./customerProgramData";
import type { Locale } from "./guidedShots";
import styles from "./CustomerPrograms.module.css";
import {navigatePortfolio} from "./useFolioDialog";

export type OpenProgram = (id: string, opener: HTMLButtonElement) => void;

export function ProgramCard({ program, lang, earlier = false, onOpen }: {
  program: CustomerProgram; lang: Locale; earlier?: boolean; onOpen: OpenProgram;
}) {
  const frame = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function tilt(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse" || !matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const button = event.currentTarget;
    pointer.current = {x: event.clientX, y: event.clientY};
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const bounds = button.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (pointer.current.x - bounds.left) / bounds.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (pointer.current.y - bounds.top) / bounds.height * 2 - 1));
      button.style.setProperty("--rx", (-y * 3.4).toFixed(2) + "deg");
      button.style.setProperty("--ry", (x * 2.6).toFixed(2) + "deg");
      button.style.setProperty("--glint", (x * 120).toFixed(1) + "%");
    });
  }
  function reset(event: PointerEvent<HTMLButtonElement>) {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    for (const key of ["--rx", "--ry", "--glint"]) event.currentTarget.style.removeProperty(key);
  }
  return <button type="button" className={styles.projectButton} data-project-card={program.id}
    aria-haspopup="dialog" aria-label={lang === "en" ? "View " + program.name.en + " program details" : "查看" + program.name.zh + "项目详情"}
    onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset} onClick={event => onOpen(program.id, event.currentTarget)}>
    <span className={styles.cardFace}>
      <span className={styles.identityBlock}>
        <span className={styles.cardName} data-program-title="">{program.name[lang]}</span>
        <span className={styles.cardSubtitle}>{(earlier ? program.product : program.role??program.application)[lang]}{program.route && " · " + program.route[lang]}</span>
      </span>
      {!earlier && <span className={styles.cardProduct}>{program.product[lang]}</span>}
      <span className={styles.openIcon} aria-hidden="true"><ArrowUpRight size={18}/></span>
    </span>
  </button>;
}

// Sampled damped step response; the slight overshoot settles without a second swing.
const spring = "linear(0, .074, .237, .422, .593, .734, .841, .916, .965, .995, 1.011, 1.017, 1.017, 1.014, 1.011, 1.008, 1.005, 1.003, 1.002, 1)";
const springEase = () => CSS.supports("animation-timing-function", spring) ? spring : "cubic-bezier(.18,.86,.22,1)";
const noMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ProgramDetail({ program, current, lang, opener, onDone }: {
  program: CustomerProgram; current: boolean; lang: Locale; opener: HTMLButtonElement; onDone: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<(methods?: boolean) => void>(() => {});
  const english = lang === "en";

  useLayoutEffect(() => {
    const node = dialog.current!;
    const panel = node.querySelector<HTMLElement>("[data-panel]")!;
    const shade = node.querySelector<HTMLElement>("[data-shade]")!;
    const paper = node.querySelector<HTMLElement>("[data-paper]")!;
    const title = node.querySelector<HTMLElement>("[data-sheet-name]")!;
    const ghost = node.querySelector<HTMLElement>("[data-shared-name]")!;
    const grip = node.querySelector<HTMLElement>("[data-grip]")!;
    const parts = [...node.querySelectorAll<HTMLElement>("[data-sheet-part]")];
    const source = opener.querySelector<HTMLElement>("[data-program-title]") ?? opener;
    const html = document.documentElement;
    const { overflow, scrollbarGutter } = html.style;
    const active = new Set<Animation>();
    let exiting = false;
    let jumpToMethods = false;
    let dragY: number | null = null;
    let dragOffset = 0;
    let dragStart = 0;
    let flight: Animation | undefined;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    const mobile = () => matchMedia("(max-width:700px)").matches;
    const offset = (value: string) => mobile() ? "translateY(" + value + ")" : "translateX(" + value + ")";

    function play(el: HTMLElement, keys: Keyframe[], duration: number, easing: string, delay = 0) {
      const animation = el.animate(keys, {duration, easing, delay, fill: "both"});
      active.add(animation);
      return animation;
    }
    function cancelAnimations() {
      for (const anim of active) anim.cancel();
      active.clear();
      flight = undefined;
    }
    function restoreTitle() {
      ghost.style.visibility = "hidden";
      title.style.visibility = "";
    }
    function fly(from: DOMRect, fromScale: number, to: DOMRect, toScale: number, duration: number) {
      const target = title.getBoundingClientRect();
      Object.assign(ghost.style, {left: target.left + "px", top: target.top + "px", width: target.width + "px", visibility: "visible"});
      title.style.visibility = "hidden";
      const pose = (rect: DOMRect, scale: number) => `translate3d(${rect.left - target.left}px,${rect.top - target.top}px,0) scale(${scale})`;
      flight = play(ghost, [{transform:pose(from,fromScale)}, {transform:pose(to,toScale)}],duration,springEase());
      return flight;
    }
    function sourceScale() {
      const ratio = parseFloat(getComputedStyle(source).fontSize) / parseFloat(getComputedStyle(title).fontSize);
      return Number.isFinite(ratio) ? Math.max(.22, Math.min(1.6, ratio)) : 1;
    }
    function inFrame(rect: DOMRect) {
      return rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    }
    function restoreFocus() {
      if (jumpToMethods) {
        const dest=new URL(location.href);
        dest.hash="methods";
        dest.searchParams.delete("shot");
        requestAnimationFrame(()=>navigatePortfolio(dest.href));
      } else if (opener.isConnected) {
        const original = opener.closest('[aria-hidden="true"]')
          ? [...document.querySelectorAll<HTMLButtonElement>('button[data-program-id]')].find(btn => btn.dataset.programId === program.id && !btn.closest('[aria-hidden="true"]'))
          : opener;
        (original ?? opener).focus({preventScroll:true});
      }
    }
    function done() {
      if (node.open) node.close();
      restoreFocus();
      onDone();
    }
    close.current = (methods = false) => {
      if (exiting) return;
      exiting = true;
      jumpToMethods = methods;
      const flying = ghost.style.visibility === "visible";
      const start = (flying ? ghost : title).getBoundingClientRect();
      const initialScale = flying ? start.width / Math.max(1,title.getBoundingClientRect().width) : 1;
      const sheetPose = getComputedStyle(paper).transform;
      const shadeOpacity = getComputedStyle(shade).opacity;
      const partOpacity = parts.map(item => getComputedStyle(item).opacity);
      cancelAnimations();
      if (noMotion()) { done(); return; }
      const dest = source.getBoundingClientRect();
      const duration = methods ? 205 : 370;
      const leave = play(paper,[{transform:sheetPose},{transform:offset("100%")}],duration,"cubic-bezier(.55,0,.7,.42)");
      play(shade,[{opacity:shadeOpacity},{opacity:0}],duration,"ease");
      for (const [index,item] of parts.entries()) play(item,[{opacity:partOpacity[index]},{opacity:0}],145,"ease-out");
      if (!methods && inFrame(dest)) fly(start, initialScale, dest, sourceScale(), duration);
      else { restoreTitle(); play(title,[{opacity:1},{opacity:0}],145,"ease-out"); }
      leave.onfinish = done;
    };

    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
    node.showModal();
    window.dispatchEvent(new Event("folio-overlay"));
    node.querySelector<HTMLButtonElement>("[data-close]")!.focus({preventScroll:true});
    const start = source.getBoundingClientRect();
    if (!noMotion()) {
      play(shade,[{opacity:0},{opacity:1}],340,"ease-out");
      play(paper,[{transform:offset("100%")},{transform:"none"}],540,springEase());
      for (const [index,item] of parts.entries()) {
        play(item,[{opacity:0,transform:offset("30px")},{opacity:1,transform:"none"}],395,springEase(),70 + index * 32);
      }
      if (inFrame(start)) {
        source.setAttribute("data-program-origin", "true");
        const finish = title.getBoundingClientRect();
        fly(start,sourceScale(),finish,1,505).onfinish = restoreTitle;
      }
    }
    function motionPreference() {
      if (!reduced.matches) return;
      if (exiting) { done(); return; }
      cancelAnimations();
      panel.style.transform = "";
      restoreTitle();
    }
    function dragDown(event: globalThis.PointerEvent) {
      if (!mobile() || exiting || !event.isPrimary || event.button !== 0) return;
      cancelAnimations();
      restoreTitle();
      dragY = event.clientY;
      dragStart = performance.now();
      dragOffset = 0;
      grip.setPointerCapture(event.pointerId);
    }
    function dragMove(event: globalThis.PointerEvent) {
      if (dragY === null || !grip.hasPointerCapture(event.pointerId)) return;
      dragOffset = Math.max(0,event.clientY - dragY);
      panel.style.transform = `translateY(${dragOffset}px)`;
    }
    function dragEnd(event: globalThis.PointerEvent) {
      if (dragY === null) return;
      dragY = null;
      if (grip.hasPointerCapture(event.pointerId)) grip.releasePointerCapture(event.pointerId);
      if (event.type !== "pointercancel" && (dragOffset > Math.min(85,panel.offsetHeight * .23) || (dragOffset > 22 && dragOffset / Math.max(1,performance.now()-dragStart) > .6))) {
        close.current();
      } else {
        panel.style.transform = "";
        if (dragOffset && !noMotion()) play(panel,[{transform:`translateY(${dragOffset}px)`},{transform:"none"}],370,springEase());
      }
    }
    reduced.addEventListener("change",motionPreference);
    grip.addEventListener("pointerdown",dragDown);
    grip.addEventListener("pointermove",dragMove);
    grip.addEventListener("pointerup",dragEnd);
    grip.addEventListener("pointercancel",dragEnd);
    return () => {
      cancelAnimations();
      source.removeAttribute("data-program-origin");
      grip.removeEventListener("pointerdown",dragDown);
      grip.removeEventListener("pointermove",dragMove);
      grip.removeEventListener("pointerup",dragEnd);
      grip.removeEventListener("pointercancel",dragEnd);
      reduced.removeEventListener("change",motionPreference);
      if (node.open) node.close();
      html.style.overflow = overflow;
      html.style.scrollbarGutter = scrollbarGutter;
      window.dispatchEvent(new Event("folio-overlay"));
      if (!exiting) restoreFocus();
    };
  }, [opener,onDone,program.id]);

  return <dialog ref={dialog} id="program-detail" className={styles.detailDialog} aria-labelledby="program-detail-title"
    onCancel={event => {event.preventDefault(); close.current();}} onClick={event => { if (event.target === event.currentTarget) close.current(); }}>
    <div data-shade="" className={styles.dialogShade} aria-hidden="true"/>
    <article data-panel="" className={styles.detailPanel}>
      <div data-paper="" aria-hidden="true" className={styles.drawerPaper}/>
      <div className={styles.sheetScroll}>
        <div data-grip="" aria-hidden="true" className={styles.sheetGrip}/>
        <div className={styles.sheetHead} data-sheet-part="">
          <p>{current ? (english ? "Current programs" : "现部门项目") : (english ? "Earlier programs" : "此前项目")}</p>
          <button type="button" data-close="" aria-label={english ? "Close project details" : "关闭项目详情"} className={styles.sheetClose} onClick={() => close.current()}><X size={21}/></button>
        </div>
        <h2 data-sheet-name="" id="program-detail-title" className={styles.detailTitle}>{program.name[lang]}</h2>
        <dl className={styles.sheetSpecs}>
          <div data-sheet-part=""><dt>{english ? "Application" : "应用"}</dt><dd>{program.application[lang]}</dd></div>
          <div data-sheet-part=""><dt>{english ? "Bearing" : "轴承"}</dt><dd>{program.product[lang]}</dd></div>
          {program.route && <div data-sheet-part=""><dt>{english ? "Supply route" : "配套关系"}</dt><dd>{program.route[lang]}</dd></div>}
        </dl>
        <div className={styles.sheetBody} data-sheet-part="">
          <h3>{english ? "My involvement" : "我跟进的工作"}</h3>
          <p>{program.brief[lang]}</p>
        </div>
        <button type="button" data-sheet-part="" className={styles.methodsLink} onClick={() => close.current(true)}>
          {english ? "How I manage programs" : "看我怎样推进项目"} <ArrowDownRight size={17}/>
        </button>
      </div>
    </article>
    <div data-shared-name="" aria-hidden="true" className={styles.flyingTitle}>{program.name[lang]}</div>
  </dialog>;
}
