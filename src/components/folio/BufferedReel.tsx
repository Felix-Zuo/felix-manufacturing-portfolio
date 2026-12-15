"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { lighterNextTime, playbackSource, readClip, type Bytes } from "./clipBuffer";
import {waitForLocalRender,type RenderProgress} from "./renderAvailability";
import styles from "./Cinema.module.css";

export type ReelPhase = "loading" | "playing" | "ended" | "blocked" | "error";
type Props = {
  src: string; poster: string; end: string; english: boolean; alt: string;
  play: boolean; loop?: boolean; suspended?: boolean; onPhase?: (phase: ReelPhase) => void;
  /** Decode the first frame while suspended when preparing a matching camera cut. */
  prepare?: boolean;
};

export function BufferedReel({src,poster,end,english,alt,play,loop=false,suspended=false,prepare=false,onPhase}: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const [state,setState] = useState<ReelPhase>(play ? "loading" : "ended");
  const [showBuffer,setShowBuffer] = useState(!prepare);
  const [primed,setPrimed] = useState(false);
  const [render,setRender]=useState<RenderProgress>();
  const [bytes,setBytes] = useState<Bytes>({loaded:0,total:0});
  const [retry,setRetry] = useState(0);
  const pending = useRef(false);
  const pause = useRef(suspended);
  const callback = useRef(onPhase);
  useEffect(() => { callback.current = onPhase; }, [onPhase]);
  useEffect(() => {
    if (!prepare || suspended || state !== "loading") return;
    // Do not flash a 100% progress box for one frame at a preloaded join.
    const timer = window.setTimeout(() => setShowBuffer(true),180);
    return () => clearTimeout(timer);
  },[prepare,suspended,state]);
  useEffect(() => {
    // A fetch failure during silent preparation must still be handled when
    // the shot is promoted to the active player.
    if (prepare && !suspended && state === "error") callback.current?.("error");
  },[prepare,suspended,state]);
  useEffect(() => {
    pause.current = suspended;
    const video = player.current;
    if (!video || !pending.current) return;
    if (suspended || document.hidden) video.pause();
    else void video.play().catch((error:DOMException) => {
      if (!pending.current || pause.current || document.hidden) return;
      const next=error.name==="NotAllowedError" ? "blocked" : "error";
      setState(next); callback.current?.(next);
    });
  },[suspended]);

  useEffect(() => {
    const video = player.current!;
    const controller = new AbortController();
    let url = "", lastPercent = -2, lastBytes = -1;
    const publish = (next: ReelPhase) => {if (!controller.signal.aborted) { setState(next); callback.current?.(next); }};
    if (!play) { publish("ended"); return; }
    const start = () => {
      if (!pending.current || pause.current || document.hidden || controller.signal.aborted) return;
      void video.play().catch((error:DOMException) => {
        if (pause.current || document.hidden || controller.signal.aborted) return;
        publish(error.name==="NotAllowedError" ? "blocked" : "error");
      });
    };
    const downloaded = (raw: Bytes) => {
      if (controller.signal.aborted) return;
      const percent = raw.total ? Math.floor(100 * raw.loaded / raw.total) : -1;
      if (percent === lastPercent && raw.loaded - lastBytes < 512 * 1024) return;
      lastPercent = percent; lastBytes = raw.loaded; setBytes(raw);
    };
    const showing = () => publish("playing");
    const failed = () => { pending.current = false; publish("error"); };
    const finished = () => {
      pending.current = false;
      const q = video.getVideoPlaybackQuality?.();
      if (q && video.playbackRate <= 1.01 && q.totalVideoFrames > 100 && q.droppedVideoFrames / q.totalVideoFrames > .035) lighterNextTime();
      publish("ended");
    };
    const foreground = () => { if (document.hidden) video.pause(); else start(); };
    video.addEventListener("playing",showing); video.addEventListener("ended",finished);
    video.addEventListener("error",failed);
    document.addEventListener("visibilitychange",foreground);
    publish("loading");
    playbackSource(src).then(async file=>{
      try {return await readClip(file,controller.signal,downloaded);}
      catch (error) {
        await waitForLocalRender(file,error,controller.signal,setRender);
        if (controller.signal.aborted) throw error;
        setRender(undefined);
        return readClip(file,controller.signal,downloaded);
      }
    }).then(blob => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      video.src = url;
      pending.current = true;
      start();
    }).catch(() => { if (!controller.signal.aborted) failed(); });
    return () => {
      controller.abort(); pending.current = false;
      document.removeEventListener("visibilitychange",foreground);
      video.removeEventListener("playing",showing); video.removeEventListener("ended",finished); video.removeEventListener("error",failed);
      video.pause(); video.removeAttribute("src"); video.load();
      if (url) URL.revokeObjectURL(url);
    };
  },[src,play,retry]);
  const percent = bytes.total ? Math.min(100,Math.round(bytes.loaded / bytes.total * 100)) : undefined;
  return <div className={styles.reel} data-reel-state={state} data-media-file={src.slice(src.lastIndexOf("/")+1)}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={state === "ended" ? end : poster} alt={alt} draggable={false} />
    <video ref={player} data-retain={play} muted playsInline loop={loop} preload={prepare?"auto":"none"} aria-hidden="true" tabIndex={-1}
      onLoadedData={prepare ? () => setPrimed(true) : undefined}
      style={primed && state === "loading" ? {opacity:1} : undefined} />
    {play && ((state === "loading" && showBuffer) || state === "blocked" || state === "error") && <div className={styles.buffer} role="status">
      {state === "loading" && render ? <><span>{english?"Rendering this shot":"本镜正在预渲染"}</span>
        <progress value={render.frames} max={render.total} aria-label={english?"Rendered frames":"已渲染帧数"}/><small>{render.frames} / {render.total}</small></> : state === "loading" ? <>
        <span>{percent===100 ? (english ? "Preparing film" : "正在准备播放") : (english ? "Loading film" : "正在加载影片")}</span>
        <progress value={percent} max="100" aria-label={english ? "Film download" : "影片下载进度"}/>
        <small>{percent!==undefined ? percent+"%" : (bytes.loaded/1048576).toFixed(1)+" MB"}</small>
      </> : state === "blocked" ? <button type="button" onClick={() => {void player.current?.play().catch(() => {setState("error"); callback.current?.("error");});}}><Play size={15}/>{english ? "Play film" : "播放影片"}</button>
      : <><span>{english ? "Film could not load" : "影片加载失败"}</span><button type="button" onClick={() => setRetry(v=>v+1)}><RotateCcw size={14}/>{english ? "Retry" : "重试"}</button></>}
    </div>}
  </div>;
}
