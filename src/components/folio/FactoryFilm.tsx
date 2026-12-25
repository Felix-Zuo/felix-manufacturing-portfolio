"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { AmbientReel } from "./AmbientReel";
import { Entrance, entranceBase } from "./Entrance";
import type { ReelPhase } from "./BufferedReel";
import { FlightReel } from "./FlightReel";
import { conserveData, movieURL } from "./clipBuffer";
import { useFactoryGestures } from "./useFactoryGestures";
import { projectPath } from "./projectCatalog";
import { primeOrbit } from "./hubFrames";
import { recordMotionFrame } from "./motionPace";
import { folioName, workStatus } from "./folioIdentity";
import styles from "./FactoryFilm.module.css";

const media = "/portfolio/folio/factory-film-75/";
const ambient = "/portfolio/folio/at-rest-75/";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const still = (index: number) => media + "stop-" + index + ".webp";
const stations = [
  { id: "floor", en: "Factory floor", zh: "车间全景" },
  { id: "takt", en: "Line simulation", zh: "节拍仿真" },
  { id: "handover", en: "Production notice", zh: "生产通知单" },
  { id: "erp", en: "Factory ERP", zh: "工厂 ERP" },
  { id: "studio", en: "Independent work", zh: "独立作品" },
] as const;
export function stationPoster(id?:string) {
  const index=stations.findIndex(station=>station.id===id);
  return index>0 ? still(index) : undefined;
}
const stationCopy = [
  ["I manage customer bearing programs at a plant in the Philippines and build software for the shop floor.", "我在菲律宾的轴承厂跟进客户项目，也为现场同事开发软件。"],
  ["I built a simulator to test cycle times and see where parts pile up or machines wait.", "我做了节拍仿真器，调整工序用时，就能看到哪一站积料、哪一台机床在等料。"],
  ["My tool fills in the order number, quantity and due date on each production notice. A colleague checks it before release.", "我做的制单工具按排程填写订单号、数量和交期，发布前由负责人复核。"],
  ["My ERP calculates material demand from the production plan, then checks stock and incoming deliveries for shortages.", "我做的 ERP 根据排产算用料需求，再核对库存和预计到货，列出缺料。"],
  ["I built Fly View for bilingual technical reading and a pocket guide for studying manufacturing data offline.", "我做了飞阅，用来双语阅读技术资料，也做了离线学习制造数据的手机工具。"],
] as const;
// The four physical surfaces are measured on each 1920 × 1080 camera plate.
// The SVG uses the same cover crop as the footage, including in portrait.
const surfaces = [
  "",
  "653,347 1470,354 1454,867 661,786",
  "1146,374 1547,366 1729,791 1221,804",
  "522,311 1252,271 1238,662 546,757",
  "590,353 1125,311 1117,600 607,671",
];
const exhibits=["","takt-simulator","","erp","six-sigma-study"];
// Short registration marks follow the real perspective of each monitor.
const corners=surfaces.map(points=>{
  if(!points)return "";
  const p=points.split(" ").map(pair=>pair.split(",").map(Number));
  return p.map(([x,y],i)=>{
    const towards=(j:number)=>{
      const dx=p[j][0]-x,dy=p[j][1]-y,unit=32/Math.hypot(dx,dy);
      return (x+dx*unit).toFixed(1)+","+(y+dy*unit).toFixed(1);
    };
    return "M"+towards((i+3)%4)+" L"+x+","+y+" "+towards((i+1)%4);
  }).join(" ");
});
type Move = { from: number; to: number; destination: number; file: string };

function subscribeStation(callback: () => void) {
  window.addEventListener("folio-station", callback);
  window.addEventListener("popstate", callback);
  return () => { window.removeEventListener("folio-station", callback); window.removeEventListener("popstate", callback); };
}
// The server sends the same entrance plate to everyone. Read local preferences
// and the bookmark after hydration, before requesting any moving image.
function arrivalAllowed() {
  return !conserveData() && !reduced() && !location.hash && !new URLSearchParams(location.search).has("exhibit");
}
function subscribeArrival(notify: () => void) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const network = (navigator as Navigator & {connection?: EventTarget}).connection;
  window.addEventListener("hashchange",notify);
  window.addEventListener("popstate",notify);
  motion.addEventListener("change",notify);
  network?.addEventListener("change",notify);
  return () => {
    window.removeEventListener("hashchange",notify);
    window.removeEventListener("popstate",notify);
    motion.removeEventListener("change",notify);
    network?.removeEventListener("change",notify);
  };
}
function readStation() {
  const id = new URLSearchParams(location.search).get("station");
  return Math.max(0, stations.findIndex(station => station.id === id));
}
export function selectFilmStation(index: number) {
  const url = new URL(window.location.href);
  if (index) url.searchParams.set("station", stations[index].id);
  else url.searchParams.delete("station");
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event("folio-station"));
}
type Props = {
  lang: "en" | "zh" | null;
  choose: (lang: "en" | "zh") => void;
  onProject: (index: number) => void;
};
function leg(from: number, destination: number): Move {
  const forward = destination > from;
  return {
    from, to: from + (forward ? 1 : -1), destination,
    file: (forward ? "move-" + from : "back-" + (from - 1)) + ".mp4",
  };
}

function continuation(current: Move) {
  if (current.destination !== current.to && current.destination < stations.length)
    return leg(current.to, current.destination);
  const onward = current.to + Math.sign(current.to - current.from);
  return leg(current.to, stations[onward] ? onward : current.from);
}

// The keyed reel is promoted in place. Keeping the source stable also lets the
// decoder quality probe change its recommendation without restarting a shot.
function CameraReel({ move, standby, english, paused, onPhase }: {
  move: Move; standby: boolean; english: boolean; paused: boolean;
  onPhase: (file: string, phase: ReelPhase) => void;
}) {
  const [src] = useState(() => movieURL(media, move.file.replace(".mp4", "")));
  return <div className={styles.playback} inert={standby} aria-hidden={standby}
    data-travel={standby ? "standby" : "active"} style={standby ? { visibility:"hidden" } : undefined}>
    <FlightReel src={src} poster={still(move.from)} english={english}
      standby={standby} paused={paused} onPhase={phase=>onPhase(move.file,phase)} />
  </div>;
}

function useCameraDrive(stage: RefObject<HTMLElement | null>, drive: RefObject<{speed:number; target:number}>, moving: boolean, file: string | undefined) {
  useEffect(() => {
    if (!moving) return;
    const video = stage.current?.querySelector<HTMLVideoElement>('[data-travel="active"] video,[data-arrival] video');
    if (!video) return;
    const marker = stage.current?.querySelector<HTMLElement>("[data-travel-progress]");
    let frame = 0, previous = performance.now();
    const coast = (now: number) => {
      if (!video.paused) {
        recordMotionFrame(now-previous);
        const dt = Math.min(66, Math.max(0,now-previous));
        const {speed,target} = drive.current;
        const smooth = speed + (target - speed) * (1 - Math.exp(-dt / (speed < target ? 165 : 295)));
        drive.current.speed = Math.abs(smooth - target) < .004 ? target : smooth;
        // Avoid flooding a hardware decoder with tiny playback-rate changes.
        const rate = Math.round(drive.current.speed * 16) / 16;
        if (video.playbackRate !== rate) video.playbackRate = rate;
        if (marker && video.duration) marker.style.transform = "scaleX(" + video.currentTime / video.duration + ")";
      }
      previous = now;
      frame = requestAnimationFrame(coast);
    };
    frame = requestAnimationFrame(coast);
    return () => cancelAnimationFrame(frame);
  }, [stage,drive,moving,file]);
}

export function FactoryFilm({ lang, choose, onProject }: Props) {
  const station = useSyncExternalStore(subscribeStation, readStation, () => 0);
  const canIntroduce = useSyncExternalStore(subscribeArrival,arrivalAllowed,() => true);
  const english = lang !== "zh";
  const stage = useRef<HTMLElement>(null);
  const active = useRef<Move | null>(null);
  const [motion, setMotion] = useState<Move | null>(null);
  const [heading, setHeading] = useState(1);
  const [paused, setPaused] = useState(false);
  const pausedMove = useRef(false);
  const [inView, setInView] = useState(false);
  const [ambientOn, setAmbientOn] = useState(true);
  const [arrivalDone, setArrivalDone] = useState(false);
  const [playingFile, setPlayingFile] = useState("");
  const [inside, setInside] = useState(false);
  const arriving = useRef(false);
  const requestedStop = useRef<number | null>(null);
  const [prefersStill, setPrefersStill] = useState(false);
  const first = station === 0;
  const last = station === stations.length - 1;
  const allowArrival = first && canIntroduce && !arrivalDone && !motion && !prefersStill && ambientOn;
  const showArrival = allowArrival && !!lang;
  const warming = !lang && allowArrival && inView;
  const drive = useRef({speed:1,target:1});
  useCameraDrive(stage, drive, showArrival || (!!motion && !paused), motion?.file);

  const run = useCallback((next: Move | null) => {
    active.current = next;
    setPlayingFile("");
    setMotion(next);
    pausedMove.current = false;
    setPaused(false);
    if (!next) drive.current = { speed:1, target:1 };
    else {
      drive.current.target = next.to === next.destination ? 1 : 1.16;
      setHeading(Math.sign(next.to - next.from));
    }
  }, [drive]);
  const stop = useCallback(() => {
    const current = active.current;
    if (!current) {
      if (arriving.current) {
        arriving.current = false;
        requestedStop.current = null;
        setArrivalDone(true);
        drive.current = { speed:1, target:1 };
      }
      return;
    }
    run(null);
    selectFilmStation(current.to);
  }, [run,drive]);
  // Only keep the next requested station. More pulses can accelerate the
  // current shot but never build up an unattended tour of the whole page.
  const steer = useCallback((current: Move, destination: number) => {
    if (destination < 0 || destination > stations.length) return;
    if (destination !== current.destination) {
      const next = {...current, destination};
      active.current = next;
      setMotion(next);
    }
    drive.current.target = destination === current.to ? 1 : Math.min(1.38,Math.max(1.24,drive.current.target + .08));
    if (pausedMove.current) { pausedMove.current = false; setPaused(false); }
  },[drive]);
  const go = useCallback((to: number) => {
    const from = readStation();
    if (to < 0 || to >= stations.length) return;
    if (active.current) { steer(active.current, to); return; }
    if (arriving.current && arrivalAllowed()) {
      requestedStop.current = to === from ? null : to;
      drive.current.target = to === from ? 1 : 1.22;
      return;
    }
    if (from === to) return;
    setArrivalDone(true);
    if (reduced()) { selectFilmStation(to); return; }
    run(leg(from, to));
  }, [run,steer,drive]);
  const step = useCallback((direction: -1 | 1) => {
    const current = active.current;
    if (current && pausedMove.current) {
      if (Math.sign(current.to - current.from) === direction) stop();
      else run(null);
      return;
    }
    if (current) {
      const onward = current.to + direction;
      const destination = direction === Math.sign(current.to - current.from) &&
        (current.destination - onward) * direction > 0 ? current.destination : onward;
      steer(current,destination);
      return;
    }
    if (direction === -1 && arriving.current && requestedStop.current !== null) { go(0); return; }
    go(readStation() + direction);
  }, [go,run,stop,steer]);
  const push = useCallback((direction: -1 | 1) => {
    const current = active.current;
    if (current && !pausedMove.current && direction === Math.sign(current.to - current.from))
      drive.current.target = Math.max(drive.current.target,1.12);
  }, [drive]);
  const canStep = useCallback((direction: -1 | 1) => {
    const choice = readStation() + direction;
    return !!active.current || (arriving.current && requestedStop.current !== null) || (choice >= 0 && choice < stations.length);
  }, []);
  useFactoryGestures(stage, !!lang, canStep, step, stop, push);

  const arrivalPhase = useCallback((phase: ReelPhase) => {
    arriving.current = phase === "playing" || phase === "loading";
    if (phase !== "ended" && phase !== "blocked" && phase !== "error") return;
    setArrivalDone(true);
    const target = requestedStop.current;
    requestedStop.current = null;
    if (target !== null && readStation() === 0) go(target);
    else drive.current = { speed:1,target:1 };
  }, [go,drive]);
  const phaseChanged = useCallback((file: string, phase: ReelPhase) => {
    const current = active.current;
    if (!current || current.file !== file) return;
    if (phase === "playing") setPlayingFile(file);
    if (phase === "blocked" || phase === "error") { stop(); return; }
    if (phase !== "ended") return;
    const leave = current.to === stations.length - 1 && current.destination === stations.length;
    run(leave || current.to === current.destination ? null : leg(current.to, current.destination));
    selectFilmStation(current.to);
    if (leave) requestAnimationFrame(() => {
      if (active.current || !stage.current?.isConnected || window.scrollY > 5 || readStation() !== stations.length-1) return;
      if (window.dispatchEvent(new Event("folio-factory-continue",{cancelable:true})))
        location.hash = "programs";
    });
  }, [run,stop]);

  useEffect(() => {
    const node = stage.current!;
    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting && entry.intersectionRatio >= .12;
      setInView(visible);
      if (!visible) {
        arriving.current = false;
        requestedStop.current = null;
        setArrivalDone(true);
        stop();
      }
    }, { rootMargin: "-66px 0px 0px", threshold: [0,.12] });
    observer.observe(node);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      setPrefersStill(preference.matches);
      if (preference.matches) {
        arriving.current = false;
        requestedStop.current = null;
        setArrivalDone(true);
        stop();
      }
    }
    update();
    preference.addEventListener("change", update);
    return () => { observer.disconnect(); preference.removeEventListener("change", update); };
  }, [stop]);

  // The monitor at the final desk is where the next shot begins. Warm the
  // orbit there, without competing with the entrance movie on a cold visit.
  useEffect(()=>{
    if(last && lang && inView && !motion && !prefersStill)primeOrbit();
  },[last,lang,inView,motion,prefersStill]);

  const next = station + heading;
  // Prioritize the opening clip on a cold visit. Start priming the next shot
  // after the camera reaches the shop instead of competing for bandwidth.
  const standby = lang && (!allowArrival || inside) && inView && !prefersStill && !reduced() && !conserveData()
    ? motion ? (motion.file===playingFile || motion.destination!==motion.to ? continuation(motion) : null)
      : leg(station, stations[next] ? next : station-heading)
    : null;
  useEffect(() => {
    if (!motion || paused || (motion.destination - motion.to) * (motion.to - motion.from) >= 0) return;
    const live = stage.current?.querySelector<HTMLVideoElement>('[data-travel="active"] video');
    const mirror = stage.current?.querySelector<HTMLVideoElement>('[data-travel="standby"] video');
    if (!live || !mirror) return;
    // Each reverse file uses exactly the forward frame sequence backwards.
    // Keep the original frame visible until the other decoder is ready.
    let held = false;
    const exchange = () => {
      if (active.current !== motion || pausedMove.current || mirror.seeking) return;
      held = false;
      run(leg(motion.to, motion.destination));
      selectFilmStation(motion.to);
    };
    const align = () => {
      if (active.current !== motion || pausedMove.current || live.ended || mirror.error) return;
      live.pause();
      held = true;
      const opposite = Math.max(0,mirror.duration - 1 / 75 - live.currentTime);
      if (Math.abs(mirror.currentTime - opposite) < 1 / 75) exchange();
      else { mirror.addEventListener("seeked",exchange,{once:true}); mirror.currentTime = opposite; }
    };
    function resume() {
      if (!held) return;
      held = false;
      if (active.current?.file === motion?.file && !pausedMove.current && !document.hidden)
        void live?.play().catch(() => {});
    }
    mirror.addEventListener("error", resume);
    if (mirror.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) align();
    else mirror.addEventListener("loadeddata",align,{once:true});
    return () => {
      mirror.removeEventListener("error",resume);
      mirror.removeEventListener("loadeddata",align);
      mirror.removeEventListener("seeked",exchange);
      resume();
    };
  }, [motion,paused,run]);

  const current = stations[station];
  const projectUrl = ["#erp", "#work", "/cinematic-lab/folio/notice?lang=" + (lang ?? "en") + "&station=handover", "#erp", "#practice"][station];
  const screen=exhibits[station];
  const projectLabel = [
    ["View projects", "看项目"], ["Explore the simulator", "查看节拍仿真"], ["Open the notice workbench", "打开制单工作台"],
    ["Explore the factory ERP", "查看工厂 ERP"], ["Explore independent work", "查看独立作品"],
  ][station][english ? 0 : 1];
  const onSurface = () => { if (station === 1) onProject(0); };
  const ambience = station === 0 ? "intro-0" : station === 1 ? "move-0" : null;
  const approach = allowArrival && !inside;
  function enter(language: "en" | "zh") {
    const start = arrivalAllowed() && first && !arrivalDone;
    arriving.current = start;
    choose(language);
  }
  const atRest = !allowArrival && !motion && !!ambience;
  const toggleMotion = () => {
    if (motion) { pausedMove.current = !paused; setPaused(!paused); return; }
    arriving.current = false;
    requestedStop.current = null;
    setArrivalDone(true);
    setAmbientOn(value => !value);
  };

  return (
    <section id="factory" ref={stage} className={styles.stage} data-stop={station} data-moving={!!motion}
      data-passage={lang && approach || undefined} data-welcome={!lang} aria-label={!lang?"Felix Z":english ? "Inside the bearing plant" : "轮毂轴承车间"}>
      <div className={styles.frame}>
        {lang && stations.map((s, i) => (i===station || (motion ? i===motion.to : i===station+heading && !allowArrival)) &&
          /* eslint-disable-next-line @next/next/no-img-element */
          <img key={s.id} className={i === station ? styles.visible : undefined} src={still(i)}
            width="1920" height="1080" alt="" draggable={false} loading={inView?"eager":"lazy"} fetchPriority={i === station ? "high" : "low"} />)}
        {(showArrival || warming) && <div className={styles.playback} style={warming?{visibility:"hidden"}:undefined} data-arrival="" onTimeUpdateCapture={e=>{
          if (approach && e.target instanceof HTMLVideoElement && e.target.currentTime >= 1.91) setInside(true);
        }}>
          <FlightReel src={movieURL(entranceBase,"intro-0")} poster={entranceBase+"cover.webp"}
            standby={!lang} english={english} onPhase={arrivalPhase}/>
        </div>}
        {lang && atRest && <AmbientReel src={ambient + ambience + ".mp4"} active={ambientOn && inView && !prefersStill} />}
        {[motion,standby].map((move,i) => move && <CameraReel key={move.file} move={move}
          standby={i===1} english={english} paused={paused} onPhase={phaseChanged} />)}
        {lang && station > 0 && !motion && <svg className={styles.hotspots} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
          <a href={screen?projectPath(screen,lang):projectUrl} data-surface="" data-project-room={screen||undefined}
            aria-haspopup={screen?"dialog":undefined}
            aria-label={screen ? (english ? "Try "+current.en : "交互演示 · "+current.zh) : projectLabel}>
            <polygon points={surfaces[station]} vectorEffect="non-scaling-stroke"/>
            <path d={corners[station]} vectorEffect="non-scaling-stroke" fill="none" pointerEvents="none"/>
          </a>
        </svg>}
      </div>
      {!lang ? <Entrance onChoose={enter}/> : <>
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.copy} inert={!!motion}>
        {first ? <h1 className={styles.name} translate="no" lang={english ? "en" : "zh-CN"}>{folioName[lang ?? "en"]}</h1> :
          <h2 className={styles.chapter}>{english ? current.en : current.zh}</h2>}
        <p>{stationCopy[station][english ? 0 : 1]}</p>
        <div className={styles.actions}>
          {first ? <a href="#contact" className={styles.secondary}>{workStatus[lang]} <ArrowDownRight size={16}/></a>
            : <a href={projectUrl} onClick={onSurface} className={styles.secondary}>{projectLabel} <ArrowDownRight size={16}/></a>}
        </div>
      </div>
      {lang && <div className={styles.transport}>
        <div className={styles.bar}>
          <div className={styles.hint} aria-live="polite">
            {motion ? (english ? stations[motion.to].en : stations[motion.to].zh)
              : last ? (english ? "Scroll down for projects" : "继续下滑看项目")
              : <><span className={styles.mouseHint}>{english ? "Scroll to explore" : "下滑逛车间"}</span>
                <span className={styles.touchHint}>{english ? "Swipe up to explore" : "上滑逛车间"}</span></>}
          </div>
          {!prefersStill && (motion || ambience) && <div className={styles.filmActions}>
            <button type="button" className={styles.ambientButton} onClick={toggleMotion}
              aria-label={(motion ? paused : !ambientOn) ? (english ? "Resume motion" : "继续动态效果") : (english ? "Pause motion" : "暂停动态效果")}>
              {(motion ? paused : !ambientOn) ? <Play size={14}/> : <Pause size={14}/>}
            </button>
          </div>}
        </div>
        <div className={styles.rail}>
          <nav aria-label={english ? "Factory locations" : "车间里的项目"} className={styles.track}>
            {stations.map((s, i) => <button key={s.id} type="button" aria-current={station === i ? "step" : undefined}
              onClick={() => go(i)}><span className={styles.rule}>
                {motion?.to === i && <span aria-hidden="true" data-travel-progress=""
                  style={{display:"block",height:3,background:"#f6ceaa",transform:"scaleX(0)",transformOrigin:motion.from<i?"left":"right"}}/>}
              </span><span>{english ? s.en : s.zh}</span></button>)}
          </nav>
          <div className={styles.controls}>
            <button type="button" disabled={first && !motion} aria-label={english ? "Previous shot" : "上一镜"} onClick={() => step(-1)}>
              <ArrowLeft size={18}/></button>
            {last && !motion ? <a href="#programs" aria-label={english ? "Continue to projects" : "继续看项目"}>
              <ArrowDown size={18}/></a> : <button type="button" aria-label={english ? "Next shot" : "下一镜"}
                onClick={() => step(1)}><ArrowRight size={18}/></button>}
          </div>
        </div>
      </div>}
      </>}
    </section>
  );
}
