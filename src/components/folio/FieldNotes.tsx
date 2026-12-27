import { ArrowRight, ArrowUpRight, Maximize2 } from "lucide-react";
import { Monogram } from "./Monogram";
import type {Locale} from "./guidedShots";
import {catalog,findEntry,projectPath} from "./projectCatalog";
import styles from "./FieldNotes.module.css";

const t=(en:string,zh:string)=>({en,zh});
export const stories=[
  {
    project:"takt-simulator", title:t("Finding the bottleneck before a line change","换型之前，先找出瓶颈"),
    image:"/evidence/takt-simulator-workbench.png",
    caption:t("At 90 seconds, the example flags PROC-C-01. Nine stations are running while 34 wait.","样例运行到第 90 秒，瓶颈落在 PROC-C-01。9 个工位在运行，34 个工位在等待。"),
    intro:t("On a trial run, the machine with a queue in front of it isn’t always the cause. A slow transfer or a full buffer can hold up several operations at once.",
      "试产时，哪台机床前面堆了料，问题却未必出在这台机床上。搬运慢了一步，或是下游缓存满了，都可能让几道工序一起停下来。"),
    process:[
      t("I mapped the line with the engineering team. We recorded the cycle at each station, the transfer time and how many parts could wait between operations.",
        "我和工程同事一起梳理整条线，把各站加工时间、搬运时间，还有两站之间能放多少零件记下来。"),
      t("I put those constraints into the simulator and ran the alternatives side by side. We looked at output, time spent waiting for parts, and time blocked by the next station.",
        "我把这些约束放进仿真器，对照不同的方案。除了产出，还要看各站等料的时间，以及做完后因为下游接不住而停下来的时间。"),
      t("We took a shorter list of changes back to the line. Trial machining and debugging scrap fell by about 90%. Savings were estimated at roughly RMB 20,000 per regular changeover.",
        "把范围缩小后，团队再到现场逐项验证。试加工和调机产生的废料减少约 90%，常规换型每次估算可节省约 2 万元。")
    ],
    metric:"≈3 → 1",unit:t("days to analyse and adjust a trial run","天，试产分析与调整周期")
  },
  {
    project:"notice-workbench",title:t("A notice the next shift can use","下一班拿到的那张单"),
    image:"/evidence/notice-output.png",caption:t("A sample order for 96 control cabinets. Revision R3, parts and assembly instructions travel together.","样例工单包含 96 套控制柜。图纸版本 R3、用料和装配步骤都在同一页。"),
    intro:t("To prepare one notice, I had to check the schedule, the drawing, the order and the parts list in different places. A revision change meant checking the whole sheet again.",
      "以前准备一张生产通知单，要在排程、图纸、订单和物料清单之间来回查。碰到图纸换版，还得把整张单再核一次。"),
    process:[
      t("I went through the fields with the people issuing the notices. We agreed on where each value should come from, including project numbers, stock status and delivery dates.",
        "我和发单同事从头对了一遍每个字段，逐项确认项目号、库存状态和交期应该从哪份资料里取。"),
      t("I mapped the fields to a reusable template. The tool generates a browser preview and an Excel sheet from the same structured inputs.",
        "我把字段映射到可复用的模板里。排程信息整理一次，就能生成网页预览和 Excel 单据。"),
      t("The issuer still checks revisions, material availability and special instructions. Preparation used to take 20–40 minutes. Now the sheet is ready for review in under a minute.",
        "图纸版本、缺料和特殊工艺要求仍由发单人复核。原来光是准备单据就要 20 到 40 分钟，现在不到一分钟就能拿到待核的单子。")
    ],
    metric:"< 1",unit:t("minute to prepare a notice for review","分钟，生成待复核单据")
  },
  {
    project:"excel-dashboard",title:t("Five spreadsheets, one delivery question","五张报表，同一笔交付"),
    image:"/portfolio/folio/evidence/operations-sample.webp",
    caption:t("Three orders add up to 135 units. Of the 50 on the fulfillment sheet, 40 are marked as booked and 10 as complete.","样例里的三张订单共要 135 件。交付表里记了 50 件，40 件标为预订，10 件标为完成。"),
    intro:t("A shipment was due, but procurement, production and dispatch each had a different snapshot. By the time we had reconciled the files, there was less time to act.",
      "一笔订单快到交期，采购、生产和发货各有一份进度。大家把文件对齐，留给现场处理问题的时间也少了。"),
    process:[
      t("I grouped the files by what they contained. Differences in column names, units and header rows were enough to throw off a total.",
        "我先按内容把报表分好类。列名不一样、单位没统一，甚至表头多出一行，都会影响汇总结果。"),
      t("I wrote reusable mappings for stock, demand, replenishment, production and delivery. Each total can be traced back to its source.",
        "我给库存、需求、补货、生产和交付做了可复用的字段映射。对某个数有疑问，可以回到对应的源表去查。"),
      t("I maintained the workbench for our department’s reviews. With the same figures in front of us, we could spend the meeting deciding which shortfalls to follow up and who would take them.",
        "我负责维护这套部门工作台。例会上大家看同一组数字，就能把时间留给真正要跟进的缺口，定下谁去处理、何时回复。")
    ],
    metric:"5 → 1",unit:t("source reports in one view","份源报表，汇总到同一页")
  }
].map(item=>({...item,slug:catalog.find(p=>p.id===item.project)!.caseStudy!}));

type Story=typeof stories[number];
export function FieldNotes({lang,story}:{lang:Locale;story?:Story}){
  const en=lang==="en";
  const link=(item?:Story,l:Locale=lang)=>"/case-studies"+(item?"/"+item.slug:"")+"?lang="+l;
  const work=story&&findEntry(story.project)!;
  const index=story?stories.indexOf(story):-1;
  const next=stories[(index+1)%stories.length];
  return <main className={styles.notes} lang={en?"en":"zh-CN"}>
    <header>
      <a href={"/?lang="+lang+"#work"}><Monogram/>{en?"Felix Z":"左雅轩"}</a>
      <nav>
        <a href={story?link():"/projects?lang="+lang}>{story?(en?"All cases":"全部案例"):(en?"Projects":"作品集")}</a>
        <a href={link(story,en?"zh":"en")}>{en?"中文":"EN"}</a>
      </nav>
    </header>
    {story&&work?<article>
      <div className={styles.heading}>
        <div>
          <a className={styles.marker} href={link()}>0{index+1} / 0{stories.length}　{work.name[lang]}</a>
          <h1>{story.title[lang]}</h1>
          <p>{story.intro[lang]}</p>
        </div>
        <div className={styles.metric}><strong>{story.metric}</strong><span>{story.unit[lang]}</span></div>
      </div>
      <div className={styles.steps}>
        <figure>
          <a href={story.image} aria-label={en?"Open full-size example":"打开原图"} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={story.caption[lang]} src={story.image}/>
            <Maximize2 size={18}/>
          </a>
          <figcaption>{story.caption[lang]}</figcaption>
        </figure>
        <div>
          {story.process.map((p,i)=><section key={i}><h2>{(en?["On the floor","What I built","What changed"]:["现场情况","我做的改进","改完以后"])[i]}</h2><p>{p[lang]}</p></section>)}
          <nav className={styles.actions}>
            <a href={projectPath(story.project,lang)}>{en?"Interactive example":"交互演示"}<ArrowRight size={17}/></a>
            <a href={work.live} target="_blank" rel="noreferrer">{en?"Live project":"在线作品"}<ArrowUpRight size={16}/></a>
            <a href={"https://github.com/Felix-Zuo/"+work.repo} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={16}/></a>
          </nav>
        </div>
      </div>
      <a className={styles.next} href={link(next)}><span>{en?"Next case":"下一个案例"}</span><strong>{next.title[lang]}</strong><ArrowRight/></a>
    </article>:<>
      <h1>{en?"Field notes":"现场案例"}</h1>
      {stories.map((item,i)=><a key={item.slug} className={styles.next} href={link(item)}><span>0{i+1}</span><strong>{item.title[lang]}</strong><ArrowRight/></a>)}
    </>}
    <footer><a href={"/?lang="+lang+"#profile"}>{en?"About me":"关于我"}</a><a href={"/?lang="+lang+"#contact"}>{en?"Get in touch":"联系我"} <ArrowUpRight size={16}/></a></footer>
  </main>;
}
