"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { Locale } from "./guidedShots";
import { findEntry } from "./projectCatalog";
import { ProjectLink } from "./ProjectRoom";
import { Line, Notice, Ledger, Release } from "./LinePlates";
import { Assembly, Check, Reader } from "./PersonalPlates";
import s from "./PracticeCases.module.css";

const t=(en:string,zh:string)=>({en,zh});
const editions=[
  {
    id:"takt-simulator", anchor:"simulation", Art:Line, ms:2450,
    name:t("Factory Takt Simulator","产线节拍仿真"),
    title:t("The slowest station\nsets the pace.","哪一站拖慢了\n整条产线？"),
    intro:t("I built a simulator to see where parts queue up before we move a machine. On this three-station line, cutting the middle cycle from 36 to 24 seconds lifts theoretical output from 100 to 150 parts an hour.",
      "我把机床、搬运和工位间的缓存搬进仿真器，先看零件会在哪儿排队。拿这三站试算，中间一站从 36 秒缩到 24 秒，整线理论时产就从 100 件提高到 150 件。"),
    note:t("At 24 seconds the last station sets the same limit. Speeding up the middle station again won’t help.","再单独提速中间这台，产量也不涨了。末站同样要 24 秒。"),
    evidence:"/evidence/takt-simulator-workbench.png", source:t("Simulator screen","仿真器实图"),
  },
  {
    id:"notice-workbench",anchor:"notice-desk",Art:Notice,ms:2540,
    name:t("Production Notice Studio","生产通知单"),
    title:t("Half an hour\nto under a minute.","开一张单，\n不到一分钟。"),
    intro:t("I used to copy order numbers, quantities and drawing revisions by hand. I linked the schedule to the notice template so the person issuing it can spend that time checking the job.",
      "翻排程、找图号、逐项抄物料，以前我开一张生产通知单要花半小时。把排程接进制单工具后，不到一分钟就能填好，交给发单人复核。"),
    note:t("A01 finishes at 14:00 with drawing R3. Half an hour later, B01 starts with R2. That’s why I print the revision beside each order.","14:00，A01 收工，用的是 R3 图纸。半小时后 B01 开工，得换 R2。交班时，看一眼工单号就能核对版本。"),
    evidence:"/evidence/notice-output.png",source:t("Sample notice","单据原图"),
  },
  {
    id:"excel-dashboard",anchor:"reports",Art:Ledger,ms:2100,
    name:t("Operations Data Workbench","营运数据工作台"),
    title:t("Five files.\nOne order.","五张表，\n同一笔订单。"),
    intro:t("Demand, inventory, replenishment, output and deliveries all came in different formats. I mapped the fields once and kept the source rows so two teams can trace a difference back to the same order.",
      "需求、库存、补货、产量、交付，五张表各有各的叫法。我统一字段，保留每一行的出处。两边数字对不上，就能顺着汇总数查回去。"),
    note:t("Of 135 parts ordered, 50 have shipped. The other 85 are open. We still need the due date before we call them late.","订了 135 件，交了 50 件。剩下 85 件还没交，算不算延误得再看交期。"),
    evidence:"/portfolio/folio/evidence/operations-sample.webp",source:t("Workbench screen","工作台实图"),
  },
  {
    id:"ops-platform",anchor:"release",Art:Release,ms:2050,
    name:t("Order release · Operations Intelligence","营运决策平台 · 订单放行"),
    title:t("Room on the line.\nStill on hold.","产能有余，\n这单还得等。"),
    intro:t("My prototype pairs each release check with the person responsible. The line can make all 1,200 kits. Planning still needs to confirm two materials and Quality has a warning at OP-40.",
      "我把每一项放行依据和负责人放到了一起。这笔模拟订单要 1,200 套，车间排得下。可计划员还有两种料要确认，质量同事也收到了 OP-40 的预警。"),
    note:t("Materials, trade and quality need a response before the operations manager signs off.","物料、合规和质量都有了答复，营运经理才能决定是否放行。"),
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
    title:t("“Done.”\nDid it pass?","AI 写完了，\n测试过了吗？"),
    intro:t("When I code with AI, I want to see what actually ran. I built a desktop tool that checks a completion message against the test log and flags what I should review.",
      "跟 AI 一起写代码，最怕收到一句干脆的“做完了”，往上翻却全是报错。我写了个桌面工具，帮我把交付回复和测试记录对一遍。"),
    note:t("A passing test only helps if it covers this task. In the third example, checkpoint K1 links the task to test run E1.","测试通过了，还得看它测的是不是这次改动。第三组里，检查点 K1 把任务和测试记录 E1 对上了。"),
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
      </div>
      <figure className={s.illustration} data-artwork="">
        <Art en={en}/>
        <figcaption className={s.note}>{edition.note[lang]}</figcaption>
      </figure>
      <div className={s.links} data-extras="">
        {edition.evidence && <a className={s.proof} href={edition.evidence} target="_blank" rel="noreferrer">
          <Image src={edition.evidence} width={176} height={98} unoptimized alt={edition.source[lang]} loading="lazy"/>
          <ArrowUpRight size={14} aria-hidden/>
        </a>}
        <ProjectLink id={id} lang={lang}/>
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
    <section id="work" aria-label={lang==="en"?"Factory software":"制造现场的工具"}>{editions.slice(0,4).map(exhibit)}</section>
    <section id="practice" aria-label={lang==="en"?"Independent projects":"独立作品"}>{editions.slice(4).map(exhibit)}</section>
  </>;
}
