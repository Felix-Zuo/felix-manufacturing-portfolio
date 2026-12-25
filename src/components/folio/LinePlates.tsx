import { type CSSProperties } from "react";
import { Check as Tick, CircleDashed, Clock3 } from "lucide-react";
import { ShiftRegister } from "./DeskNotes";
import s from "./LinePlates.module.css";

type Props={en:boolean};
const stops=[110,350,590];
const trail=(i:number)=>({"--i":i} as CSSProperties);

// Three independent machining centres under one overhead transfer beam.
// All motion is a pure function of chapter position. Zero timers or looping
// conveyors. A ring is picked up and lowered before the carriage releases it.
export function Line({en}:Props) {
  return <div className={s.line} role="img" aria-label={en?"The gantry carries a hub from station A to B. Balancing B and C at 24 seconds raises the line limit to 150 parts per hour.":"桁架机械手把工件从 A 站送到 B 站。B、C 两站节拍平衡在 24 秒，理论上限为每小时 150 件。"}>
    <div className={s.rate}>
      <div><span>{en?"Three stations · model":"三工位试算"}</span><small>{en?"Excludes stops and changeovers":"不计停机和换型"}</small></div>
      <div className={s.rateFigure}>
        <span>100</span><i/><b>150</b><small>{en?"parts/h":"件 / 时"}</small>
      </div>
    </div>
    <svg className={s.drawing} viewBox="0 0 700 396" aria-hidden="true" fill="none">
      <defs>
        <pattern id="m-grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 23V0H23" stroke="#d9cbb3" strokeOpacity=".12"/></pattern>
        <pattern id="m-hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1m-2 7L6-1m-2 7L6 4" stroke="#e8dbcd" strokeWidth=".8" strokeOpacity=".36"/></pattern>
        <linearGradient id="m-face" x1="0" y1="0" x2=".85" y2="1"><stop stopColor="#635b51"/><stop offset=".48" stopColor="#3b3936"/><stop offset="1" stopColor="#282827"/></linearGradient>
        <linearGradient id="m-metal"><stop stopColor="#8c806e"/><stop offset=".23" stopColor="#e9dfc9"/><stop offset=".65" stopColor="#766e67"/><stop offset="1" stopColor="#4e4b47"/></linearGradient>
        <g id="m-hub" stroke="#ffba77" strokeWidth="1.7">
          <path fill="#9d4628" d="M-18 -4h36v6H8v9H-8V2h-10z"/><path d="M-11-4v-7h22v7M-13 5h26M-15-9h3m24 0h3"/>
        </g>
        <g id="m-cell" stroke="#b9b1a3" strokeWidth="1.1">
          <path d="M-86 148v-22h14v22m144 0v-22h14v22" fill="url(#m-hatch)"/>
          <path d="M-96 149V302H90V150Z" fill="url(#m-face)"/>
          <path d="M-96 161H90M-96 278H90M-96 285H90M-63 161V278M55 161V278M-91 295H85"/>
          <path d="M-82 302v7h24v-7m109 0v7h24v-7M-96 267h-5v-90h5"/>
          <path d="M-55 171H47v96H-55z" fill="#222424"/>
          <path d="M-58 168H50v102H-58zM-51 175H43v88H-51Z" strokeOpacity=".7"/>
          <path d="M-48 241H40V259H-48zM-32 228H30V241H-32z" fill="url(#m-hatch)"/>
          <path d="M-37 253H36M-31 237H30M-27 231h52M-40 244v12m73-12v12"/>
          <path d="M-50 180h17v55h-17zm76 0h16v55H26z" fill="url(#m-hatch)"/>
          <path d="M-33 190h11v29h-11zM15 190h11v29H15zM-22 194h6v6h-6m0 8h6v6h-6m37-20H9v6h6m0 8H9v6h6" fill="#736f69"/>
          <circle cx="-3" cy="204" r="14" strokeWidth="3.3"/><circle cx="-3" cy="204" r="9"/>
          <path d="M-3 183v42m-21-21h42" strokeDasharray="8 3 2 3" strokeWidth=".7"/>
          <path d="M63 174h38v60H63z" fill="#3b3a38"/><path d="M68 179h28v22H68z" fill="#181818"/>
          <path d="M71 184h18m-18 4h11m-11 5h6" stroke="#ffc397"/>
          {Array.from({length:4},(_,i)=><path key={i} d={"M69 "+(206+i*4)+"h26"} strokeDasharray="2 2"/>)}
          <circle cx="73" cy="226" r="2.6" fill="#ff955f" stroke="#fa995d"/>
          <path d="M80 226H96M71 250v15m-3-15v15M-71 197v34m3-34v34"/>
          <path d="M-92 174h23v15h-23zM-92 236h21v35h-21z" fill="url(#m-hatch)"/>
          <path d="M83 148v-29m-3 0v-12h6v12z" stroke="#fba467"/>
        </g>
      </defs>
      <rect x="0" y="0" width="700" height="327" fill="url(#m-grid)"/>
      <path d="M7 311H693M22 37h656v15H22zM22 43h656m-656 6h656" stroke="#99948d"/>
      <path d="M22 40h656" stroke="#d1c8ba" strokeDasharray="1.5 4.5"/>
      <path d="M37 125V52h13v73M650 125V52h13v73M273 125V52h12v73M513 125V52h12v73" stroke="#a19d94" fill="url(#m-hatch)"/>
      <path d="M110 8v25m0-14h240M350 8v25" stroke="#b3987e" strokeOpacity=".72"/>
      <path d="M117 16l-6 3 6 3m226-6 6 3-6 3" stroke="#fdb575"/>
      <path d="M110 129v-31q0-10 10-10h220q10 0 10 10v31" stroke="#fa9054" strokeDasharray="3 5"/>
      {stops.map((x,i)=><g key={x} transform={"translate("+x+" 0)"}>
        <use href="#m-cell"/>
        <text fill="#f5eddd" fontSize="17" x="-85" y="188">{"ABC"[i]}</text>
        <path d="M0 55v96" stroke="#d5cab8" strokeDasharray="3 5" strokeOpacity=".56"/>
      </g>)}
      <g className={s.hoist}>
        <g className={s.spindle} stroke="#ffc087">
          <rect x="103" y="4" width="14" height="101" fill="url(#m-metal)"/>
          <path d="M109 7v92M99 94h22v11H99zM96 106v12l6 6m22-18v12l-6 6" strokeWidth="2.5"/>
          <g data-joint=""><use href="#m-hub" x="110" y="132"/></g>
        </g>
        <rect x="80" y="28" width="60" height="35" rx="3" fill="#6e3827" stroke="#ffc78a" strokeWidth="1.8"/>
        <rect x="91" y="31" width="38" height="29" fill="#f7954e"/>
        <path stroke="#613a28" strokeWidth="3" d="M97 37h26m-26 6h26m-26 6h26m-26 6h26"/>
        <circle cx="85" cy="45" r="2" fill="#ffcb94"/><circle cx="135" cy="45" r="2" fill="#ffcb94"/>
      </g>
      {stops.map((x,i)=><g key={x} transform={"translate("+(x-96)+" 329)"}>
        <text fill="#c9b9a7" fontSize="21" y="21">{"ABC"[i]}</text>
        <text fill={i===0?"#eddccc":"#ffb781"} textAnchor="end" x="186" y="21" fontSize="23">
          {["20","36 → 24","24"][i]}{en?" s":" 秒"}
        </text>
        <rect y="35" width="186" height="9" fill="#9d897942"/>
        <rect className={i===1?s.retime:undefined} y="35" width={[103.3,186,124][i]} height="9" fill={i===0?"#c4b7a4":"#ff9c60"}/>
        <path d="M124 30v19" stroke="#f5cfac" strokeWidth="1.5"/>
      </g>)}
    </svg>
  </div>;
}

export function Notice({en}:Props) {
  return <div className={s.tray}>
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

export function Ledger({en}:Props){
  const sources=en?["Demand","Stock","Inbound","Output","Delivery"]:["需求","库存","补货","产量","交付"];
  return <div className={s.tally}>
    <svg viewBox="0 0 700 482" fill="none" role="img" aria-label={en?"Five spreadsheets feed one summary. Of 135 parts, 50 have been delivered and 85 remain open.":"将五张报表的 14 条样例记录汇总。需求 135 件，交付 50 件，余下 85 件。"}>
      <defs>
        <pattern id="ledger-pins" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="6" cy="8" r=".9" fill="#b9a58f"/></pattern>
        <linearGradient id="ledger-ink" gradientUnits="userSpaceOnUse" x1="131" x2="317"><stop stopColor="#42241c"/><stop offset="1" stopColor="#e86c38"/></linearGradient>
      </defs>
      <path fill="url(#ledger-pins)" d="M123 31h217v412H123z" opacity=".67"/>
      {sources.map((source,i)=>{
        const y=83+i*78;
        const x= 285+Math.abs(2-i)*28;
        return <g key={i} style={trail(i)}>
          <g className={s.source}>
            <text x="5" y={y-13} fontSize="23" fill="#37251e">{source}</text>
            <path d={"M4 "+y+"h127"} stroke="#8d7766"/>
            <circle cx="131" cy={y} r="3.6" fill="#502316"/>
          </g>
          <path className={s.river} pathLength="1" strokeDasharray="1" d={"M131 "+y+"C225 "+y+" 202 "+(239+(i-2)*26)+" "+x+" "+(239+(i-2)*26)}
            stroke="url(#ledger-ink)" strokeWidth="2.5"/>
        </g>;
      })}
      <g transform="translate(477 239)">
        <circle r="193" fill="#faf7f1" stroke="#c9b8a8" strokeDasharray="1 5"/>
        <path d="M0 -198v23m0 350v23M-198 0h23m350 0h23" stroke="#776c62" strokeWidth="1"/>
        <g transform="rotate(-90)">
          <circle r="155" pathLength="135" strokeWidth="38" stroke="#decdbf" strokeDasharray=".66 .34"/>
          <g className={s.revolution}>
            <circle r="155" pathLength="135" strokeWidth="38" stroke="#442f27" strokeDasharray=".64 .36"/>
            <circle r="123" pathLength="135" stroke="#c5471e" strokeWidth="3.5" strokeDasharray="50 85"/>
            <circle r="155" pathLength="135" strokeWidth="39" stroke="#e66b35" strokeDasharray="50 85" mask="url(#ledger-cuts)"/>
          </g>
          <defs><mask id="ledger-cuts"><circle r="155" stroke="white" strokeWidth="39" strokeDasharray=".64 .36" pathLength="135" /></mask></defs>
        </g>
        <text textAnchor="middle" fontSize="20" y="-57" fill="#6a5144">{en?"Still open":"待交付"}</text>
        <text textAnchor="middle" fontSize="108" y="41" fill="#30211c" className={s.balance}>85</text>
        <text textAnchor="middle" fontSize="19" y="77" fill="#66554b">135 − 50</text>
        <circle data-joint="" cx="0" cy="-187" r="6.5" fill="#ed7131"/>
      </g>
    </svg>
    <div className={s.legend}><span>{en?"14 sample rows":"14 条样例记录"}</span><i/>{en?"50 delivered":"已交付 50"}<i/>{en?"85 open":"待交付 85"}</div>
  </div>;
}

const inspections=[
  ["Capacity","产能","9,975 / week","9,975 套 / 周"],
  ["Sources","来源","17 references","17 条记录"],
  ["Materials","物料","2 to confirm","2 项待核"],
  ["Trade","合规","3 alerts","3 条提示"],
  ["Quality","质量","OP-40","OP-40"],
  ["Manager","营运经理","Awaiting sign-off","等待审批"]
];

export function Release({en}:Props) {
  return <div className={s.release}>
    <div className={s.customer}>
      <div><span>{en?"Sample order":"模拟订单"}</span><b>SO–2026–OPS–001</b></div>
      <div><strong>1,200</strong><span>{en?"kits / 11 days":"套 / 11 天"}</span></div>
    </div>
    <div className={s.passes}>
      {inspections.map((it,i)=><div key={it[0]} className={s.gate} style={trail(i)}>
        <small>0{i+1}</small>
        <span>{it[en?0:1]}</span>
        <em>{it[en?2:3]}</em>
        <div data-joint={i===5?"":undefined}>
          {i<2?<Tick/>:i===5?<Clock3/>:<CircleDashed/>}
          {i<2?(en?"Pass":"通过"):i===5?(en?"Hold":"暂缓"):(en?"Review":"待核实")}
        </div>
      </div>)}
    </div>
  </div>;
}
