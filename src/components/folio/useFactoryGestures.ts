"use client";

import { useLayoutEffect, type RefObject } from "react";

type Point = { x: number; y: number };
type Direction = -1 | 1;

function directionBetween(start: Point, x: number, y: number) {
  const dx = start.x - x;
  const dy = start.y - y;
  return Math.abs(dx) > Math.abs(dy) ? dx : dy;
}

// Every input listener that can cancel a gesture belongs to the first section.
// The three exceptions are keyboard events on the unfocused document and the
// end of a mouse drag that began on the film.
export function useFactoryGestures(
  stage: RefObject<HTMLElement | null>, enabled: boolean,
  canStep: (direction: Direction) => boolean, step: (direction: Direction) => void, skip: () => void,
  push: (direction: Direction) => void,
) {
  useLayoutEffect(() => {
    const surface = stage.current;
    if (!surface || !enabled) return;
    const atTop = () => window.scrollY <= 5 && Math.abs(surface.getBoundingClientRect().top) <= 5;
    const isControl = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest("button, a:not([data-surface]), input,select,textarea,[contenteditable=true]");
    let lastWheel = -1000, lastSign = 0, accumulated = 0, taken = false;
    let magnitude = 0, peak = 0, lastStep = -1000, nudged = false;
    let below = window.scrollY > 5;
    let landed = -1000;
    let touch: Point | null = null, mouse: (Point & {id: number}) | null = null;
    let touchTaken = false, suppressClickUntil = 0;

    function scroll() {
      if (below && window.scrollY <= 5) landed = performance.now();
      below = window.scrollY > 5;
    }
    function wheel(event: WheelEvent) {
      if (event.defaultPrevented || !event.cancelable || !atTop() || event.ctrlKey || event.metaKey || event.shiftKey ||
        !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const direction = Math.sign(event.deltaY) as Direction;
      const now = event.timeStamp || performance.now();
      const delta = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const gap = now - lastWheel;
      // A wheel detent and a fresh trackpad push need not wait for the last
      // inertial event to stop. A decaying tail can only add a little speed.
      // Wheel drivers need not report exactly identical steps (120 -> 116).
      // Small differences after a quiet interval are a new turn, not inertia.
      const discrete = gap >= 135 && delta >= 36 && delta <= 210 && delta >= magnitude * .83;
      const renewed = now - lastStep > 195 && magnitude < peak * .44 && delta > Math.max(9, magnitude * 2.1);
      const fading = taken && (delta < magnitude || (delta === magnitude && delta < peak * .5));
      if (direction !== lastSign || gap > (fading ? 480 : 160) || discrete || renewed) {
        accumulated = 0; taken = false; nudged = false; peak = 0;
      }
      magnitude = delta;
      peak = Math.max(peak,delta);
      lastWheel = now;
      lastSign = direction;
      // Residual events from the reading section must not reverse the camera.
      if (direction < 0 && now - landed < 140) { taken = true; nudged = true; }
      if (!canStep(direction)) {
        if (taken) event.preventDefault();
        return;
      }
      event.preventDefault();
      accumulated += delta;
      if (taken) {
        if (!nudged && accumulated >= 110) { nudged = true; push(direction); }
        return;
      }
      if (accumulated >= 6) {
        taken = true; lastStep = now; accumulated = 0;
        step(direction);
      }
    }

    function touchStart(event: TouchEvent) {
      const finger = event.touches[0];
      suppressClickUntil = 0;
      touchTaken = false;
      touch = finger && event.touches.length === 1 && atTop() && !isControl(event.target)
        ? {x: finger.clientX, y: finger.clientY} : null;
    }
    function touchMove(event: TouchEvent) {
      if (!touch || event.touches.length !== 1 || !atTop()) return;
      const finger = event.touches[0];
      const dy = touch.y - finger.clientY, dx = touch.x - finger.clientX;
      if (Math.abs(dy) < Math.max(2, Math.abs(dx) * .9)) return;
      const direction = Math.sign(dy) as Direction;
      if (!touchTaken && !canStep(direction)) return;
      if (event.cancelable) event.preventDefault();
      if (!touchTaken && Math.abs(dy) >= 34) {
        touchTaken = true;
        suppressClickUntil = performance.now() + 450;
        step(direction);
      }
    }
    function touchEnd() { touch = null; }
    function dragStart(event: PointerEvent) {
      if (event.isPrimary) suppressClickUntil = 0;
      if (event.pointerType === "touch" || !event.isPrimary || event.button !== 0 || !atTop() || isControl(event.target)) return;
      mouse = {id: event.pointerId, x:event.clientX, y:event.clientY};
    }
    function dragEnd(event: PointerEvent) {
      const down = mouse;
      if (!down || event.pointerId !== down.id) return;
      mouse = null;
      const distance = directionBetween(down, event.clientX, event.clientY);
      if (!atTop() || Math.abs(distance) < 42 || window.getSelection()?.toString()) return;
      const direction = Math.sign(distance) as Direction;
      if (!canStep(direction)) return;
      suppressClickUntil = performance.now() + 350;
      step(direction);
    }
    function cancelDrag() { mouse = null; }
    function click(event: MouseEvent) {
      if (event.detail && performance.now() < suppressClickUntil) {
        suppressClickUntil = 0;
        event.preventDefault();
        event.stopPropagation();
      }
    }
    function keys(event: KeyboardEvent) {
      if (!atTop() || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      const focus = event.target;
      // Closing an exhibit restores focus to its trigger in the header.
      // Continue the camera there, without stealing input from an open sheet.
      if (document.querySelector("dialog[open]")) return;
      if (focus instanceof Element && focus !== document.body && focus !== document.documentElement &&
          !surface!.contains(focus) && !mast?.contains(focus)) return;
      if (focus instanceof Element && focus.closest("input,textarea,select,[contenteditable=true]")) return;
      if (event.key === "Escape") { if (!event.repeat) skip(); return; }
      const freeSpace = event.code === "Space" && !isControl(focus);
      const direction = freeSpace ? (event.shiftKey ? -1 : 1) : ["ArrowDown","PageDown","ArrowRight"].includes(event.key) ? 1
        : ["ArrowUp","PageUp","ArrowLeft"].includes(event.key) ? -1 : 0;
      if (direction && canStep(direction)) { event.preventDefault(); if (!event.repeat) step(direction); }
    }

    const mast=surface.closest("main")?.parentElement?.querySelector<HTMLElement>(":scope > header");
    mast?.addEventListener("wheel",wheel,{passive:false});
    surface.addEventListener("wheel", wheel, { passive: false });
    surface.addEventListener("touchstart", touchStart, { passive: true });
    surface.addEventListener("touchmove", touchMove, { passive: false });
    surface.addEventListener("touchend", touchEnd, { passive: true });
    surface.addEventListener("touchcancel", touchEnd, { passive: true });
    surface.addEventListener("pointerdown", dragStart);
    surface.addEventListener("click", click, true);
    window.addEventListener("pointerup", dragEnd);
    window.addEventListener("pointercancel", cancelDrag);
    window.addEventListener("keydown", keys);
    window.addEventListener("scroll",scroll,{passive:true});
    return () => {
      mast?.removeEventListener("wheel",wheel);
      surface.removeEventListener("wheel", wheel);
      surface.removeEventListener("touchstart", touchStart);
      surface.removeEventListener("touchmove", touchMove);
      surface.removeEventListener("touchend", touchEnd);
      surface.removeEventListener("touchcancel", touchEnd);
      surface.removeEventListener("pointerdown", dragStart);
      surface.removeEventListener("click", click, true);
      window.removeEventListener("pointerup", dragEnd);
      window.removeEventListener("pointercancel", cancelDrag);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("scroll",scroll);
    };
  }, [stage, enabled, canStep, step, skip, push]);
}
