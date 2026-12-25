"use client";

import {ProjectLink} from "./ProjectRoom";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import styles from "./ShippingCase.module.css";
import { VoyageFilm } from "./VoyageFilm";
import { ShippingChart } from "./ShippingChart";

// Synthetic voyage and port diagram. The public product distinguishes a
// schedule-based position, an overdue ETA and a recorded port arrival.
const reports = [
  {
    label: ["Under way", "已开航"], day: 17, at: "14:00", status: ["Under way", "在途"],
    guide: ["Schedule-based route estimate", "根据船期推算航线"],
    result: ["Departure was recorded at 03:15. Until another position comes in, the map shows the expected route.", "记录显示船在 03:15 开航。下一条船位报告到来前，地图上显示的是预计航线。"],
  },
  {
    label: ["ETA passed", "抵港逾期"], day: 18, at: "14:00", status: ["Arrival overdue", "已过预计到港时间"],
    guide: ["Anchorage reference area", "锚地参考位置"],
    result: ["Arrival was due six hours ago. There’s still no port record, and the terminal has holiday hours. I’d ask the agent when the ship can berth before changing the receiving plan.", "船原定六小时前抵港，现在还没有到港记录。赶上码头假期，我会先问船代什么时候能靠泊，再调整收货计划。"],
  },
  {
    label: ["Arrival recorded", "已确认到港"], day: 18, at: "16:00", status: ["At port", "已抵港"],
    guide: ["Port-area reference point", "港区参考位置"],
    result: ["Port arrival is recorded at 15:20. Berthing and cargo handling still need confirmation before the receiving team can arrange collection.", "已确认船在 15:20 抵港。收货团队还要问清靠泊和卸货时间，才能安排提柜。"],
  },
] as const;

const watchNotes = [
  {
    source: ["Port notice", "港口通告"],
    note: ["Holidays, strikes and traffic restrictions can change gate hours. I’d check when the truck can enter and how many free days remain before estimating charges.",
      "假期、罢工或交通管制都可能改变码头开放时间。先核实货车什么时候能进、免费期还剩几天，再估算堆存费和滞箱费。"],
  },
  {
    source: ["Wind forecast", "风力预报"],
    note: ["Strong winds are a reason to check pilotage and berthing with the port agent. Revise the receiving slot when the port or carrier confirms a change.",
      "有大风预报，先找船代核对引航和靠泊安排。等港方或船公司确认，再调整收货时间。"],
  },
  {
    source: ["Carrier schedule", "船公司船期"],
    note: ["Compare the revised port calls across carriers, then verify the booked service’s ETA before reserving a receiving shift or sending a truck.",
      "先比较各家船公司最新的挂靠顺序，再核对这票货所订航次的预计到港时间，决定是否调整班次或派车。"],
  },
] as const;

export function ShippingCase({ english, initialShot = 2 }: { english: boolean; initialShot?: number }) {
  const [selected, select] = useState([1, 2, 3].includes(initialShot) ? initialShot - 1 : 1);
  const [voyage, setVoyage] = useState<"chart" | "film" | number>(() => typeof window !== "undefined"
    && location.hash === "#shipping" && new URLSearchParams(location.search).has("shot") ? selected : "chart");
  const [advisory, selectAdvisory] = useState(0);
  const id = useId();
  const lang = english ? 0 : 1;
  const report = reports[selected];
  const tr = (en: string, zh: string) => english ? en : zh;
  const june = (day: number, time: string) => tr(`${day} Jun ${time}`, `6月${day}日 ${time}`);
  const [chartReplay, setChartReplay] = useState(false);
  useEffect(()=>{
    function fromExample(){
      if(location.hash!=="#shipping")return;
      const step=Number(new URLSearchParams(location.search).get("shot"))-1;
      if(!reports[step])return;
      select(step);
      setVoyage(step);
      setChartReplay(false);
    }
    window.addEventListener("folio-project",fromExample);
    return ()=>window.removeEventListener("folio-project",fromExample);
  },[]);

  return (
    <section id="shipping" className={styles.shipping} aria-labelledby={id+"title"}>
      <div className={styles.inner} data-chapter-stop="" data-motion-stage="voyage" data-chapter-duration="3150">
        <div className={styles.head}>
          <h2 data-reveal="title" id={id+"title"}>{english ? "Shipping Control Tower" : "海运在途监控"}</h2>
          <div className={styles.destinations}>
          <ProjectLink id="shipping" lang={english?"en":"zh"} sample={selected}/>
          <a data-reveal="text" data-delay="1" href="https://shipping-control-tower.vercel.app/" target="_blank" rel="noreferrer">
            {english ? "Visit the live site" : "打开海运监控站"}<ArrowUpRight aria-hidden size={19}/>
          </a>
          </div>
        </div>
        <div className={styles.spread}>
          <figure className={styles.log} aria-label={tr("Sample voyage record", "模拟航次记录")}>

            <div className={styles.voyageStage} data-reading-static="">
              {!chartReplay ? <>
                <div className={styles.imprint}><strong>{tr("MV Blue Fern", "蓝蕨号")}</strong><span>BF–17</span></div>
                <ShippingChart english={english} risk={advisory} onReport={select} waypoint={typeof voyage === "number" ? voyage : null}/>
                <div className={styles.chartIndex} lang={english ? "en" : "zh-CN"}>
                  <ol aria-hidden="true">{reports.map((item, i) =>
                    <li key={item.status[0]} data-reached={i <= selected}>{item.label[lang]}</li>)}</ol>
                  <button type="button" onClick={() => setChartReplay(true)}>
                    <RotateCcw size={13} aria-hidden="true"/>{tr("Chart replay", "航图回放")}
                  </button>
                </div>
              </> : <VoyageFilm key={voyage} english={english} leg={typeof voyage === "number" ? voyage : null} selected={selected}
                onFull={() => setVoyage("film")} onChart={() => setChartReplay(false)}/>}
            </div>
            <div className={styles.readout} data-reveal="row">
              <div className={styles.time}><time>{june(report.day, report.at)} UTC</time>
                <strong key={report.status[0]}>{report.status[lang]}</strong>
              </div>
              <p>{report.guide[lang]}</p>
            </div>
            <details className={styles.manifest}>
              <summary>{tr("Port call schedule", "挂靠计划与实绩")} <span>UTC</span></summary>
            <table className={styles.schedule} data-reveal="row" data-delay="1">

              <thead><tr><th>{tr("Milestone","节点")}</th><th>{tr("Planned","计划")}</th><th>{tr("Recorded","实绩")}</th></tr></thead>
              <tbody>
                <tr><th scope="row">{tr("Departure","开航")}</th><td>{june(16,"03:00")}</td><td>{june(16,"03:15")}</td></tr>
                <tr><th scope="row">{tr("Port arrival","抵港")}</th><td>{june(18,"08:00")}</td><td>{selected === 2 ? june(18,"15:20") : tr("Pending","待确认")}</td></tr>
                <tr><th scope="row">{tr("Berthing","靠泊")}</th><td>{june(18,"11:00")}</td><td>{tr("Pending","待确认")}</td></tr>
              </tbody>
            </table>
            </details>
            <figcaption>
              <span>{tr("Shipment S–07 · Container C–04","货运单 S–07 · 集装箱 C–04")}</span>
              <small>{tr("Simulated cargo and port call","货物与航次均为模拟数据")}</small>
            </figcaption>
          </figure>
          <div className={styles.editorial}>
            <div className={styles.intro} data-reveal="text"><h3>{english ? "When should we send a truck?" : "这票货，哪天派车去提？"}</h3>
            <p>{english
              ? "I built a tracker that links container numbers to carrier schedules and port updates. Here’s how I’d plan pickup for twelve crates of bearing rings."
              : "我把船期和港口动态接在一起，让收货同事用箱号就能跟船。这一票有 12 箱轴承外圈，看看什么时候适合派车。"}</p></div>
            <fieldset className={styles.picker} data-reveal="row">
              <legend>{english ? "Read a voyage update" : "切换航次记录"}</legend>
              {reports.map((item, i) => <label key={item.status[0]}>
                <input type="radio" name={id+"update"} checked={selected===i} onChange={() => { select(i); setVoyage(i); setChartReplay(false); }} />
                <span>{item.label[lang]}</span>
              </label>)}
            </fieldset>
            <div className={styles.decision} data-reveal="text" aria-live="polite" aria-atomic="true">
              {reports.map((item, i) => <p key={item.status[0]} aria-hidden={i !== selected}>{item.result[lang]}</p>)}
            </div>
            <div className={styles.watch} data-reveal="row">
              <label>
                <span>{english ? "What I’d check" : "我会核对什么"}</span>
                <select value={advisory} onChange={event => selectAdvisory(Number(event.target.value))}>
                  {watchNotes.map((item, i) => <option key={item.source[0]} value={i}>{item.source[lang]}</option>)}
                </select>
              </label>
              <div aria-live="polite" aria-atomic="true"><p>{watchNotes[advisory].note[lang]}</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
