"use client";

import { ArrowUpRight } from "lucide-react";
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

export function Entrance({ onChoose }: { onChoose: (lang: "en" | "zh") => void }) {
  const cover = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const entering = useRef(false);
  const {language,preview}=useLanguagePreview();
  const en=language==="en";

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse" || entering.current || !artwork.current || !cover.current) return;
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    artwork.current.style.setProperty("--dx", (x * 16).toFixed(1) + "px");
    artwork.current.style.setProperty("--dy", (y * 13).toFixed(1) + "px");
    artwork.current.style.setProperty("--flare", (x * 22).toFixed(1) + "%");
  }
  function enter(language: "en" | "zh") {
    if (entering.current) return;
    entering.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !cover.current) {
      onChoose(language);
      return;
    }
    const coverNode = cover.current;
    coverNode.dataset.leaving = "";
    const fade = coverNode.querySelector("h1")!.animate(
      [{opacity:1, transform:"translateY(0)"}, {opacity:0, transform:"translateY(-.19em)"}],
      {duration:310, easing:"cubic-bezier(.46,0,.16,1)",fill:"forwards"}
    );
    fade.onfinish = () => { if (coverNode.isConnected) onChoose(language); };
  }
  return <div ref={cover} className={styles.cover} onPointerMove={move} lang={en?"en":"zh-CN"}>
    <div ref={artwork} className={styles.art} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={entranceBase+"cover.webp"} alt="" width="1920" height="1080" fetchPriority="high" draggable="false"/>
    </div>
    <div className={styles.imprint}>
      <div className={styles.signature}>
        <span className={styles.mark} aria-hidden="true"><i/><i/><i/></span>
        <span>{en?"Manufacturing operations":"制造营运"}<br/>{en?"Independent developer":"独立开发者"}</span>
      </div>
      <span className={styles.availability}>{workStatus[language]}</span>
    </div>
    <div className={styles.titleBlock}>
      <h1 translate="no">{folioName[language]}</h1>
      <p>{en?"I manage wheel bearing projects and build software for the factory floor.":"我负责轮毂轴承项目，也为车间开发软件。"}</p>
    </div>
    <div className={styles.bottom}>
      {/* Before hydration, the browser can still carry the choice to the page. */}
      <form className={styles.chooser} method="get" aria-label={en?"Choose your language":"选择语言"}>
        <button lang="en" name="lang" value="en" type="submit" {...preview("en")} onClick={e=>{e.preventDefault();enter("en");}}>English<ArrowUpRight aria-hidden size={20}/></button>
        <button lang="zh-CN" name="lang" value="zh" type="submit" {...preview("zh")} onClick={e=>{e.preventDefault();enter("zh");}}>中文<ArrowUpRight aria-hidden size={20}/></button>
      </form>
    </div>
  </div>;
}
