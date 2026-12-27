"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AmbientReel } from "./AmbientReel";
import styles from "./CaseInserts.module.css";

const press="/portfolio/folio/press/";
type Props={english:boolean};

// The same physical seal can be followed from the diagram to the order
// and to the packing tray. Nothing on this page is a customer drawing.
export function Revision({english:en}:Props) {
  const title=useId();
  const log=en?[
    ["Engineering", "I check with R&D whether the two versions are interchangeable."],
    ["Quality", "We check what needs testing and whether the customer needs to approve new samples."],
    ["Production", "I confirm the first lot to use the new seal, then track the decision on old stock and work in progress."],
  ]:[
    ["研发", "先确认两版油封能不能互换，哪些型号会受影响。"],
    ["质量", "和质量工程师核对要补做哪些验证，是否需要重新送样给客户。"],
    ["生产", "确定从哪一批换用新版，再把库里的旧料和线上的在制品逐一查清，跟进处理结果。"],
  ];
  return <div className={styles.revision} data-plane="revision" id="revision" aria-labelledby={title} role="region">
    <div className={styles.page} data-chapter-stop="" data-motion-stage="revision" data-chapter-duration="1680" data-reading-static="">
      <div className={styles.question} data-copy="">
        <div className={styles.issue}>{en?"Engineering change · Example":"工程变更示例"} <span>A <ArrowUpRight size={17} strokeWidth={1.65}/> B</span></div>
        <h3 id={title}>{en?<>A new seal.<br/>What about the old stock?</>:<>换了油封，<br/>旧料怎么办？</>}</h3>
      </div>
      <figure className={styles.drawing} data-revision-drawing="">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={press+"assembly.webp"} alt={en?"Exploded view of the hub with its outer seal highlighted":"轮毂总成分解图，标红处为外油封"} width="1740" height="890" loading="lazy" draggable="false"/>
        <svg viewBox="0 0 870 445" fill="none" aria-hidden="true">
          <path className={styles.axis} d="M0 222.5H870" strokeDasharray="26 4 4 4"/>
          <g className={styles.cloud} transform="translate(895 -3) scale(-1 1)">
            <path pathLength="1" d="M307 89C254 50 224 170 230 238S252 347 291 351S343 260 338 188S318 93 292 91C274 89 251 126 244 155"/>
            <path pathLength="1" d="M325 127Q378 34 467 39M327 111L324 129L341 119"/>
          </g>
        </svg>
        <span className={styles.annotation}>{en?"Outer seal":"外油封"}</span>
      </figure>
      <dl className={styles.log} data-vanish="">{log.map(([team,note])=><div key={team}><dt>{team}</dt><dd>{note}</dd></div>)}</dl>
    </div>
  </div>;
}

export function Receipt({english:en,short}:{english:boolean;short:boolean}) {
  const title=useId();
  return <section className={styles.receipt} data-plane="receipt" id="receipt" data-late={short} aria-labelledby={title}>
    <div className={styles.balance} data-motion-stage="receipt" data-chapter-stop="" data-chapter-duration="1740" data-reading-static="">
      <figure className={styles.pack} data-pack="" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={press+"trays.webp"} alt="" loading="lazy" width="1640" height="1480" draggable="false"/>
      </figure>
      <div className={styles.sum} data-copy="">
        <p className={styles.date}>{en?"Material plan":"物料计划"}　/　{short?(en?"18 Apr · Late":"4 月 18 日到货"):(en?"15 Apr · On time":"4 月 15 日到货")}</p>
        <h2 id={title}>{short?(en?<>Why order <em>50</em><br/>when we need 48?</>:<>缺 48 件，<br/>为什么买 <em>50</em>？</>):(en?<>No need for<br/>an extra order.</>:<>提前到货，<br/>不用补单。</>)}</h2>
        <p>{short?(en?"Seals come in packs of 25. If the supplier can get two packs here before assembly on the 16th, the line has what it needs. I still have to confirm that date before placing the order.":"油封每盒 25 件。订两盒，装完还剩两件。下单前我得先问供应商，这两盒能不能赶在 16 日装配前送到。"):(en?"With all 64 seals arriving on the 15th, the line has enough for the 16th. I can leave those two packs with the supplier.":"64 件在 15 日到齐，16 日就可以照常装配。原来打算补的两盒可以省下了。")}</p>
        <div className={styles.arithmetic} data-sum="">
          <span>{short?"80 + 2 × 25 − 128":"80 + 64 − 128"}</span>
          <strong>= {short?"2":"16"} <small>{en?"left over":"件结余"}</small></strong>
        </div>
        <p className={styles.pin}>{en?"Sample calculation, including eight spare seals.":"模拟订单，128 件中已包含 8 件备用油封。"}</p>
      </div>
    </div>
  </section>;
}

export function Trials({english:en}:Props){
  const lab=useRef<HTMLDivElement>(null);
  const [active,setActive]=useState(false);
  useEffect(()=>{
    const io=new IntersectionObserver(([entry])=>setActive(entry.intersectionRatio>.025),
      {threshold:[0,.03],rootMargin:"-66px 0px 0px"});
    if(lab.current)io.observe(lab.current);
    return ()=>io.disconnect();
  },[]);
  const title=useId();
  const evidence=en?[
    ["≈ 90%","less scrap during trial machining and setup"],
    ["¥20,000","estimated savings per routine changeover"],
  ]:[
    ["约 90%","试加工和调试期间的报废量降幅"],
    ["约 2 万元","每次常规换型的估算节省额"],
  ];
  return <section className={styles.trials} id="trials" data-plane="trials" aria-labelledby={title}>
    <div className={styles.trial} data-motion-stage="trials" data-chapter-stop="" data-chapter-duration="1750" data-reading-static="">
      <div ref={lab} className={styles.lab} data-lab="" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={press+"indicator.webp"} alt="" loading="lazy" draggable="false" width="1920" height="1080"/>
        <AmbientReel active={active} cue="play" src="/portfolio/folio/at-rest-75/indicator.mp4"/>
      </div>
      <div className={styles.run} data-copy="">
        <p>{en?"Trial production":"试产调试"}</p>
        <h2 id={title}>{en?"From three days to one":"从三天缩到一天"}</h2>
        <p>{en?"On one program, the engineers and I used machine data to work out where the line would fall behind. We tried adjustments in the model first. That cut a typical round of analysis and setup from about three days to one.":"有一次试产，我和工程师把每台设备的参数带进整线仿真。先找出量产时最容易积料的工序，试过几组方案，再上机验证。团队做完一轮分析和调试，原来要三天左右，后来一天就够了。"}</p>
      </div>
      <dl className={styles.results} data-vanish="">{evidence.map(([value,what])=><div key={value}><dt>{what}</dt><dd>{value}</dd></div>)}</dl>
      <p className={styles.scope} data-vanish="">{en?"The estimate covers inner and outer rings, auxiliary parts, consumables and labor time.":"估算范围包括内外圈、辅件、耗材和节省的工时。"}</p>
      <a href={"/case-studies/trial-production-takt-simulation-changeover-improvement?lang="+(en?"en":"zh")} className={styles.story} data-vanish="">{en?"Trial notes":"试产记录"} <ArrowDownRight size={16}/></a>
    </div>
  </section>;
}
