"use client";

import {useEffect, useLayoutEffect, useRef, useState} from "react";
import type {ReelPhase} from "./BufferedReel";
import {conserveData, lighterNextTime, playbackSource, readClip} from "./clipBuffer";
import styles from "./FlightReel.module.css";

type Props = {
  src: string;
  poster: string;
  english: boolean;
  standby?: boolean;
  paused?: boolean;
  onPhase: (phase: ReelPhase) => void;
  /** Protect this shot first, then allow one more camera to warm up. */
  onLead?: () => void;
};

// The meter reflects bytes received or, for native media, buffered time.
// Keep transfer events out of the React tree and out of the camera clock.
function indicate(gauge: HTMLProgressElement | null, value?: number) {
  if(!gauge || value===undefined || !Number.isFinite(value))return;
  const p=Math.max(0,Math.min(1,value));
  gauge.value=p;
  const holder=gauge.parentElement;
  if(!holder?.hasAttribute("data-dial"))return;
  const digits=Math.floor(p*100).toString().padStart(2,"0");
  if(holder.dataset.reading!==digits)holder.dataset.reading=digits;
  holder.style.setProperty("--fill",String(p));
}

// The factory clips are fast-start H.264. A native video can decode byte ranges,
// keep its first frame primed and retain the same decoder across a camera join.
export function FlightReel({src,poster,english,standby=false,paused=false,onPhase,onLead}: Props) {
  const player=useRef<HTMLVideoElement>(null);
  const meter=useRef<HTMLProgressElement>(null);
  const callback=useRef(onPhase);
  const next=useRef(onLead);
  const [source]=useState(src);
  const [phase,setPhase]=useState<ReelPhase>("loading");
  const [waiting,setWaiting]=useState(false);
  const [delayed,setDelayed]=useState(false);
  const [selected,setSelected]=useState(false);
  const started=useRef(false);
  const fetchStarted=useRef(0);
  const fraction=useRef<number|undefined>(undefined);
  const retried=useRef(false);
  const completed=useRef(false);
  const stalled=useRef(0);
  const active=useRef(false);

  useLayoutEffect(()=>{callback.current=onPhase;next.current=onLead;},[onPhase,onLead]);

  useLayoutEffect(()=>{
    const video=player.current!;
    // Retain the exact decoded pose on promotion. In particular, a reverse
    // seek must not paint the destination still for one or two frames.
    if(!standby && video.readyState>=2 && !video.seeking)video.dataset.primed="";
  },[standby]);

  useEffect(()=>{
    const video=player.current!;
    const transfer=new AbortController();
    let local="";
    void playbackSource(source).then(async file=>{
      if(transfer.signal.aborted)return;
      const url=file+"?v=17";
      video.dataset.reelSrc=url;
      fetchStarted.current=performance.now();
      video.dataset.requestedAt=String(Math.round(fetchStarted.current));
      // A browser can report "enough data" and suspend a native range
      // after only 620 ms of the opening. At 4 Mbps this repeatedly ran
      // dry inside the splines. Cache the compact camera reels in full
      // (0.76–2.51 MiB); keep native range requests for the large masters.
      if(next.current && file.includes("/mobile/") && !conserveData()) {
        try {
          const bytes=await readClip(url,transfer.signal,({loaded,total})=>{
            fraction.current=total>0?Math.min(1,loaded/total):undefined;
            indicate(meter.current,fraction.current);
          });
          if(transfer.signal.aborted)return;
          local=URL.createObjectURL(bytes);
        } catch {
          if(transfer.signal.aborted)return;
          // A client that blocks XHR may still allow native media requests.
        }
      }
      video.src=local || url;
      setSelected(true);
    });
    return ()=>{
      transfer.abort();
      video.pause();
      video.removeAttribute("src");
      video.load();
      if(local)URL.revokeObjectURL(local);
    };
  },[source]);

  useEffect(()=>{
    if(selected || standby || paused || completed.current)return;
    active.current=true;
    callback.current("loading");
    const show=window.setTimeout(()=>setWaiting(true),400);
    const skip=window.setTimeout(()=>setDelayed(true),1250);
    const expire=window.setTimeout(()=>{
      if(!completed.current && !document.hidden){
        completed.current=true;
        callback.current("error");
      }
    },26000);
    return ()=>{
      active.current=false;
      clearTimeout(show);
      clearTimeout(skip);
      clearTimeout(expire);
    };
  },[selected,standby,paused]);
  useLayoutEffect(()=>{
    if(waiting)indicate(meter.current,fraction.current);
  },[waiting,standby,paused]);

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
    let signalled=false,requested=0;
    const reserve=()=>{
      for(let i=0;i<video.buffered.length;i++) {
        if(video.buffered.start(i)<=video.currentTime+.03 && video.buffered.end(i)>=video.currentTime)
          return video.buffered.end(i)-video.currentTime;
      }
      return 0;
    };
    const cue=()=>{
      if(signalled || !next.current || !started.current || completed.current || disposed)return;
      const left=video.duration-video.currentTime;
      if(!Number.isFinite(left) || (left>.22 && reserve()<left-.035))return;
      signalled=true;
      next.current();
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
        cue();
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
        const url=video.dataset.reelSrc || video.getAttribute("src");
        if(!url){finish("error");return;}
        const light=url.includes("/mobile/")?url:url.replace(/\/([^/]+\.mp4(?:\?[^/]*)?)$/,"/mobile/$1");
        fetchStarted.current=performance.now();
        video.src=light;
        video.load();
        sync();
      },320);
    };
    // HAVE_FUTURE_DATA can mean only two decoded frames. On an empty
    // cache that was enough to start, stall, resume and stall again at
    // the first machine. For these short shots wait for a contiguous lead
    // *before* play. A warm reel or a reverse seek is still immediate.
    const ready=()=>{
      if(!next.current || started.current || video.currentTime>.02 || video.src.startsWith("blob:"))return true;
      const elapsed=(performance.now()-requested)/1000;
      // Some mobile browsers suspend loading until play() is requested.
      if(elapsed>.24 && video.networkState!==video.NETWORK_LOADING)return true;
      const left=video.duration-video.currentTime;
      if(!Number.isFinite(left) || video.readyState<2)return false;
      if(!video.buffered.length && video.readyState===video.HAVE_ENOUGH_DATA)return true;
      const ahead=reserve();
      if(ahead>=left-.035)return true;
      if(ahead<.45)return false;
      // Include the standby time: a second of material fetched over three
      // seconds is a slow transfer even if it appeared before the click.
      const rate=ahead/Math.max(.08,(performance.now()-fetchStarted.current)/1000);
      if(video.readyState===video.HAVE_ENOUGH_DATA && ahead>=.72 && rate>=1.08)return true;
      return ahead>=Math.min(left-.035,Math.max(.95,left*(1-rate/1.32)+.26));
    };
    const begin=()=>{
      if(!requested || disposed || completed.current || retry || document.hidden ||
          document.querySelector("dialog[open]") || !ready())return;
      requested=0;
      stalled.current=performance.now();
      void video.play().catch((e:DOMException)=>{
        if(disposed || document.hidden || e.name==="AbortError")return;
        if(e.name==="NotAllowedError")finish("blocked");
        else failed();
      });
    };
    const loaded=()=>{
      const edge=video.buffered.length?video.buffered.end(video.buffered.length-1):0;
      if(edge>highWater){highWater=edge;lastData=performance.now();}
      if(requested)begin();
      cue();
    };
    const sync=()=>{
      requested=0;
      if(document.hidden || document.querySelector("dialog[open]")) {video.pause();return;}
      rebuffering=0;
      if(video.error){failed();return;}
      if(video.ended){finishLeg();return;}
      stalled.current=requested=performance.now();
      begin();
    };
    const waitForLead=()=>{
      // Let tiny decoder hiccups pass. If the network runs dry, build a
      // short lead once instead of alternating one frame and another stall.
      if(!started.current || video.paused || video.seeking || reserve()>.22 ||
         video.duration-video.currentTime<.18 || document.hidden || completed.current || video.hasAttribute("data-coasting"))return;
      rebuffering=performance.now();
      if(next.current)video.pause();
    };
    const update=()=>{
      if(disposed||document.hidden||completed.current||document.querySelector("dialog[open]"))return;
      if(requested)begin();
      if(!signalled)cue();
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
          indicate(gauge,video.buffered.end(video.buffered.length-1)/video.duration);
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
    const cues=["progress","canplay","canplaythrough","suspend"];
    for(const event of cues)video.addEventListener(event,loaded);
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
      for(const event of cues)video.removeEventListener(event,loaded);
      video.removeEventListener("waiting",waitForLead);
      video.removeEventListener("playing",playing);
      video.removeEventListener("ended",finishLeg);
      video.removeEventListener("error",failed);
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("folio-overlay",sync);
      video.pause();
    };
  },[standby,paused,selected]);
  const entrance=source.includes("/entry-75/");
  return <div className={styles.reel} data-opening={entrance || undefined} data-gathering={waiting && !standby && phase==="loading" || undefined} data-reel-state={phase} data-media-file={source.split("/").at(-1)}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={poster} alt="" fetchPriority={standby?"low":"high"} draggable={false}/>
    <video ref={player} muted playsInline disablePictureInPicture preload="auto" tabIndex={-1} aria-hidden="true" />
    {!standby && !paused && waiting && <div className={styles.status} role="status" data-dial={entrance && phase==="loading" || undefined}>
      {entrance && phase==="loading" && <>
        <span className={styles.caption}>{english?"Gen 3 wheel hub unit":"第三代轮毂轴承单元"}</span>
        <span className={styles.scale} aria-hidden="true"/>
      </>}
      <progress max={1} ref={meter} aria-label={english?"Video buffer":"视频缓冲"}/>
      {delayed && <button type="button" onClick={()=>{
        if(!completed.current && active.current){completed.current=true;callback.current("ended");}
      }}>{english?"Skip this shot":"跳过这一镜"}</button>}
    </div>}
  </div>;
}
