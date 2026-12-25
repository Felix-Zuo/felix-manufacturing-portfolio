import { useLayoutEffect, useRef } from "react";
import { resolveSection } from "./folioDestinations";

// The page keeps its own scroll position and video decoders while a sheet is
// open. The origin is measured at the trigger, before changing the gutter.
export function useFolioDialog(opener?:HTMLElement|SVGElement|null) {
  const dialog=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const node=dialog.current!;
    const page=document.documentElement;
    const {overflow,scrollbarGutter}=page.style;
    const box=opener?.getBoundingClientRect();
    if(box && box.bottom>0 && box.top<innerHeight) {
      const x=Math.max(0,box.x),y=Math.max(0,box.y);
      const right=Math.max(0,innerWidth-box.right),bottom=Math.max(0,innerHeight-box.bottom);
      node.style.setProperty("--folded",`inset(${y}px ${right}px ${bottom}px ${x}px round 24px)`);
    }
    if(innerWidth>page.clientWidth)page.style.scrollbarGutter="stable";
    page.style.overflow="hidden";
    node.showModal();
    node.querySelector<HTMLElement>("[data-project-close],[data-index-close]")?.focus({preventScroll:true});
    window.dispatchEvent(new Event("folio-overlay"));
    return ()=>{
      node.close();
      page.style.overflow=overflow;
      page.style.scrollbarGutter=scrollbarGutter;
      const target=node.dataset.depart && document.getElementById(node.dataset.depart);
      if(target)target.focus({preventScroll:true});
      else if(opener?.isConnected)opener.focus({preventScroll:true});
      window.dispatchEvent(new Event("folio-overlay"));
    };
  },[opener]);
  return dialog;
}

// Return to the same physical control without touching the page underneath.
export function foldSheet(sheet:HTMLDialogElement|null,done:()=>void){
  if(!sheet?.open || !sheet.animate || matchMedia("(prefers-reduced-motion:reduce)").matches) {
    done();
    return;
  }
  if(sheet.dataset.leaving || sheet.dataset.depart)return;
  sheet.dataset.leaving="true";
  const computed=getComputedStyle(sheet);
  const folded=sheet.style.getPropertyValue("--folded");
  const start=computed.clipPath==="none"?"inset(0px round 0px)":computed.clipPath;
  const motion=sheet.animate(
    folded?[{clipPath:start},{clipPath:folded}]:[{opacity:1},{opacity:0}],
    {duration:220,easing:"cubic-bezier(.48,.05,.43,.98)",fill:"forwards"});
  motion.finished.then(()=>{if(sheet.open)done();},()=>{if(sheet.open)done();});
}

// Move the document while the old surface is still fully opaque. Use the
// actual crop as the bridge, then restore input and focus in the new scene.
export function enterScene(sheet:HTMLDialogElement|null,href:string,close:()=>void,replace=false){
  const id=new URL(href,location.href).hash.slice(1);
  if(!sheet?.open || !id){close();navigatePortfolio(href,replace);return;}
  if(sheet.dataset.depart || sheet.dataset.leaving)return;
  sheet.dataset.depart=id;
  const plate=sheet.querySelector<HTMLElement>("[data-image],[data-project-visual]");
  const rect=plate?.getBoundingClientRect();
  navigatePortfolio(href,replace);
  if(!sheet.animate || matchMedia("(prefers-reduced-motion:reduce)").matches){close();return;}
  const incoming=resolveSection(id);
  const image=incoming?.querySelector<HTMLElement>(
    "[data-orbit],[data-hub-plate],[data-motion-stage=market-atlas] svg,figure,[data-artwork]"
  )?.getBoundingClientRect();
  const handoff=plate && rect?.width && rect.bottom>0 && rect.top<innerHeight &&
    (!plate.dataset.image || plate.dataset.image===id);
  const duration=handoff?420:275;
  if(handoff && rect){
    const projected=image && image.top>=0 && image.bottom<=innerHeight && image.width>110;
    const x=projected?image.left+image.width/2:innerWidth/2;
    const y=projected?image.top+image.height/2:innerHeight/2;
    const scale=projected?Math.max(.65,Math.min(1.75,image.width/rect.width)):1.24;
    plate.animate([{transform:"none"},
      {transform:"translate3d("+(x-rect.left-rect.width/2)+"px,"+(y-rect.top-rect.height/2)+"px,0) scale("+scale+")"}
    ],{duration,easing:"cubic-bezier(.4,.02,.18,1)",fill:"forwards"});
  }
  const fade=sheet.animate([{opacity:1},{opacity:1,offset:.12},{opacity:0}],
    {duration,easing:"cubic-bezier(.44,0,.31,1)",fill:"forwards"});
  const finish=()=>{if(sheet.open)close();};
  fade.finished.then(finish,finish);
}

export function navigatePortfolio(href:string,replace=false) {
  window.dispatchEvent(new CustomEvent("folio-destination",{detail:{href,replace}}));
}
