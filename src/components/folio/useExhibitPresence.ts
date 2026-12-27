import {useEffect,type RefObject} from "react";

/** Admit idle movement only on a lit spread. More than one spread can be
 * lit during a match cut. The outgoing one keeps its phase until it leaves. */
export function useExhibitPresence(ref:RefObject<HTMLElement|null>,enabled:boolean){
  useEffect(()=>{
    const root=ref.current;
    if(!enabled||!root)return;
    const pref=matchMedia("(prefers-reduced-motion: reduce)");
    const visible=new Set<HTMLElement>();
    const elements=root.querySelectorAll<HTMLElement>("[data-chapter-stop]");
    const refresh=()=>{
      for(const el of visible)el.toggleAttribute("data-breath",!pref.matches&&!document.hidden);
    };
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const node=entry.target as HTMLElement;
        if(entry.isIntersecting&&entry.intersectionRatio>.009)visible.add(node);
        else {
          visible.delete(node);
          node.removeAttribute("data-breath");
        }
      }
      refresh();
    },{threshold:[0,.01],rootMargin:"-66px 0px -8px"});
    for(const el of elements)observer.observe(el);
    document.addEventListener("visibilitychange",refresh);
    pref.addEventListener("change",refresh);
    return()=>{
      observer.disconnect();
      for(const el of visible)el.removeAttribute("data-breath");
      document.removeEventListener("visibilitychange",refresh);
      pref.removeEventListener("change",refresh);
    };
  },[ref,enabled]);
}