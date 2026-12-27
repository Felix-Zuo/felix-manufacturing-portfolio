// Forward and reverse reels share the same 75 Hz frame indices. Decode the
// opposite pose during a short deceleration, while the old reel stays visible.
// If its range is late, continue forward. Never leave an abandoned seek paused.
export function cameraTurn(live:HTMLVideoElement, mirror:HTMLVideoElement,
    current:()=>boolean, resumable:()=>boolean, exchange:(rate:number)=>void) {
  let frame=0,timer=0,coasting=false,positioned=false,braked=false,complete=false;
  const floor=.375;
  const release=()=>{
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    delete live.dataset.coasting;
    if(coasting && resumable() && !document.hidden && !document.querySelector("dialog[open]")) {
      live.playbackRate=1;
      if(live.paused && !live.ended)void live.play().catch(()=>{});
    }
    coasting=false;
  };
  function transfer(){
    if(!positioned || !braked || !coasting || !current() || complete || mirror.seeking)return;
    complete=true;
    coasting=false;
    clearTimeout(timer);
    delete live.dataset.coasting;
    mirror.playbackRate=floor;
    exchange(floor);
  }
  function ready(){positioned=true;transfer();}
  function pair(){
    if(!current() || complete || mirror.error || live.ended || live.paused ||
       !Number.isFinite(mirror.duration) || !Number.isFinite(live.duration))return;
    const speed=live.playbackRate;
    const remaining=live.duration-live.currentTime;
    if(remaining<.105*speed)return;
    const start=performance.now(),duration=91;
    const stop=live.currentTime+duration*.0005*(speed+floor);
    const opposite=Math.max(0,mirror.duration-1/75-stop);
    coasting=true;
    live.dataset.coasting="";
    const brake=(now:number)=>{
      if (!coasting || !current() || complete || live.ended)return;
      const t=Math.max(0,Math.min(1,(now-start)/duration));
      const rate=Math.round(16*(speed+(floor-speed)*t))/16;
      if(live.playbackRate!==rate)live.playbackRate=rate;
      if(t<1){frame=requestAnimationFrame(brake);return;}
      live.pause();
      braked=true;
      transfer();
    };
    timer=window.setTimeout(release,295);
    if(Math.abs(mirror.currentTime-opposite)<1/75)positioned=true;
    else {
      mirror.addEventListener("seeked",ready,{once:true});
      mirror.currentTime=opposite;
    }
    frame=requestAnimationFrame(brake);
  }
  mirror.addEventListener("error",release);
  if(mirror.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA)pair();
  else mirror.addEventListener("loadeddata",pair,{once:true});
  return ()=>{
    mirror.removeEventListener("error",release);
    mirror.removeEventListener("loadeddata",pair);
    mirror.removeEventListener("seeked",ready);
    release();
  };
}