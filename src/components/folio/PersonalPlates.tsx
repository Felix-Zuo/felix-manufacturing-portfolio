import Image from "next/image";
import { useEffect,useRef,type CSSProperties } from "react";
import {nearbyChip} from "./LeadFrame";
import s from "./PersonalPlates.module.css";

type Props={en:boolean};
const delay=(index:number)=>({"--i":index} as CSSProperties);

// The four planes come from one orthographic camera. Their spans are
// the crop rectangles used by production/atelier/typecase.py.
const layers=[
  [s.housing,"case",7,58,86,42],
  [s.board,"pcb",10,26,80,40],
  [s.bolts,"studs",11,2,78,41],
  [s.chip,"chip",36,5,28,18]
] as const;

export function Assembly({en}:Props) {
  const stack=useRef<HTMLDivElement>(null);
  useEffect(()=>nearbyChip(stack.current!),[]);
  return <div className={s.exploded} role="img" aria-label={en?
    "P-100, assembled with a milled housing and four screws. The S-200 board carries IC-1.":
    "P-100 成品由金属底壳、四颗螺钉和 S-200 组件组成。芯片 IC-1 装在组件的电路板上。"}>
    <div ref={stack} data-chip-stack="" className={s.stack}>
      <svg className={s.axes} viewBox="0 0 1000 938" fill="none" aria-hidden>
        <path d="M156 230V720M326 114V609M674 346V841M844 231V725" stroke="currentColor" strokeDasharray="3 6" strokeWidth="1.55"/>
      </svg>
      {layers.map(([style,id,left,top,width,height])=>
        <div className={style} key={id}>
          <Image unoptimized data-chip={id==="chip"?"":undefined} src={"/portfolio/folio/press/p100-"+id+".webp"} alt=""
            width={Math.ceil(15.52*width)} height={Math.ceil(14.56*height)}
            style={{left:left+"%",top:top+"%",width:width+"%",height:height+"%"}}/>
          {id==="chip"&&<i data-joint=""/>}
        </div>)}
    </div>
    <svg className={s.keys} viewBox="0 0 1000 938" fill="none" aria-hidden>
      <path d="M597 128 687 68H875M767 399 906 298H990M297 776 131 853H12" stroke="currentColor" strokeWidth="1.5"/>
      <g fill="currentColor">
        <circle cx="597" cy="128" r="4"/><circle cx="767" cy="399" r="4"/><circle cx="297" cy="776" r="4"/>
        <text x="690" y="53">IC-1</text>
        <text x="690" y="106">{en?"Chip":"芯片"}</text>
        <text textAnchor="end" x="990" y="285">S-200</text>
        <text textAnchor="end" x="990" y="336">{en?"Assembly":"组件"}</text>
        <text x="12" y="837">P-100</text>
        <text x="12" y="892">{en?"Product":"成品"}</text>
      </g>
    </svg>
  </div>;
}

const states=[
  ["Claim only","只收到完成回复","No test log","没有测试记录","—",71],
  ["Three failures","连续三次失败","Tests failed","测试未通过","pytest × 3",81],
  ["Verified change","这次改动测过了","Test passed","测试通过","K1 → E1",7]
] as const;

export function Check({en}:Props){
  return <div className={s.monitor}>
    <div className={s.heading}>
      {en?"What the logs show":"同一句回复，对照三份日志"}
      <span>{en?"Risk score · Public examples":"风险分 · 公开样例"}</span>
    </div>
    <div className={s.cases} data-scan="">
      {states.map(([label,zh,log,logZh,trace,value],i)=>
        <div key={label} className={s.test} style={delay(i)}>
          <div className={s.result}><strong>{value}</strong><small>{en?"Risk":"风险分"}</small></div>
          <div className={s.scale} data-pin-row={i===1?"":undefined} aria-hidden><i style={{width:value+"%"}}/></div>
          <span>{en?label:zh}</span>
          <code data-joint={i===2?"":undefined}>{en?log:logZh}<span>{trace}</span></code>
        </div>)}
    </div>
  </div>;
}

export function Reader({en}:Props){
  return <div className={s.reading}>
    <div className={s.pages}>
      <Image unoptimized src="/portfolio/folio/press/bound.webp" width={1760} height={1340} alt="" className={s.binding}/>
      <div className={s.verso}>
        <div className={s.running}><b>Fly View</b><span>12</span></div>
        <p lang="en">As my night <mark>shift</mark> ended, the bakery on the corner was just opening.</p>
        {!en&&<p lang="zh" className={s.translation}>我下夜班的时候，街角的面包店刚开门。</p>}
      </div>
      <div className={s.recto}>
        <div className={s.running}>{en?"Reading notes":"阅读笔记"}</div>
        <b>shift</b>
        <em>{en?"noun":"名词"}</em>
        <p>{en?"A period of work. Here, “night shift” means working through the night.":"班次。night shift 指的是夜班。"}</p>
        <small>{en?"Page 12 · Example":"第 12 页 · 示例短文"}</small>
      </div>
    </div>
    <div className={s.card}>
      <div><span>{en?"Next review":"下次复习"}</span><b data-joint="">shift</b></div>
      <div className={s.intervals}>
        {[[en?"Again":"没记住",en?"10 min":"10 分钟"],[en?"Fuzzy":"有点模糊",en?"15 min":"15 分钟"],[en?"Got it":"记住了",en?"2 days":"2 天"]].map(([label,span],i)=>
          <span key={label} style={delay(i)}>{label}<b>{span}</b></span>)}
      </div>
    </div>
  </div>;
}
