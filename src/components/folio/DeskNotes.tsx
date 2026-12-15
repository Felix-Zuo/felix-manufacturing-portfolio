"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { firstOf, returnIndex, shots, type Locale } from "./guidedShots";
import styles from "./DeskNotes.module.css";
import { usePanelTransition } from "./usePanelTransition";

const scheduleSource = "https://github.com/Felix-Zuo/factory-production-notice-agent/blob/main/sample_data/scheduling_plan.json";

function ReleaseRecord({ en }: { en: boolean }) {
  return <figure className={styles.ledger} lang={en ? "en" : "zh-CN"}>
    <figcaption>{en ? "Release record" : "订单放行记录"} <span>{en ? "Public sample" : "公开样例"}</span></figcaption>
    <div className={styles.orderId}>SO-2026-OPS-001</div>
    <div className={styles.release}>
      <p className={styles.quantity}>1,200 <span>{en ? "kits" : "套"}</span></p>
      <span className={styles.stamp} aria-hidden="true">{en ? "For review" : "待复核"}</span>
    </div>
    <p className={styles.product}>{en ? "Modular Control Kit A100" : "A100 模块化控制组件"}</p>
    <dl className={styles.checks}>
      <div><dt>{en ? "Capacity · source trace" : "产能与来源追溯"}</dt><dd>{en ? "Passed (2)" : "2 项通过"}</dd></div>
      <div><dt>{en ? "Material · policy · quality" : "物料、合规与质量"}</dt><dd>{en ? "Review (3)" : "3 项待复核"}</dd></div>
      <div><dt>{en ? "Operations manager" : "营运经理"}</dt><dd>{en ? "Sign-off pending" : "待签字"}</dd></div>
    </dl>
  </figure>;
}

function ShiftRecord({ en }: { en: boolean }) {
  return <figure className={styles.ledger} lang={en ? "en" : "zh-CN"}>
    <figcaption>{en ? "Shift register" : "班次交接记录"} <span>{en ? "25 Jun 2026" : "2026 年 6 月 25 日"}</span></figcaption>
    <div className={styles.shiftRow}>
      <div className={styles.orderId}>WO-MFG-260625-A01</div>
      <p className={styles.shiftTitle}>{en ? "Drive Control Cabinet" : "驱动控制柜"} <strong>R3</strong></p>
      <p className={styles.shiftTime}>{en ? "Line A" : "A 线"} · 08:00–14:00</p>
      <p className={styles.due}>{en ? "96 sets" : "96 套"} <span>{en ? "Due 27 Jun" : "6 月 27 日交付"}</span></p>
    </div>
    <div className={styles.shiftRow}>
      <div className={styles.orderId}>WO-MFG-260625-B01</div>
      <p className={styles.shiftTitle}>{en ? "Sensor Hub Assembly" : "传感器集线器总成"} <strong>R2</strong></p>
      <p className={styles.shiftTime}>{en ? "Line B" : "B 线"} · 14:30–19:30</p>
      <p className={styles.due}>{en ? "72 sets" : "72 套"} <span>{en ? "Due 28 Jun" : "6 月 28 日交付"}</span></p>
    </div>
  </figure>;
}

export function DeskNotes({ lang, initialShot }: { lang: Locale; initialShot: number }) {
  const en = lang === "en";
  const [which, setWhich] = useState(initialShot === 2 ? 1 : 0);
  const panel = usePanelTransition<HTMLElement>(which);
  const release = which === 0;
  const origin = firstOf("judgment") + which;
  const from = encodeURIComponent(shots[returnIndex(origin)].file);
  const project = release
    ? `/cinematic-lab/folio?lang=${lang}&view=read&project=ops-platform&from=${from}#practice`
    : `/cinematic-lab/folio/notice?lang=${lang}&from=${from}`;

  function selectRecord(index: number) {
    setWhich(index);
    const url = new URL(location.href);
    url.hash = "judgment";
    url.searchParams.set("shot", String(index + 1));
    history.replaceState(history.state, "", url);
  }

  return <section id="judgment" className={styles.notes} aria-labelledby="desk-title">
    <div className={styles.inside}>
      <div className={styles.heading}>
        <h2 id="desk-title">{en ? "Notes from the floor" : "车间手记"}</h2>
      </div>
      <article ref={panel} className={styles.spread} aria-labelledby="desk-decision">
        <div className={styles.decision}>
          <div className={styles.recordSelector} role="group" aria-label={en ? "Work records" : "工作记录"}>
            {[en ? "Order release" : "订单放行", en ? "Shift handover" : "班次交接"].map((name, index) =>
              <button type="button" key={index} aria-pressed={which === index} onClick={() => selectRecord(index)}>{name}</button>
            )}
          </div>
          {release ? <>
            <p className={styles.source}>{en ? "Operations prototype · synthetic order" : "订单审批工具 · 模拟订单"}</p>
            <h3 id="desk-decision">{en ? "We have capacity. Can we release the order?" : "产能足够，订单就能放行吗？"}</h3>
            <p>{en
              ? "The line can make all 1,200 kits in this sample order. But we’re still waiting on two material checks, and Quality has flagged operation OP-40."
              : "这张模拟订单要交 1,200 套控制组件。车间排得下，可两种物料还没核实，质量同事也标记了 OP-40 工序。"}</p>
            <p>{en
              ? "I’d ask the planner to confirm the materials, the trade team to check the flagged rules, and Quality to check the first part and its serial-number label. Then the operations manager can decide whether to release the order."
              : "我会请计划员确认这两种料，请合规同事核对相关贸易规定，请质量同事检查首件和序列号标签。三项都有结果后，再交营运经理决定是否放行。"}</p>
          </> : <>
            <p className={styles.source}>{en ? "Production notice tool · sample schedule" : "生产通知单工具 · 样例排程"}</p>
            <h3 id="desk-decision">{en ? "Which drawing goes to the next shift?" : "下一班该用哪张图纸？"}</h3>
            <p>{en
              ? "The day shift’s sheet pairs A01 with drawing R3 for 96 drive control cabinets. B01 is a separate order for 72 sensor hub assemblies, due 28 June."
              : "白班的 A01 做 96 套驱动控制柜，用 R3 图纸。中班的 B01 是另一张单，做 72 套传感器集线器总成，6 月 28 日交付。"}</p>
            <p>{en
              ? "For the 14:30 handover, I’d put B01 and R2 together on the notice, alongside the quantity and due date. The incoming team can match the drawing to its own order before starting assembly."
              : "14:30 交班时，我会在通知单上把 B01 和 R2 写在一起，旁边列上数量、交期。接班的人开工前就能按自己的工单核图。"}</p>
          </>}
          <div className={styles.links}>
            <a href={project}>{release
              ? (en ? "See all six checks" : "查看六项放行检查")
              : (en ? "Open the notice workbench" : "打开通知单工作台")} <ArrowUpRight size={15} aria-hidden="true"/></a>
            {!release && <a href={scheduleSource} target="_blank" rel="noreferrer">{en ? "View the source schedule" : "查看排程原表"} <ArrowUpRight size={15} aria-hidden="true"/></a>}
          </div>
        </div>
        <div className={styles.fileStage} data-motion-stage="handover-notes" data-chapter-stop="" data-chapter-duration="1450" data-reading-static="">
          <div className={styles.folderBack} aria-hidden="true"/>
          <div className={styles.fileLeaf} aria-hidden="true"/>
          {release ? <ReleaseRecord en={en}/> : <ShiftRecord en={en}/>}
        </div>
      </article>
    </div>
  </section>;
}
