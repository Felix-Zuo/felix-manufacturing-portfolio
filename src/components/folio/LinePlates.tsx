import Image from "next/image";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { Check as Tick } from "lucide-react";
import { AmbientReel } from "./AmbientReel";
import { ShiftRegister } from "./DeskNotes";
import s from "./LinePlates.module.css";

type Props={en:boolean};
const trail=(i:number)=>({"--i":i} as CSSProperties);

// Same three station times shown on the HMI, now with the real overhead
// transfer filmed separately. The duration of a shot is not a cycle time.
export function Line({en}:Props) {
  const graphic=useRef<HTMLDivElement>(null);
  const [live,setLive]=useState(false);
  const [primed,setPrimed]=useState(false);
  useEffect(()=>{
    const bay=graphic.current!;
    const observer=new IntersectionObserver(([e])=>{
      const visible=e.isIntersecting && e.intersectionRatio>=.05;
      if(visible)setPrimed(true);
      setLive(visible);
    },{threshold:.05,rootMargin:"-66px 0px 0px"});
    const nearby=new IntersectionObserver(([e])=>{
      if(!e.isIntersecting)setPrimed(false);
    },{rootMargin:"90% 0px"});
    observer.observe(bay);nearby.observe(bay);
    return ()=>{observer.disconnect();nearby.disconnect();};
  },[]);
  return <div ref={graphic} className={s.line} role="img" aria-label={en?"The gantry carries a part from A to B. At 24 seconds each, B and C set a theoretical limit of 150 parts per hour.":"桁架机械手把一件工件从 A 站送到 B 站。调整后 B、C 两站节拍都是 24 秒，理论上限为每小时 150 件。"}>
    <div className={s.rate}>
      <div><span>{en?"Theoretical output":"理论时产"}</span><small>{en?"Excludes stops and changeovers":"不计停机和换型"}</small></div>
      <div className={s.rateFigure}>
        <span>100</span><i/><b>150</b><small>{en?"parts/h":"件 / 时"}</small>
      </div>
    </div>
    <div className={s.bay} data-gantry="" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/portfolio/folio/press/balance.webp" alt="" width="1920" height="1080" draggable="false" loading="lazy"/>
      <AmbientReel active={live || primed} cue={live?"play":"prepare"} src="/portfolio/folio/at-rest-75/balance.mp4"/>
      <i data-joint=""/>
    </div>
    <div className={s.seconds} aria-hidden="true">
      {["20","36 → 24","24"].map((v,i)=><div key={i} style={trail(i)}>
        <span>{"ABC"[i]}</span><b>{v}<small>{en?" s":" 秒"}</small></b>
        <i><em/></i>
      </div>)}
    </div>
  </div>;
}

export function Notice({en}:Props) {
  return <div className={s.tray}>
    <Image src="/portfolio/folio/press/folio.webp" alt="" width={1760} height={1488} className={s.blotter} unoptimized/>
    <ShiftRegister en={en}/>
    <div className={s.leaf}>
      <div className={s.doc}>
        <div className={s.folio}><b>WO–MFG–260625–A01</b><span>25 / 06 / 26</span></div>
        <h3>{en?"Production notice":"生产通知单"}</h3>
        <div className={s.ledgerRow}><span>{en?"Drive control cabinet":"驱动控制柜"}</span><strong>96 <i>{en?"sets":"套"}</i></strong></div>
        <div className={s.fields}>
          {[[en?"Drawing":"图纸","R3"],[en?"Line":"生产线","A"],[en?"Due":"交付","06 / 27"]].map(([label,value],i)=>
            <div key={label} style={trail(i)}><span>{label}</span><b>{value}</b></div>)}
        </div>
        <div className={s.rules}><b>{en?"Before assembly":"装配前核对"}</b>
          <p><Tick/>{en?"Materials linked":"用料清单已关联"}</p>
          <p><Tick/>{en?"Drawing attached":"图纸版本已带入"}</p>
        </div>
        <div className={s.stamp} data-joint="">{en?"For review":"待复核"}</div>
        <div className={s.barcode}/>
      </div>
    </div>
    <div className={s.elapsed}><span>{en?"Preparation":"制单用时"}</span><strong>≈30</strong><i/><strong>&lt;1</strong><span>{en?"min":"分钟"}</span></div>
  </div>;
}

// Distinguish a booking from a completed shipment. These are the rows
// in demand_sample.csv and fulfillment_sample.csv, paired by item/account.
const ledger=[
  ["001","80",40,"Booked","已预订"],
  ["002","35",10,"Complete","已完成"],
  ["003","20",0,"No entry","暂无记录"]
] as const;

export function Ledger({en}:Props){
  return <div className={s.tally}>
    <div className={s.tallyHeader}>
      <span>{en?"3 orders":"3 笔订单"}<b>135</b></span>
      <span>{en?"On file":"交付表记录"}<b>50</b></span>
      <span>{en?"Complete":"标记完成"}<b>10</b></span>
    </div>
    <svg viewBox="0 0 700 482" fill="none" role="img" aria-label={en?
      "Order 001 has 40 booked of 80. Order 002 has 10 complete of 35. No entry for the last 20 on order 003.":
      "第一笔 80 件中预订 40 件。第二笔 35 件中完成 10 件。第三笔 20 件还没有交付记录。"}>
      {ledger.map(([id,qty,recorded,status,zh],i)=>{
        const y=110+i*131;
        return <g key={id} style={trail(i)}>
          <g className={s.source}>
            <text x="4" y={y-28} fontSize="18" fill="#624e40" className={s.recordId}>REQ-{id}</text>
            <text x="4" y={y+14} fontSize="24" fill="#37251e" fontWeight="560">{en?status:zh}</text>
            <text x="255" y={y+14} textAnchor="end" fontSize="26" fill="#6a5e56">
              <tspan fontWeight="630" fontSize="38" fill={["#aa400c","#201b15","#726960"][i]}>{recorded}</tspan>
              {" / "+qty}
            </text>
            <path d={"M4 "+(y+33)+"H259"} stroke="#574f46" strokeOpacity=".32"/>
          </g>
          <path className={s.river} pathLength="1" strokeDasharray="1" d={"M260 "+(y+33)+"C303 "+(y+33)+" 286 "+(239+(i-1)*66)+" 325 "+(239+(i-1)*66)}
            stroke={["#dc6b32","#2e2218","#bbb3ad"][i]} strokeWidth="2.25"/>
        </g>;
      })}
      <g transform="translate(477 239)">
        <circle r="193" fill="#faf7f1" stroke="#c9b8a8" strokeDasharray="1 5"/>
        <path d="M0 -198v23m0 350v23M-198 0h23m350 0h23" stroke="#776c62" strokeWidth="1"/>
        <g transform="rotate(-90)">
          <circle r="155" pathLength="135" strokeWidth="38" stroke="#d6ccc3" strokeDasharray=".64 .36"/>
          <defs><mask id="ledger-cuts"><circle r="155" stroke="white" strokeWidth="39" strokeDasharray=".64 .36" pathLength="135" /></mask></defs>
          <g className={s.revolution}>
            <g mask="url(#ledger-cuts)">
              <circle r="155" pathLength="135" strokeWidth="39" stroke="#ea7836" strokeDasharray="50 85"/>
              <circle r="155" pathLength="135" strokeWidth="39" stroke="#211b16" strokeDasharray="10 125"/>
            </g>
            <circle r="125" pathLength="135" stroke="#7e695d" strokeWidth="1.3" strokeDasharray="50 85"/>
          </g>
        </g>
        <g textAnchor="middle" className={s.addition}>
          <text y="-58" fontSize="21" fill="#654c3c">{en?"On file":"交付表合计"}</text>
          <text y="49" fontSize="134" fontWeight="550" fill="#30211c">50</text>
        </g>
        <g textAnchor="middle" className={s.balance}>
          <text y="-58" fontSize="21" fill="#654c3c">{en?"Complete":"标记完成"}</text>
          <text y="52" fontSize="142" fontWeight="590" fill="#211b16">10</text>
          <text y="89" fontSize="18" fill="#654c3c">50 − 40</text>
        </g>
        <circle data-joint="" cx="0" cy="-187" r="6.5" fill="#241d17"/>
      </g>
    </svg>
    <div className={s.legend}>
      <span><i/>{en?"10 complete":"完成 10"}</span>
      <span><i/>{en?"40 booked":"预订 40"}</span>
      <span><i/>{en?"85 unlisted":"未登记 85"}</span>
    </div>
  </div>;
}

const checks=[
  ["Materials","物料","Check 2 items","2 项待确认"],
  ["Trade","合规","3 alerts","3 条提示"],
  ["Quality","质量","OP-40","OP-40"],
] as const;

export function Release({en}:Props) {
  return <div className={s.release}>
    <div className={s.swing}>
      <Image className={s.label} width={1088} height={1600} alt="" unoptimized src="/portfolio/folio/press/hold.webp"/>
      <i className={s.eye} data-joint=""/>
      <div className={s.verdict}>
        <strong>{en?"HOLD":"暂缓放行"}</strong>
        <div className={s.customer}>
          <b>1,200 <small>{en?"kits":"套"}</small></b>
          <span>{en?"Due in 11 days":"11 天内交付"}</span>
        </div>
        <div className={s.passes}>
          {checks.map(([name,zh,what,event],i)=><div key={name} className={s.gate} style={trail(i)}>
            <span>{en?name:zh}</span><em>{en?what:event}</em>
          </div>)}
        </div>
        <div className={s.sign}>{en?"Operations sign-off":"营运经理签字"}<i/></div>
      </div>
      <span className={s.reference}>SO–2026–OPS–001</span>
    </div>
  </div>;
}
