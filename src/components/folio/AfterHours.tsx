"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Monogram } from "./Monogram";
import { ArrowUp, ArrowUpRight, Pause, Play } from "lucide-react";
import { profileV2 } from "@/data/portfolio-v2";
import type { Locale } from "./guidedShots";
import { folioName, workStatus } from "./folioIdentity";
import s from "./AfterHours.module.css";

const recording="/portfolio/folio/after-hours/side-a.mp3";

function Player({lang}:{lang:Locale}){
  const en=lang==="en";
  const audio=useRef<HTMLAudioElement>(null);
  const label=useRef<HTMLDivElement>(null);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState(false);
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    const player=audio.current!;
    const pause=()=>{if(document.hidden)player.pause();};
    const section=player.closest("footer")!;
    // Adjacent camera stops share an edge. IntersectionObserver can still
    // report isIntersecting on a zero-height contact rectangle.
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.06 && !player.paused)player.pause();
    },{threshold:[.06]});
    observer.observe(section);
    document.addEventListener("visibilitychange",pause);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",pause);
      player.pause();
    };
  },[]);
  useEffect(()=>{
    // Changing animation-duration would also change the print's angle
    // mid-turn. Only accelerate the current revolution.
    for(const spin of label.current?.getAnimations()??[])spin.updatePlaybackRate(playing?10:1);
  },[playing]);
  async function toggle(){
    const player=audio.current!;
    if(!player.paused){player.pause();return;}
    setError(false);
    if(player.ended)player.currentTime=0;
    try {await player.play();} catch (error) {if(!document.hidden && !(error instanceof DOMException && error.name==="AbortError"))setError(true);}
  }

  const plinth=<Image className={s.plinth} src="/portfolio/folio/press/turntable.webp" alt="" unoptimized width={1680} height={1456}/>;
  return <div className={s.deck} data-playing={playing} data-turntable="">
    <div className={s.base} aria-hidden>{plinth}</div>
    <div className={s.wheel} data-vinyl="" aria-hidden="true">
      {plinth}
      <div ref={label} className={s.label}>
        <Monogram className={s.signature}/>
        <small>{en?"SIDE A":"A 面"}</small>
      </div>
    </div>
    <div className={s.tonearm} aria-hidden="true" style={{rotate:playing?(-progress*15.1)+"deg":undefined}}>
      <Image src="/portfolio/folio/press/arm.webp" alt="" width={1680} height={1456} unoptimized/>
    </div>
    <button type="button" className={s.play} onClick={toggle} aria-pressed={playing}>
      <svg viewBox="0 0 40 40" fill="none" width="42" height="42" aria-hidden>
        <circle cx="20" cy="20" r="18" stroke="currentColor" opacity=".52"/>
        <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2" transform="rotate(-90 20 20)"
          strokeDasharray="1" pathLength="1" strokeDashoffset={1-progress}/>
      </svg>
      {playing?<Pause size={15}/>:<Play size={15}/>}
      <span>{playing?(en?"Pause":"暂停"):(en?"Play a few seconds":"听一小段")}</span>
    </button>
    <audio ref={audio} src={recording} preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onEnded={()=>setPlaying(false)} onTimeUpdate={e=>{
        const {duration,currentTime}=e.currentTarget;
        if(duration>0)setProgress(Math.min(1,currentTime/duration));
      }}/>
    {error && <a href={recording}>{en?"Open the audio file":"打开音频文件"}</a>}
  </div>;
}

export function AfterHours({lang}:{lang:Locale}){
  const en=lang==="en";
  return <footer id="contact" className={s.outro} aria-labelledby="signature" data-reading-static=""
    data-motion-stage="contact-card" data-chapter-stop="" data-chapter-duration="2300">
    <span id="offhours" className={s.bookmark} aria-hidden/>
    <div className={s.scene}>
      <Player lang={lang}/>
      <div className={s.signed} data-signature="">
        <div className={s.available}><i/>{workStatus[lang]}</div>
        <h2 id="signature" translate="no">{folioName[lang]}</h2>
        <p className={s.role}>{en?"Manufacturing operations & project management":"制造运营 · 工厂项目管理"}</p>
        <div className={s.contacts}>
          <a href={"mailto:"+profileV2.email}>{profileV2.email}<ArrowUpRight size={21}/></a>
          <a href={profileV2.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={19}/></a>
        </div>
        <p className={s.personal}>
          {en?"I like a clear desk, a record playing and a book in another language. Sometimes I look up a word, spot something I could fix in Fly View and spend the evening coding. By bedtime I’m still on the same page."
            :"我喜欢把桌子收拾干净，放张唱片，读几页外文书。有时查个词，顺手给飞阅改个小功能。一抬头，该睡了，书还停在那一页。"}
        </p>
      </div>
    </div>
    <a href="#factory" className={s.return} data-home=""><ArrowUp size={16}/>{en?"Back to the factory":"回到工厂"}</a>
  </footer>;
}
