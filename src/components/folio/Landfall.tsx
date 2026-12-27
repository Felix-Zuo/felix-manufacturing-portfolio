"use client";

import { useEffect, useId, useRef, useState } from "react";
import { conserveData, movieURL } from "./clipBuffer";
import { FlightReel } from "./FlightReel";
import { AmbientReel } from "./AmbientReel";
import s from "./Landfall.module.css";

// This is a second observation of the fictional voyage. A manual selection
// on the chart remains intact if the reader goes back to check a report.
export function Landfall({en}:{en:boolean}) {
  const plate=useRef<HTMLElement>(null);
  const time=useRef<HTMLTimeElement>(null);
  const [active,setActive]=useState(false);
  const [near,setNear]=useState(false);
  const [pass,setPass]=useState<"far"|"standby"|"drop"|"hold">("far");
  const [horizon,setHorizon]=useState(false);
  const [primeWater,setPrimeWater]=useState(false);
  const [preroll,setPreroll]=useState(false);
  const title=useId();
  useEffect(()=>{
    const stage=plate.current!, reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const enter=()=>{
      if(reduced.matches || conserveData())setPass("hold");
    };
    const prime=new IntersectionObserver(([e])=>{
      setNear(e.isIntersecting);
      if(e.isIntersecting){
        setPass(prev=>prev==="far"?"standby":prev);
      }
    },{rootMargin:"90% 0px"});
    prime.observe(stage);enter();
    reduced.addEventListener("change",enter);
    return ()=>{prime.disconnect();reduced.removeEventListener("change",enter);};
  },[]);
  useEffect(()=>{
    if(pass!=="standby" || !active)return;
    const el=plate.current!.firstElementChild as HTMLElement;
    const promote=()=>{
      const p=el.style.getPropertyValue("--chapter-progress");
      if(!p || Number(p)>.003)setPass("drop");
    };
    promote();
    const watch=new MutationObserver(promote);
    watch.observe(el,{attributes:true,attributeFilter:["style"]});
    return ()=>watch.disconnect();
  },[active,pass]);
  useEffect(()=>{
    const element=plate.current!, stage=element.firstElementChild as HTMLElement, clock=time.current!;
    const observer=new IntersectionObserver(([entry])=>{
      const lit=entry.isIntersecting && entry.intersectionRatio>=.012;
      setActive(lit);
      if(!lit)setPass(last=>last==="drop"?"hold":last);
    },{rootMargin:"-66px 0px 0px",threshold:.012});
    observer.observe(element);
    let delivered=-1;
    const sync=()=>{
      const p=Number(stage.style.getPropertyValue("--chapter-progress")||1);
      const minute=480+Math.min(440,Math.max(0,Math.round((p-.075)*548)));
      if(delivered===minute)return;
      delivered=minute;
      clock.textContent=String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");
    };
    sync();
    const update=new MutationObserver(sync);
    update.observe(stage,{attributes:true,attributeFilter:["style"]});
    return ()=>{observer.disconnect();update.disconnect();};
  },[]);
  // Start the loop behind the last few frames of the moving camera. The
  // ship is steady here and the decoder can wake without freezing the waves.
  useEffect(()=>{
    if (!primeWater || pass!=="drop" || !horizon) return;
    const shot=plate.current?.querySelector<HTMLVideoElement>("[data-reel-state] video");
    if (!shot?.requestVideoFrameCallback) return;
    const inspect=(_:number,frame:VideoFrameCallbackMetadata)=>{
      if (shot.duration - frame.mediaTime < .152) setPreroll(true);
      else id=shot.requestVideoFrameCallback(inspect);
    };
    let id=shot.requestVideoFrameCallback(inspect);
    return ()=>shot.cancelVideoFrameCallback(id);
  },[primeWater,pass,horizon]);
  return <section id="landfall" ref={plate} className={s.coast} data-diving={(pass==="drop" || pass==="standby") && !horizon} data-plane="landfall" aria-labelledby={title}>
    <div className={s.hold} data-chapter-stop="" data-motion-stage="landfall" data-chapter-duration="2050" data-reading-static="">
      <figure className={s.harbour} data-landing={pass} data-artwork="" onCanPlayThroughCapture={event=>{
        const v=event.target;
        if (v instanceof HTMLVideoElement && !v.loop) setPrimeWater(true);
      }} onTimeUpdateCapture={event=>{
        const v=event.target;
        if (!(v instanceof HTMLVideoElement) || v.loop) return;
        // Let the fast move get ahead before requesting the sea loop. The
        // loop's first frame is the camera pose at the end of the descent.
        if (!primeWater && v.currentTime>.055 && v.buffered.length &&
            v.buffered.end(v.buffered.length-1)>=v.duration-.12) setPrimeWater(true);
        if(v.currentTime>1.07 && !horizon)setHorizon(true);
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/portfolio/folio/press/adrift.webp" alt="" loading="lazy" decoding="async" draggable="false" width="1920" height="1080"/>
        {(pass==="standby" || pass==="drop") && <FlightReel
          standby={pass==="standby"} poster="/portfolio/folio/press/passage.webp"
          src={movieURL("/portfolio/folio/at-rest-75/","drop")} english={en}
          onPhase={p=>{if(p!=="loading" && p!=="playing")setPass("hold");}}/>}
        <AmbientReel src="/portfolio/folio/at-rest-75/adrift.mp4" cue={active && (pass==="hold" || preroll)?"play":"prepare"}
          active={(pass==="hold" && (active || near)) || (active && primeWater)}/>
        <i data-joint=""/>
      </figure>
      <div className={s.delay} data-copy="">
        <p>{en?"18 June, UTC  /  Arrival delay":"6 月 18 日，UTC　/　抵港晚点"}</p>
        <strong>7<small>{en?"h":"小时"}</small>20<small>{en?"m":"分钟"}</small></strong>
      </div>
      <div className={s.verdict} data-copy="">
        <h2 id={title}>{en?<>The ship is in.<br/>The truck can wait.</>:"船到了，车先等等。"}</h2>
        <p>{en?"At 15:20 the agent confirmed arrival. The berth was still pending. I’d wait for the terminal to release the container, check the last free day and then book the truck. A holiday can take a day out of that window.":"15:20，船代确认抵港，泊位还没定。我会等码头确认可以提箱，核对免堆期的最后一天，再约车。赶上假期，能提箱的时间可能就少了一天。"}</p>
      </div>
      <div className={s.clock} data-extras="">
        <span>{en?"Scheduled":"预计抵港"}<time>08:00</time></span>
        <i aria-hidden="true"><b/></i>
        <span>{en?"Port arrival":"实际抵港"}<time ref={time}>15:20</time></span>
      </div>
    </div>
  </section>;
}