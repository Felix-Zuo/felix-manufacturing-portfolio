import { type CSSProperties } from "react";
import s from "./PersonalPlates.module.css";

type Props={en:boolean};
const iso="matrix(.96 .39 -.96 .39 0 0)";
const seq=(n:number)=>Array.from({length:n},(_,i)=>i);
const delay=(index:number)=>({"--i":index} as CSSProperties);

// An orthographic exploded view of the sample BOM. The artwork is a single
// projection: each layer rises on the same four screw axes, even in reverse.
export function Assembly({en}:Props) {
  return <svg className={s.exploded} viewBox="0 0 720 533" role="img"
    aria-label={en?"P-100 exploded with its housing, screws, circuit board, chip and solder joints.":"P-100 分解示意，可见外壳、螺钉、电路板、芯片和焊点。"}>
    <defs>
      <linearGradient id="bom-sides"><stop stopColor="#976d51"/><stop offset=".24" stopColor="#cfa885"/><stop offset=".61" stopColor="#af8e6e"/><stop offset=".615" stopColor="#684e39"/><stop offset="1" stopColor="#94755c"/></linearGradient>
      <linearGradient id="bom-top" x2=".75" y2="1"><stop stopColor="#fcf5df"/><stop offset=".56" stopColor="#d4b89a"/><stop offset="1" stopColor="#eee0c7"/></linearGradient>
      <linearGradient id="bom-metal"><stop stopColor="#6a4c37"/><stop offset=".25" stopColor="#d29a6b"/><stop offset=".42" stopColor="#fff4cd"/><stop offset=".61" stopColor="#cea47c"/><stop offset="1" stopColor="#594533"/></linearGradient>
      <linearGradient id="bom-board" x2=".86" y2=".9"><stop stopColor="#733225"/><stop offset=".5" stopColor="#b8512d"/><stop offset="1" stopColor="#783321"/></linearGradient>
      <radialGradient id="bom-shade"><stop stopColor="#4d2c22" stopOpacity=".44"/><stop offset="1" stopColor="#5b3325" stopOpacity="0"/></radialGradient>
      <pattern id="bom-lines" width="3.8" height="6" patternUnits="userSpaceOnUse"><path d="M0 1h4" stroke="#51311c" strokeOpacity=".12" strokeWidth="1.3"/></pattern>
      <g id="bom-fixing">
        <path d="M-5 0v30q5 4 10 0V0" fill="url(#bom-metal)" stroke="#5e4839" strokeWidth=".55"/>
        <path d="M-5 6h10m-10 3h10m-10 3h10m-10 3h10m-10 3h10m-10 3h10m-10 3h10m-10 3h10" stroke="#594131" strokeWidth="1"/>
        <path d="M-11 -7v8a11 5 0 0 0 22 0v-8" fill="url(#bom-metal)"/>
        <ellipse cy="-7" rx="11.2" ry="5.9" fill="#f5d6a6" stroke="#876443"/>
        <path d="M-6-7l4-2h5l3 2-4 2h-5z" fill="#674b33"/>
      </g>
      <g id="bom-pillar">
        <path d="M-13 3v18a13 6 0 0 0 26 0V3" fill="url(#bom-metal)"/><ellipse cy="3" rx="13" ry="6.4" fill="#f4d999"/>
        <ellipse cy="3" rx="6" ry="3" fill="#443124"/>
      </g>
      <g id="bom-plug"><rect width="31" height="13" rx="2" fill="#462a22"/><rect width="31" height="11" rx="2" y="-2" fill="#c19a74"/><path d="M5-2V9M25-2V9" stroke="#f7dfad" strokeWidth="5"/></g>
      <g id="bom-circuit" fill="none" stroke="#f4ab70" strokeWidth="1.1">
        {seq(7).map(i=><path key={i} d={"M40 "+(i*7-19)+"h"+(38-i*4)+"l"+(27+i*4)+" "+(27+i*4)+"h15"}/>)}
        {seq(7).map(i=><circle key={i} cx="121" cy={i*11+8} r="2.1"/>)}
      </g>
    </defs>
    <g transform="translate(355 0)">
      <ellipse cy="427" rx="297" ry="101" fill="url(#bom-shade)"/>
      <g className={s.housing}>
        <path d="M-244 -22L-54 -99 244 22v39q0 6-9 10L63 141q-10 4-20 0l-276-113q-11-4-11-12Z" fill="url(#bom-sides)" stroke="#7f6049"/>
        <path d="M-234 10L44 123q10 4 20 0l169-69" stroke="#efe0ba" opacity=".5" fill="none"/>
        <g transform={iso}>
          <rect x="-156" y="-100" width="312" height="200" rx="10" fill="url(#bom-top)" stroke="#f4e1c6" strokeWidth="2"/>
          <rect x="-147" y="-91" width="294" height="182" rx="8" fill="#987153" stroke="#654731"/>
          <path d="M-120-65h267V83q0 8-8 8h-259Z" fill="#d0b391"/>
          <rect x="-107" y="-58" width="246" height="139" fill="url(#bom-lines)"/>
          <rect width="266" height="152" x="-125" y="-70" fill="url(#bom-shade)"/>
        </g>
        {[-207,-54,54,207].map((x,i)=><use key={i} href="#bom-pillar" x={x} y={[-22,-84,84,22][i]}/>)}
        {seq(9).map(i=><rect key={i} x={-212+i*11} y={78} width="5" height="17" rx="1.8" fill="#67503d" transform="skewY(22.1)"/>)}
        <path d="M133 81l65-26v15l-65 26z" fill="#473029" stroke="#c7a885"/>
        <path d="M139 86l51-21" stroke="#fff4c2" strokeWidth="2" strokeDasharray="2 3"/>
      </g>
      <g stroke="#a45d39" strokeDasharray="3 5" fill="none" className={s.axes}>
        <path d="M-207 135V360M207 179V407M54 256V466M-54 41V298"/>
      </g>
      <g className={s.board}>
        <path d="M-222-22l167-68 277 112v10L55 100-222-12z" fill="#683a25"/>
        <g transform={iso}>
          <rect width="288" height="174" x="-144" y="-87" rx="6" fill="url(#bom-board)" stroke="#eb9b71" strokeWidth="2.1"/>
          <rect width="274" height="164" x="-137" y="-82" rx="5" fill="none" stroke="#e69269"/>
          <use href="#bom-circuit"/><use href="#bom-circuit" transform="rotate(180)"/>
          {seq(8).map(i=><g key={i}>
            <rect width="4.5" height="12" x={i*9-34} y="-52" fill="#ffddac"/>
            <rect width="4.5" height="12" x={i*9-34} y="40" fill="#ffddac"/>
            <path d={"M"+(i*9-32)+" -53v-6l12-13h"+(i*5+14)} stroke="#f5a86b" fill="none"/>
          </g>)}
          <rect x="-40" y="-40" width="80" height="80" fill="#592c23" stroke="#ffe1c0"/>
          <rect x="-32" y="-32" width="64" height="64" fill="#ec9b56" stroke="#e6c194"/>
          {seq(7).map(i=><g key={i}>
            <use href="#bom-plug" transform={"translate("+(-119+i*30)+" 57) scale(.78)"}/>
            <use href="#bom-plug" transform={"translate("+(-117+i*5)+" "+(10+i*5)+") scale(.45)"}/>
            <use href="#bom-plug" transform={"translate("+(42+i*10)+" -43) rotate(-90) scale(.74)"}/>
          </g>)}
          {seq(17).map(i=><rect key={i} x={44+i*5} y="76" width="3.45" height="10" fill="#fee4aa"/>)}
          <path d="M-107-71h41v13h-41z" fill="none" stroke="#eac3a1"/>
          <path d="M-102-65h29" stroke="#fff1c7" strokeDasharray="1.5 1.2 3 2" strokeWidth="7"/>
        </g>
        {[-207,-54,54,207].map((x,i)=><ellipse key={i} cx={x} cy={[-22,-84,84,22][i]} rx="8.4" ry="3.6" fill="#532b23" stroke="#f6d29e" strokeWidth="2.8"/>)}
      </g>
      <g className={s.bolts}>{[-207,-54,54,207].map((x,i)=><use key={i} href="#bom-fixing" x={x} y={[-22,-124,84,22][i]}/>)}</g>
      <g className={s.chip}>
        <path d="M-84 0L0-34 84 0v20L0 54-84 20Z" fill="#211d1c"/>
        <path d="M-84 0L0 34v20L-84 20Z" fill="#53433a"/>
        <g transform={iso}>
          <rect data-joint="" width="88" height="88" x="-44" y="-44" rx="4" fill="#362f2a" stroke="#6e5b4d" strokeWidth="1.5"/>
          <circle cx="-34" cy="-34" r="4" fill="#b78b6d"/>
          {seq(10).map(i=><g key={i}>
            <path d={"M"+(-37+i*8)+" 45v11"} stroke="#f7d798" strokeWidth="4"/>
            <path d={"M45 "+(-37+i*8)+"h11"} stroke="#f7d798" strokeWidth="4"/>
          </g>)}
          <text x="0" y="5" textAnchor="middle" fill="#fbe7c9" fontFamily="monospace" fontSize="17">IC-1</text>
        </g>
      </g>
    </g>
    <g className={s.keys} fill="none" stroke="#9b6447" strokeWidth="1.4">
      <path d="M420 88l75-42h147M475 254l106-53h110M90 432h31l56-26"/>
      <g fill="#bf532a"><circle cx="420" cy="88" r="4"/><circle cx="475" cy="254" r="4"/><circle cx="177" cy="406" r="4"/></g>
    </g>
    <g className={s.keys} fill="#412f27" fontSize="20" fontWeight="530">
      <text x="506" y="35">{en?"Chip":"芯片"}</text>
      <text x="593" y="188">S-200</text>
      <text x="593" y="228" fontSize="18">{en?"Assembly":"组件"}</text>
      <text x="8" y="428">P-100</text>
      <text x="8" y="457" fontSize="18">{en?"Product":"成品"}</text>
    </g>
  </svg>;
}

const states=[
  ["Claim only","只有完成回复","No test log","缺少测试记录",71],
  ["Three failures","三次失败","Tests failed","测试未通过",81],
  ["Passing run","通过测试","K1 → E1","K1 → E1",7]
] as const;

// The peaks are discrete scores from public test fixtures, not a time series.
export function Check({en}:Props){
  return <div className={s.monitor}>
    <div className={s.heading}><i/>{en?"Evidence check":"测试记录核对"}<span>{en?"Public test cases":"公开测试样例"}</span></div>
    <div className={s.scan} data-scan="" aria-hidden="true">
      <svg viewBox="0 0 678 206" preserveAspectRatio="none" fill="none">
        <defs>
          <pattern id="check-grid" width="22.6" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H22.6" stroke="#efbaa0" strokeOpacity=".18"/></pattern>
          <linearGradient id="check-glow" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f27c59" stopOpacity=".5"/><stop offset="1" stopColor="#f27c59" stopOpacity="0"/></linearGradient>
        </defs>
        <path fill="url(#check-grid)" d="M0 0h678v201H0z"/>
        {states.map((entry,i)=><g key={i} transform={"translate("+(i*226)+" 0)"} style={delay(i)}>
          {seq(23).map(k=>{
            const h=12+(entry[4]*1.92-6)*Math.exp(-Math.pow((k-11)/4,2));
            return <path key={k} d={"M"+(k*9+14)+" 199v-"+h} stroke={i===2?"#eddab6":"#f88769"} strokeWidth={k%3===2?2:1.4}
              strokeOpacity={k===11?1:.6} className={s.read} strokeDasharray="1" pathLength="1"/>;
          })}
          <g className={s.columns}>
            <path d={"M10 201Q91 201 113 "+(193-entry[4]*1.82)+"Q135 201 216 201Z"} fill="url(#check-glow)"/>
            <path d={"M110 "+(193-entry[4]*1.82)+"h6"} stroke="#ffcf9b" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
            <path d={"M113 "+(181-entry[4]*1.82)+"v-12"} stroke="#ffbf98"/>
          </g>
        </g>)}
      </svg>
      <div className={s.beam}/>
    </div>
    <div className={s.cases}>
      {states.map(([label,zh,log,logZh,value],i)=>
        <div key={label} style={delay(i)}>
          <span>{en?label:zh}</span>
          <div><strong>{value}</strong><small>{en?"Risk":"风险分"}</small></div>
          <code data-joint={i===2?"":undefined}>{en?log:logZh}</code>
        </div>)}
    </div>
  </div>;
}

export function Reader({en}:Props){
  return <div className={s.reading}>
    <div className={s.pages}>
      <div className={s.verso}>
        <div className={s.running}><b>Fly View</b><span>12</span></div>
        <p lang="en">The night <mark>shift</mark> was over. Outside, the first bakery on my way home was just opening.</p>
        <div className={s.filler} aria-hidden="true"/>
      </div>
      <div className={s.recto}>
        <div className={s.ribbon}/>
        <div className={s.running}>{en?"Reading notes":"阅读笔记"}</div>
        <b>shift</b>
        <em>{en?"noun":"名词"}</em>
        <p>{en?"A scheduled period of work, as in “night shift”.":"班次。night shift 指的是夜班。"}</p>
        <small>{en?"Page 12 · Sample passage":"第 12 页 · 示例短文"}</small>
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
