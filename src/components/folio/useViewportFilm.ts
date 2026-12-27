"use client";

import { useEffect, useRef, useState } from "react";
import { conserveData, movieURL, playbackSource } from "./clipBuffer";

export const chapterBase = "/portfolio/folio/chapters-75/";
type Mode = "waiting" | "loading" | "playing" | "paused" | "ended" | "static" | "error";

export function useViewportFilm(clip: string, base = chapterBase, compact = false) {
  const stage = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const toggle = useRef<() => void>(() => {});
  const [mode, setMode] = useState<Mode>("waiting");
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const video = player.current;
    const host = stage.current;
    if (!video || !host) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const data = matchMedia("(prefers-reduced-data: reduce)");
    const network = (navigator as Navigator & {connection?: EventTarget}).connection;
    let visible = false, nearby = false, userPaused = false, finished = false, failed = false, disposed = false;
    let loaded = false;
    let reveal = 0;
    let transfer: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The word, lamp and indicator are registered to a specific frame.
    // Prefetch under the book, but hold the current frame while it is moving.
    const book = compact ? host.closest<HTMLElement>("[data-portfolio]") : null;
    const stepping = () => book?.dataset.chapterPhase === "travel";
    const permitted = () => !motion.matches && !data.matches && !conserveData();
    const covered = () => document.hidden || !!document.querySelector("dialog[open]");
    const mayPlay = () => visible && !stepping() && !covered() && permitted() && !userPaused && !finished && !failed && !disposed;
    const clearTransfer = () => {
      clearTimeout(timer);
      timer = undefined;
      transfer?.abort();
      transfer = undefined;
    };
    const detach = () => {
      video.pause();
      if (reveal)video.cancelVideoFrameCallback(reveal);
      if (loaded) {
        video.removeAttribute("src");
        video.load();
        loaded = false;
      }
    };
    const error = () => {
      if (disposed) return;
      failed = true;
      clearTransfer();
      detach();
      setMode("error");
      setShowVideo(false);
    };
    const play = () => {
      if (!mayPlay()) return;
      void video.play().catch(reason => {
        if (!mayPlay() || reason?.name === "AbortError") return;
        if (reason?.name === "NotAllowedError") { userPaused = true; setMode("paused"); }
        else error();
      });
    };
    const load = async () => {
      const controller = new AbortController();
      transfer = controller;
      setMode("loading");
      try {
        const small = compact && host.clientWidth * Math.min(window.devicePixelRatio || 1, 2) <= 960;
        const candidate = small ? base + "mobile/" + clip + ".mp4" : movieURL(base, clip);
        const chosen = await playbackSource(candidate+(compact?"?v=17":""));
        if (controller.signal.aborted || disposed) return;
        loaded = true;
        video.preload = "auto";
        video.src = chosen;
        play();
      } catch { if (!controller.signal.aborted && !disposed) error(); }
      finally { if (transfer === controller) transfer = undefined; }
    };
    const sync = () => {
      if (!permitted()) {
        clearTransfer(); detach(); finished = false; userPaused = false; failed = false;
        setMode("static"); setShowVideo(false);
        return;
      }
      if ((!visible && !nearby) || covered()) {
        if (transfer) setMode("waiting");
        clearTransfer(); video.pause();
        return;
      }
      if (!visible || stepping()) video.pause();
      if (failed || finished || userPaused || disposed) return;
      if (loaded) {
        if (visible && video.paused) play();
      } else if (!transfer && visible) {
        // A direct jump should not wait for the background preload delay.
        clearTimeout(timer);timer=undefined;
        void load();
      } else if (!timer && !transfer) {
        // Give fast native scrollbar drags a chance to skip distant clips.
        timer = setTimeout(() => {
          timer = undefined;
          if (nearby && permitted() && !disposed && !covered()) void load();
        }, 120);
      }
    };
    const playing = () => {
      const show=()=>{if(!disposed && !failed && loaded && !finished){setMode("playing");setShowVideo(true);}};
      if(video.requestVideoFrameCallback){
        if(reveal)video.cancelVideoFrameCallback(reveal);
        reveal=video.requestVideoFrameCallback(show);
      }else show();
    };
    const paused = () => {
      if (loaded && permitted() && !finished && !failed && !disposed) setMode("paused");
    };
    const ended = () => { finished = true; setMode("ended"); };
    toggle.current = () => {
      if (!permitted() || disposed) return;
      if (loaded && !video.paused) {
        userPaused = true;
        video.pause();
      } else {
        // Playing a naturally ended video restarts its timeline. No scroll event
        // writes currentTime, including scrollbar drags or mid-route re-entry.
        userPaused = false; finished = false; failed = false;
        sync();
      }
    };
    const watch = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .12;
      sync();
    }, {threshold: [0, .12]}) : undefined;
    watch?.observe(host);
    const ahead = watch && new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      sync();
    }, {rootMargin:"900px 0px"});
    ahead?.observe(host);
    const handoff = book && new MutationObserver(sync);
    if (book && handoff) handoff.observe(book, {attributes:true, attributeFilter:["data-chapter-phase"]});
    if (!watch || !permitted()) setMode("static");
    video.addEventListener("playing", playing);
    video.addEventListener("pause", paused);
    video.addEventListener("ended", ended);
    video.addEventListener("error", error);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("folio-overlay",sync);
    motion.addEventListener("change", sync);
    data.addEventListener("change", sync);
    network?.addEventListener("change", sync);
    return () => {
      disposed = true;
      toggle.current = () => {};
      watch?.disconnect(); ahead?.disconnect(); handoff?.disconnect(); clearTransfer();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("folio-overlay",sync);
      motion.removeEventListener("change", sync);
      data.removeEventListener("change", sync);
      network?.removeEventListener("change", sync);
      video.removeEventListener("playing", playing);
      video.removeEventListener("pause", paused);
      video.removeEventListener("ended", ended);
      video.removeEventListener("error", error);
      detach();
    };
  }, [base, clip, compact]);

  return { stage, player, toggle, mode, showVideo };
}
