"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Locale } from "./guidedShots";
import styles from "./MarketAtlas.module.css";

// Capital markers are reference points for local time, not customer locations.
const markets = [
  { code: "US", en: "United States", zh: "美国", city: { en: "Washington, D.C.", zh: "华盛顿" },
    zone: "America/New_York", x: 332, y: 127 },
  { code: "BR", en: "Brazil", zh: "巴西", city: { en: "Brasília", zh: "巴西利亚" },
    zone: "America/Sao_Paulo", x: 391, y: 322 },
  { code: "DE", en: "Germany", zh: "德国", city: { en: "Berlin", zh: "柏林" },
    zone: "Europe/Berlin", x: 550, y: 86 },
  { code: "IT", en: "Italy", zh: "意大利", city: { en: "Rome", zh: "罗马" },
    zone: "Europe/Rome", x: 550, y: 117 },
  { code: "IN", en: "India", zh: "印度", city: { en: "New Delhi", zh: "新德里" },
    zone: "Asia/Kolkata", x: 719, y: 161 },
] as const;

type Reading={hh:number;mm:number;time:string;day:string};
function useCapitalTimes() {
  const [times,setTimes] = useState<Reading[]>([]);
  useEffect(()=>{
    const clocks=[...markets.map(m=>m.zone),"Asia/Manila"].map(timeZone=>new Intl.DateTimeFormat("en-GB",{
      timeZone,day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"
    }));
    let timer:number;
    function tick(){
      window.clearTimeout(timer);
      if(document.hidden)return;
      const now=new Date();
      setTimes(clocks.map(clock=>{
        const parts=Object.fromEntries(clock.formatToParts(now).map(p=>[p.type,p.value]));
        return {hh:+parts.hour,mm:+parts.minute,time:parts.hour+":"+parts.minute,day:parts.day};
      }));
      timer=window.setTimeout(tick,60012-now.valueOf()%60000);
    }
    tick();
    document.addEventListener("visibilitychange",tick);
    return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",tick);};
  },[]);
  return times;
}

const artwork="/portfolio/folio/press/";
function Dial({index,reading}:{index:number;reading?:Reading}){
  const dial=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const sec=dial.current!.querySelector<HTMLElement>("[data-hand=second]")!;
    const pref=matchMedia("(prefers-reduced-motion: reduce)");
    let spin:Animation|undefined,visible=false;
    function sync(){
      spin?.cancel();
      if(!visible||document.hidden||pref.matches)return;
      spin=sec.animate([{rotate:"0deg"},{rotate:"360deg"}],{iterations:Infinity,duration:60000});
      spin.currentTime=Date.now()%60000;
    }
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:0});
    io.observe(sec);
    document.addEventListener("visibilitychange",sync);
    pref.addEventListener("change",sync);
    return ()=>{
      spin?.cancel();io.disconnect();
      pref.removeEventListener("change",sync);
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  useEffect(()=>{
    if(!reading)return;
    const {hh,mm}=reading;
    const hands=dial.current!.querySelectorAll<HTMLElement>("[data-hand]");
    // Approach a time zone via the shorter arc, including at midnight.
    const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    [30*(hh%12)+mm/2,6*mm].forEach((end,i)=>{
      const el=hands[i];
      const from=parseFloat(el.style.rotate);
      const angle=Number.isFinite(from)?end+360*Math.round((from-end)/360):end;
      el.style.transition=Number.isFinite(from)&&!reduce?"rotate .72s cubic-bezier(.19,.77,.19,1)":"none";
      el.style.rotate=angle+"deg";
    });
  },[reading]);

  return <div className={styles.clock} ref={dial} aria-hidden="true">
    <Image unoptimized src={artwork+"dial.webp"} alt="" width={1740} height={1740} draggable={false}/>
    <svg viewBox="0 0 416 416" className={styles.points} fill="none">
      {markets.map((m,i)=><g key={m.code} data-active={i===index}
        transform={"translate("+(208+(m.x-520)*.262)+" "+(208+(m.y-245)*.262)+")"}>
        <circle r="7.3" strokeWidth="1.35"/>
        <circle r="2.69" strokeWidth=".84"/>
      </g>)}
    </svg>
    {["hour","minute","second"].map(name=>
      <span key={name} className={styles.hand} data-hand={name}>
        <Image unoptimized src={artwork+"hand-"+name+".webp"} alt="" width={108} height={1740} draggable={false}/>
      </span>
    )}
    <i/>
  </div>;
}

export function MarketAtlas({lang}:{lang:Locale}){
  const id=useId();
  const [selected,setSelected]=useState(0);
  const times=useCapitalTimes();
  const en=lang==="en";
  const local=times[markets.length];
  const remote=times[selected];
  return <section className={styles.atlas} data-motion-stage="market-atlas" data-reading-static=""
    aria-labelledby={id} data-chapter-stop="" data-chapter-duration="1430">
    <div className={styles.register} data-copy="">
      <h3 id={id}>{en?"Across time zones":"跨时区交付"}</h3>
      <p>{en?"I work in the Philippines. When I hear “by Friday,” I ask one question. Leaving our dock or arriving at theirs?":"我在菲律宾跟海外客户对接。客户说周五要货，我得先问清楚，是周五从我们厂里发出，还是周五就要送到他们厂里。"}</p>
      <div className={styles.legend}>
        <span>{en?"Customer markets":"客户市场"}</span>
        <span>{en?"Manila":"马尼拉"} <time>{local?.time??"––:––"}</time></span>
      </div>
      {markets.map((m,i)=>{
        const time=times[i];
        const shift=time&&local&&time.day!==local.day;
        const earlier=shift&&time.hh>local.hh;
        return <button className={styles.row} key={m.code}
          onPointerEnter={e=>{if(e.pointerType==="mouse")setSelected(i);}}
          onFocus={()=>setSelected(i)} onClick={()=>setSelected(i)}
          aria-pressed={i===selected} type="button" style={{"--order":i} as CSSProperties}>
          <span aria-hidden="true">{m.code}</span>
          <strong>{m[lang]}</strong>
          <span>{m.city[lang]}</span>
          <time>{shift&&<small>{earlier?(en?"Yesterday":"昨天"):(en?"Tomorrow":"明天")}</small>}{time?.time??"––:––"}</time>
        </button>;
      })}
    </div>
    <div className={styles.plot} aria-hidden="true" data-timepiece="">
      <Dial index={selected} reading={remote}/>
      <div className={styles.city}>{markets[selected].city[lang]} <time>{remote?.time??"––:––"}</time></div>
    </div>
  </section>;
}
