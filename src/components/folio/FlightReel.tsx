"use client";

import {useEffect, useLayoutEffect, useRef, useState} from "react";
import type {ReelPhase} from "./BufferedReel";
import {conserveData, lighterNextTime, playbackSource} from "./clipBuffer";
import styles from "./FlightReel.module.css";

type Props = {
  src: string;
  poster: string;
  english: boolean;
  standby?: boolean;
  paused?: boolean;
  onPhase: (phase: ReelPhase) => void;
};

function limitedDelivery() {
  // Measure only bytes transferred by this page. Ignore cache hits, tiny
  // requests and server processing time. Never change a reel mid-shot.
  const samples=(performance.getEntriesByType("resource") as PerformanceResourceTiming[])
    .filter(r=>r.name.startsWith(location.origin+"/") && r.transferSize>96000 &&
        r.responseEnd-r.responseStart>=3 && !r.name.endsWith(".mp4"))
    .slice(-6).map(r=>r.transferSize*.008/(r.responseEnd-r.responseStart)).sort((a,b)=>a-b);
  return samples.length>1 && samples[Math.floor(samples.length/2)]<21;
}

// The factory clips are fast-start H.264. A native video can decode byte ranges,
// keep its first frame primed and retain the same decoder across a camera join.
export function FlightReel({src,poster,english,standby=false,paused=false,onPhase}: Props) {
  const player=useRef<HTMLVideoElement>(null);
  const meter=useRef<HTMLProgressElement>(null);
  const callback=useRef(onPhase);
  const [source]=useState(src);
  const [phase,setPhase]=useState<ReelPhase>("loading");
  const [waiting,setWaiting]=useState(false);
  const [delayed,setDelayed]=useState(false);
  const [selected,setSelected]=useState(false);
  const started=useRef(false);
  const retried=useRef(false);
  const completed=useRef(false);
  const stalled=useRef(0);
  const active=useRef(false);

  useLayoutEffect(()=>{callback.current=onPhase;},[onPhase]);

  useLayoutEffect(()=>{
    const video=player.current!;
    // Retain the exact decoded pose on promotion. In particular, a reverse
    // seek must not paint the destination still for one or two frames.
    if(!standby && video.readyState>=2 && !video.seeking)video.dataset.primed="";
  },[standby]);

  useEffect(()=>{
    const video=player.current!;
    let closed=false;
    void playbackSource(source).then(file=>{
      if(closed)return;
      const net=(navigator as Navigator & {connection?:{downlink?:number;effectiveType?:string}}).connection;
      const narrow=conserveData() || (net?.downlink??100)<7 || /(^|-)2g|3g/.test(net?.effectiveType??"") || limitedDelivery();
      video.src=narrow && !file.includes("/mobile/") ? file.replace(/\/([^/]+\.mp4)$/,"/mobile/$1") : file;
      setSelected(true);
    });
    return ()=>{
      closed=true;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  },[source]);

  useEffect(()=>{
    const video=player.current!;
    if(standby||paused||!selected||completed.current) {
      video.pause();
      return;
    }
    active.current=true;
    let disposed=false;
    let timer=0,paint=0,lastTime=video.currentTime;
    let rebuffering=0,lastData=performance.now(),highWater=-1;
    const loaded=()=>{
      const edge=video.buffered.length?video.buffered.end(video.buffered.length-1):0;
      if(edge>highWater){highWater=edge;lastData=performance.now();}
    };
    const reserve=()=>{
      for(let i=0;i<video.buffered.length;i++) {
        if(video.buffered.start(i)<=video.currentTime+.03 && video.buffered.end(i)>=video.currentTime)
          return video.buffered.end(i)-video.currentTime;
      }
      return 0;
    };
    const finish=(p:ReelPhase)=>{
      if(disposed || completed.current) return;
      completed.current=true;
      window.clearInterval(timer);
      callback.current(p);
    };
    const reveal=()=>{
      if(disposed || completed.current || video.readyState<2)return;
      video.dataset.primed="";
      if(!started.current) {
        started.current=true;
        setPhase("playing");
        callback.current("playing");
      }
      setWaiting(false);
      setDelayed(false);
    };
    const playing=()=>{
      if(video.requestVideoFrameCallback && !started.current) {
        if(paint)video.cancelVideoFrameCallback(paint);
        paint=video.requestVideoFrameCallback(reveal);
      } else reveal();
    };
    const finishLeg=()=>{
      const q=video.getVideoPlaybackQuality?.();
      if(q && video.playbackRate<=1.01 && q.totalVideoFrames>90 && q.droppedVideoFrames/q.totalVideoFrames>.05)lighterNextTime();
      finish("ended");
    };
    let retry=0;
    const failed=()=>{
      if(disposed || completed.current || retry)return;
      // A connection reset during the very first range request can arrive as
      // both an error event and a rejected play(). Coalesce them into one
      // retry before the first frame only. Never replay a visible shot.
      if(started.current || retried.current || video.currentTime>.001){
        finish("error");
        return;
      }
      retried.current=true;
      retry=window.setTimeout(()=>{
        retry=0;
        if(disposed || completed.current || started.current)return;
        const url=video.getAttribute("src");
        if(!url){finish("error");return;}
        const light=url.includes("/mobile/")?url:url.replace(/\/([^/]+\.mp4)$/,"/mobile/$1");
        video.src=light;
        video.load();
        sync();
      },320);
    };
    const sync=()=>{
      if(document.hidden || document.querySelector("dialog[open]")) {video.pause();return;}
      rebuffering=0;
      if(video.error){failed();return;}
      if(video.ended){finishLeg();return;}
      stalled.current=performance.now();
      void video.play().catch((e:DOMException)=>{
        if(disposed || document.hidden || e.name==="AbortError")return;
        if(e.name==="NotAllowedError")finish("blocked");
        else failed();
      });
    };
    const waitForLead=()=>{
      // Let tiny decoder hiccups pass. If the network runs dry, build a
      // short lead once instead of alternating one frame and another stall.
      if(!started.current || video.paused || video.seeking || reserve()>.1 ||
         video.duration-video.currentTime<.18 || document.hidden || completed.current)return;
      rebuffering=performance.now();
    };
    const update=()=>{
      if(disposed||document.hidden||completed.current||document.querySelector("dialog[open]"))return;
      if(video.currentTime>lastTime+.002 || video.currentTime<lastTime) {
        lastTime=video.currentTime;
        stalled.current=performance.now();
        reveal();
      }
      const delay=performance.now()-stalled.current;
      if(rebuffering) {
        if(!video.paused && delay>300 && reserve()<.18)video.pause();
        if(video.paused && (reserve()>=Math.min(.9,video.duration-video.currentTime-.03)
            || (performance.now()-rebuffering>1450 && reserve()>.18))) {
          rebuffering=0;
          void video.play().catch(()=>{});
        } else if(!video.paused && delay<160)rebuffering=0;
      }
      if(delay>400){
        setWaiting(true);
        if(delay>1250)setDelayed(true);
        const gauge=meter.current;
        if(gauge && video.duration>0 && video.buffered.length) {
          gauge.value=Math.min(1,video.buffered.end(video.buffered.length-1)/video.duration);
        }
      }
      // A cold edge and the initial range request can take several seconds.
      // Don't throw away a moving transfer just because no frame is visible yet.
      // Skip remains available long before the unattended fallback.
      const idle=started.current?9200:14200;
      if(delay>26000 || (delay>idle && performance.now()-lastData>7800)){
        lighterNextTime();
        finish("error");
      }
    };
    video.addEventListener("progress",loaded);
    video.addEventListener("waiting",waitForLead);
    video.addEventListener("playing",playing);
    video.addEventListener("ended",finishLeg);
    video.addEventListener("error",failed);
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("folio-overlay",sync);
    if(!started.current) callback.current("loading");
    timer=window.setInterval(update,220);
    sync();
    return ()=>{
      active.current=false;
      disposed=true;
      clearInterval(timer);
      clearTimeout(retry);
      if(paint)video.cancelVideoFrameCallback(paint);
      video.removeEventListener("progress",loaded);
      video.removeEventListener("waiting",waitForLead);
      video.removeEventListener("playing",playing);
      video.removeEventListener("ended",finishLeg);
      video.removeEventListener("error",failed);
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("folio-overlay",sync);
      video.pause();
    };
  },[standby,paused,selected]);
  return <div className={styles.reel} data-reel-state={phase} data-media-file={source.split("/").at(-1)}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={poster} alt="" fetchPriority={standby?"low":"high"} draggable={false}/>
    <video ref={player} muted playsInline disablePictureInPicture preload="auto" tabIndex={-1} aria-hidden="true" />
    {!standby && !paused && waiting && <div className={styles.status} role="status">
      <progress max={1} ref={meter} aria-label={english?"Video buffer":"视频缓冲"}/>
      {delayed && <button type="button" onClick={()=>{
        if(!completed.current && active.current){completed.current=true;callback.current("ended");}
      }}>{english?"Skip this shot":"跳过这一镜"}</button>}
    </div>}
  </div>;
}
