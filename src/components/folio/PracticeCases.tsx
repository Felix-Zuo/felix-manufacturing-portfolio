"use client";

import { ArrowUpRight } from "lucide-react";
import type { Locale } from "./guidedShots";
import { findEntry } from "./projectCatalog";
import { Trials } from "./CaseInserts";
import { ProjectLink } from "./ProjectRoom";
import { Line, Notice, Ledger, Release } from "./LinePlates";
import { Assembly, Check, Reader } from "./PersonalPlates";
import s from "./PracticeCases.module.css";

const t=(en:string,zh:string)=>({en,zh});
const editions=[
  {
    id:"takt-simulator", anchor:"simulation", Art:Line, ms:2450,
    name:t("Factory Takt Simulator","产线节拍仿真"),
    title:t("One station,\n12 seconds slower.","中间这台，\n慢了 12 秒。"),
    intro:t("Taking four seconds off the first machine gets us no extra parts. My simulator shows why. Cutting the middle cycle from 36 to 24 seconds raises the theoretical limit from 100 to 150 parts an hour.",
      "仿真器里，一号机快了四秒，整线每小时还是 100 件。把二号机从 36 秒缩到 24 秒，理论产量才会升到每小时 150 件。"),
    note:t("At 24 seconds the last station sets the same limit. Speeding up the middle station again won’t help.","末站也要 24 秒。接下来只改中间这台，整线产量就不会再涨了。"),
    evidence:"/evidence/takt-simulator-workbench.png", source:t("Simulator screen","仿真器实图"),
  },
  {
    id:"notice-workbench",anchor:"notice-desk",Art:Notice,ms:2540,
    name:t("Production Notice Studio","生产通知单"),
    title:t("A work order in\nunder a minute.","开一张单，\n不到一分钟。"),
    intro:t("I used to copy order numbers, quantities and drawing revisions by hand. I linked the schedule to the notice template so the person issuing it can spend that time checking the job.",
      "翻排程、找图号、逐项抄物料，以前我开一张生产通知单要花半小时。把排程接进制单工具后，不到一分钟就能填好，交给发单人复核。"),
    note:t("A01 finishes at 14:00 with drawing R3. Half an hour later, B01 starts with R2. That’s why I print the revision beside each order.","14:00，A01 收工，用的是 R3 图纸。半小时后 B01 开工，得换 R2。交班时，看一眼工单号就能核对版本。"),
    evidence:"/evidence/notice-output.png",source:t("Sample notice","单据原图"),
  },
  {
    id:"excel-dashboard",anchor:"reports",Art:Ledger,ms:2100,
    name:t("Operations Data Workbench","营运数据工作台"),
    title:t("Fifty units.\nAll delivered?","这 50 件，\n都交了吗？"),
    intro:t("I built a workbench that links five spreadsheets back to their source rows. In this example the delivery column adds up to 50. One row says 10 complete. The other 40 are still marked as booked.",
      "我把需求、库存、补货、产量和交付五张表接到一起，汇总时保留了原始行。这组样例里，交付栏加起来是 50 件。查回去，只有 10 件标了完成，另外 40 件还停在预订状态。"),
    note:t("Before I give the customer an answer, I’d ask dispatch for the shipping record on those 40.",
      "回复客户之前，我会先请发运同事把那 40 件的出库记录找出来。"),
    evidence:"/portfolio/folio/evidence/operations-sample.webp",source:t("Workbench screen","工作台实图"),
  },
  {
    id:"ops-platform",anchor:"release",Art:Release,ms:2050,
    name:t("Order release · Operations Intelligence","营运决策平台 · 订单放行"),
    title:t("The line is free.\nI’d still wait.","产线排得下，\n这单还得等。"),
    intro:t("This sample order calls for 1,200 kits in 11 days. Weekly capacity is 9,975. I built a prototype that checks the order against 17 records and routes the open questions to planning, trade and quality.",
      "样例订单要在 11 天内交 1,200 套，产线一周能做 9,975 套。我做的放行原型把订单和 17 条记录放在一起核对，找出了三件还得问清楚的事。"),
    note:t("I’d ask Planning about the two materials, Trade about the alerts and Quality about OP-40 before sending this up for approval.",
      "我会先找计划员核实两种料，请合规同事核对三条提示，再和质量工程师确认 OP-40 的预警。三方都有了答复，再交营运经理签字。"),
    evidence:"/evidence/ops-platform-overview.png",source:t("Prototype screen","原型实图"),
  },
  {
    id:"data-pocket-lab",anchor:"assembly",Art:Assembly,ms:2100,
    name:t("Factory Data Pocket Lab · Android","工厂数据口袋手册 · 安卓"),
    title:t("Inside a\npart number.","一个料号，\n往下拆两层。"),
    intro:t("A parts list makes more sense when you can see what fits inside what. I built an offline guide for Android that lets you follow a product down to a single component.",
      "我把工厂常用的数据做成了一本离线手册，在车间没网也能翻。比如看物料清单，顺着一个料号就能找到它下面的零件。"),
    note:t("P-100 contains a housing, screws and subassembly S-200. Inside S-200 are the board, chip and solder.","成品 P-100 里有外壳、螺钉和组件 S-200。再拆一层，才是电路板、芯片和焊料。"),
    evidence:"",source:t("",""),
  },
  {
    id:"hulunguard",anchor:"verification",Art:Check,ms:2020,
    name:t("HulunGuard · Desktop","HulunGuard · 桌面工具"),
    title:t("“I fixed it.”\nWhich test passed?","“改好了。”\n测试记录呢？"),
    intro:t("An AI can sound confident even when every test is red. Now my desktop tool checks the AI’s reply against the test log before I take its word for it.",
      "我用 AI 写代码时，偶尔会碰到这样的情况。回复里说问题解决了，往上翻却全是报错。于是我写了个桌面工具，把回复和日志对一遍，提醒我哪里需要再查。"),
    note:t("In the last case, I can follow checkpoint K1 straight to a passing run, E1, for this change.","最后一组里，我能从检查点 K1 查到这次改动对应的测试记录 E1。"),
    evidence:"",source:t("",""),
  },
  {
    id:"six-sigma-study",anchor:"reader",Art:Reader,ms:2220,
    name:t("Fly View · Bilingual reader","飞阅 Fly View · 双语阅读器"),
    title:t("Keep the\nwhole sentence.","单词忘了，\n那句话还在。"),
    intro:t("I learn languages by reading. Sometimes I remember where I saw a word long before I remember what it means. My reader keeps the sentence, book and page together.",
      "我喜欢边看书边学外语。有时候，词义忘得干干净净，我却记得它在左边那页。于是我做了飞阅，把生词连着原句、书名和页码一起存下来。"),
    note:t("If a phrase is still unfamiliar, I’ll see it again in ten minutes. If it sticks, it can wait two days.","没记住的词，十分钟后再见。已经熟了的，过两天再看。"),
    evidence:"",source:t("",""),
  },
] as const;

// No active panel or carousel. Every example has its own stable position in
// the document, including with native scrolling, print or reduced motion.
function Print({edition,lang}:{edition:typeof editions[number];lang:Locale}) {
  const {id,anchor,Art}=edition;
  const entry=findEntry(id)!;
  const en=lang==="en";
  const external=entry.live;
  return <article id={anchor} className={s.plate} data-plane={anchor} data-exhibit={id}
    data-reading-static="" aria-labelledby={anchor+"-title"}>
    <div className={s.frame} data-motion-stage={anchor} data-chapter-stop="" data-chapter-duration={edition.ms}>
      <div className={s.editorial} data-copy="">
        <p className={s.name}>{edition.name[lang]}</p>
        <h2 id={anchor+"-title"}>{edition.title[lang].split("\n").map(line=><span key={line}>{line}</span>)}</h2>
        <p className={s.lead}>{edition.intro[lang]}</p>
        {anchor==="release"&&<p id="release-decision" className={s.decision}>{edition.note[lang]}</p>}
      </div>
      <figure className={s.illustration} data-artwork="" aria-describedby={anchor==="release"?"release-decision":undefined}>
        <Art en={en}/>
        {anchor!=="release"&&<figcaption className={s.note}>{edition.note[lang]}</figcaption>}
      </figure>
      <div className={s.links} data-extras="">
        <ProjectLink id={id} lang={lang}/>
        {edition.evidence && <a className={s.proof} href={edition.evidence} target="_blank" rel="noreferrer">
          {edition.source[lang]}
          <ArrowUpRight size={14} aria-hidden/>
        </a>}
        <a href={external??"https://github.com/Felix-Zuo/"+entry.repo} target="_blank" rel="noreferrer">
          {id==="takt-simulator"?(en?"Run simulator":"运行仿真"):
            id==="data-pocket-lab"||id==="hulunguard"?(en?"Releases":"安装包"):
            id==="notice-workbench"?(en?"Notice Studio":"制单工具"):
            !external?(en?"Source code":"查看源码"):(en?"Live project":"在线作品")} <ArrowUpRight size={14}/></a>
      </div>
    </div>
  </article>;
}

export function WorkStories({lang}:{lang:Locale}){
  const exhibit=(edition:typeof editions[number])=><Print key={edition.id} edition={edition} lang={lang}/>;
  return <>
    <section id="work" aria-label={lang==="en"?"Factory software":"制造现场的工具"}>{exhibit(editions[0])}<Trials english={lang==="en"}/>{editions.slice(1,4).map(exhibit)}</section>
    <section id="practice" aria-label={lang==="en"?"Independent projects":"独立作品"}>{editions.slice(4).map(exhibit)}</section>
  </>;
}
