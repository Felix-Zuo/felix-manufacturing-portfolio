import { useRef, type PointerEvent, type RefObject } from "react";

type Grip = { id:number; x:number; y:number; left:number; width:number; sliding:boolean };

// Touch ranges normally jump to the finger on contact, before the browser
// knows whether the gesture is a swipe to the next page. Let a tap commit
// on release; only a horizontal drag can take the picture away from the film.
// The native control still owns keyboard, assistive input and desktop hits.
export function useHorizontalScrub(
  ref: RefObject<HTMLInputElement | null>,
  change: (value:number) => void,
) {
  const active = useRef<Grip | null>(null);
  function set(grip:Grip, x:number) {
    const input = ref.current;
    if (!input || input.hidden) return;
    const t = Math.max(0, Math.min(1, (x - grip.left) / grip.width));
    change(Math.round(+input.min + (+input.max - +input.min) * t));
  }
  function release(e:PointerEvent<HTMLElement>) {
    if (active.current?.id === e.pointerId) active.current = null;
  }
  function update(e:PointerEvent<HTMLElement>, end:boolean) {
    const g = active.current;
    if (!g || e.pointerId !== g.id) return;
    if (!g.sliding) {
      const dx = Math.abs(e.clientX-g.x), dy = Math.abs(e.clientY-g.y);
      if (dy > 5 && dy >= dx) { release(e); return; }
      if (dx < 6 && !end) return;
      g.sliding = true;
    }
    set(g, e.clientX);
    if (end) release(e);
  }
  return {
    onPointerDown(e:PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button !== 0) { active.current=null; return; }
      const input = ref.current;
      if (!input || input.hidden || input === e.target) return;
      const {left,width} = e.currentTarget.getBoundingClientRect();
      if (!width) return;
      const mouse = e.pointerType === "mouse";
      const grip = {id:e.pointerId,x:e.clientX,y:e.clientY,left,width,sliding:mouse};
      active.current = grip;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (mouse) {
        e.preventDefault();
        input.focus({preventScroll:true});
        set(grip, e.clientX);
      }
    },
    onPointerMove:(e:PointerEvent<HTMLElement>)=>update(e,false),
    onPointerUp:(e:PointerEvent<HTMLElement>)=>update(e,true),
    onPointerCancel:release,
    onLostPointerCapture:release,
  };
}
