"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import type { Locale } from "./guidedShots";
import styles from "./ProjectMarquee.module.css";

import { currentPrograms, priorPrograms } from "./customerProgramData";

const programs = [...currentPrograms, ...priorPrograms];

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
                <span className={styles.mark} data-program-title="">
                  <span className={styles.name}>{program.name[lang]}</span>
                </span>
                <span className={styles.project}>{program.application[lang]}</span>
                <span className={styles.part}>{program.product[lang]}</span>
              </>;
              return <li key={program.id} className={styles.item} data-mark={program.id}>
                {onSelect
                  ? <button type="button" className={styles.card} data-program-id={program.id}
                      tabIndex={duplicate ? -1 : undefined} aria-haspopup="dialog"
                      aria-label={(english ? "View project: " : "查看项目：") + program.name[lang] + " · " + program.application[lang]}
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
