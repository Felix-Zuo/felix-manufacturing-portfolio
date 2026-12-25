type Direction = -1 | 1;

/** A gesture ends when the wheel falls quiet or the finger lifts. Its tail never queues another page. */
export function bindChapterInputs(root: HTMLElement, step: (direction: Direction) => boolean, cancel: () => void) {
  let wheelAt = -1000;
  let wheelDir = 0;
  let previous = 0;
  let peak = 0;
  let intent = -1000;
  let takenAt = -1000;
  function handoff() {
    claimed = true;
    wheelDir = 1;
    previous = Infinity;
    peak = 0;
    takenAt = wheelAt = intent = performance.now();
  }
  let claimed = false;
  let accumulated = 0;
  let contact: { x: number; y: number; claimed: boolean } | null = null;
  const editable = 'input,textarea,select,[contenteditable=true],[role=slider]';
  const excluded = (target: EventTarget | null) => target instanceof Element &&
    (!!target.closest('dialog,[data-native-scroll],textarea,select') || !!root.querySelector('dialog[open]'));
  const inReader = (dir: Direction) => {
    if (window.scrollY > 5) return true;
    const film = document.getElementById("factory");
    return dir > 0 && film?.dataset.stop === "4" && film.dataset.moving === "false";
  };
  function wheel(e: WheelEvent) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) || excluded(e.target)) return;
    const dir = Math.sign(e.deltaY) as Direction;
    const now = e.timeStamp || performance.now();
    const force = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    const gap = now-wheelAt;
    // Compare the device timestamps, not when the main thread dispatched
    // batched trackpad samples after a scene change.
    const tail = previous===Infinity ? gap < 320 :
      (force<previous || (force===previous && force<peak*.52)) && gap<680;
    const renewed = now-intent>190 && force>19 && force>previous*1.85 && force>peak*.30;
    // Browsers can coalesce a high-velocity fling into viewport-sized packets,
    // with a long delivery gap when the compositor is under pressure. A real
    // wheel detent is accepted at the normal interval, even after a fling.
    const packet = force >= Math.max(520,innerHeight*.65) && previous >= 520;
    const quiet = packet ? 420 : 136;
    const detent = force>=36 && force<=210 && gap>135 && (previous>=520 || force>=previous*.83);
    if (dir!==wheelDir || (gap>quiet && !tail) || (!packet && renewed) || detent) {
      claimed=false;accumulated=0;peak=0;
    }
    if (now < takenAt && dir===1) claimed=true;
    previous=force;peak=Math.max(peak,force);
    wheelAt = now;
    wheelDir = dir;
    if (!claimed && !inReader(dir)) return;
    if (!e.cancelable) return;
    e.preventDefault();
    accumulated += force;
    if (!claimed && accumulated >= 5) { claimed = true; intent=now; step(dir); }
  }
  function touchstart(e: TouchEvent) {
    if (e.touches.length !== 1 || excluded(e.target) ||
      (e.target instanceof Element && e.target.closest(editable) && !e.target.closest('input[type="checkbox"],input[type="radio"]'))) {
      contact = null;
      return;
    }
    const t = e.touches[0];
    contact = { x:t.clientX, y:t.clientY, claimed:false };
  }
  function touchmove(e: TouchEvent) {
    if (!contact || e.defaultPrevented || e.touches.length !== 1 || !e.cancelable) return;
    const dx = e.touches[0].clientX - contact.x, dy = contact.y - e.touches[0].clientY;
    if (Math.abs(dy) < 2 || Math.abs(dx) > Math.abs(dy)) return;
    const dir: Direction = dy > 0 ? 1 : -1;
    if (!contact.claimed && !inReader(dir)) return;
    e.preventDefault();
    if (!contact.claimed && Math.abs(dy) > 28) { contact.claimed = true; step(dir); }
  }
  function endTouch() { contact = null; }
  function key(e: KeyboardEvent) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || excluded(e.target)) return;
    if (e.key === "Escape" || e.key === "Home" || e.key === "End" || e.key === "Tab") { cancel(); return; }
    if (e.target instanceof Element && (e.target.closest(editable+',[role=tab]') ||
      (e.code === "Space" && e.target.closest('button,a,summary')))) return;
    const dir = e.key === "PageDown" || e.key === "ArrowDown" || (e.code === "Space" && !e.shiftKey) ? 1 :
      e.key === "PageUp" || e.key === "ArrowUp" || (e.code === "Space" && e.shiftKey) ? -1 : 0;
    if (dir && inReader(dir)) { e.preventDefault(); if (!e.repeat) step(dir); }
  }
  function pointer(e: PointerEvent) {
    // Direct focus, native scrollbar dragging and form interaction take precedence.
    if (excluded(e.target) || (e.target instanceof Element && e.target.closest("[data-chapter-step]"))) return;
    // Clicking a control on the incoming page should not rush its animation
    // to the end. Only cancel travel for an explicit change of destination.
    if (root.dataset.chapterPhase!=="travel" && e.clientX<document.documentElement.clientWidth) return;
    if (e.clientX >= document.documentElement.clientWidth || (e.target instanceof Element &&
      e.target.closest('a,button,summary,'+editable))) cancel();
  }
  function click(e: MouseEvent) {
    const control = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-chapter-step]") : null;
    if (control) step(control.dataset.chapterStep === "previous" ? -1 : 1);
  }
  window.addEventListener("wheel", wheel, {passive:false});
  window.addEventListener("folio-factory-continue",handoff);
  root.addEventListener("touchstart", touchstart, {passive:true});
  root.addEventListener("touchmove", touchmove, {passive:false});
  root.addEventListener("touchend", endTouch);
  root.addEventListener("touchcancel", endTouch);
  window.addEventListener("keydown", key);
  window.addEventListener("pointerdown", pointer);
  root.addEventListener("click", click);
  window.addEventListener("hashchange", cancel);
  return () => {
    window.removeEventListener("wheel",wheel);
    window.removeEventListener("folio-factory-continue",handoff);
    root.removeEventListener("touchstart",touchstart);
    root.removeEventListener("touchmove",touchmove);
    root.removeEventListener("touchend",endTouch);
    root.removeEventListener("touchcancel",endTouch);
    window.removeEventListener("keydown",key);
    window.removeEventListener("pointerdown",pointer);
    root.removeEventListener("click",click);
    window.removeEventListener("hashchange",cancel);
  };
}
