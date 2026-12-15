"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { chapterBase as base, useViewportFilm } from "./useViewportFilm";
import styles from "./ShippingCase.module.css";

type Props = { english: boolean; leg: number | null; selected: number; onFull: () => void; onChart: () => void };

export function VoyageFilm({ english, leg, selected, onFull, onChart }: Props) {
  const clip = leg === null ? "shipping-approach" : "shipping-" + leg;
  const { stage, player, toggle, mode, showVideo } = useViewportFilm(clip);

  const still = mode === "static" || mode === "error" ? selected+"-end" : (leg ?? 0)+"-start";
  const poster = "shipping-"+still+".webp";
  const control = mode === "ended" ? (english ? "Replay" : "重播")
    : mode === "playing" ? (english ? "Pause" : "暂停")
    : mode === "error" ? (english ? "Retry" : "重试")
    : (english ? "Play" : "播放");
  const Icon = mode === "ended" ? RotateCcw : mode === "playing" ? Pause : Play;
  return <div ref={stage} className={styles.voyage} data-voyage={clip} data-voyage-state={mode} lang={english ? "en" : "zh-CN"}>
    <div className={styles.map}>
      <picture>
        <source media="(max-width: 720px)" srcSet={base+"mobile/"+poster}/>
        <img width="1920" height="1080" loading="lazy" src={base+poster}
          alt={english ? "Illustrated route from the outer passage to Cedar Terminal" : "船只从外海驶入雪松码头的示意航线"}/>
      </picture>
      <video ref={player} data-visible={showVideo} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture/>
    </div>
    <div className={styles.filmTools}>
      <span>{leg === null ? (english ? "Route to Cedar Terminal" : "驶入雪松码头的航线")
        : (english ? "Selected leg" : "所选航段")}</span>
      <div>
        <button type="button" onClick={onChart}>{english ? "Back to chart" : "返回航线图"}</button>
        {leg !== null && <button type="button" onClick={onFull}>{english ? "Full route" : "完整航线"}</button>}
        {mode !== "static" && <button type="button" disabled={mode === "waiting" || mode === "loading"} onClick={() => toggle.current()}>
          <Icon size={13} aria-hidden="true"/>{mode === "loading" || mode === "waiting" ? (english ? "Loading" : "加载中") : control}
        </button>}
      </div>
    </div>
  </div>;
}
