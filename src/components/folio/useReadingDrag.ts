import { useEffect, type RefObject } from "react";
import styles from "./useReadingDrag.module.css";

const controls = [
  "#factory", "#presentation", "[data-scrub-axis]", "dialog", "a", "button", "label", "input",
  "select", "textarea", "summary", "audio", "video[controls]", "[draggable=true]",
  "[contenteditable]:not([contenteditable=false])", "[role=button]", "[role=slider]",
  "[role=link]", "[role=tab]", "[role=checkbox]", "[role=radio]",
].join(",");
const prose = "p,h1,h2,h3,h4,h5,h6,blockquote,figcaption,pre,code,dt,dd,li,table";

function isDragSurface(target: EventTarget | null) {
  if (!(target instanceof Element) || target.closest(controls)) return false;
  if (!target.closest("main section, main article, footer")) return false;
  if (target.matches("img, picture, video")) return true;
  if (!target.matches("div,section,article,aside,figure,footer") || target.closest(prose)) return false;
  return !Array.from(target.childNodes).some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
}

/** Mouse-only panning of the native page from empty reading surfaces. */
export function useReadingDrag(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const page = root.current;
    if (!page || !enabled) return;
    let drag: { id: number; x: number; y: number; top: number; latestY: number; active: boolean } | null = null;
    let frame = 0;

    function scroll() {
      frame = 0;
      if (drag?.active && !page!.hasAttribute("data-chapters-guided")) window.scrollTo({ top: drag.top + drag.y - drag.latestY, behavior: "instant" });
    }
    function finish() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      const id = drag?.id;
      drag = null;
      page!.classList.remove(styles.grabbing);
      if (id !== undefined && page!.hasPointerCapture(id)) page!.releasePointerCapture(id);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", finish);
    }
    function move(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      if (event.buttons !== 1) { finish(); return; }
      const dy = Math.abs(event.clientY - drag.y);
      const dx = Math.abs(event.clientX - drag.x);
      if (!drag.active) {
        if (Math.max(dx, dy) < 5) return;
        if (dx > dy) { finish(); return; }
        drag.active = true;
        page!.classList.add(styles.grabbing);
        page!.setPointerCapture(drag.id);
      }
      drag.latestY = event.clientY;
      if (!frame) frame = requestAnimationFrame(scroll);
    }
    function up(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      if (drag.active) {
        drag.latestY = event.clientY;
        const delta = drag.y - event.clientY;
        if (page!.hasAttribute("data-chapters-guided") && Math.abs(delta) >= 28) {
          page!.dispatchEvent(new CustomEvent("chapter-drag", {detail: Math.sign(delta)}));
        }
        if (frame) cancelAnimationFrame(frame);
        scroll();
      }
      finish();
    }
    function cancel(event: PointerEvent) {
      if (drag?.id === event.pointerId) finish();
    }
    function down(event: PointerEvent) {
      if (drag || event.defaultPrevented || event.pointerType !== "mouse" || !event.isPrimary || event.button !== 0) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !isDragSurface(event.target)) return;
      if (window.getSelection()?.type === "Range") return;
      // Native image dragging otherwise starts before the pan threshold.
      event.preventDefault();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, top: window.scrollY, latestY: event.clientY, active: false };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      window.addEventListener("blur", finish);
    }
    page.addEventListener("pointerdown", down);
    page.addEventListener("lostpointercapture", cancel);
    return () => {
      page.removeEventListener("pointerdown", down);
      page.removeEventListener("lostpointercapture", cancel);
      finish();
    };
  }, [root, enabled]);
}
