"use client";

import { BuildWeek } from "./BuildWeek";
import { Revision } from "./CaseInserts";
import { MarketAtlas } from "./MarketAtlas";
import { HubSpecimen } from "./HubSpecimen";
import { useCallback, useState } from "react";
import type { Locale } from "./guidedShots";
import { currentPrograms, priorPrograms, type CustomerProgram } from "./customerProgramData";
import { ProjectMarquee } from "./ProjectMarquee";
import { ProgramCard, ProgramDetail } from "./ProgramDetail";
import styles from "./CustomerPrograms.module.css";

const copy = (zh: string, en: string) => ({ zh, en });

const programs = [...currentPrograms, ...priorPrograms];

const methods = [
  {name:copy("甘特图","Gantt charts"),
    body:copy("工装晚一天到，先找出受影响的机台和班次。","If tooling slips a day, I check which machines and shifts it affects.")},
  {name:copy("精益改善","Lean"),
    body:copy("跟着物料走一遍，把加工和等待分开，找出工件排队的地方。","I time the work and the wait separately to find the queues.")},
  {name:copy("六西格玛","Six Sigma"),
    body:copy("按机台和批次比较数据，验证原因，改完再用同一指标跟踪。","I compare batches by machine, test a cause, then measure again.")},
] as const;

export function CustomerPrograms({ lang }: { lang: Locale }) {
  const english = lang === "en";
  const [selection, setSelection] = useState<{ program: CustomerProgram; opener: HTMLButtonElement } | null>(null);
  const openProgram = useCallback((id: string, opener: HTMLButtonElement) => {
    const program = programs.find(item => item.id === id);
    if (program) setSelection({program, opener});
  }, []);
  const closeProgram = useCallback(() => setSelection(null), []);

  return (
    <section id="programs" className={styles.section} lang={english ? "en" : "zh-CN"} aria-labelledby="customer-programs-title">
      <div className={styles.inside}>
        <div data-plane="program-intro" className={styles.front}>
          <header className={styles.header} data-motion-stage="program-intro" data-chapter-stop="" data-chapter-duration="1010">
          <div>
          <h2 id="customer-programs-title" data-reveal="title">{english ? <>From a 4×4<br/>to a washing<br/>machine.</> : <>从四驱车<br/>到洗衣机</>}</h2>
          <p data-reveal="text">{english
            ? "I followed four hub bearing programs through to delivery. Two were for passenger cars in Europe, one for a 4WD platform and one for a washing machine."
            : "说起轮毂轴承，大家先想到的多半是汽车。我全程跟进的四个项目里，两个是欧洲市场的乘用车，一个是四驱车型，还有一个用在洗衣机上。"}</p>
          </div>
          <div className={styles.orbit} data-orbit="" aria-hidden="true">
            <span className={styles.measureLines}/>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" loading="lazy" fetchPriority="low" width="1120" height="896" src="/portfolio/folio/hub-orbit/hub-000.webp?v=17" draggable={false}/>
          </div>
          </header>
        <ProjectMarquee lang={lang} suspended={selection !== null} onSelect={openProgram}/>

        </div>
        <div id="hub" data-plane="hub-specimen" className={styles.productPage}>
        <div className={styles.current} data-motion-stage="hub-specimen" data-chapter-stop="" data-chapter-duration="1550">
          <div data-copy="">
            <h3 className={styles.subheading}>{english ? "Gen 1 and Gen 3 hubs" : "两代轮毂轴承"}</h3>
            <ul className={styles.registry}>
              {currentPrograms.map(program => (
                <li key={program.id} data-reveal="row">
                  <ProgramCard program={program} lang={lang} onOpen={openProgram}/>
                </li>
              ))}
            </ul>
          </div>
          <HubSpecimen lang={lang}/>
        </div>

        </div>
        <Revision english={english}/>
        <div id="markets" data-plane="market-atlas" className={styles.globalPage}>
        <div className={styles.earlier} data-motion-stage="prior-programs">
          <MarketAtlas lang={lang}/>
          <div className={styles.previous} data-vanish="">
          <h3 className={styles.subheading}>{english ? "Earlier programs" : "此前跟进的项目"}</h3>
          <ul className={styles.priorList}>
            {priorPrograms.map(program => (
              <li key={program.id} data-reveal="row">
                <ProgramCard program={program} lang={lang} onOpen={openProgram} earlier/>
              </li>
            ))}
          </ul>
          <p>{english
            ? "I also worked on deep groove ball bearings, single- and double-row angular contact bearings, rollers and needle bearings with spherical outer rings."
            : "经手的产品包括深沟球轴承、角接触球轴承、双列角接触球轴承、滚轮，以及外圈带球面的滚针轴承。"}</p>
          </div>
        </div>
        </div>
        <div id="methods" data-plane="management" className={styles.planPage}>
        <div className={styles.management} data-chapter-stop="" data-motion-stage="management" data-chapter-duration="1820">
          <div className={styles.approach}>
            <div className={styles.planDate}>
              <b>C4-017</b> <span>{english?"13–17 April":"4 月 13 日至 17 日"}</span>
            </div>
            <h3 data-reveal="title" id="program-management" tabIndex={-1}>{english ? "Working back from Friday" : "从周五往回排"}</h3>
            <p>{english
              ? "For a Friday shipment we’d need to assemble on Thursday. That puts the trial on Wednesday, so I’d book the machine technician for Tuesday and check the drawing on Monday."
              : "这笔订单要赶周五发货，周四就得装配。再往前推，周三试产，周二得请设备厂家来调机。留给我们核对图纸的时间，只有周一了。"}</p>
            <p>{english
              ? "I lead the project meetings. For each customer concern, we agree on an owner, a deadline and a way to check the fix. I verify the results before I call the customer back."
              : "项目会上，我把客户的问题逐条列出来，和各部门定好负责人、完成日期和验收方法。散会后，我逐项核对整改结果，再答复客户。"}</p>
          </div>
          <div className={styles.methods}>
            <BuildWeek english={english}/>
            <dl data-approach="" className={styles.playbook}>
              {methods.map(method=><div key={method.name.en}>
                <dt>{method.name[lang]}</dt><dd>{method.body[lang]}</dd>
              </div>)}
            </dl>
          </div>
        </div>
      </div>
      </div>
      {selection && <ProgramDetail program={selection.program} current={currentPrograms.includes(selection.program)}
        opener={selection.opener} lang={lang} onDone={closeProgram}/>}
    </section>
  );
}
