import { useLayoutEffect, useRef } from "react";

/** Keep the controls still and change the two facing pages of an exhibit. */
export function usePanelTransition<T extends HTMLElement>(index: number) {
  const panel = useRef<T>(null);
  const previous = useRef(index);
  useLayoutEffect(() => {
    const direction = Math.sign(index - previous.current);
    previous.current = index;
    const el = panel.current;
    if (!direction || !el || typeof el.animate !== "function") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;
    // Some spreads use display:contents so their text and exhibit can share
    // the parent grid. The wrapper then has no box, even when both are visible.
    const pages = Array.from(el.children)
      .filter((child): child is HTMLElement => child instanceof HTMLElement && !child.hidden);
    if (!pages.some(child => {
      const bounds = child.getBoundingClientRect();
      return bounds.height > 0 && bounds.top < innerHeight && bounds.bottom > 0;
    })) return;
    const animations = pages.map((child, i) => {
        const x = direction * (i === 0 ? 12 : 19);
        return child.animate([
          { opacity: .64, translate: x + "px 3px" },
          { opacity: 1, translate: -x * .06 + "px 0", offset: .74 },
          { opacity: 1, translate: "0 0" }
        ], { duration: 420 + Math.min(i, 2) * 35, delay: Math.min(i, 2) * 42,
          easing: "cubic-bezier(.22,.72,.24,1)", fill: "backwards" });
      });
    const stop = () => animations.forEach(animation => animation.cancel());
    preference.addEventListener("change", stop);
    return () => {
      preference.removeEventListener("change", stop);
      stop();
    };
  }, [index]);
  return panel;
}
