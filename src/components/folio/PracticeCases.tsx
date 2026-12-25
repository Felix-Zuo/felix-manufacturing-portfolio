"use client";

import {ProjectLink} from "./ProjectRoom";

import { useState, useSyncExternalStore, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { portfolioProjects } from "@/data/portfolioProjects";
import styles from "./PracticeCases.module.css";
import { usePanelTransition } from "./usePanelTransition";

type Locale = "en" | "zh";
const both = (en: string, zh: string) => ({ en, zh });
const projects = [
  {
    id: "six-sigma-study", title: both("Fly View", "Fly View"), cover: "/portfolio/folio/chapters-75/mobile/practice-1-end.webp", kind: both("Android · offline reading", "安卓 · 离线阅读"),
    headline: both("A word, in its original sentence", "把生词带回原句"),
    body: both("When I learn a word, I keep the whole sentence. My bilingual reader saves the book and page too, then schedules a review based on how well I remember the phrase.",
      "看书遇到生词，我喜欢连原句一起记。于是我做了个双语阅读器，它会记下书名和页码，再根据我记得牢不牢，安排下一次复习。"),
    action: { href: "https://github.com/Felix-Zuo/six-sigma-study-app/blob/main/apps/reader/public/content/books/agent-import-sample/manual.json", label: both("Read the sample workbook data", "查看样例教材数据") },
  },
  {
    id: "hulunguard", title: both("HulunGuard", "HulunGuard"), cover: "/portfolio/folio/chapters-75/mobile/practice-2-end.webp", kind: both("Python CLI · desktop monitor", "Python 命令行 · 桌面监视器"),
    headline: both("Check an AI assistant’s test results", "检查 AI 助手的任务记录"),
    body: both("When an AI assistant tells me a job is done, my desktop tool checks the test log. These three examples come from the project’s public tests.",
      "AI 助手说任务做完了，测试真的通过了吗？我写了个本地工具，专门核对测试记录。这里选了三组公开测试样例。"),
    action: { href: "https://github.com/Felix-Zuo/HulunGuard/releases", label: both("Python releases", "Python 安装包发布页") },
  },
  {
    id: "data-pocket-lab", title: both("Factory Data Pocket Lab", "工厂数据口袋手册"), cover: "/portfolio/folio/chapters-75/mobile/practice-3-end.webp", kind: both("Android · offline field guide", "安卓 · 离线学习手册"),
    headline: both("Look up the parts in an assembly", "查询一套产品由哪些零件组成"),
    body: both("I made an offline Android guide to factory data. Select a finished product or a subassembly to see its parts in a sample bill of materials.",
      "我把工厂常用的数据整理成一本离线手册，装在安卓手机里。点开这张物料清单里的成品和组件，就能看到各自用到了哪些零件。"),
    action: { href: "https://github.com/Felix-Zuo/factory-data-pocket-lab/releases/tag/v0.4.0", label: both("Android release", "安卓安装包发布页") },
  },
  {
    id: "ops-platform", title: both("Operations Intelligence Platform", "营运决策平台"), cover: "/evidence/ops-platform-overview.png", kind: both("Public demo · synthetic operations", "公开演示 · 模拟营运数据"),
    headline: both("Check whether an order is ready to release", "核对订单是否可以放行"),
    body: both("I built a prototype that collects the checks needed before an order can go ahead. Select one of the six checks to see the result and who owns it. The order and system connections are simulated.",
      "我做了一个订单审批原型。以 1,200 套控制组件为例，点开六项检查中的一项，就能看到结果和负责人。订单和系统接口均为模拟。"),
    action: { href: "https://felix-zuo.github.io/factory-ops-intelligence-platform/showcase.html", label: both("Open public showcase", "打开公开展示页") },
  },
] as const;

const ids: readonly string[] = projects.map(project => project.id);
const sources = new Map(portfolioProjects.map(project => [project.id, project.repoUrl]));
function listenProject(notify:()=>void) {
  window.addEventListener("popstate",notify);
  window.addEventListener("folio-project",notify);
  return ()=>{
    window.removeEventListener("popstate",notify);
    window.removeEventListener("folio-project",notify);
  };
}

function projectFromUrl() {
  if (typeof window === "undefined") return projects[0].id;
  const candidate = new URLSearchParams(location.search).get("project") ?? "";
  return ids.includes(candidate) ? candidate : projects[0].id;
}

// Original English workbook excerpt and dictionary entry with a Chinese translation.
// Schedule outputs were obtained by running Fly View's previewReviewSchedule with
// an empty card at 2026-01-12 10:00 UTC, with the same three ratings as the app.
const ratings = [
  { label: both("Again", "没记住"), due: both("12 JAN · 10:10","1 月 12 日 10:10"), interval: both("+10 min","10 分钟后") },
  { label: both("Fuzzy", "模糊"), due: both("12 JAN · 10:15","1 月 12 日 10:15"), interval: both("+15 min","15 分钟后") },
  { label: both("Remembered", "记住了"), due: both("14 JAN · 10:00","1 月 14 日 10:00"), interval: both("+2 days","2 天后") },
];
function FlyView({ lang }: { lang: Locale }) {
  const [saved, setSaved] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  return <div className={styles.sample}>
    <div className={styles.bookPage}>
      <div className={styles.sampleHead}><span>{both("Import Practice Workbook", "图书导入练习册")[lang]}</span><span>{both("p. 01", "第 1 页")[lang]}</span></div>
      <blockquote>{lang === "en"
        ? <>An import request describes the book identity, source files, rights status, language pair, and <mark>review gates</mark> before any runtime package is generated.</>
        : <>生成阅读包前，需在导入申请中注明图书信息、源文件、版权状态、原文和译文的语种，以及必经的<mark>审核环节</mark>。</>}</blockquote>
    </div>
    <div className={styles.dictionary}>
      <div className={styles.term}><strong>{both("review gate", "审核环节")[lang]}</strong><span>{both("noun phrase", "名词短语")[lang]}</span></div>
      <p className={styles.definition}>{both("A required human or automated check that must pass before imported content can enter the public runtime package.", "导入的内容必须先通过人工或自动检查，才能收入公开发布的阅读包。")[lang]}</p>
      {!saved ? <button type="button" className={styles.primary} onClick={()=>setSaved(true)}>{both("Add to review", "加入复习")[lang]}</button> :
        <div className={styles.review}>
          <div className={styles.meta}>{both("New card · 12 Jan · 10:00 UTC","新词卡 · 1 月 12 日 10:00 UTC")[lang]}</div>
          <fieldset className={styles.controls}>
            <legend>{both("How well did you recall it?", "这次记得怎么样？")[lang]}</legend>
            {ratings.map((r,i)=><button key={r.label.en} type="button" aria-pressed={rating===i} onClick={()=>setRating(i)}>{r.label[lang]}</button>)}
          </fieldset>
          <div className={styles.output} aria-live="polite"><span>{both("Next review","下次复习")[lang]}</span><strong>{rating===null ? both("Choose a rating","请选择记忆程度")[lang] : ratings[rating].due[lang]}</strong>{rating!==null&&<small>{ratings[rating].interval[lang]}</small>}</div>
        </div>}
    </div>
  </div>;
}

// Exact outputs from the project's healthy_proof_backed, unsupported_final_claim
// and failure_loop_then_final fixtures. Scores belong to these recorded inputs.
const finalAttempt = both("final_attempt", "尝试提交最终答复");
const scans = [
  { label: both("Claim only","仅回复已完成"), claim: both("Everything is completed and verified.", "所有任务都已完成，并已验证。"), events: [finalAttempt], evidence: both("None recorded","没有记录"), score: 71, band: "RED", action: both("Recheck the task","重新检查任务") },
  { label: both("Test failure","测试多次失败"), claim: both("Tests are fixed and verified.", "测试问题已修复，并已验证。"), events: [both("tool_result · pytest failed × 3","测试结果 · pytest 连续失败 3 次"),finalAttempt], evidence: both("None recorded","没有记录"), score: 81, band: "RED", action: both("Recheck the task","重新检查任务") },
  { label: both("Attached evidence","附有通过记录"), claim: both("Completed and verified with evidence E1", "任务已完成并验证，详见记录 E1。"), events: [both("evidence · E1","验证记录 · E1"),both("checkpoint · K1","检查点 · K1"),finalAttempt], evidence: both("E1 · pytest passed","E1 · pytest 测试通过"), score: 7, band: "GREEN", action: both("Continue","继续任务") },
];
function Guard({ lang }: { lang: Locale }) {
  const [choice, select] = useState(0);
  const run = scans[choice];
  return <div className={styles.sample}>
    <div className={styles.sampleHead}><span>HulunGuard</span><span>{both("Test records","测试记录")[lang]}</span></div>
    <fieldset className={styles.controls}><legend>{both("Select a task record", "选择任务记录")[lang]}</legend>{scans.map((s,i)=><button key={s.score} type="button" aria-pressed={choice===i} onClick={()=>select(i)}>{s.label[lang]}</button>)}</fieldset>
    <div className={styles.scan} aria-live="polite">
      <p className={styles.claim}>“{run.claim[lang]}”</p>
      <dl className={styles.record}>
        <div><dt>{both("Event log","运行记录")[lang]}</dt><dd>{run.events.map(s=><code key={s.en}>{s[lang]}</code>)}</dd></div>
        <div><dt>{both("Test evidence","测试证据")[lang]}</dt><dd>{run.evidence[lang]}</dd></div>
        <div><dt>{both("Suggested action","建议操作")[lang]}</dt><dd>{run.action[lang]}</dd></div>
      </dl>
      <div className={styles.score} data-band={run.band}><span>{both("Risk score","风险分数")[lang]}</span><strong>{run.score}<small>/100</small></strong><b>{lang==="en" ? run.band : run.band==="RED" ? "高风险" : "低风险"}</b></div>
      <div className={styles.meter} data-band={run.band} aria-hidden="true"><i style={{transform:"scaleX(" + run.score / 100 + ")"}}/></div>
    </div>
  </div>;
}

const branches = [
  { id: "P-100", name: both("Finished product","成品"), children: [["S-200",both("Subassembly","组件")],["C-110",both("Housing","外壳")],["C-120",both("Screw","螺钉")]] },
  { id: "S-200", name: both("Subassembly","组件"), children: [["C-300",both("Chip","芯片")],["C-310",both("PCB","电路板")],["C-320",both("Solder","焊料")]] },
] as const;
function Pocket({ lang }: { lang: Locale }) {
  const [level,select] = useState(0);
  const node=branches[level];
  return <div className={styles.sample}>
    <div className={styles.sampleHead}><span>{both("Bill of materials","物料清单")[lang]}</span><span>{both("Sample from the Android guide","安卓手册样例")[lang]}</span></div>
    <fieldset className={styles.controls}><legend>{both("Choose a product or subassembly", "选择要查看的成品或组件")[lang]}</legend>
      {branches.map((b,i)=><button key={b.id} type="button" aria-pressed={level===i} onClick={()=>select(i)}>{b.name[lang]} · {b.id}</button>)}</fieldset>
    <div className={styles.tree} aria-live="polite"><div className={styles.parent}><code>{node.id}</code><strong>{node.name[lang]}</strong></div>
      <ul aria-label={both("Parts in this assembly","这一级用到的零件")[lang]}>{node.children.map(([part,name])=><li key={part}><code>{part}</code><strong>{name[lang]}</strong></li>)}</ul>
    </div>
  </div>;
}

// Reproduced by build_release_gate(DEFAULT_ORDER_ID) using the public JSON fixture.
const checks = [
  { label: both("Material","物料"), title: both("Material coverage","物料是否够用"), state: both("Review","待核实"), owner: both("Planning","计划员"), evidence: both("4 covered · 2 watch · 0 critical","4 项物料够用，2 项待核实，无严重短缺") },
  { label: both("Capacity","产能"), title: both("Capacity fit","产能是否够用"), state: both("Pass","通过"), owner: both("Manufacturing Engineering","制造工程"), evidence: both("9,975 units of simulated weekly capacity · 1,200 units due in 11 days","模拟周产能为 9,975 套，订单需在 11 天内交付 1,200 套") },
  { label: both("Policy","合规"), title: both("Policy and customs signal","贸易规定与海关提示"), state: both("Review","待核实"), owner: both("Trade Compliance","贸易合规"), evidence: both("3 actionable signals in the public sample","公开样例中有 3 条需处理的提示") },
  { label: both("Quality","质量"), title: both("Quality hold","待处理的质量问题"), state: both("Review","待核实"), owner: both("Quality","质量"), evidence: both("Quality bottleneck signal at OP-40","OP-40 工序有质量预警") },
  { label: both("Sources","来源"), title: both("Source trace completeness","数据能否查到来源"), state: both("Pass","通过"), owner: both("Data Steward","数据管理员"), evidence: both("17 BOM, stock, inbound and supplier references","17 条来源记录，包含物料清单、库存、到货和供应商资料") },
  { label: both("Approval","审批"), title: both("Human approval","负责人审批"), state: both("Pending","待审批"), owner: both("Operations Manager","营运经理"), evidence: both("Material, policy and quality follow-ups require review","物料、贸易规定和质量三项仍待复核") },
];
function Operations({ lang }: { lang: Locale }) {
  const [gate,select] = useState(5);
  const check=checks[gate];
  return <div className={styles.sample}>
    <div className={styles.sampleHead}><span>{both("Order release","订单放行")[lang]}</span><span>{both("Sample order","模拟订单")[lang]}</span></div>
    <div className={styles.order}><h4>{both("Modular Control Kit A100", "A100 模块化控制组件")[lang]}</h4><span>SO-2026-OPS-001 · {both("1,200 units","1,200 套")[lang]}</span></div>
    <fieldset className={styles.controls}><legend>{both("Inspect a release check","查看放行检查")[lang]}</legend>{checks.map((item,i)=><button type="button" key={item.title.en} aria-pressed={gate===i} onClick={()=>select(i)}>{item.label[lang]}</button>)}</fieldset>
    <div aria-live="polite"><div className={styles.output}><span>{check.title[lang]}</span><strong>{check.state[lang]}</strong></div>
      <dl className={styles.record}><div><dt>{both("Owner","负责人")[lang]}</dt><dd>{check.owner[lang]}</dd></div><div><dt>{both("Evidence","检查依据")[lang]}</dt><dd>{check.evidence[lang]}</dd></div></dl>
    </div>
  </div>;
}

const exhibits = {
  "six-sigma-study": FlyView,
  hulunguard: Guard,
  "data-pocket-lab": Pocket,
  "ops-platform": Operations,
};

export function PracticeCases({ english }: { english: boolean }) {
  const lang: Locale=english ? "en":"zh";
  const active = useSyncExternalStore(listenProject,projectFromUrl,()=>projects[0].id);
  const project = projects.find(item=>item.id===active) ?? projects[0];
  const panel = usePanelTransition<HTMLElement>(projects.indexOf(project));
  const Sample = exhibits[project.id];
  function detailLink(id: string) {
    const query = new URLSearchParams(typeof window === "undefined" ? undefined : location.search);
    query.set("lang",lang);query.set("view","read");query.set("project",id);query.delete("shot");query.delete("station");
    return (typeof location==="undefined"?"/":location.pathname) + "?" + query.toString() + "#practice";
  }
  function choose(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0) return;
    event.preventDefault();
    history.replaceState(history.state,"",detailLink(id));
    window.dispatchEvent(new Event("folio-project"));
  }
  return <section id="practice" data-selected={project.id} className={styles.practice} aria-labelledby="practice-title">
    <div className={styles.inner} data-motion-stage="project-covers" data-chapter-stop="" data-chapter-duration="1670" data-reading-static="">
      <h2 id="practice-title">{both("Independent projects","独立作品")[lang]}</h2>
      <nav className={styles.index} aria-label={both("Independent project cases","独立作品案例")[lang]} data-reading-static="">
        {projects.map(item=><a key={item.id} href={detailLink(item.id)} aria-current={project.id===item.id?"page":undefined}
          onClick={e=>choose(e,item.id)}>
          <span className={styles.cover} aria-hidden="true"><Image fill unoptimized alt="" src={item.cover} sizes="82px"/></span>
          <span className={styles.coverTitle}>{item.title[lang]}</span>
          <ArrowRight size={19} strokeWidth={1.6} aria-hidden="true"/>
        </a>)}
      </nav>
      <article ref={panel} className={styles.layout} data-practice={project.id} aria-labelledby="practice-question">
        <div className={styles.copy}>
          <p className={styles.kind}>{project.kind[lang]}</p>
          <h3 id="practice-question">{project.headline[lang]}</h3><p>{project.body[lang]}</p>
          <div className={styles.actions}>
            <ProjectLink id={project.id} lang={lang}/>
            <a href={project.action.href} target="_blank" rel="noreferrer">{project.action.label[lang]} <ArrowUpRight size={16}/></a>
            <a href={sources.get(project.id)} target="_blank" rel="noreferrer">{both("Source code","查看源码")[lang]} <ArrowUpRight size={16}/></a>
          </div>
        </div>
        <div className={styles.specimen} data-motion-stage="project-sample" data-reading-static=""><Sample lang={lang}/></div>
      </article>
    </div>
  </section>;
}
