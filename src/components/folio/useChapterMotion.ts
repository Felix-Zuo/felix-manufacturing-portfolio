import {prepareSpread} from "./usePagePreparation";
import { resolveSection } from "./folioDestinations";
import { studioCamera } from "./StudioCamera";
import { needsLightComposition, recordMotionFrame } from "./motionPace";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { bindChapterInputs } from "./chapterInputs";
import { firstOf, indexFromLocation } from "./guidedShots";

type Stage = { el: HTMLElement; start: number; end: number; last: number };
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const markers = "[data-motion-stage]";
type Bookmark = {plane:HTMLElement; offset:number; bottom:boolean};
const durationOf = (stage: Stage) => Number(stage.el.dataset.chapterDuration) || 1200;

function initialTarget() {
  const hash=location.hash.slice(1);
  if (!hash || hash==="factory") return null;
  if(hash==="experience" && new URLSearchParams(location.search).has("shot")) {
    const position=indexFromLocation()-firstOf("experience")+1;
    const career=document.querySelector<HTMLElement>('[data-career="'+position+'"]');
    if(career)return career;
  }
  return resolveSection(hash);
}

export function useChapterMotion(ref: RefObject<HTMLElement | null>, enabled: boolean, guided: boolean) {
  const saved=useRef<Bookmark|null>(null);
  const history=useRef(new WeakSet<HTMLElement>());
  useLayoutEffect(() => {
    const page = ref.current;
    if (!page || !enabled) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let detach: (() => void) | undefined;
    function configure() {
      detach?.();
      detach = undefined;
      const resume=saved.current;
      saved.current=null;
      if (!preference.matches) {
        const unmount=mount(page!,guided,resume,history.current);
        detach=()=>{saved.current=unmount();};
      } else {
        const target=resume?.plane??initialTarget();
        target?.scrollIntoView({behavior:"instant"});
        detach=()=>{
          const plane=Array.from(page!.querySelectorAll<HTMLElement>("[data-plane],main section[id],footer[id]"))
            .filter(el=>el.getBoundingClientRect().top<=innerHeight*.35).at(-1);
          if(plane)saved.current={plane,offset:0,bottom:scrollY+innerHeight>=document.documentElement.scrollHeight-2};
        };
      }
    }
    configure();
    preference.addEventListener("change", configure);
    return () => { preference.removeEventListener("change", configure); detach?.(); };
  }, [ref, enabled, guided]);
}

function mount(page: HTMLElement, guided: boolean, resume: Bookmark|null, visited:WeakSet<HTMLElement>) {
  type Way = -1|1;
  type Spot = {y:number; offset:number; plane:HTMLElement; stage?:Stage};
  type Follower = {stage:Stage; start:number; end:number};
  type Departure = {plane:HTMLElement; elapsed:number};
  type Journey = {leaving:Departure|null; a:Spot;b:Spot;followers:Follower[];camera:ReturnType<typeof studioCamera>|null; dir:Way; cursor:number; last:number; speed:number; duration:number; anchor:number; overlap:number; reveal:boolean};
  const factory=page.querySelector<HTMLElement>("#factory")!;
  let stages:Stage[]=[], spots:Spot[]=[], mast=66;
  let journey:Journey|null=null;
  let showing:{stage:Stage;start:number;duration:number}|null=null;
  let arriving:HTMLElement|null=null;
  let frame=0,dirty=true,queued:Way|0=0;
  let limit=0, lastY=scrollY, viewportW=innerWidth, viewportH=innerHeight;
  const previous=page.querySelector<HTMLButtonElement>('[data-chapter-step="previous"]');
  const next=page.querySelector<HTMLButtonElement>('[data-chapter-step="next"]');
  const observed=new Set<Element>();
  const resize=new ResizeObserver(invalidate);
  // Bookmarks are relative to the scene, never to the document height. The
  // browser can clamp scrollY before ResizeObserver reports the new geometry.
  function bookmark(y:number): Bookmark|null {
    const spot=spots.findLast(s=>s.offset===0 && s.y<=y+3);
    if(!spot)return null;
    return {plane:spot.plane,offset:Math.max(0,y-spot.y),bottom:limit>0 && y>=limit-2};
  }
  function restore(mark:Bookmark){
    const base=spots.find(s=>s.plane===mark.plane);
    if(!base)return;
    const following=spots.find(s=>s.y>base.y && s.plane!==base.plane);
    const maxOffset=following?Math.max(0,following.y-base.y-(innerHeight-mast)):limit-base.y;
    const target=mark.bottom?limit:base.y+Math.min(maxOffset,mark.offset);
    if(Math.abs(scrollY-target)>.5) window.scrollTo({top:target,behavior:"instant"});
  }
  function measure(arrival?:Spot, languageChanged=false){
    if(journey) return;
    dirty=false;
    const y=scrollY,H=innerHeight;
    mast=page.querySelector<HTMLElement>(":scope > header")?.offsetHeight||66;
    const room=Math.max(180,H-mast);
    const bottom=Math.max(0,document.documentElement.scrollHeight-H);
    // On resize Chromium can restore an older, previously clamped pixel
    // coordinate. Use the last rendered position from the old viewport.
    const resized=viewportW!==innerWidth || viewportH!==H;
    const oldY=languageChanged || resized || (lastY>bottom && Math.abs(bottom-y)<3) ? lastY : y;
    const keep=arrival?{plane:arrival.plane,offset:arrival.offset,bottom:false}:
      spots.some(s=>Math.abs(s.y-oldY)<=3) ? bookmark(oldY) : null;
    viewportW=innerWidth;
    viewportH=H;
    limit=bottom;
    const old=new Map(stages.map(s=>[s.el,s.last]));
    spots=[{y:0,plane:factory,offset:0}];
    stages=Array.from(page.querySelectorAll<HTMLElement>(markers),el=>{
      const rect=el.getBoundingClientRect(),top=rect.top+y;
      const stage={el,start:top-.92*H,end:Math.min(bottom,el.dataset.motionRange==="traverse"?top+rect.height-.7*H:top-.19*H),last:old.get(el)??-1};
      if (el.hasAttribute("data-chapter-stop") && rect.height) {
        const plane=el.closest<HTMLElement>("[data-plane],section[id],footer[id]")||el;
        const box=plane.getBoundingClientRect();
        const landing=Math.round(Math.max(0,Math.min(bottom,box.top+y-mast)));
        if(guided) {stage.end=landing;stage.start=landing-room*.78;}
        spots.push({plane,y:landing,offset:0,stage});
        // Only real overflows need a second position. Keep content such as an
        // expanded accordion accessible without any empty half-page stops.
        const overflow=Math.max(0,Math.min(bottom-landing,Math.round(box.height-room)));
        const margin=innerWidth>820 ? Math.min(48,H*.06) : 29;
        if(overflow>margin) {
          const count=Math.ceil(overflow/(room*.84));
          for(let i=1;i<=count;i++){
            const offset=Math.round(overflow*i/count);
            spots.push({plane,y:landing+offset,offset});
          }
        }
      }
      stage.start=Math.min(stage.start,stage.end-1);
      return stage;
    });
    if(showing) {
      const stage=stages.find(s=>s.el===showing!.stage.el);
      if(stage) showing.stage=stage;else showing=null;
    }
    if(keep && (guided || resized || languageChanged || arrival))restore(keep);
    const current=new Set<Element>([page,...stages.map(s=>s.el),...spots.map(s=>s.plane)]);
    for(const node of observed) if(!current.has(node)){resize.unobserve(node);observed.delete(node);}
    for(const node of current) if(!observed.has(node)){resize.observe(node);observed.add(node);}
  }
  function invalidate(){dirty=true;request();}
  function request(){if(!frame) frame=requestAnimationFrame(draw);}
  function releaseLayer(){
    if(arriving)delete arriving.dataset.arriving;
    arriving=null;
  }
  function phase(value:string){
    if(page.dataset.chapterPhase!==value)page.dataset.chapterPhase=value;
    if(value==="rest")releaseLayer();
  }
  function paint(stage:Stage,p:number){
    const value=Math.round(clamp(p)*10000);
    if(stage.last===value)return;
    stage.last=value;
    stage.el.style.setProperty("--chapter-progress",String(value/10000));
  }
  function present(stage:Stage,elapsed:number,now:number){
    const duration=durationOf(stage);
    showing={stage,start:now-elapsed,duration};
    paint(stage,ease(elapsed/duration));phase("play");request();
  }
  function restPose(stage:Stage,y:number){
    if(visited.has(stage.el))return 1;
    const stop=stage.el.hasAttribute("data-chapter-stop");
    const distance=(stage.end-stage.start)*(guided && stop ? .62 : 1);
    return clamp((y-stage.start)/distance);
  }
  function sync(y:number) {
    lastY=y;
    for(const stage of stages) {
      if(showing?.stage===stage)continue;
      // If the scrollbar, a link or keyboard focus bypasses the camera, the
      // content must already be legible before it reaches the masthead.
      const p=restPose(stage,y);
      const atStop=guided && stage.el.hasAttribute("data-chapter-stop");
      if((atStop && Math.abs(y-stage.end)<4) || (!atStop && p===1 && y<stage.end+innerHeight*.65))
        visited.add(stage.el);
      paint(stage,p);
    }
    if(previous && previous.disabled!==(y<=2)) previous.disabled=y<=2;
    if(next && next.disabled!==(y>=limit-2)) next.disabled=y>=limit-2;
  }
  function cancel(){
    const active=journey;
    if(showing)visited.add(showing.stage.el);
    journey=null;showing=null;queued=0;
    active?.camera?.dispose();
    phase("rest");request();
  }
  function access(spot:Spot,on:boolean){
    if(spot.plane.hasAttribute("data-landed")!==on) spot.plane.toggleAttribute("data-landed",on);
  }
  function draw(now:number) {
    frame=0;
    if(dirty&&!journey)measure();
    const j=journey;
    if(j){
      if(!dirty&&Math.abs(scrollY-j.anchor)>5){cancel();sync(scrollY);return;}
      recordMotionFrame(now-j.last);
      const dt=Math.max(0,Math.min(54,now-j.last));
      j.last=now;
      j.cursor=clamp(j.cursor+j.dir*dt*j.speed/j.duration);
      const p=ease(j.cursor);
      if(j.camera){
        j.camera.draw(p);
        for(const {stage,start,end} of j.followers) {
          const k=ease(clamp((p-.1)/.88));
          paint(stage,start+(end-start)*k);
        }
        page.dispatchEvent(new CustomEvent("folio-camera",{detail:j.a.y+(j.b.y-j.a.y)*p}));
        access(j.a,p<.09);
        access(j.b,p>.91);
      }else{
        // Short movement inside an oversized spread only.
        window.scrollTo({top:j.a.y+(j.b.y-j.a.y)*p,behavior:"instant"});
        j.anchor=scrollY;
      }
      // The incoming exhibit and the camera share one clock through the join.
      // A second ease-in here used to stop the movement, then start it again.
      const incoming=j.b.stage;
      const overlap=j.overlap;
      if(incoming && overlap)paint(incoming,ease(clamp((overlap-(1-j.cursor)*j.duration)/durationOf(incoming))));
      if((j.dir===1?j.cursor:1-j.cursor)<1){request();return;}
      const arrival=j.dir===1?j.b:j.a;
      j.camera?.dispose();
      journey=null;
      if(dirty)measure(arrival);
      else if(j.dir===-1 && j.camera)window.scrollTo({top:arrival.y,behavior:"instant"});
      const returning=j.leaving?.plane===arrival.plane;
      const play=(returning || (j.dir===1 && j.reveal)) && spots.find(s=>s.plane===arrival.plane)?.stage;
      if(play){
        visited.add(play.el);
        present(play,returning ? j.leaving!.elapsed : overlap,now);
      }
      if(queued) {
        const dir=queued;queued=0;
        sync(scrollY);
        if(step(dir))return;
      }
    }
    const y=scrollY;
    if(showing) {
      const {stage,start,duration}=showing;
      if(Math.abs(y-stage.end)>Math.max(20,innerHeight*.43))showing=null;
      else{
        const t=clamp((now-start)/duration);
        paint(stage,ease(t));
        if(t>=1){visited.add(stage.el);showing=null;}else request();
      }
    }
    phase(showing?"play":"rest");
    sync(y);
  }
  function step(direction:Way):boolean {
    if(journey) {
      if(journey.dir!==direction) {
        journey.dir=direction;
        journey.speed=1.22;
        queued=0;
      }else{
        // Buffer one explicit follow-through, never the inertial wheel tail.
        queued=direction;
        journey.speed=1.32;
      }
      request();return true;
    }
    if(dirty)measure();
    const y=scrollY, tolerance=12;
    const dest=direction===1?spots.find(s=>s.y>y+tolerance):spots.findLast(s=>s.y<y-tolerance);
    if(!dest){
      const edge=direction===1?limit:0;
      if(Math.abs(edge-y)<1)return false;
      window.scrollTo({top:edge,behavior:"instant"});
      request();return true;
    }
    if (dest.stage && dest.stage.el.dataset.prepared !== "yes") prepareSpread(dest.stage.el);
    const source=direction===1?spots.findLast(s=>s.y<=y+tolerance):spots.find(s=>s.y>=y-tolerance);
    if(!source)return false;
    const start={...source,y,offset:source.offset+y-source.y};
    const a=direction===1?start:dest,b=direction===1?dest:start;
    const cross=a.plane!==b.plane;
    // The local animation never locks the next gesture. Its current pose is
    // retained during departure, so interrupted shots do not pop to the end.
    // A U-turn before arrival should return to the frame we left and
    // resume it, not flash the finished drawing or restart its first frame.
    const leaving=showing && source.stage?.el===showing.stage.el && cross
      ? {plane:source.plane,elapsed:Math.max(0,Math.min(showing.duration,performance.now()-showing.start))}
      : null;
    if(showing) visited.add(showing.stage.el);
    showing=null;queued=0;
    releaseLayer();
    const tag=b.plane.dataset.plane||b.plane.id;
    const duration= !cross ? Math.min(500,220+Math.abs(b.y-a.y)*.45):
      a.plane===factory?1170:tag==="hub-specimen"?1350:tag==="verification"?1380:tag==="shipping"?1210:
      tag==="landfall"?1260:tag==="simulation"?1250:tag==="revision"?1135:tag==="market-atlas"?1195:tag==="receipt"?985:tag==="trials"?980:
      b.plane.hasAttribute("data-exhibit")?(tag==="reader"?1050:930):
      tag==="management"?1160:tag==="erp"?1080:tag==="stocktake"?1090:tag==="contact"?1250:tag==="study"?1170:tag==="profile"?1190:tag==="experience"?1090:860;
    const reveal=cross && direction===1 && !!dest.stage && !visited.has(dest.stage.el);
    if(cross && !reveal && dest.stage) {
      visited.add(dest.stage.el);
      paint(dest.stage,1);
    }
    const overlap=reveal && dest.stage && tag!=="hub-specimen"
      ? dest.plane.hasAttribute("data-exhibit") ? Math.min(duration*.57,durationOf(dest.stage)*.27)
        :tag==="profile"||tag==="market-atlas"?Math.min(duration*.96,durationOf(dest.stage)*.7)
        :Math.min(duration*(tag==="shipping" ? .26 : .48),durationOf(dest.stage)*.2) : 0;
    if(reveal && dest.stage)paint(dest.stage,0);
    if(reveal && ["study","contact"].includes(tag)){
      // Retain the incoming surface through its local motion, then release
      // it. Dropping both composited planes on the same frame caused a hitch.
      arriving=dest.plane;
      arriving.dataset.arriving="";
    }
    phase("travel");
    if(cross) {
      page.toggleAttribute("data-light-camera",needsLightComposition());
      page.dispatchEvent(new Event("folio-travel"));
      window.scrollTo({top:b.y,behavior:"instant"});
    }
    // Nested labels, samples and evidence used to jump to their final
    // transforms on disposal. Carry them through the same camera timeline.
    const followers = !cross ? [] : stages.flatMap(stage=>{
      if (stage.el.hasAttribute("data-chapter-stop") || !b.plane.contains(stage.el))return [];
      const start=direction===1 ? Math.max(0,stage.last/10000) : restPose(stage,a.y);
      const end=restPose(stage,b.y);
      return start===end ? [] : [{stage,start,end}];
    });
    const camera=cross?studioCamera(page,a.plane,b.plane,mast,a.offset,b.offset):null;
    camera?.draw(direction===1?0:1);
    journey={leaving,a,b,camera,followers,dir:direction,cursor:direction===1?0:1,last:performance.now(),speed:1,duration,anchor:scrollY,overlap,reveal};
    request();return true;
  }
  function settleLink(){
    // Make the new page readable in the very snapshot the browser captures
    // for the navigation transition, before the next scroll event arrives.
    cancel();
    if(dirty)measure();
    sync(scrollY);
  }
  function drag(e:Event){
    const d=(e as CustomEvent<number>).detail;
    if(guided&&scrollY>5&&(d===1||d===-1))step(d);
  }
  function leaveFactory(e:Event){
    if(guided && scrollY<=5 && step(1))e.preventDefault();
  }
  function arrow(e:MouseEvent) {
    if(!guided||scrollY>5||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
      !(e.target instanceof Element)||!e.target.closest('#factory[data-stop="4"] a[href="#programs"]'))return;
    e.preventDefault();step(1);
  }
  const unbind=guided?bindChapterInputs(page,step,cancel):null;
  const changes=new MutationObserver(records=>{
    if(records.some(r=>r.target===page && r.attributeName==="lang")){
      // Switching to a shorter translation can clamp the old Y all the way
      // to the footer. Resolve the previous scene before that scroll fires.
      if(journey)invalidate();
      else {measure(undefined,true);sync(scrollY);}
      return;
    }
    const marker=(node:Node)=>node instanceof Element&&(node.matches(markers)||node.querySelector(markers));
    if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(marker)))invalidate();
  });
  changes.observe(page,{subtree:true,childList:true,attributes:true,attributeFilter:["lang"]});
  page.dataset.chaptersReady="";
  if(guided)page.dataset.chaptersGuided="";
  page.addEventListener("chapter-drag",drag);
  page.addEventListener("folio-jump",settleLink);
  page.addEventListener("click",arrow,true);
  window.addEventListener("folio-factory-continue",leaveFactory);
  window.addEventListener("scroll",request,{passive:true});
  window.addEventListener("resize",invalidate);
  // Apply the guided layout before following a deep link. The old layout
  // can differ by several viewports near the end of the document.
  measure();
  if(resume)restore(resume);
  else {
    const target=initialTarget();
    const landing=guided && target && spots.find(s=>s.stage && target.contains(s.plane));
    if(landing && landing.stage){
      window.scrollTo({top:landing.y,behavior:"instant"});
      visited.add(landing.stage.el);
      paint(landing.stage,1);
    } else if(target) {
      const top=target.getBoundingClientRect().top+scrollY-mast;
      window.scrollTo({top,behavior:"instant"});
    }
  }
  draw(performance.now());
  return ()=>{
    const mark=bookmark(scrollY);
    releaseLayer();
    journey?.camera?.dispose();unbind?.();resize.disconnect();changes.disconnect();
    page.removeEventListener("chapter-drag",drag);
    page.removeEventListener("folio-jump",settleLink);
    page.removeEventListener("click",arrow,true);
    window.removeEventListener("folio-factory-continue",leaveFactory);
    window.removeEventListener("scroll",request);
    window.removeEventListener("resize",invalidate);
    page.removeAttribute("data-light-camera");
    cancelAnimationFrame(frame);
    delete page.dataset.chaptersReady;delete page.dataset.chaptersGuided;delete page.dataset.chapterPhase;
    for(const stage of stages)stage.el.style.removeProperty("--chapter-progress");
    return mark;
  };
}
