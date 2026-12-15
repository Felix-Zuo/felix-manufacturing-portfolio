"use client";

import {useEffect, useState, useSyncExternalStore} from "react";
import {ArrowRight, Pause, Play} from "lucide-react";
import {BufferedReel} from "./BufferedReel";
import { checkDecoder } from "./clipBuffer";
import { folioName } from "./folioIdentity";
import { useLanguagePreview } from "./Entrance";
import type { Locale } from "./guidedShots";
import styles from "./Cinema.module.css";

const portrait = "(max-width:780px) and (orientation:portrait)";
const reduced = "(prefers-reduced-motion: reduce)";
function subscribe(notify:()=>void) {
  const lists=[matchMedia(portrait),matchMedia(reduced)];
  lists.forEach(list=>list.addEventListener("change",notify));
  return ()=>lists.forEach(list=>list.removeEventListener("change",notify));
}
function mode() {return matchMedia(reduced).matches ? "still" : matchMedia(portrait).matches ? "mobile" : "desktop";}
export function LanguageGate({choose}: {choose:(lang:Locale)=>void}) {
  const screen=useSyncExternalStore(subscribe,mode,()=>"still");
  useEffect(checkDecoder,[]);
  const [paused,setPaused]=useState(false);
  const {language,preview}=useLanguagePreview();
  const en=language==="en";
  const base="/portfolio/folio/chapters-75/"+(screen==="mobile"?"mobile/":"");
  return <main className={styles.gate} lang={en?"en":"zh-CN"}>
    <BufferedReel key={screen} src={base+"welcome.mp4"} poster={base+"welcome-start.webp"} end={base+"welcome-start.webp"} english={en} alt={en?"Machined wheel hub bearing":"精加工后的轮毂轴承"} play={screen!=="still"} suspended={paused} loop/>
    <div className={styles.gateCopy}><p>{en?"Manufacturing operations & independent software":"制造营运与独立开发"}</p>
      <h1 translate="no">{folioName[language]}</h1>
      <fieldset><legend>Choose your language / <span lang="zh-CN">选择语言</span></legend>
        <button type="button" lang="en" {...preview("en")} onClick={()=>choose("en")}>English <ArrowRight size={17}/></button>
        <button type="button" lang="zh-CN" {...preview("zh")} onClick={()=>choose("zh")}>中文 <ArrowRight size={17}/></button>
      </fieldset></div>
    {screen!=="still" && <button type="button" className={styles.ambient} onClick={()=>setPaused(p=>!p)} aria-label={paused?"Play / 播放":"Pause / 暂停"}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>}
  </main>;
}
