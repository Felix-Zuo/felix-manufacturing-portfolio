"use client";

import { ArrowRight } from "lucide-react";
import { Monogram } from "./Monogram";
import { useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { folioName, workStatus } from "./folioIdentity";
import styles from "./Entrance.module.css";

export const entranceBase = "/portfolio/folio/entry-75/";

function subscribeLanguage(notify:()=>void) {
  window.addEventListener("languagechange",notify);
  return ()=>window.removeEventListener("languagechange",notify);
}
function defaultLanguage(): "en"|"zh" {
  try {
    const saved=localStorage.getItem("felix-folio-language");
    if(saved==="zh" || saved==="en")return saved;
  } catch { /* Use browser language in private browsing. */ }
  return navigator.language.startsWith("zh")?"zh":"en";
}
export function useLanguagePreview() {
  const initial=useSyncExternalStore(subscribeLanguage,defaultLanguage,()=>"en" as const);
  const [choice,setChoice]=useState<"en"|"zh"|null>(null);
  const preview=(lang:"en"|"zh")=>({
    onFocus:()=>setChoice(lang),
    onPointerEnter:(e:PointerEvent)=>{if(e.pointerType==="mouse")setChoice(lang);},
  });
  return {language:choice??initial,preview};
}

type SelectLanguage = (lang: "en" | "zh") => void;
export function Entrance({ onChoose, prepare }: { onChoose: SelectLanguage; prepare?: SelectLanguage }) {
  const cover = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const entering = useRef(false);
  const {language,preview}=useLanguagePreview();
  const en=language==="en";

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || entering.current || !artwork.current) return;
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    artwork.current.style.transform = `translate3d(${x*19}px,${y*13}px,0) rotate(${x*1.25}deg)`;
  }
  function enter(language: "en" | "zh") {
    if (entering.current) return;
    entering.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !cover.current) {
      onChoose(language);
      return;
    }
    const coverNode = cover.current;
    const steel=artwork.current?.querySelector("img");
    const floatPose=steel && getComputedStyle(steel).transform;
    coverNode.dataset.leaving = "";
    if(steel && floatPose && floatPose!=="none")
      steel.animate([{transform:floatPose},{transform:"none"}],{duration:468,easing:"cubic-bezier(.46,0,.16,1)",fill:"both"});
    const lens=coverNode.parentElement?.querySelector<HTMLElement>("[data-gate-optics]");
    const plate=artwork.current;
    // The product is a full 16:9 transparent plate. Move the plate directly
    // onto the predecoded first frame, even in portrait or ultrawide windows.
    if (lens && plate) {
      const r=lens.getBoundingClientRect();
      const width=Math.max(r.width,r.height*16/9);
      const x=r.left+r.width/2-width/2-plate.offsetLeft;
      const y=r.top+r.height/2-width*9/32-plate.offsetTop;
      const scale=width/plate.offsetWidth;
      plate.animate([{transform:getComputedStyle(plate).transform},
        {transform:`translate3d(${x}px,${y}px,0) scale(${scale})`}],
        {duration:475,easing:"cubic-bezier(.55,0,.29,1)",fill:"forwards"});
    }
    coverNode.querySelector("h1")!.animate(
      [{opacity:1, transform:"translateY(0)"}, {opacity:0, transform:"translateY(-.19em)"}],
      {duration:310, easing:"cubic-bezier(.46,0,.16,1)",fill:"forwards"}
    );
    // Get the compositor running before we prepare the selected language.
    // Never make a cold font/layout pass compete with frame one of the film.
    if (prepare) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (coverNode.isConnected && document.visibilityState==="visible") prepare(language);
    }));
    window.setTimeout(()=>{ if (coverNode.isConnected) onChoose(language); },478);
  }
  return <div ref={cover} className={styles.cover} onPointerMove={move} lang={en?"en":"zh-CN"}>
    <div ref={artwork} className={styles.art} aria-hidden="true">
      {/* The alpha plate and the first camera frame use the same optics. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={entranceBase+"part.webp?v=17"} alt="" width="2304" height="1296" fetchPriority="high" draggable="false"/>
    </div>
    <div className={styles.imprint}>
      <Monogram/>
      <span className={styles.availability}>{workStatus[language]}</span>
    </div>
    <div className={styles.titleBlock}>
      <h1 translate="no">{folioName[language]}</h1>
      <p>{en?<><span>Manufacturing operations.</span><span>Independent developer.</span></>:<><span>在工厂里做项目，</span><span>也给车间写软件。</span></>}</p>
    </div>
    <div className={styles.bottom}>
      <form className={styles.chooser} method="get" aria-label={en?"Choose your language":"选择语言"} data-language={language}>
        {(["zh","en"] as const).map(lang=><button key={lang} lang={lang==="zh"?"zh-CN":"en"} name="lang" value={lang} type="submit"
          {...preview(lang)} onClick={e=>{e.preventDefault();enter(lang);}}>
          {lang==="zh"?"中文":"English"}<ArrowRight aria-hidden size={21} strokeWidth={1.8}/>
        </button>)}
      </form>
    </div>
  </div>;
}
