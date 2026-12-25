"use client";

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
  {
    name: copy("甘特图与里程碑", "Gantt charts and milestones"),
    body: copy(
      "我把图纸确认、工装到位、设备调试和交付排在同一张图上。某个节点延误时，先看谁在等它，再与相关负责人调整顺序，确认新的交期。",
      "I put drawing approval, tooling availability, equipment trials and delivery on one timeline. If a date slips, I check which tasks depend on it and agree on a revised sequence and delivery date with the people responsible."
    ),
  },
  {
    name: copy("精益改善", "Lean improvement"),
    body: copy(
      "我会沿着物料的实际路线看一遍，用价值流图把加工和等待的时间分开。再对照各工序的节拍和积料位置，判断先改哪一步最有用。",
      "I follow the material through the line and use a value stream map to separate processing time from waiting time. Comparing cycle times with where parts actually queue helps me decide which step to improve first."
    ),
  },
  {
    name: copy("六西格玛", "Six Sigma"),
    body: copy(
      "遇到反复出现的质量问题，我先和质量、工艺同事确定测什么、怎么测，再按机台或批次比较数据。找到可能的原因后做验证，改完用同一指标持续跟踪。",
      "For a recurring quality issue, I work with quality and process engineering to agree on what to measure and how. We compare machines or batches, test the suspected cause, then track the same measure after the change."
    ),
  },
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
          <h2 id="customer-programs-title" data-reveal="title">{english ? "Customer programs" : "客户项目"}</h2>
          <p data-reveal="text">{english
            ? "I take bearing projects from the first drawing to delivery, working with customers, suppliers and the engineers on the line."
            : "从确认第一张图纸到交付，我负责把客户的要求讲清楚，和研发、供应商、车间一起解决影响交付的问题。"}</p>
          </div>
          <div className={styles.orbit} data-orbit="" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" loading="lazy" fetchPriority="low" width="1120" height="896" src="/portfolio/folio/hub-orbit/hub-000.webp" draggable={false}/>
          </div>
          </header>
        <ProjectMarquee lang={lang} suspended={selection !== null} onSelect={openProgram}/>

        </div>
        <div id="hub" data-plane="hub-specimen" className={styles.productPage}>
        <div className={styles.current} data-motion-stage="hub-specimen" data-chapter-stop="" data-chapter-duration="1550">
          <div>
            <h3 className={styles.subheading}>{english ? "Programs I manage from start to delivery" : "从技术对接到交付，我全程跟进的项目"}</h3>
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
        <div id="markets" data-plane="market-atlas" className={styles.globalPage}>
        <div className={styles.earlier} data-motion-stage="prior-programs">
          <h3 className={styles.subheading}>{english ? "Earlier programs" : "此前跟进的项目"}</h3>
          <ul className={styles.priorList}>
            {priorPrograms.map(program => (
              <li key={program.id} data-reveal="row">
                <ProgramCard program={program} lang={lang} onOpen={openProgram} earlier/>
              </li>
            ))}
          </ul>
          <MarketAtlas lang={lang}/>
        </div>

        </div>
        <div id="methods" data-plane="management" className={styles.planPage}>
        <div className={styles.management} data-chapter-stop="" data-motion-stage="management" data-chapter-duration="1140">
          <div className={styles.approach}>
            <h3 data-reveal="title" id="program-management" tabIndex={-1}>{english ? "Keeping a program on track" : "我怎样推进项目"}</h3>
            <p>{english
              ? "When a customer raises a technical issue, I clarify the requirement with R&D and explain the implications to the customer. With quality, process engineering and production, I turn the agreed changes into actions with owners and due dates."
              : "客户提出技术问题，我先和研发把要求弄清楚，再向客户解释它对产品和交付的影响。需要整改的，我和质量、工艺、生产一起拆成具体事项，定下负责人和完成时间。"}</p>
            <p>{english
              ? "I check tooling and spare parts with suppliers and confirm equipment readiness with the machine builders. I chair follow-up meetings, chase open actions and keep the customer informed about order dates, quality issues and engineering changes."
              : "我向供应商跟进工装和配件，和设备厂家确认设备何时就绪。项目会上由我逐项跟进，尤其是影响交货的质量、工艺问题和工程变更，再把结果和订单交期答复客户。"}</p>
          </div>
          <div className={styles.methods}>
            <svg className={styles.network} viewBox="0 0 510 126" aria-hidden="true">
              <defs><pattern id="day" width="34" height="126" patternUnits="userSpaceOnUse"><path d="M0 0V126" stroke="currentColor" opacity=".23"/></pattern></defs>
              <rect width="510" height="126" fill="url(#day)"/>
              <path d="M0 17H90C110 17 100 46 120 46H212C232 46 222 76 242 76H375C395 76 386 105 406 105H503" fill="none" pathLength="1"/>
              {[ [6,17,84],[120,46,92],[242,76,133],[406,105,96] ].map(([x,y,w])=><rect key={x} x={x} y={y-6} width={w} height="12" rx="2"/>)}
            </svg>
            <h4>{english ? "Tools I use" : "常用的管理与改善工具"}</h4>
            {methods.map((method, index) => (
              <details key={method.name.en} open={index === 0} name="program-management-methods">
                <summary>{method.name[lang]}<span aria-hidden="true" className={styles.indicator}/></summary>
                <p>{method.body[lang]}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      </div>
      {selection && <ProgramDetail program={selection.program} current={currentPrograms.includes(selection.program)}
        opener={selection.opener} lang={lang} onDone={closeProgram}/>}
    </section>
  );
}
