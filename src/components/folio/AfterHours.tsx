"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { offHoursEntries, type Locale } from "./guidedShots";
import { folioName } from "./folioIdentity";
import { InlineFilm } from "./InlineFilm";
import styles from "./AfterHours.module.css";
import { usePanelTransition } from "./usePanelTransition";

const art = "/portfolio/folio/after-hours/";

// RMS amplitude of each equal-length interval of the local 7.5-second recording.
const waveform = [
  78,98,92,77,64,63,52,43,37,34,42,96,62,43,52,34,21,15,14,55,37,94,63,39,25,10,4,4,
  93,100,90,75,65,57,48,39,34,32,42,96,63,43,63,44,30,22,15,53,35,94,63,39,24,10,4,4,
  94,96,93,77,63,82,76,58,48,39,41,96,63,43,58,39,26,19,14,48,30,94,62,38,20,6,4,4,
];

const keyFromShot = (n: number) => Math.max(0, Math.min(offHoursEntries.length - 1, (Number.isFinite(n) ? Math.trunc(n) : 1) - 1));

function Listening({ lang }: { lang: Locale }) {
  const audio = useRef<HTMLAudioElement>(null);
  const sleeve = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const en = lang === "en";

  useEffect(() => {
    const player = audio.current;
    if (!player || !sleeve.current) return;
    const deck = sleeve.current;
    let frame = 0;
    const position = () => {
      const fraction = Math.min(1, player.currentTime / 7.5);
      deck.style.setProperty("--played", fraction.toFixed(5));
      if (!player.paused && !player.ended) frame = requestAnimationFrame(position);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      position();
    };
    player.addEventListener("playing", update);
    player.addEventListener("pause", update);
    player.addEventListener("seeked", update);
    const pauseWhenHidden = () => { if (document.hidden) player?.pause(); };
    const exhibit = player?.closest("[data-offhours]");
    const observer = exhibit && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player?.pause();
    }) : undefined;
    if (exhibit) observer?.observe(exhibit);
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      cancelAnimationFrame(frame);
      player.removeEventListener("playing", update);
      player.removeEventListener("pause", update);
      player.removeEventListener("seeked", update);
      player?.pause();
    };
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    setError(false);
    if (player.ended) player.currentTime = 0;
    try { await player.play(); } catch { setError(true); }
  }

  return <div ref={sleeve} className={styles.player} data-playing={playing}>
    <button type="button" className={styles.platter} onClick={toggle}
      aria-label={playing ? (en ? "Pause the record" : "暂停唱片") : (en ? "Play the record" : "播放唱片")}>
      <span className={styles.disc} aria-hidden="true">
        <span className={styles.label}><b>{folioName[lang]}</b><i>{en ? "Side A" : "A 面"}</i></span>
      </span>
      <span className={styles.sleeve} aria-hidden="true"><i>{en ? <>After<br/>hours</> : <>下班<br/>以后</>}</i><b>{en ? "Side A" : "A 面"}</b></span>
    </button>
    <div className={styles.audioTools}>
      <button type="button" className={styles.action} aria-pressed={playing} onClick={toggle}>
        {playing ? <Pause size={15} aria-hidden/> : <Play size={15} aria-hidden/>}
        {playing ? (en ? "Pause" : "暂停") : (en ? "Have a listen" : "听听这段")}
      </button>
      <div className={styles.waveform} aria-hidden="true">{waveform.map((height, i) =>
        <i key={i} style={{height:height+"%"}} data-past={i / waveform.length < elapsed / 7.5}/>)}</div>
      <span className={styles.clock}>{elapsed.toFixed(1)} / 7.5 {en ? "s" : "秒"}</span>
    </div>
    <audio ref={audio} src={art+"side-a.mp3"} preload="none"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onTimeUpdate={e => setElapsed(Math.min(7.5, e.currentTarget.currentTime))}/>
    {error && <a href={art+"side-a.mp3"}>{en ? "Open the audio file" : "打开音频文件"}</a>}
  </div>;
}

export function AfterHours({ lang, initialShot = 1 }: { lang: Locale; initialShot?: number }) {
  const en = lang === "en";
  const [choice, setChoice] = useState(() => keyFromShot(initialShot));
  const [opened, setOpened] = useState(initialShot > 1);
  const panel = usePanelTransition<HTMLDivElement>(choice);
  const groupId = useId();

  useEffect(() => {
    const navigate = () => {
      if (location.hash !== "#offhours") return;
      const shot = Number(new URL(location.href).searchParams.get("shot") || 1);
      setOpened(true);
      setChoice(keyFromShot(shot));
    };
    window.addEventListener("hashchange", navigate);
    window.addEventListener("popstate", navigate);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("popstate", navigate);
    };
  }, []);

  function select(next: number) {
    setOpened(true);
    setChoice(next);
    const url = new URL(window.location.href);
    if (url.searchParams.get("view") !== "read") return;
    url.hash = "offhours";
    url.searchParams.set("shot", String(next+1));
    history.replaceState(history.state, "", url);
  }

  const current = offHoursEntries[choice];

  return <section id="offhours" className={styles.section} lang={en ? "en" : "zh-CN"} aria-labelledby={groupId+"-title"} data-sleeve={choice}>
    <div className={styles.wrap}>
      <div ref={panel} className={styles.spread} data-offhours={choice+1} data-motion-stage="offhours-sheet" data-chapter-stop="" data-chapter-duration="1650">
        <div className={styles.art}
          data-opened={opened || undefined} onFocusCapture={() => setOpened(true)}>
          {choice === 1
            ? <Listening lang={lang}/>
            : <InlineFilm key={choice} clip={current.file} english={en} alt={current.alt[lang]} describedBy={groupId+"-entry"}/>}
          <div className={styles.sheetWindow} aria-hidden="true">
            <div className={styles.contactSheet}>
              {offHoursEntries.map(item => <Image key={item.file} alt="" draggable={false} loading="lazy"
                src={"/portfolio/folio/chapters-75/mobile/" + item.file + "-end.webp"}
                width={800} height={450} unoptimized/>)}
            </div>
          </div>
        </div>
        <div className={styles.caption}>
          <h2 id={groupId+"-title"}>{en ? "After hours" : "下班以后"}</h2>
          <fieldset className={styles.selector}>
            <legend className={styles.sr}>{en ? "My interests" : "我的兴趣"}</legend>
            {offHoursEntries.map((item,i) => <label key={item.file}>
              <input type="radio" name={groupId} checked={choice === i} onChange={() => select(i)}/>
              <Image src={"/portfolio/folio/chapters-75/mobile/" + item.file + "-end.webp"} alt=""
                width={240} height={135} unoptimized draggable={false}/>
              <span>{item.label[lang]}</span>
            </label>)}
          </fieldset>
          <h3>{current.title[lang]}</h3>
          <p id={groupId+"-entry"} aria-live="polite" aria-atomic="true">{current.body[lang]}</p>
          {choice === 0 && <div className={styles.controls}>
            <a href={"?lang="+lang+"&view=read&project=six-sigma-study#practice"}>{en ? "Explore Fly View" : "看看飞阅"}<ArrowUpRight size={15} aria-hidden/></a>
          </div>}
        </div>
      </div>
    </div>
  </section>;
}
