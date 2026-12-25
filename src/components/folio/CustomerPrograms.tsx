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
  {name:copy("甘特图","Gantt charts"),
    body:copy("把工装、设备调试和交付排在一起。哪项晚了，先看后面谁在等。","I map tooling, equipment trials and delivery together to see who has to wait if a date slips.")},
  {name:copy("精益改善","Lean"),
    body:copy("跟着物料走一遍，把加工和等待分开，找出工件排队的地方。","I walk the line and separate processing time from waiting time to see where work piles up.")},
  {name:copy("六西格玛","Six Sigma"),
    body:copy("按机台和批次比较数据，验证原因，改完再用同一指标跟踪。","I compare machines and batches, test a suspected cause and track the same measure after the fix.")},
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
        <div className={styles.management} data-chapter-stop="" data-motion-stage="management" data-chapter-duration="1820">
          <div className={styles.approach}>
            <h3 data-reveal="title" id="program-management" tabIndex={-1}>{english ? "Keeping a program on track" : "我怎样推进项目"}</h3>
            <p>{english
              ? "When a customer raises a technical issue, I clarify the requirement with R&D and explain the implications to the customer. With quality, process engineering and production, I turn the agreed changes into actions with owners and due dates."
              : "客户提出技术问题，我先找研发核实，再把对产品和交期的影响讲清楚。需要整改的，我会叫上质量、工艺和生产同事，把每件事落到具体的人和日期。"}</p>
            <p>{english
              ? "I check tooling and spare parts with suppliers and confirm equipment readiness with the machine builders. I chair follow-up meetings, chase open actions and keep the customer informed about order dates, quality issues and engineering changes."
              : "开项目会之前，我会先问清楚工装、配件和设备各自还要多久到位。会上逐项确认进展，会后追到有结果，再回复客户。"}</p>
          </div>
          <div className={styles.methods}>
            <svg data-gantt="" className={styles.network} viewBox="0 0 510 126" aria-hidden="true">
              <defs><pattern id="day" width="34" height="126" patternUnits="userSpaceOnUse"><path d="M0 0V126" stroke="currentColor" opacity=".23"/></pattern></defs>
              <rect width="510" height="126" fill="url(#day)"/>
              <path d="M0 17H90C110 17 100 46 120 46H212C232 46 222 76 242 76H375C395 76 386 105 406 105H503" fill="none" pathLength="1"/>
              {[ [6,17,84],[120,46,92],[242,76,133],[406,105,96] ].map(([x,y,w])=><rect key={x} x={x} y={y-6} width={w} height="12" rx="2"/>)}
            </svg>
            <div className={styles.captions} aria-hidden="true">
              {(english ? ["Drawings","Tooling","Trials","Delivery"] : ["核图","工装","调试","交付"]).map(name=><span key={name}>{name}</span>)}
            </div>
            <dl className={styles.playbook}>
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
