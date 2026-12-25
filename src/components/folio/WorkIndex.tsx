"use client";

import {ProjectLink} from "./ProjectRoom";

import Image from "next/image";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { useId, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { portfolioProjects } from "@/data/portfolioProjects";
import { PracticeCases } from "./PracticeCases";
import { usePanelTransition } from "./usePanelTransition";
import styles from "./WorkIndex.module.css";

const text = (zh: string, en: string) => ({ zh, en });

const cases = [
  {
    id: "takt-simulator",
    name: text("产线节拍仿真", "Factory Takt Simulator"),
    question: text("哪台机床拖慢了整条线？", "Where does the line stall?"),
    detail: text(
      "我把轮毂轴承产线搬进了仿真器。调整加工节拍、工位间的缓存量或搬运时间，就能看到零件在哪儿堆起来，下一台机器又要等多久。",
      "I modelled a wheel hub bearing line. Changing cycle times, buffer sizes or transfer times shows where parts queue up and which machines sit idle.",
    ),
    image: "/evidence/takt-simulator-workbench.png",
    alt: text("节拍仿真工作台中的工序连接、工位间暂存数量和运行状态", "The simulator showing connected stations, buffers and operating data"),
    caption: text("这次仿真进行到第 90 秒时，瓶颈落在 PROC-C-01。", "At 90 seconds, the simulator flags PROC-C-01 as the bottleneck."),
    figures: [["34",text("工位在等待", "stations waiting")],["9",text("工位在运行", "stations running")]],
    focus: [29.5,47],
  },
  {
    id: "notice-workbench",
    name: text("生产通知单", "Production Notice Studio"),
    question: text("让排程表直接出单", "From schedule to shop floor"),
    detail: text(
      "原来每张通知单都要查订单、找项目号，再把物料逐项抄进模板。我让工具从排程表取数，生成一张交给发单人复核的通知单。",
      "I used to look up the order, project and materials, then copy them into a template. My tool fills the notice from the schedule and leaves the final check to the person issuing it.",
    ),
    image: "/evidence/notice-output.png",
    alt: text("生成的生产通知单样张，包含订单、项目及物料行", "A generated sample production notice with order, project and material fields"),
    caption: text("样张中，96 套控制柜的图纸版本、用料和装配步骤都在同一页。", "This sample lists revision R3, the materials and the assembly steps for 96 control cabinets."),
    figures: [["≈30",text("分钟／手工制单", "min per notice by hand")],["<1",text("分钟／自动制单", "min with the tool")]],
    focus: [48,32],
  },
  {
    id: "excel-dashboard",
    name: text("营运数据工作台", "Operations Data Workbench"),
    question: text("合并五张营运报表", "Five reports, one view"),
    detail: text(
      "库存、需求、补货、产量和交付分别记在不同的表里。我统一了列名，让团队能在一页上核对总数，也能看到每个数字来自哪份表。",
      "Stock, demand, replenishment, production and deliveries were recorded in separate files. I matched their column names so the team can check totals together and see which files contributed to each one.",
    ),
    image: "/portfolio/folio/evidence/operations-sample.webp",
    alt: text("营运数据工作台显示汇总指标与可回查的输入来源", "The operating summary with spreadsheet inputs and source references"),
    caption: text("这组样例共 14 条记录，需求 135 件，已交付 50 件。", "In this 14-record sample, 50 of the 135 units requested have been delivered."),
    figures: [["5",text("份源报表", "source reports")],["1",text("张汇总表", "shared view")]],
    focus: [26.8,30.2],
  },
] as const;

const milestones = [
  {
    date: "2024.05 — 2025.05",
    title: text("从样品确认到订单交付", "From sample approval to delivery"),
    body: text("做汽车膜项目时，我先跟客户确认样品，再协调采购、生产和仓库，跟进每一批货的交付。", "I worked with customers to approve automotive film samples, then coordinated each shipment with purchasing, production and the warehouse."),
  },
  {
    date: "2025.05 — 2026.06",
    title: text("在菲律宾做生产与物料计划", "Production and materials planning in the Philippines"),
    body: text("我核对库存和在制品数量，跟进供应商交货和样品试验。生产通知单工具和产线仿真器，都是这段时间做的。", "I reconciled inventory and work in progress, tracked supplier deliveries and followed up on sample trials. This is where I built the notice tool and the line simulator."),
  },
  {
    date: "2026.06",
    title: text("营运部门主管", "Operations supervisor"),
    body: text("调任轮毂轴承工厂营运部门主管后，我带团队编制经营计划，协调客户项目扩大生产。分厂上线 ERP 时，我负责协调数据准备、测试和培训。", "I lead the operations team at a wheel hub bearing plant. We draw up operating plans and coordinate production ramp-ups for customer projects. I also coordinate data preparation, testing and training for the plant’s ERP rollout."),
  },
];

const sources = new Map(portfolioProjects.map((project) => [project.id, project]));

function ProofImage({ entry, lang }: {entry: typeof cases[number]; lang: "en" | "zh"}) {
  const glass = useRef<HTMLSpanElement>(null);
  function inspect(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== "mouse" || !glass.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(100,Math.max(0,(event.clientX - rect.left) / rect.width * 100));
    const y = Math.min(100,Math.max(0,(event.clientY - rect.top) / rect.height * 100));
    glass.current.style.setProperty("--target-x", x+"%");
    glass.current.style.setProperty("--target-y", y+"%");
  }
  function release() {
    glass.current?.style.removeProperty("--target-x");
    glass.current?.style.removeProperty("--target-y");
  }
  return <figure className={styles.exhibitFigure}>
    <a className={styles.frame} href={entry.image} target="_blank" rel="noreferrer"
      aria-label={lang === "en" ? "Open full-size image: "+entry.name.en : "打开原图："+entry.name.zh}>
      <span className={styles.artifact} onPointerMove={inspect} onPointerLeave={release} onPointerCancel={release}
        style={{"--rest-x":entry.focus[0]+"%", "--rest-y":entry.focus[1]+"%"} as CSSProperties}>
        <Image fill unoptimized sizes="(max-width: 740px) 93vw, 60vw" src={entry.image} alt={entry.alt[lang]} />
        <span ref={glass} className={styles.loupe} aria-hidden="true">
          <span className={styles.lens}>
            <Image fill unoptimized alt="" sizes="65vw" src={entry.image}/>
          </span>
        </span>
      </span>
      <span className={styles.expand}><Maximize2 size={16} aria-hidden="true"/></span>
    </a>
    <figcaption>{entry.caption[lang]}</figcaption>
  </figure>;
}

export function WorkIndex({ english, selected, onSelect, onOpenNotice, profile }: {
  english: boolean;
  selected: number;
  onSelect: (index: number) => void;
  onOpenNotice?: () => void;
  profile?: ReactNode;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const prefix = useId();
  const panel = usePanelTransition<HTMLDivElement>(selected);
  const lang = english ? "en" : "zh";
  const current = cases[selected];
  const project = sources.get(current.id)!;

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const positions: Record<string, number> = {
      ArrowRight: (index + 1) % cases.length,
      ArrowLeft: (index + cases.length - 1) % cases.length,
      ArrowDown: (index + 1) % cases.length,
      ArrowUp: (index + cases.length - 1) % cases.length,
      Home: 0,
      End: cases.length - 1,
    };
    const next = positions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={styles.paper}>
      <section id="work" className={styles.work} aria-labelledby={prefix + "work"}>
        <div className={styles.section} data-motion-stage="tools-register" data-chapter-stop="" data-chapter-duration="1420" data-reading-static="">
          <header className={styles.workHead}>
            <h2 id={prefix + "work"} data-reveal="title" className={styles.title}>
              {english ? "Shop-floor software" : "制造现场的工具"}
            </h2>
            <div className={styles.choices} role="tablist" aria-label={english ? "Select a project" : "选择项目"}>
              {cases.map((entry, index) => (
                <button key={entry.id} type="button" role="tab"
                  id={prefix + entry.id} aria-selected={selected === index}
                  aria-controls={prefix + "panel-" + index} tabIndex={selected === index ? 0 : -1}
                  ref={(element) => { tabs.current[index] = element; }}
                  onClick={() => onSelect(index)} onKeyDown={(event) => navigate(event, index)}>
                  {entry.name[lang]}
                </button>
              ))}
            </div>
          </header>
          <div className={styles.exhibit}>
            {cases.map((entry, index) => index === selected ? (
              <div ref={panel} key={entry.id} id={prefix + "panel-" + index} role="tabpanel" tabIndex={0}
                aria-labelledby={prefix + entry.id} className={styles.panel} data-case={entry.id}>
                <ProofImage entry={entry} lang={lang}/>
                <div className={styles.copy}>
                  <h3>{entry.question[lang]}</h3>
                  <dl className={styles.figures}>
                    {entry.figures.map(([number,label])=><div key={number}>
                      <dt>{label[lang]}</dt><dd>{number}</dd>
                    </div>)}
                  </dl>
                  <p>{entry.detail[lang]}</p>
                  <div className={styles.actions}>
                    <ProjectLink id={entry.id} lang={lang}/>
                    <a href={"/case-studies?lang="+lang}>{english ? "Case studies" : "现场案例"} <ArrowUpRight size={15} aria-hidden="true" /></a>
                    {entry.id === "notice-workbench" && onOpenNotice && (
                      <button type="button" onClick={onOpenNotice}>{english ? "View a sample notice" : "查看样例通知单"}</button>
                    )}
                    <a href={entry.id === "takt-simulator" ? "https://felix-zuo.github.io/factory-takt-simulator/" : project.liveUrl} target="_blank" rel="noreferrer">
                      {entry.id === "takt-simulator" ? (english ? "Run the simulator" : "运行在线仿真")
                        : entry.id === "notice-workbench" ? (english ? "Open Notice Studio" : "打开在线制单台")
                        : (english ? "Open public showcase" : "打开公开展示页")} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                    <a href={project.repoUrl} target="_blank" rel="noreferrer">{english ? "Source code" : "查看源码"} <ArrowUpRight size={15} aria-hidden="true" /></a>
                  </div>
                </div>
              </div>
            ) : <div role="tabpanel" id={prefix + "panel-" + index} aria-labelledby={prefix + entry.id} key={entry.id} hidden/>)}
          </div>
        </div>
      </section>

      <PracticeCases english={english} />

      {profile}
      <section id="experience" className={styles.experience} aria-labelledby={prefix + "experience"}>
        <div className={styles.section + " " + styles.history} data-motion-stage="career-timeline" data-chapter-stop="" data-chapter-duration="1850" data-reading-static="">
          <div className={styles.intro}>
            <h2 id={prefix + "experience"} className={styles.title} data-reveal="title">{english ? "Experience" : "工作经历"}</h2>
            <p data-reveal="text">{english ? "I’m interested in overseas manufacturing roles that bring together project delivery, supply planning and team leadership." : "接下来，我希望继续在海外制造现场带团队，承担项目交付、供应计划与流程改善。"}</p>
            <div className={styles.chronicle} aria-hidden="true">
              <div className={styles.filmStock}><i/><i/><i/></div>
              <div className={styles.planning}><Image fill unoptimized src="/portfolio/folio/factory-film-75/stop-2.webp" alt="" sizes="35vw"/></div>
              <div className={styles.floor}><Image fill unoptimized src="/portfolio/folio/factory-film-75/stop-0.webp" alt="" sizes="35vw"/></div>
            </div>
          </div>
          <ol className={styles.milestones}>
            {milestones.map((step, index) => {
              const [start, end] = step.date.split(" — ");
              const [year, month] = start.split(".");
              return (
                <li key={step.date} data-career={index+1}>
                  <span className={styles.periodLine} aria-hidden="true"><i /></span>
                  <span className={styles.periodDot} aria-hidden="true" />
                  <div className={styles.period} data-reveal="row">
                    <div className={styles.date}>
                      <time dateTime={start.replace(".", "-")} aria-label={start}><b>{year}</b><b>.</b><b>{month}</b></time>
                      <span> — {index === 2 ? (english ? "Present" : "至今") : end}</span>
                    </div>
                    <h3>{step.title[lang]}</h3>
                    <p>{step.body[lang]}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
}
