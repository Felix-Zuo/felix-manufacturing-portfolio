"use client";

import {ProjectLink} from "./ProjectRoom";
import { SealTray, countCards, counted, cardQuantity } from "./CountCards";

import {useNearbyArt} from "./useNearbyArt";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import styles from "./ErpCase.module.css";

// A synthetic, single-material excerpt of bearing-factory-offline's
// buildPlanningCalculations. The actual engine was run on both dates.
const plan = {
  needDay: 16, output: 120, perHub: 1, onHand: 80,
  incoming: 64, reserve: 8, pack: 25,
};
const arrivalDays = [15, 18] as const;

function CoverageScale({ requirement, english }: { requirement: number; english: boolean }) {
  const capacity = plan.onHand + plan.incoming;
  const limits = {
    "--on-hand": `${100 * plan.onHand / capacity}%`,
    "--target": `${100 * requirement / capacity}%`,
  } as CSSProperties;
  return (
    <div className={styles.coverage} style={limits} aria-hidden="true">
      <div className={styles.rail}>
        <div className={styles.ink}>
          <i className={styles.onHand} /><i className={styles.shortfall} /><i className={styles.delivery} />
        </div>
        <i className={styles.targetPin} />
      </div>
      <div className={styles.scaleLabels}><span>0</span><span>{requirement} {english ? "incl. reserve" : "件（含备用）"}</span></div>
    </div>
  );
}

function StocktakeSheet({ bothAreas, english }: { bothAreas: boolean; english: boolean }) {
  const t = (en: string, zh: string) => english ? en : zh;
  const cards = bothAreas ? countCards : countCards.slice(0, 1);
  const subtotal = counted(bothAreas);
  return (
    <figure className={styles.fig} lang={t("en", "zh-CN")} aria-label={t("Sample stock count", "库存盘点样例")} data-reveal="card" data-both={bothAreas}>
      <div className={styles.heading}>
        <div><p>{t("Month-end stocktake","月末盘点")}</p><h3>{t("Outer seals","外油封")}</h3></div>
        <div className={styles.due}><strong>{cards.length}</strong><span>{t(bothAreas ? "CARDS" : "CARD", "张盘点卡")}</span></div>
      </div>
      <div className={styles.planLine}><span>{t("Count method","盘点方式")}</span><strong>{t("Full boxes + loose pieces","整箱和散件分别计数")}</strong></div>
      <div className={styles.part}>
        <div><span>{t("Material","物料")}</span><strong>{t("Outer seal","外油封")}</strong></div>
        <div><span>{t("Pack quantity","每箱数量")}</span><strong>{t("25 ea / box","每箱 25 件")}</strong></div>
      </div>
      <ul className={styles.cardTray} aria-label={t("Area count cards","分区盘点卡")}>
        {countCards.map((card, index) => {
          const included = index < cards.length;
          const area = t(card.area, index === 0 ? "仓库货架" : "线边货架");
          return <li key={card.area} data-filled={included}>
            {!included && <div className={styles.waiting}><strong>{area}</strong><span>{t("Awaiting card","待提交")}</span></div>}
            <div className={styles.countCard} aria-hidden={!included}>
              <strong>{area}</strong>
              <span className={styles.cardLine}>{card.boxes} × {card.perBox} + {t(`${card.loose} loose`, `散件 ${card.loose} 件`)}</span>
              <svg viewBox="0 0 176 66" preserveAspectRatio="xMinYMid meet" className={styles.cartons} aria-hidden="true">
                <SealTray card={card}/>
              </svg>
              <span className={styles.cardQty}>{cardQuantity(card)} {t("ea","件")}</span>
            </div>
          </li>;
        })}
      </ul>
      <div className={styles.merge} aria-hidden="true"><i /><i /></div>
      <div className={styles.result} aria-live="polite" aria-atomic="true">
        <div><span>{t("Counted subtotal","已盘数量")}</span><strong key={subtotal} className={styles.reading}>{subtotal}<small>{t("ea","件")}</small></strong></div>
        <div className={styles.cardReview}><span>{t("Reconciliation","核对进度")}</span><strong>{bothAreas ? t("Awaiting review","待复核") : t("Counting","盘点中")}</strong></div>
      </div>
      <figcaption><span>{t("Sample count cards","模拟盘点卡")}</span><span>{t("Inventory posting · None","尚未调整库存")}</span></figcaption>
    </figure>
  );
}

// Use the same clock as the graphics. Only the threshold crossing changes
// React state. A date or count chosen by hand always takes precedence.
function useDocket(){
  const ref=useRef<HTMLDivElement>(null);
  const subscribe=useCallback((notify:()=>void)=>{
    const stage=ref.current!;
    const observer=new MutationObserver(notify);
    observer.observe(stage,{attributes:true,attributeFilter:["style"]});
    return ()=>observer.disconnect();
  },[]);
  const read=useCallback(()=>{
    const p=ref.current?.style.getPropertyValue("--chapter-progress");
    return !p||Number(p)>.54;
  },[]);
  const ready=useSyncExternalStore(subscribe,read,()=>true);
  return {ref,ready};
}

export function ErpCase({english,count=false}:{english:boolean;count?:boolean}) {
  const t = (en: string, zh: string) => english ? en : zh;
  const desk=useRef<HTMLElement>(null);
  useNearbyArt(desk);
  const {ref,ready}=useDocket();
  const hash=count?"#stocktake":"#erp";
  const [override,setOverride]=useState<boolean|null>(()=>{
    if(typeof location==="undefined"||location.hash!==hash)return null;
    const shot=Number(new URLSearchParams(location.search).get("shot"));
    return [1,2].includes(shot)?shot===2:null;
  });
  const planning=!count;
  const bothAreas=count && (override??ready);
  const arrival=(override??ready)?18:15;
  useEffect(()=>{
    function fromExample(){
      if(location.hash!==hash)return;
      const shot=Number(new URLSearchParams(location.search).get("shot"));
      if(shot===1 || shot===2)setOverride(shot===2);
    }
    window.addEventListener("folio-project",fromExample);
    return ()=>window.removeEventListener("folio-project",fromExample);
  },[hash]);
  const id = useId();
  const onTime = arrival <= plan.needDay;
  const available = plan.onHand + (onTime ? plan.incoming : 0);
  const required = plan.output * plan.perHub;
  const shortage = Math.max(0, required + plan.reserve - available);
  const proposal = Math.ceil(shortage / plan.pack) * plan.pack;

  return (
    <section ref={desk} id={count?"stocktake":"erp"} data-erp={count?"count":"plan"} data-reading-static="" className={styles.case} aria-labelledby={id + "-title"}>
      <div className={styles.spread}>
        <div className={styles.copy} data-copy="">
          <h2 id={id + "-title"} data-reveal="title">{planning?t("Factory ERP","工厂 ERP"):t("Stocktake","现场盘点")}</h2>
          <p className={styles.access}>{planning
            ?t("I built a lightweight ERP for a bearing plant. It brings material plans, stock movements, shift reports and deliveries into one place.","我给轴承厂做了一套轻量 ERP。计划员查缺料，仓库记收发，车间报产量，跟单员能看到哪些订单还没备齐。")
            :t("On the floor, the same part can sit in two places. I built phone-based count cards so each team can record what’s in front of them.","同一种料有时放在两个地方。我做了手机盘点卡，仓库和线边各自记下眼前的整箱和散件。")}</p>
          {planning ? <>
          <p className={styles.lead} data-reveal="text">{english
            ? "Will the seals arrive before the line needs them?"
            : "这批油封，赶得上装配吗？"}</p>
          <p data-reveal="text" data-delay="1">{english
            ? "We need 120 seals on 16 April plus eight spares. With 80 on hand and the next 64 delayed until the 18th, we’re short by 48. Two packs of 25 cover the gap."
            : "4 月 16 日装配要用 120 件外油封，另留 8 件备用。仓库有 80 件。在途的 64 件一旦晚到 18 日，开工时就差 48 件，按每包 25 件补两包。"}</p>
          <fieldset className={styles.picker} data-reveal="row" data-delay="2">
            <legend>{english ? "Delivery of 64 seals" : "64 件油封到货日"}</legend>
            <div>{arrivalDays.map(day => (
              <label key={day}>
                <input type="radio" name={id + "-arrival"} value={day} checked={arrival === day} onChange={() => setOverride(day===18)} />
                <span>{day===15?t("15 Apr · 16 spare","4 月 15 日 · 余 16 件"):t("18 Apr · 48 short","4 月 18 日 · 缺 48 件")}</span>
              </label>
            ))}</div>
          </fieldset>
          </> : <>
            <p className={styles.lead} data-reveal="text">{english ? "Two locations, one total" : "两张卡，合成一个数"}</p>
            <p data-reveal="text" data-delay="1">{english
              ? "In this sample the warehouse counts 54 seals and the line counts 31. The reviewer can trace all 85 back to the two cards before changing stock."
              : "这次月末盘点，仓库有 54 件，线边有 31 件。合起来 85 件，复核人可以回查每一张原卡，核准后才调整库存。"}</p>
            <fieldset className={styles.picker} data-reveal="row" data-delay="2">
              <legend>{english ? "Count cards included" : "汇总哪些区域的盘点卡"}</legend>
              <div>{[false, true].map(both => (
                <label key={String(both)}>
                  <input type="radio" name={id + "-count"} checked={bothAreas === both} onChange={() => setOverride(both)} />
                  <span>{english ? (both ? "Stores + line-side" : "Stores only") : (both ? "仓库和线边" : "仅仓库")}</span>
                </label>
              ))}</div>
            </fieldset>
          </>}
          <ProjectLink id="erp" lang={english?"en":"zh"} sample={count?(bothAreas?3:2):arrivalDays.indexOf(arrival)}/>
          {count && <aside className={styles.units}>
            <span>{t("Steel balls are counted in pieces but recorded in tens of thousands.","钢球按粒清点，入账时还要换成万粒。")}</span>
            <strong>{t("12,000 pieces = 1.2 × 10,000","12,000 粒 = 1.2 万粒")}</strong>
          </aside>}
          {!count && <details className={styles.workflows} data-reveal="row" data-delay="3">
            <summary>{english ? "More in the ERP" : "系统里的其他功能"}</summary>
            <dl>
              <div><dt>{english ? "Warehouse" : "仓库"}</dt><dd>{english ? "Stock updates when parts enter or leave the warehouse. If an entry is wrong, a reviewer can approve a correction and keep the original in the record." : "零件入库或出库后，库存随之更新。登记错误时，经复核可以补一条冲销记录，原记录保留。"}</dd></div>
              <div><dt>{english ? "Shop floor" : "生产现场"}</dt><dd>{english ? "Shift reports feed output and reject summaries. Scrap and stock counts have their own records, including recount history." : "报工汇总产量和不良数量，废品与盘点分别登记，需要核对数量时，可以调出每次复点的记录。"}</dd></div>
              <div><dt>{english ? "Delivery" : "交付"}</dt><dd>{english ? "Shipment plans link to demand. The planner can see which scheduled dispatches may be short of stock on the shipping date." : "发货计划关联需求，计划员能查出哪些批次在发货前还没备齐货。"}</dd></div>
              <div><dt>{english ? "Personal planning" : "个人计划"}</dt><dd>{english ? "Each person can write and archive a daily plan or start from an editable draft. Manager-assigned work is tracked separately." : "员工可以自己写每日计划，也可以从草稿改起，写好后归档。管理员给员工派发的任务单独记录。"}</dd></div>
            </dl>
          </details>}
        </div>
        <div ref={ref} className={styles.docket} data-docket="" data-motion-stage={count?"erp-count":"erp-order"} data-chapter-stop="" data-chapter-duration={count?1930:2480} data-reading-static="">
          <div className={styles.bench}>
          <div className={styles.folder} data-late={planning && !onTime}>
          <div className={styles.counterfoils} aria-hidden="true">
            <div className={styles.storeSlip}>
              <span>{planning ? t("Warehouse balance", "仓库现存") : t("Stores rack", "仓库货架")}</span>
              <b>{planning ? plan.onHand : cardQuantity(countCards[0])}<small>{t("ea", "件")}</small></b>
              <i/>
            </div>
            <div className={styles.lineSlip} data-supply-date="">
              <span>{planning ? t("Incoming delivery", "预计到货") : t("Line-side rack", "线边货架")}</span>
              <b>{planning ? plan.incoming : bothAreas ? cardQuantity(countCards[1]) : "—"}<small>{planning || bothAreas ? t("ea", "件") : t("pending", "待提交")}</small></b>
              <i/>
            </div>
          </div>
          <div className={styles.filedSheet} key={planning ? "plan" : "count"}>
        {planning ? <figure className={styles.fig} lang={t("en", "zh-CN")} aria-label={t("Sample materials plan", "物料计划样例")} data-reveal="card" data-short={shortage > 0}>
          <div className={styles.heading}>
            <div><p>{t("Assembly schedule","装配计划")}</p><h3>{t("Hub assembly","轮毂轴承装配")}</h3></div>
            <div className={styles.due}>{!english && <span>4 月</span>}<strong>16</strong><span>{t("APR","日")}</span></div>
          </div>
          <div className={styles.planLine}><span>{t("Scheduled output","计划产量")}</span><strong>{t("120 hubs","120 套轮毂轴承")}</strong></div>
          <div className={styles.part}>
            <div><span>{t("Active BOM / Rev A","物料清单 · A 版")}</span><strong>{t("Outer seal","外油封")}</strong></div>
            <div><span>{t("Usage per hub","每套用量")}</span><strong>{t("1 ea","1 件")}</strong></div>
          </div>
          <table className={styles.balance}>
            <caption>
              <div className={styles.coverageHead}><span>{t("Available by assembly","装配日可用数量")}</span><strong key={available} className={styles.reading}>{available} {t("ea","件")}</strong></div>
              <CoverageScale requirement={required + plan.reserve} english={english} />
            </caption>
            <thead><tr><th scope="col">{t("Source","项目")}</th><th scope="col">{t("Quantity","数量")}</th></tr></thead>
            <tbody>
              <tr><th scope="row">{t("Warehouse balance","仓库现存")}</th><td>{t("80 ea","80 件")}</td></tr>
              <tr><th scope="row">{t("Incoming delivery","预计到货")} <small>{english ? `64 ea · due April ${arrival}` : `64 件 · 预计 4 月 ${arrival} 日到货`}</small></th><td>{onTime ? "+64" : "+0"} {t("ea","件")}</td></tr>
              <tr><th scope="row">{t("Required by BOM","按物料清单计算的用量")}</th><td>{required} {t("ea","件")}</td></tr>
              <tr><th scope="row">{t("Safety stock to retain","需保留的安全库存")}</th><td>{t("8 ea","8 件")}</td></tr>
            </tbody>
          </table>
          <div className={styles.result} aria-live="polite" aria-atomic="true">
            <div><span>{t("Material shortage","缺料数量")}</span><strong key={shortage} className={styles.reading}>{shortage}<small>{t("ea","件")}</small></strong></div>
            <div><span>{t("Purchase proposal","建议采购量")}</span><strong key={proposal} className={styles.reading}>{proposal}<small>{t("ea","件")}</small></strong></div>
          </div>
          <div className={styles.verdict}>
            <strong>{onTime ? t("Covered", "齐套") : t("Short", "缺料")}</strong>
          </div>
          <figcaption><span>{t("Sample production plan","模拟生产计划")}</span><span>{t("Pack size · 25 ea","每包 25 件")}</span></figcaption>
        </figure> : <StocktakeSheet bothAreas={bothAreas} english={english} />}
          </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
