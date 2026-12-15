"use client";

import { useEffect, useRef } from "react";
import { conserveData, movieURL, playbackSource, readClip } from "./clipBuffer";
import styles from "./AmbientReel.module.css";

type Props = { src: string; active: boolean };
type NetworkEvents = EventTarget & { saveData?: boolean };

/** An optional, silent continuation of the stationary frame underneath it. */
export function AmbientReel({ src, active }: Props) {
  const player = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = player.current;
    if (!active || !video) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const data = matchMedia("(prefers-reduced-data: reduce)");
    const network = (navigator as Navigator & { connection?: NetworkEvents }).connection;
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

    const allowed = () => !document.hidden && !motion.matches && !data.matches && !conserveData();
    const synchronize = () => {
      if (!allowed()) {
        stop();
        return;
      }
      if (request) return;
      const controller = new AbortController();
      request = controller;

      void (async () => {
        try {
          const candidate = await playbackSource(src);
          if (controller.signal.aborted || !allowed()) return;
          // movieURL covers portrait devices and cached decoder preferences,
          // including a new delivery directory such as at-rest-75.
          const parts = /^(.*\/)([^/?]+)\.mp4(\?[^#]*)?$/.exec(candidate);
          const file = parts && !parts[1].endsWith("/mobile/")
            ? movieURL(parts[1], parts[2]) + (parts[3] ?? "")
            : candidate;
          const blob = await readClip(file, controller.signal);
          if (controller.signal.aborted || !allowed()) return;
          objectURL = URL.createObjectURL(blob);
          video.src = objectURL;
          await video.play();
        } catch {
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
    video.addEventListener("playing", visible);
    video.addEventListener("error", stop);
    synchronize();
    return () => {
      motion.removeEventListener("change", synchronize);
      data.removeEventListener("change", synchronize);
      network?.removeEventListener("change", synchronize);
      document.removeEventListener("visibilitychange", synchronize);
      video.removeEventListener("playing", visible);
      video.removeEventListener("error", stop);
      stop();
    };
  }, [active, src]);

  return <video ref={player} className={styles.video} hidden={!active} aria-hidden="true"
    data-ambient-reel="" preload="none" muted loop playsInline disablePictureInPicture tabIndex={-1} />;
}
