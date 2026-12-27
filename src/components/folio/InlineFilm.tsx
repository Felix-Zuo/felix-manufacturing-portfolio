"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { chapterBase, useViewportFilm } from "./useViewportFilm";
import styles from "./InlineFilm.module.css";

type Props = {
  clip: string;
  english: boolean;
  alt: string;
  caption?: string;
  describedBy?: string;
  ambient?: boolean;
};

export function InlineFilm({ clip, english, alt, caption, describedBy, ambient = false }: Props) {
  const { stage, player, toggle, mode, showVideo } = useViewportFilm(
    clip, ambient ? "/portfolio/folio/at-rest-75/" : chapterBase, ambient,
  );
  const still = clip + (ambient || mode === "static" || mode === "error" ? "-end.webp" : "-start.webp") + (ambient?"?v=17":"");
  const Icon = mode === "playing" ? Pause : mode === "ended" ? RotateCcw : Play;
  const label = mode === "playing" ? (english ? "Pause" : "暂停")
    : mode === "ended" ? (english ? "Replay" : "重播")
    : mode === "error" ? (english ? "Retry" : "重试")
    : (english ? "Play" : "播放");

  return <div ref={stage} className={styles.figure} data-inline-film={clip} data-inline-state={mode}>
    <div className={styles.media}>
      <picture>
        <source media="(max-width: 780px)" srcSet={chapterBase + "mobile/" + still}/>
        <img loading="lazy" width="1600" height="900" src={chapterBase + still} alt={alt} aria-describedby={describedBy}/>
      </picture>
      <video ref={player} data-visible={showVideo} loop={ambient} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture/>
    </div>
    <div className={styles.legend}>
      {caption && <span>{caption}</span>}
      {(mode === "playing" || mode === "paused" || mode === "ended" || mode === "error") &&
        <button type="button" onClick={() => toggle.current()}><Icon size={13} aria-hidden/>{label}</button>}
    </div>
  </div>;
}
