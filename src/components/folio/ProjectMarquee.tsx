"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import type { Locale } from "./guidedShots";
import styles from "./ProjectMarquee.module.css";

import { currentPrograms, priorPrograms } from "./customerProgramData";

const programs = [...currentPrograms, ...priorPrograms];

// Side views picked for the application, with the rotating part picked out
// in the same copper as the exploded hub. No manufacturer marks.
function ApplicationDrawing({ id }: { id: string }) {
  const accent = "var(--rail-accent)";
  const wheel = (x:number) => <g transform={"translate("+x+" 27)"} stroke={accent}>
    <circle r="6.5"/><circle r="3.4"/><circle r="1.25" fill="currentColor" stroke="none"/>
  </g>;
  return <svg className={styles.drawing} viewBox="0 0 88 36" width="88" height="36"
    stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.25" aria-hidden>
    {id==="passenger" ? <>
      <path d="M12 27 4 26 2 22 4 16 13 14 27 6Q36 3 48 6L62 14Q81 16 85 22L84 26 76 27M28 27H60M18 14 29 8Q38 6 47 8L57 14ZM39 8V14M41 16V25M47 18H51M78 19 82 20M5 19H10"/>
      {wheel(20)}{wheel(68)}
    </> : id==="four-wheel" ? <>
      {[16,72].map(x=><g key={x} transform={"translate("+x+" 0)"}>
        <rect x="-11" y="2" width="22" height="8" rx="2"/><rect x="-11" y="26" width="22" height="8" rx="2"/>
        <path d="M-7 4.5H7M-7 7.5H7M-7 28.5H7M-7 31.5H7" opacity=".46"/>
        <path d="M-1.8 10V14M1.8 10V14M-1.8 22V26M1.8 22V26"/>
        <circle cx="0" cy="18" r="4.7" stroke={accent}/><circle cy="18" r="1.6" fill={accent} stroke="none"/>
      </g>)}
      <path d="M21 16H33V12H45L49 16H67V20H49L45 24H33V20H21ZM37 14V22M40 14V22M43 14V22"/>
    </> : id==="laundry" ? <>
      <rect x="2" y="2" width="28" height="32" rx="2"/>
      <path d="M2 9H30M6 5.5H12M18 5.5H19M22 5.5H25M34 21H69" strokeDasharray="8 1 1 1"/>
      <circle cx="16" cy="21" r="9" stroke={accent}/><circle cx="16" cy="21" r="6.7"/>
      <path d="M43 7V32M46 11V29M49 14V26M43 12 49 14H67V26H49L43 29M67 17H79V23H67M54 14V26M61 14V26" stroke={accent}/>
      <circle cx="57.5" cy="17" r="2.4"/><circle cx="57.5" cy="23" r="2.4"/>
    </> : id==="steering" ? <>
      <path d="M3 25H13L18 20H29V30H18L13 25M85 25H75L70 20H59V30H70L75 25M29 22H59V28H29ZM18 20V30M22 20V30M25 20V30M70 20V30M66 20V30M63 20V30"/>
      <path d="M34 22V15L24 6 29 2 42 15V22M39 25H57" stroke={accent}/>
      <circle cx="37.5" cy="17" r="2.5" stroke={accent}/>
    </> : id==="driveline" ? <>
      <path d="M2 15H13V11H21V6H30V11H40V7H50V12H61V8H70V15H85V21H70V28H61V24H50V29H40V25H30V30H21V25H13V21H2ZM4 18H84" strokeDasharray="112 1 6 1"/>
      <path d="M21 7V29M30 7V29M40 7V29M50 7V29M61 9V27M70 9V27" stroke={accent}/>
      {[21,40,61].map(x=><path key={x} transform={"translate("+x+" 0)"} d="M0 13 9 10M0 17 9 14M0 21 9 18M0 25 9 22"/>)}
    </> : <>
      <path d="M2 16H19V20H2ZM19 9H24L27 6H52L56 9H64V27H56L52 30H27L24 27H19ZM25 10V26M54 10V26M59 10V26M29 11H50M29 15H50M29 19H50M29 23H50M34 3H46V6M22 30V33H51V30"/>
      <g transform="translate(76 18)" stroke={accent}><circle r="10.5"/><circle r="6"/>
        {Array.from({length:8},(_,i)=><circle key={i} cy="-8.25" r="1.4" transform={"rotate("+i*45+")"}/>)}
      </g>
    </>}
  </svg>;
}

type ProjectMarqueeProps = {
  lang: Locale;
  onSelect?: (id: string, opener: HTMLButtonElement) => void;
  suspended?: boolean;
};

export function ProjectMarquee({ lang, onSelect, suspended = false }: ProjectMarqueeProps) {
  const rail = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const focusFrame = useRef(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const railId = useId();
  const english = lang === "en";

  useEffect(() => {
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(rail.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(focusFrame.current);
    };
  }, []);

  // A keyboard user gets one stationary, horizontally scrollable list. A
  // pointer user who opens a drawer keeps the exact position of the moving rail.
  function followFocus(event: FocusEvent<HTMLDivElement>) {
    const button = event.target;
    if (!(button instanceof HTMLButtonElement) || !button.matches(":focus-visible")) return;
    setBrowsing(true);
    cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => {
      const el = viewport.current;
      if (!el || !el.contains(button)) return;
      const bounds = el.getBoundingClientRect();
      const card = button.getBoundingClientRect();
      if (card.left < bounds.left) el.scrollLeft += card.left - bounds.left;
      else if (card.right > bounds.right) el.scrollLeft += card.right - bounds.right;
    });
  }

  function leaveList(event: FocusEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setBrowsing(false);
    if (viewport.current) viewport.current.scrollLeft = 0;
  }

  return <div className={styles.rail} ref={rail} data-project-marquee=""
    data-running={visible && !paused && !suspended && !browsing}
    data-browsing={browsing || undefined} role="region" aria-label={english ? "Bearing programs" : "轴承项目速览"}>
    <div ref={viewport} className={styles.viewport} id={railId} onFocusCapture={followFocus} onBlurCapture={leaveList}>
      <div className={styles.track}>
        {[false, true].map(duplicate =>
          <ul key={String(duplicate)} className={styles.lane} aria-hidden={duplicate || undefined}>
            {programs.map(program => {
              const details = <>
                <ApplicationDrawing id={program.id}/>
                <span className={styles.name} data-program-title="">{program.name[lang]}</span>
                <span className={styles.part}>{program.product[lang]}</span>
              </>;
              return <li key={program.id} className={styles.item} data-mark={program.id}>
                {onSelect
                  ? <button type="button" className={styles.card} data-program-id={program.id}
                      tabIndex={duplicate ? -1 : undefined} aria-haspopup="dialog"
                      aria-label={(english ? "View project: " : "查看项目：") + program.name[lang] + " · " + program.product[lang]}
                      onPointerDown={event => { if (duplicate && event.pointerType === "mouse") event.preventDefault(); }}
                      onClick={event => onSelect(program.id, event.currentTarget)}>
                      {details}<ArrowUpRight className={styles.arrow} aria-hidden size={15}/>
                    </button>
                  : <div className={styles.card}>{details}</div>}
              </li>;
            })}
          </ul>
        )}
      </div>
    </div>
    <button type="button" className={styles.control} aria-controls={railId}
      aria-label={paused ? (english ? "Resume project scrolling" : "继续项目滚动") : (english ? "Pause project scrolling" : "暂停项目滚动")}
      title={paused ? (english ? "Resume scrolling" : "继续滚动") : (english ? "Pause scrolling" : "暂停滚动")}
      onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={13} aria-hidden/> : <Pause size={13} aria-hidden/>}
    </button>
  </div>;
}
