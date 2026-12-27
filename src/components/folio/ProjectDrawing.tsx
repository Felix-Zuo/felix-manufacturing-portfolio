import { useId, type CSSProperties } from "react";
import styles from "./ProjectDrawing.module.css";
import { countCards, cardQuantity, SealTray } from "./CountCards";

type Props={id:string; step:number; english:boolean};
const series=(length:number)=>Array.from({length},(_,i)=>i);
function Scale({x,y,r,n=96}:{x:number;y:number;r:number;n?:number}){
  const path=series(n).map(i=>{
    const angle=i*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle);
    const h=i%8?i%4?5:9:16;
    return "M"+(x+r*c).toFixed(2)+" "+(y+r*s).toFixed(2)+"l"+(h*c).toFixed(2)+" "+(h*s).toFixed(2);
  }).join("");
  return <path d={path} fill="none" stroke="currentColor" opacity=".6"/>;
}
function Count({step,english}:Omit<Props,"id">) {
  return <>
    {countCards.map((card,i)=>{
      const active=i===0 || step===3;
      return <g key={card.area} transform={"translate("+(i*346+35)+" 83)"}>
        <rect width="320" height="257" rx="4" fill="var(--field)" stroke="currentColor" strokeDasharray={active?"none":"7 6"}/>
        <path d="M0 56H320M0 194H320" stroke="currentColor" opacity=".42"/>
        <text x="18" y="36">{english?card.area:i?"线边货架":"仓库货架"}</text>
        <text x="298" y="36" textAnchor="end" fill="var(--accent)">{active?cardQuantity(card):"—"}</text>
        <g transform="translate(23 75) scale(1.58)" opacity={active?1:.09}>
          <SealTray card={card}/>
        </g>
        <text x="18" y="233">{active
          ? card.boxes+" × "+card.perBox+" + "+card.loose+" = "+cardQuantity(card)
          : english?"Awaiting count":"等待线边提交"}</text>
      </g>;
    })}
    <path d="M196 340V377H543V340M370 377V410" fill="none" stroke="currentColor" strokeDasharray={step===3?"none":"4 5"}/>
    <circle cx="370" cy="377" r="6" fill="var(--accent)"/>
  </>;
}

function Hub({step,english}:Omit<Props,"id">) {
  if(step>=2)return <Count step={step} english={english}/>;
  return <>
    <g fill="none" stroke="currentColor" opacity=".46">
      <circle cx="348" cy="221" r="190"/><circle cx="348" cy="221" r="158" strokeDasharray="4 6"/>
      <path d="M348 6V433M45 221H691M105 363h200L552 76h137"/>
    </g>
    <g className={styles.orbit}><Scale x={348} y={221} r={192} n={144}/></g>
    <g className={styles.sweep} style={{transform:"rotate("+(step? -150 : 0)+"deg)"}}>
      <circle cx="348" cy="221" r="189" pathLength={144} strokeDasharray="80 64" strokeWidth="5" stroke="var(--accent)" fill="none" transform="rotate(-90 348 221)"/>
    </g>
    <g className={styles.hub} style={{transform:step?"translate(8px,-4px) scale(1.04)":"translate(-7px,0) scale(.98)"}}>
      <image href="/portfolio/folio/hub-motion/hub-052.webp?v=17" width="540" height="432" x="78" y="4" preserveAspectRatio="xMidYMid meet"/>
    </g>
    <g fill="none" stroke="currentColor"><path d="M47 123H156L267 206M463 264L556 341H696" className={styles.trace}/>
      <circle cx="267" cy="206" r="4" fill="var(--accent)"/><circle cx="463" cy="264" r="4" fill="var(--accent)"/></g>
    <text x="47" y="109">{english?"On hand":"在库"} · 80</text>
    <text x="696" y="367" textAnchor="end">{english?"Required":"需要"} · 128</text>
  </>;
}
function Passage({step,english}:Omit<Props,"id">) {
  const routes=["M48 342 C165 332 157 257 272 257","M272 257 C375 257 405 84 557 133","M557 133 Q602 139 647 112"];
  // Distances are measured along the curve, so the vessel never cuts a corner.
  const travel=[36.599,85.882,100][step];
  const port="M747 18H638L594 65 633 82 668 64 704 84 668 127 643 117 597 162 598 207 668 242 702 212H747Z";
  const coast="M-24 8H243L233 27 163 80 131 83 110 124 38 143 31 202 -24 227Z";
  return <>
    <g fill="none" stroke="currentColor" strokeWidth=".9">
      {series(15).map(j=><g key={j} opacity={.4-j*.021}><path d={coast} transform={"translate("+j*5+" "+j*7+")"}/><path d={port} transform={"translate("+(-j*6)+" "+j*5+")"}/></g>)}
      <path d={coast+port} fill="currentColor" fillOpacity=".13"/>
      <circle cx="557" cy="133" r="68" strokeDasharray="2 6"/><circle cx="557" cy="133" r="99" opacity=".3"/>
      {routes.map((d,i)=><path d={d} key={d} stroke={i<=step?"var(--accent)":"currentColor"} strokeDasharray={i<=step?"none":"5 7"} strokeWidth={i<=step?3:1.3}/>)}
      {routes.map((d,i)=>i===step&&<path key={i} d={d} stroke="currentColor" strokeWidth="3.5" className={styles.trace}/>)}
      <path d="M48 346V388H129M557 127V63H444M651 109L667 49H719"/>
    </g>
    <text x="48" y="413">{english?"Departure":"开航"}</text>
    <text x="444" y="50">{english?"Anchorage":"锚地"}</text>
    <text x="696" y="27" textAnchor="end">{english?"Berth":"泊位"}</text>
    <g style={{offsetDistance:travel+"%"}} className={styles.boat}>
      <circle className={styles.wave} r="40" fill="none" stroke="var(--accent)"/>
      <path d="M-30 -12L-118 -31M-30 11L-118 29M-42 0H-101" fill="none" stroke="currentColor" opacity=".55" strokeDasharray="7 5" className={styles.wake}/>
      <path d="M-46 -11H29Q43 -10 51 0Q43 10 29 11H-46Z" fill="currentColor" stroke="var(--field)" strokeWidth="2"/>
      {series(6).map(i=><rect key={i} x={i*9-22} y="-7" width="7.2" height="14" fill={i%2?"var(--accent)":"var(--field)"}/>)}
      <path d="M-34 -12V12" stroke="var(--field)" strokeWidth="4"/>
    </g>
    <g transform="translate(400 335)" fill="none" stroke="currentColor" opacity=".66">
      <circle r="38"/><path d="M0 -65V65M-65 0H65M0 -34L8 13 0 7 -8 13Z" fill="currentColor"/>
    </g>
  </>;
}
function Machine({step,english}:Omit<Props,"id">) {
  const timing=[20,[36,30,24,20][step],24],duration=Math.max(...timing)/10;
  return <g style={{"--lap":duration+"s"} as CSSProperties}>
    <g fill="none" stroke="currentColor">
      <path d="M38 359H702M54 347V370M686 347V370M55 318V64H685V318M43 46H697V73H43Z"/>
      {series(40).map(n=><path key={n} d={"M"+(60+n*16)+" 48v"+(n%5?7:15)} opacity=".6"/>)}
    </g>
    {timing.map((time,i)=><g key={i} transform={"translate("+(160+210*i)+" 240)"}>
      <g fill="var(--field)" stroke="currentColor">
        <path d="M-93 105V-54L-78 -70H69L93 -46V105H-93ZM-92 72H92M-92 87H92M60 -67V72"/>
        <rect x="65" y="-32" width="22" height="44"/><path d="M70 -25H82M70 -19H82M70 -13H78M72 0H81"/>
        <circle cx="-15" r="52"/><circle cx="-15" r="42" strokeWidth={time===Math.max(...timing)?5:1.5} stroke={time===Math.max(...timing)?"var(--accent)":"currentColor"}/>
        <circle cx="-15" r="19"/>
        <g transform="translate(-15 0)"><g className={styles.rotor} style={{animationDuration:time*.086+"s"}}>
          {series(6).map(k=><rect key={k} x="-5" y="-37" width="10" height="14" transform={"rotate("+k*60+")"} fill="currentColor"/>)}
        </g></g>
      </g>
      <text x="0" y="154" textAnchor="middle" fill={time===Math.max(...timing)?"var(--accent)":"currentColor"}>{time+(english?" s":" 秒")}</text>
    </g>)}
    <g className={styles.pick} stroke="var(--accent)" strokeWidth="3" fill="var(--field)">
      <rect x="-40" y="38" width="80" height="43"/>
      <path d="M0 79V110" strokeWidth="13" className={styles.spindle}/>
      <g className={styles.jaw}>
        <rect x="-17" y="89" width="34" height="15"/>
        <path d="M-16 132V104H16V132" fill="none"/>
        <circle cy="122" r="12" fill="var(--accent)" className={styles.part}/>
      </g>
    </g>
  </g>;
}
function Ledger({step,notice,english}:Omit<Props,"id">&{notice:boolean}) {
  const rows=notice?["PO   /   096","Rev.   R3",english?"Check & issue":"复核并下发"]:["135","50","10"];
  return <>
    {series(notice?3:5).reverse().map(i=><g key={i} className={styles.sheet} style={{transform:"translate("+(130+i*41)+"px,"+(73-i*10)+"px) skewY(-4deg)"}}>
      <path d="M0 0H292L340 48V326H0Z" stroke="currentColor" strokeWidth="1.3" fill={i?"var(--field)":"#f9f3e8"}/>
      <path d="M292 0V48H340M321 83V293" fill="none" stroke="currentColor" opacity=".54"/>
      {i>0&&<g stroke="currentColor" opacity=".5">{series(21).map(j=><path key={j} d={"M311 "+(76+j*10)+"h21"}/>)}</g>}
      {!i&&<g fill="#30231e">
        <text x="23" y="40" fill="#3c3129">{notice?(english?"Production notice":"生产通知单"):(english?"Delivery ledger":"交付台账")}</text>
        <path d="M23 57H303" stroke="#352922" strokeWidth="2"/>
        <rect x="17" width="289" height="54" fill="var(--accent)" className={styles.highlighter} style={{transform:"translateY("+(step*66+71)+"px)"}}/>
        {rows.map((r,j)=><g key={j} transform={"translate(27 "+(j*66+104)+")"}>
          <text fill="#261e18" fontSize={23}>{r}</text>
          <path d="M0 26H280M194 -9h72M194 -1h55M194 7h42" stroke="#57443b" strokeOpacity=".47"/>
        </g>)}
        <g transform="translate(20 282)" stroke="#31211d">
          {series(32).map(j=><path key={j} d={"M"+(j*4)+" 0v24"} strokeWidth={j%3+1}/>)}
        </g>
      </g>}
    </g>)}
    <path className={styles.trace} key={step} d={"M420 "+(155+step*66)+"H560L601 205H696"} fill="none" stroke="var(--accent)" strokeWidth="2"/>
    <circle cx="659" cy="205" r="48" stroke="var(--accent)" fill="var(--field)"/>
    <text textAnchor="middle" x="659" y="212">{notice?"0"+(step+1):rows[step]}</text>
  </>;
}

function Gates({step,english}:Omit<Props,"id">){
  const labels=english?["Material","Capacity","Trade","Quality","Sources","Approval"]:["物料","产能","合规","质量","来源","审批"];
  return <g transform="translate(370 221)">
    <g className={styles.rotor}><Scale x={0} y={0} n={120} r={171}/></g>
    {[84,111,147,161].map(r=><circle key={r} r={r} stroke="currentColor" strokeOpacity=".46" fill="none"/>)}
    <g className={styles.needle} style={{transform:"rotate("+step*60+"deg)"}}>
      <path d="M0 0L-75 -130A150 150 0 0 1 75 -130Z" fill="var(--accent)" fillOpacity=".24"/>
      <path d="M-73 -126A146 146 0 0 1 73 -126" stroke="var(--accent)" fill="none" strokeWidth="8"/>
    </g>
    {labels.map((label,i)=>{
      const t=i*Math.PI/3,x=Math.sin(t),y=-Math.cos(t);
      return <g key={i}>
        <path d={"M0 0L"+x*163+" "+y*163} stroke="currentColor" strokeDasharray="3 6" opacity=".7"/>
        <circle cx={x*127} cy={y*127} r="8" fill={step===i?"var(--accent)":"currentColor"}/>
        <text x={x*253} y={y*196+6} textAnchor="middle" fill={step===i?"var(--accent)":"currentColor"}>{label}</text>
      </g>;
    })}
    <circle r="69" fill="var(--field)" stroke="currentColor"/>
    <text textAnchor="middle" y="22" fontSize="76" className={styles.serif}>0{step+1}</text>
  </g>;
}

function Reader({step,english}:Omit<Props,"id">) {
  return <g>
    {series(8).reverse().map(i=><g key={i} className={styles.leaf} style={{transform:"rotate("+(i*(4+step*3)-12)+"deg)"}}>
      <rect x="153" y="55" width="311" height="342" fill={i?"var(--field)":"#fff9ef"} stroke="currentColor" strokeWidth="1"/>
      <path d="M172 112H440M172 320H440" stroke={i?"currentColor":"#492f20"}/>
      {!i&&<>
        <text x="176" y="94" fill="#382823">{english?"Vocabulary":"生词本"}</text>
        <text x="431" y="94" textAnchor="end" fill="#382823">01</text>
        <rect x="173" y="189" width="99" height="22" fill="var(--accent)" className={styles.underline}/>
        <text x="173" y="203" fill="#312114" className={styles.serif} fontSize="61">shift</text>
        <text x="174" y="250" fill="#382823" fontSize="20">{english?"a period of work":"班次"}</text>
        <text x="174" y="285" fill="#834432">{english?"“As my night shift ended…”":"“我下夜班的时候……”"}</text>
        <text x="176" y="363" fill="#382823">{["12 Jan   /   10:10","12 Jan   /   10:15","14 Jan   /   10:00"][step]}</text>
      </>}
    </g>)}
  </g>;
}

function Scope({step}:Pick<Props,"step">){
  return <>
    <g stroke="currentColor" fill="none" opacity=".4">
      {series(6).map(i=><path key={i} d={"M62 "+(73+i*55)+"H678"}/>)}
      {series(12).map(i=><path key={i} d={"M"+(65+i*55)+" 49V380"}/>)}
    </g>
    {series(13).map(i=>{
      const line=series(151).map(j=>{
        const amp=Math.exp(-Math.pow((j-74)/28,2))*(step===2?27:step?151:97);
        return (j?"L":"M")+(66+j*4.04).toFixed(2)+" "+(213+Math.sin(j*.152+i*.13)*(amp+9)+i*2).toFixed(2);
      }).join("");
      return <path key={i} className={styles.signal} style={{animationDelay:i*-.102+"s"}} d={line} fill="none" stroke={i===12?"var(--accent)":"currentColor"} strokeWidth={i===12?3:1.2} opacity={.33+i*.049}/>;
    })}
    <text x="65" y="411">{["∅","pytest  ×  3","E1  /  K1"][step]}</text>
    <path d="M100 49V380" className={styles.scanner} stroke="var(--accent)" strokeWidth={2}/>
  </>;
}

function Kit({step}:Pick<Props,"step">){
  return <>
    <g fill="none" stroke="currentColor" opacity=".48">
      {series(3).map(i=><path key={i} d={"M"+(210+i*160)+" 28V411"} strokeDasharray="5 6"/>)}
      <path d="M177 281L370 178L563 281L370 384Z"/>
    </g>
    {["C-120","C-110","S-200"].map((part,i)=><g key={part} className={styles.layer} style={{transform:"translateY("+(-i*(step?75:54)+2)+"px)"}}>
      <path d="M219 269L370 192L521 269V291L370 368L219 291Z" fill="var(--field)" stroke="currentColor"/>
      <path d="M219 269L370 346L521 269L370 192Z" fill={i===step?"var(--accent)":"var(--field)"} stroke="currentColor"/>
      <path d="M370 346V368M219 280H149M521 280H600" fill="none" stroke="currentColor"/>
      <text x="610" y="287">{step?["C-320","C-310","C-300"][i]:part}</text>
      <g transform="translate(370 269) scale(1 .5) rotate(45)">
        <rect x="-58" y="-58" width="116" height="116" fill="var(--field)" stroke="currentColor"/>
        {series(10).map(k=><path key={k} d={"M-47 "+(10*k-44)+"h94"} stroke="currentColor" opacity=".5"/>)}
        {series(8).map(k=><path key={k} d={"M"+(k*12-44)+" -60v-23m0 143v23"} stroke="currentColor" strokeWidth="6"/>)}
      </g>
    </g>)}
  </>;
}

export function ProjectDrawing({id,step,english}:Props){
  const pattern=useId();
  const props={english,step};
  return <svg className={styles.drawing} viewBox="0 0 740 440" aria-hidden="true" focusable="false">
    <defs><pattern width="18" height="18" patternUnits="userSpaceOnUse" id={pattern}><circle cx="1" cy="1" r=".73" fill="currentColor" opacity=".2"/></pattern></defs>
    <rect width="740" height="440" fill={"url(#"+pattern+")"}/>
    {id==="erp" ? <Hub {...props}/> : id==="shipping"?<Passage {...props}/> : id==="takt-simulator"?<Machine {...props}/> :
      id==="ops-platform"?<Gates {...props}/> : id==="six-sigma-study"?<Reader {...props}/> : id==="hulunguard"?<Scope {...props}/> :
      id==="data-pocket-lab"?<Kit {...props}/> : <Ledger {...props} notice={id==="notice-workbench"}/>}
  </svg>;
}
