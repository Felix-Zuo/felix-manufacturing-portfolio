import {useEffect,type RefObject} from "react";

/** SVG images and CSS backgrounds ignore native image lazy loading. Start them
 * one spread ahead and keep them mounted on the return trip. */
export function useNearbyArt(ref:RefObject<Element|null>,enabled=true) {
  useEffect(()=>{
    const node=ref.current;
    if(!enabled || !node || node.hasAttribute("data-near-art"))return;
    const prepare=()=>{
      node.toggleAttribute("data-near-art",true);
      for(const image of node.querySelectorAll<HTMLImageElement>("img[data-source]")){
        image.src=image.dataset.source!;
      }
      for(const image of node.querySelectorAll("image[data-source]")){
        image.setAttribute("href",image.getAttribute("data-source")!);
      }
    };
    if(!window.IntersectionObserver){prepare();return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        prepare();
        observer.disconnect();
      }
    },{rootMargin:Math.max(840,Math.min(2200,Math.round(innerHeight*1.55)))+"px 0px"});
    observer.observe(node);
    return ()=>observer.disconnect();
  },[ref,enabled]);
}
