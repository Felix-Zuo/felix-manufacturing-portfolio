"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight, Check, CornerDownRight } from "lucide-react";
import { portfolioProjects } from "@/data/portfolioProjects";
import styles from "./NoticeProof.module.css";

// Public synthetic orders from factory-production-notice-agent/sample_data/scheduling_plan.json.
// schedule_adapter.build_scheduled_notice_payload maps these order fields into the notices.
const orders = [
  {
    notice: "PN-2026-SCH-001", work_order: "WO-MFG-260625-A01",
    subject: "DRV-CTRL-220", name: "Drive Control Cabinet", zhName: "驱动控制柜",
    revision: "R3", quantity: 96, due_date: "2026-06-27",
    resources: [["RM-HOUSING-001", "Housing Kit", "壳体套件", "set"], ["RM-CONTROL-002", "Control Module", "控制模块", "pc"]],
    station: "Assembly Line A", zhStation: "装配 A 线",
    step: "Assemble housing and control module", zhStep: "组装壳体和控制模块",
  },
  {
    notice: "PN-2026-SCH-002", work_order: "WO-MFG-260625-B01",
    subject: "SEN-HUB-110", name: "Sensor Hub Assembly", zhName: "传感器集线器总成",
    revision: "R2", quantity: 72, due_date: "2026-06-28",
    resources: [["RM-HUB-110", "Hub Enclosure", "集线器外壳", "pc"], ["RM-PCBA-110", "Sensor PCBA", "传感器电路板", "pc"]],
    station: "Assembly Line B", zhStation: "装配 B 线",
    step: "Assemble enclosure and PCBA", zhStep: "组装外壳和电路板",
  },
] as const;

const fields = [
  { key: "work_order", path: "work_order", zh: "工单号", en: "Work order" },
  { key: "quantity", path: "quantity", zh: "计划数量", en: "Quantity" },
  { key: "due_date", path: "due_date", zh: "交期", en: "Due date" },
  { key: "revision", path: "subject.revision", zh: "物料版本", en: "Revision" },
] as const;

const project = portfolioProjects.find((item) => item.id === "notice-workbench")!;

export function NoticeProof({ english, onReturn, indexHref = "#work" }: {
  english: boolean;
  onReturn: () => void;
  indexHref?: string;
}) {
  const [orderIndex, selectOrder] = useState(0);
  const [fieldIndex, selectField] = useState(1);
  const id = useId();
  const order = orders[orderIndex];
  const field = fields[fieldIndex];
  const language = english ? "en" : "zh";

  function fieldButton(index: number) {
    const item = fields[index];
    return (
      <button key={item.key} type="button" className={styles.field}
        aria-pressed={fieldIndex === index} aria-controls={id + "-source"} onClick={() => selectField(index)}>
        <span>{item[language]}<CornerDownRight aria-hidden size={12} /></span>
        <strong>{order[item.key]}{item.key === "quantity" && <small>{english ? " sets" : " 套"}</small>}</strong>
      </button>
    );
  }

  return (
    <section className={styles.proof} aria-labelledby={id + "-title"} lang={english ? "en" : "zh-CN"}>
      <div className={styles.spread}>
        <div className={styles.editorial} data-folio-tools>
          <button className={styles.back} type="button" onClick={onReturn}>
            <ArrowLeft aria-hidden size={16} />{english ? "Back to the desk" : "回到工作台"}
          </button>
          <h2 className={styles.title} id={id + "-title"}>{english ? "Production Notice Studio" : "生产通知单"}</h2>
          <p className={styles.intro}>{english
            ? "The tool fills in the work order number, quantity and due date from the schedule. Select a field to check it against the original entry."
            : "工具从排程表里读出工单、数量和交期。发单前，当班同事可以点开字段，跟原表对一遍。"}</p>
          <fieldset className={styles.orders}>
            <legend>{english ? "Sample orders included with the tool" : "工具自带的排程样例"}</legend>
            {orders.map((item, index) => (
              <label key={item.work_order} className={styles.order}>
                <input type="radio" name={id + "-order"} checked={index === orderIndex} onChange={() => selectOrder(index)} />
                <span className={styles.choiceMark} aria-hidden><Check size={12} strokeWidth={2.6} /></span>
                <span><strong>{english ? item.name : item.zhName}</strong><small>{item.work_order}</small></span>
              </label>
            ))}
          </fieldset>
          <div className={styles.external}>
            <a className={styles.demo} href={project.liveUrl} target="_blank" rel="noreferrer">{english ? "View tool demo" : "查看工具演示"}<ArrowUpRight aria-hidden size={15} /></a>
            <a href={project.repoUrl} target="_blank" rel="noreferrer">{english ? "Source code" : "查看源码"}<ArrowUpRight aria-hidden size={15} /></a>
          </div>
        </div>
        <div className={styles.specimen}>
          <article data-folio-sheet className={styles.sheet} aria-label={english ? "Sample production notice" : "生产通知单样例"}>
            <header className={styles.printHead}>
              <span>{english ? "PLANNING CONTROL" : "生产计划部"}</span><span className={styles.sample}>{english ? "Sample" : "样例"}</span>
              <h3 data-folio-sheet-title className={styles.sheetTitle}>{english ? "Production Notice" : "生产通知单"}</h3>
            </header>
            <div className={styles.ids}>
              <div><small>{english ? "Notice ID" : "通知单号"}</small><strong>{order.notice}</strong></div>
              {fieldButton(0)}
              <div><small>{english ? "Requester" : "申请部门"}</small><strong>{english ? "Planning Control" : "生产计划部"}</strong></div>
            </div>
            <div className={styles.subject}><small>{english ? "Subject" : "产品名称"}</small><div><strong>{english ? order.name : order.zhName}</strong><code>{order.subject}</code></div></div>
            <div className={styles.items}>
              <h4>{english ? "Material requirements" : "物料需求"}</h4>
              <table>
                <thead><tr>
                  <th>{english ? "Material ID" : "物料编码"}</th>
                  <th>{english ? "Material" : "物料名称"}</th>
                  <th>{english ? "Qty / unit" : "单套用量"}</th>
                </tr></thead>
                <tbody>{order.resources.map(([code, name, zhName, resourceUnit]) => (
                  <tr key={code}><td>{code}</td><td>{english ? name : zhName}</td><td>1 {english ? resourceUnit : resourceUnit === "set" ? "套" : "件"}</td></tr>
                ))}</tbody>
              </table>
            </div>
            <div className={styles.fieldGrid} role="group" aria-label={english ? "Trace a field to the schedule" : "选择字段，核对排程来源"}>
              {fieldButton(1)}{fieldButton(2)}{fieldButton(3)}
            </div>
            <div className={styles.steps}>
              <h4>{english ? "Assembly instructions" : "装配要求"}</h4>
              <div><strong>OP10</strong><span>{english ? order.station : order.zhStation}</span></div>
              <p>{english ? order.step : order.zhStep}</p>
            </div>
            <div className={styles.printFoot}><span>{english ? "Production Control" : "生产管理"}</span><span>{order.notice}</span></div>
          </article>
          <div className={styles.source} data-folio-tools>
            <label className={styles.trace}>
              <span>{english ? "Trace field" : "追溯字段"}</span>
              <select value={fieldIndex} onChange={event => selectField(Number(event.target.value))} aria-controls={id + "-source"}>
                {fields.map((item, index) => <option key={item.key} value={index}>{item[language]}</option>)}
              </select>
            </label>
            <div className={styles.sourceField} id={id + "-source"} aria-live="polite" aria-atomic="true">
              <code>{field.path}</code><span aria-hidden>→</span><strong>{order[field.key]}</strong>
            </div>
          </div>
        </div>
        <a className={styles.continue} href={indexHref} data-folio-tools>{english ? "More shop-floor tools" : "看其他现场工具"}<ArrowDown aria-hidden size={16} /></a>
      </div>
    </section>
  );
}
