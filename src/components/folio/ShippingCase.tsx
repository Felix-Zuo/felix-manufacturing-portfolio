"use client";

import {ProjectLink} from "./ProjectRoom";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import styles from "./ShippingCase.module.css";
import { ShippingChart } from "./ShippingChart";

// Synthetic voyage and port diagram. The public product distinguishes a
// schedule-based position, an overdue ETA and a recorded port arrival.
const reports = [
  {
    label: ["Under way", "已开航"], day: 17, at: "14:00", status: ["Under way", "在途"],
    guide: ["Schedule-based route estimate", "根据船期推算航线"],
    result: ["The vessel sailed at 03:15 on 16 June. Until another position comes in, the map shows the expected route.", "6 月 16 日 03:15，这艘船离港了。下一条船位报告到来前，地图上显示的是预计航线。"],
  },
  {
    label: ["ETA passed", "抵港逾期"], day: 18, at: "14:00", status: ["Arrival overdue", "已过预计到港时间"],
    guide: ["Anchorage reference area", "锚地参考位置"],
    result: ["It’s six hours past the ETA. With a port holiday coming up, I’d ask the agent about berthing before rescheduling pickup.", "船原定六小时前抵港，现在还没有到港记录。赶上码头假期，我会先问船代什么时候能靠泊，再调整收货计划。"],
  },
  {
    label: ["Arrival recorded", "已确认到港"], day: 18, at: "16:00", status: ["At port", "已抵港"],
    guide: ["Port-area reference point", "港区参考位置"],
    result: ["At 15:20 the agent confirmed arrival. There’s still no berth assignment or unloading time.", "船代在 15:20 确认抵港。靠泊和卸货时间还没定，系统保留这两项待确认的状态。"],
  },
] as const;

const watchNotes = [
  {source:["Port notices","港口通告"],
    note:["A holiday or strike can cut gate hours. Check how much free storage time is left.",
      "假期或罢工可能缩短提箱时间，提前核对免堆期。"]},
  {source:["Wind forecast","风力预报"],
    note:["If high winds are forecast, ask the agent about pilotage and berthing delays.",
      "预报有大风时，向船代确认引航和靠泊时间。"]},
  {source:["Carriers","船公司船期"],
    note:["Compare port calls across carriers. Check the revised ETA for this booking.",
      "对比各家船司的挂靠顺序，核对这票货的最新到港时间。"]},
] as const;

export function ShippingCase({ english, initialShot = 2 }: { english: boolean; initialShot?: number }) {
  const [selected, select] = useState([1, 2, 3].includes(initialShot) ? initialShot - 1 : 1);
  const [voyage, setVoyage] = useState<"chart" | number>(() => typeof window !== "undefined"
    && location.hash === "#shipping" && new URLSearchParams(location.search).has("shot") ? selected : "chart");
  const [manualRisk,selectAdvisory]=useState<number|null>(null);
  const advisory=manualRisk??[2,1,0][selected];
  const id = useId();
  const lang = english ? 0 : 1;
  const report = reports[selected];
  const tr = (en: string, zh: string) => english ? en : zh;
  const june = (day: number, time: string) => tr(`${day} Jun ${time}`, `6月${day}日 ${time}`);
  const [replay, setReplay] = useState(0);
  useEffect(()=>{
    function fromExample(){
      if(location.hash!=="#shipping")return;
      const step=Number(new URLSearchParams(location.search).get("shot"))-1;
      if(!reports[step])return;
      select(step);
      selectAdvisory(null);
      setVoyage(step);
      setReplay(0);
    }
    window.addEventListener("folio-project",fromExample);
    return ()=>window.removeEventListener("folio-project",fromExample);
  },[]);

  return (
    <section id="shipping" className={styles.shipping} aria-labelledby={id+"title"}>
      <div className={styles.inner} data-chapter-stop="" data-motion-stage="voyage" data-chapter-duration="3990">
        <div className={styles.head}>
          <h2 data-copy="" data-reveal="title" id={id+"title"}>{english ? "Shipping Control Tower" : "海运在途监控"}</h2>
          <div data-copy="" className={styles.destinations}>
          <ProjectLink id="shipping" lang={english?"en":"zh"} sample={selected}/>
          <a data-reveal="text" data-delay="1" href="https://shipping-control-tower.vercel.app/" target="_blank" rel="noreferrer">
            {english ? "Visit the live site" : "打开海运监控站"}<ArrowUpRight aria-hidden size={19}/>
          </a>
          </div>
        </div>
        <div className={styles.spread}>
          <figure className={styles.log} aria-label={tr("Sample voyage record", "模拟航次记录")}>

            <div className={styles.voyageStage} data-reading-static="">
              <>
                <div className={styles.imprint}><strong>{tr("MV Blue Fern", "蓝蕨号")}</strong><span>BF–17</span></div>
                <ShippingChart replay={replay} english={english} risk={advisory} onReport={select} waypoint={typeof voyage === "number" ? voyage : null}/>
                <div data-copy="" className={styles.chartIndex} lang={english ? "en" : "zh-CN"}>
                  <div className={styles.time}>
                    <strong key={report.status[0]}>{report.status[lang]}</strong>
                    <time>{june(report.day, report.at)} UTC</time>
                  </div>
                  <span>{report.guide[lang]}</span>
                  <button type="button" onClick={() => {setVoyage("chart");selectAdvisory(null);setReplay(n=>n+1);}}>
                    <RotateCcw size={13} aria-hidden="true"/>{tr("Chart replay", "航图回放")}
                  </button>
                </div>
              </>
            </div>
            <dl data-copy="" className={styles.manifest} aria-label={tr("Port call schedule in UTC","挂靠计划与实绩，时间为 UTC")}>
              {[
                [tr("Departure","开航"),june(16,"03:00"),"03:15"],
                [tr("Arrival","抵港"),june(18,"08:00"),selected===2?"15:20":tr("Pending","待确认")],
                [tr("Berthing","靠泊"),june(18,"11:00"),tr("Pending","待确认")],
              ].map(([label,plan,actual],i)=>
                <div key={i} data-port-call={i} data-highlight={i===0?selected===0:i===1?selected===1:selected===2}>
                  <dt>{label} <span>{tr("Due","计划")} {plan}</span></dt>
                  <dd><span>{tr("Actual","实际")}</span> <b>{actual}</b></dd>
                </div>
              )}
            </dl>
            <figcaption data-copy="">
              <span>{tr("Shipment S–07 · Container C–04","货运单 S–07 · 集装箱 C–04")}</span>
              <small>{tr("Simulated cargo and port call","货物与航次均为模拟数据")}</small>
            </figcaption>
          </figure>
          <div data-copy="" className={styles.editorial}>
            <div className={styles.intro} data-reveal="text"><h3>{english ? "Where are those twelve crates?" : <>那 12 箱外圈<br/>到哪了？</>}</h3>
            <p>{english
              ? "A container of bearing outer rings is due in port. My tracker checks carrier schedules, weather and local news for anything that could delay pickup."
              : "我做了一个海运监控站。用箱号就能跟船，查船期，再对照沿途天气、港口通告和当地新闻，提前判断提货会不会受影响。"}</p></div>
            <fieldset className={styles.picker} data-reveal="row">
              <legend>{english ? "Voyage updates" : "航次记录"}</legend>
              {reports.map((item, i) => <label key={item.status[0]}>
                <input type="radio" name={id+"update"} checked={selected===i} onChange={() => { selectAdvisory(null); select(i); setVoyage(i); setReplay(0); }} />
                <span>{item.label[lang]}</span>
              </label>)}
            </fieldset>
            <div className={styles.decision} data-reveal="text" aria-live="polite" aria-atomic="true">
              {reports.map((item, i) => <p key={item.status[0]} aria-hidden={i !== selected}>{item.result[lang]}</p>)}
            </div>
            <div className={styles.watch} data-reveal="row" role="group" aria-label={tr("What affects pickup","提货前要核对的信息")}>
              {[2,1,0].map(i=>
                <button key={i} type="button" aria-pressed={advisory===i} data-advisory={i}
                  onClick={()=>selectAdvisory(advisory===i?null:i)}>
                  <b>{watchNotes[i].source[lang]}</b>
                  <span>{watchNotes[i].note[lang]}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
