"use client";

import { useEffect, useRef } from "react";
import { conserveData, limitedDelivery, movieURL, playbackSource, readClip } from "./clipBuffer";
import styles from "./AmbientReel.module.css";

type Props = {
  src: string;
  active: boolean;
  /** Preload the next shot while its predecessor is playing. */
  cue?: "prepare" | "play";
};
type NetworkEvents = EventTarget & { saveData?: boolean; downlink?:number; effectiveType?:string };

/** An optional, silent continuation of the stationary frame underneath it. */
export function AmbientReel({ src, active, cue }: Props) {
  const player = useRef<HTMLVideoElement>(null);
  const priming = useRef(cue === "prepare");
  const wake = useRef<(() => void) | null>(null);
  const connectedShot = cue !== undefined;
  useEffect(() => {
    priming.current = cue === "prepare";
    if (priming.current) player.current?.pause();
    else wake.current?.();
  }, [cue]);

  useEffect(() => {
    const video = player.current;
    if (!active || !video) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const data = matchMedia("(prefers-reduced-data: reduce)");
    const network = (navigator as Navigator & { connection?: NetworkEvents }).connection;
    const book = connectedShot ? video.closest<HTMLElement>("[data-portfolio]") : null;
    const moving = () => book?.dataset.chapterPhase === "travel";
    const light=limitedDelivery();
    let request: AbortController | undefined;
    let objectURL: string | undefined;

    const stop = () => {
      request?.abort();
      request = undefined;
      video.removeAttribute("data-visible");
      video.pause();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
      if (objectURL) URL.revokeObjectURL(objectURL);
      objectURL = undefined;
    };

    const permitted = () => !motion.matches && !data.matches && !conserveData();
    const allowed = () => !document.hidden && !document.querySelector("dialog[open]");
    const synchronize = () => {
      if (!permitted()) { stop();return; }
      if (!allowed()) {
        video.pause();
        return;
      }
      if (moving()) video.pause();
      if (request) {
        if(video.hasAttribute("src") && video.paused && !priming.current && !moving())void video.play().catch(()=>{});
        return;
      }
      const controller = new AbortController();
      request = controller;

      void (async () => {
        try {
          const candidate = await playbackSource(light && !src.includes("/mobile/") ?
            src.replace(/\/([^/]+\.mp4)$/,"/mobile/$1") : src);
          if (controller.signal.aborted) return;
          // movieURL covers portrait devices and cached decoder preferences,
          // including a new delivery directory such as at-rest-75.
          const parts = /^(.*\/)([^/?]+)\.mp4(\?[^#]*)?$/.exec(candidate);
          const file = parts && !parts[1].endsWith("/mobile/")
            ? movieURL(parts[1], parts[2]) + (parts[3] ?? "")
            : candidate;
          const url=file.includes("/at-rest-75/") && !file.includes("?") ? file+"?v=17" : file;
          if (connectedShot) {
            // Byte ranges let the browser cue a moving surface before
            // the preceding camera shot comes to rest.
            video.src=url;
            video.load();
          } else {
            const blob = await readClip(url, controller.signal);
            if (controller.signal.aborted) return;
            objectURL = URL.createObjectURL(blob);
            video.src = objectURL;
          }
          // A first download can finish while hidden. Keep it ready for the
          // next visibility event instead of abandoning a pending request.
          if(allowed() && !priming.current && !moving())await video.play();
        } catch (e) {
          if(e instanceof DOMException && e.name==="AbortError" && (!allowed() || priming.current || moving()))return;
          // The fully rendered end frame remains on screen on decode or policy failure.
          if (!controller.signal.aborted) stop();
        }
      })();
    };
    const visible = () => {
      if (request && allowed() && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        video.dataset.visible = "true";
      }
    };
    motion.addEventListener("change", synchronize);
    data.addEventListener("change", synchronize);
    network?.addEventListener("change", synchronize);
    document.addEventListener("visibilitychange", synchronize);
    window.addEventListener("folio-overlay",synchronize);
    video.addEventListener("playing", visible);
    video.addEventListener("error", stop);
    // A still is already on screen. Give the next camera leg priority on a
    // cold connection, and never fetch an ambient loop for a passing stop.
    // A chapter can sit entirely behind the fixed masthead at rest.
    // Let the intersection observer settle before waking the outgoing clip.
    let resume=0;
    const freeze = book && new MutationObserver(()=>{
      cancelAnimationFrame(resume);
      if(moving())synchronize();
      else resume=requestAnimationFrame(synchronize);
    });
    if (book && freeze) freeze.observe(book, {attributes:true, attributeFilter:["data-chapter-phase"]});
    wake.current=synchronize;
    const start=connectedShot ? 0 : window.setTimeout(synchronize,light?1500:460);
    if (connectedShot) synchronize();
    return () => {
      freeze?.disconnect();
      cancelAnimationFrame(resume);
      wake.current=null;
      if (start) clearTimeout(start);
      motion.removeEventListener("change", synchronize);
      data.removeEventListener("change", synchronize);
      network?.removeEventListener("change", synchronize);
      document.removeEventListener("visibilitychange", synchronize);
      window.removeEventListener("folio-overlay",synchronize);
      video.removeEventListener("playing", visible);
      video.removeEventListener("error", stop);
      stop();
    };
  }, [active, src, connectedShot]);

  return <video ref={player} className={styles.video} hidden={!active} aria-hidden="true"
    data-ambient-reel="" preload={connectedShot?"auto":"none"} muted loop playsInline disablePictureInPicture tabIndex={-1} />;
}
