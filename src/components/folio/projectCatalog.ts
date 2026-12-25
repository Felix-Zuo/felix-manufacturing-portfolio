import type { Locale } from "./guidedShots";
import { counted } from "./CountCards";

const t=(en:string,zh:string)=>({en,zh});
type Copy=ReturnType<typeof t>;
type Scenario={label:Copy; value:string; unit:Copy; note:Copy};
type Entry={
  id:string; section:string; name:Copy; title:Copy; body:Copy; prompt:Copy; scenarios:Scenario[];
  live?:string; repo?:string; caseStudy?:string; shot?:number; start?:number;
};
const sample=(label:Copy,value:string,unit:Copy,note:Copy)=>({label,value,unit,note});
const minutes=t("min","分钟");
const count=t("units","件");
const workbench="https://felix-zuo.github.io/";
export const catalog:Entry[]=[
  {
    id:"erp", section:"erp", name:t("Factory ERP","工厂 ERP"),
    title:t("Will the seals arrive in time?","油封能赶上装配吗？"),
    body:t("I built the planning and counting tools for a bearing plant. A part in transit only counts if it can make the build date. Here, 120 hubs need one seal each, plus eight spares.",
      "我给轴承厂做了物料计划和盘点工具。在途的料赶不上装配日，就不能算进可用库存。这批 120 套轮毂每套用一只油封，还要留 8 只备用。"),
    prompt:t("Seal delivery dates and count cards","油封到货日与盘点卡"),start:1,
    scenarios:[
      sample(t("15 Apr","4 月 15 日"),"+16",t("spare","只结余"),t("The delivery arrives before the 16 April build. With 80 in stock and 64 more arriving, there are 16 to spare.","16 日装配前，库存 80 只加到货 64 只，备足 128 只后仍有结余。")),
      sample(t("18 Apr","4 月 18 日"),"−48",t("short","只缺口"),t("Only 80 are available on the 16th. At 25 to a pack, the gap takes two packs to cover.","16 日只能用上库存的 80 只。每包 25 只，缺的 48 只需要两包才能补齐。")),
      sample(t("Stores count","仓库盘点"),String(counted(false)),count,t("The stores team counted two full trays of 25 and four loose seals. The line-side count is still due.","仓库有两整箱，每箱 25 件，另有散件 4 件。线边的卡还没交。")),
      sample(t("Both counts","两区合计"),String(counted(true)),count,t("The second card adds a box of 25 and six loose seals. A reviewer checks both records before posting the count.","线边有一箱 25 件和散件 6 件。把两张盘点卡一起复核，确认后再调整库存。"))
    ]
  },
  {
    id:"shipping", section:"shipping",name:t("Shipping","海运在途监控"),
    title:t("An ETA isn’t an arrival.","船期到了，船到了吗？"),
    body:t("I built a control tower that compares carrier updates with port events. Weather, holidays and local notices help me decide when to call the agent and when to move a delivery slot.",
     "我把船司动态、港口记录和天气、节假日、港口公告放在一起看。遇到延误，能早点问清靠泊时间，给收货和提箱留出余地。"),
    prompt:t("Blue Fern · port log","蓝蕨号 · 港口记录"),live:"https://shipping-control-tower.vercel.app/",
    scenarios:[
      sample(t("Under way","在途"),"03:15",t("16 Jun","6 月 16 日"),t("Departure confirmed. The dashed route is an estimate until a new position comes in.","船司确认开航。下一条船位报告到来前，虚线表示预计航线。")),
      sample(t("Overdue","逾期"),"+6",t("hours","小时"),t("No berth record at 14:00. The terminal is on holiday hours. I’d check the berth window with the agent.","14 点仍无靠泊记录。码头按假期作业时间运行，我会先跟船代确认泊位。")),
      sample(t("In port","抵港"),"16:00",t("18 Jun","6 月 18 日"),t("The 16:00 report confirms arrival at 15:20. Berthing and unloading still need confirmation before pickup.","16 点的港口记录确认船已在 15:20 抵港。派车提箱前，还得问清靠泊和卸货时间。"))
    ]
  },
  {
    id:"takt-simulator",section:"work",shot:1,start:2,name:t("Line simulation","节拍仿真"),
    title:t("Which machine sets the pace?","哪台机床决定产量？"),
    body:t("I modelled machining, transfer and buffers so I could test a change before moving equipment. In this simplified line the other stations take 20 and 24 seconds per part.",
      "我把加工、搬运和工序间的缓存放进仿真器，先试算，再决定要不要动设备。这里用三道工序举例，前后两站分别用时 20 秒和 24 秒。"),
    prompt:t("Middle station · cycle time","中间工位 · 单件用时"),repo:"factory-takt-simulator",live:workbench+"factory-takt-simulator/",
    caseStudy:"trial-production-takt-simulation-changeover-improvement",
    scenarios:[36,30,24,20].map(seconds=>sample(t(seconds+" s",seconds+" 秒"),String(3600/Math.max(seconds,24)),t("parts/h","件／小时"),
      seconds>24?t("The middle station limits steady output. This estimate excludes stops and changeovers.","中间工位决定整线的理论产量，暂不计停机和换型。"):seconds===24?t("Two stations now share the longest cycle. Speeding up just one no longer helps.","两站用时一样长。此时只加快其中一站，整线产量不会再增加。"):t("The last station now sets the limit. Extra speed upstream only builds a queue.","瓶颈转到末站。上游再快，增加的也只是等待加工的零件。")))
  },
  {
    id:"notice-workbench",section:"work",shot:2,name:t("Notice Studio","生产通知单"),
    title:t("One less form to type.","让排程表直接出单。"),
    body:t("I linked the order, drawing revision and material list to a reusable notice. Preparing one used to take me about half an hour. The tool now fills it in under a minute, ready for a human check.",
      "我把订单、图纸版本、用料和通知单模板关联起来。过去手工准备一张单要花约半小时，现在不到一分钟就能填好，交给发单人复核。"),
    prompt:t("Sample work order","样例工单"),repo:"factory-production-notice-agent",live:workbench+"factory-production-notice-agent/showcase.html",
    caseStudy:"production-notice-workflow-standardization",start:1,
    scenarios:[
      sample(t("Schedule","排程"),"96",t("cabinets","套控制柜"),t("The quantity comes from the scheduled order. No second round of typing.","数量取自排程表里的工单，换单时不用再抄一遍。")),
      sample(t("Drawing","图纸"),"R3",t("revision","图纸版本"),t("The drawing revision travels with the job so the next shift knows which drawing to use.","把图纸版本和工单一起交给下一班，免得再去追问该看哪张图。")),
      sample(t("Check","复核"),"1",t("sheet","张单据"),t("The issuer checks the materials and assembly steps on the same sheet before release.","发单人对照同一张单据复核物料和装配步骤，再决定是否下发。"))
    ]
  },
  {
    id:"excel-dashboard",section:"work",shot:3,name:t("Data workbench","营运数据工作台"),
    title:t("Where did that total come from?","这个总数从哪儿来？"),
    body:t("Five spreadsheets used different names for the same fields. I mapped them once and kept a trail back to each source, so planning and delivery could check the same order together.",
      "五张表里，同一个字段有不同的叫法。我统一了库存、需求、补货、产量和交付的字段，也留下了来源，让计划和交付同事能核对同一笔订单。"),
    prompt:t("14 sample records","14 条样例记录"),repo:"factory-excel-ops-dashboard",live:workbench+"factory-excel-ops-dashboard/showcase.html",
    caseStudy:"supply-production-delivery-operations-visibility",start:2,
    scenarios:[
      sample(t("Demand","需求"),"135",count,t("The demand sheet gives the quantity requested.","从需求表核对订货数量。")),
      sample(t("Delivered","已交付"),"50",count,t("Only confirmed deliveries count here. Finished stock is separate.","只计已经交付的数量，暂存仓库的成品另算。")),
      sample(t("Outstanding","待交付"),"85",count,t("135 requested less 50 delivered. The balance is open, not necessarily overdue.","135 件需求扣掉已交付的 50 件，还差 85 件。是否逾期要再看交期。"))
    ]
  },
  {
    id:"ops-platform",section:"practice",start:5,name:t("Order release","营运决策平台"),
    title:t("Can we release this order?","这张订单能放行吗？"),
    body:t("I brought the evidence for six release checks into one view. Each open question has an owner, and the final decision stays with the operations manager.",
      "我把订单放行前的六项检查放在同一页。没确认的事项能找到负责人，最后由营运经理决定是否放行。"),
    prompt:t("Sample release review","模拟放行检查"),repo:"factory-ops-intelligence-platform",live:workbench+"factory-ops-intelligence-platform/showcase.html",
    scenarios:[
      sample(t("Materials","物料"),"2",t("to review","项待核"),t("Four materials are covered. Planning still needs to confirm two.","4 项物料够用，还有 2 项要请计划员确认。")),
      sample(t("Capacity","产能"),"9,975",t("units/week","套／周"),t("The sample order needs 1,200 units in 11 days. Engineering confirms capacity.","样例订单需在 11 天内交付 1,200 套，制造工程确认产能足够。")),
      sample(t("Trade","合规"),"3",t("alerts","条提示"),t("Trade compliance checks the policy and customs notices before release.","合规同事需要核实贸易规定和海关提示。")),
      sample(t("Quality","质量"),"OP-40",t("hold","待确认"),t("Quality needs to clear a warning at OP-40.","质量同事需要核实 OP-40 工序的预警。")),
      sample(t("Sources","来源"),"17",t("references","条记录"),t("The source trail includes BOMs, inventory, inbound orders and supplier records.","来源包含物料清单、库存、到货和供应商资料。")),
      sample(t("Sign-off","审批"),"3",t("open checks","项未结"),t("Materials, trade and quality are still open. The order stays pending.","物料、合规、质量三项仍未确认，订单暂不放行。"))
    ]
  },
  {
    id:"data-pocket-lab",section:"practice",name:t("Pocket Lab","工厂数据口袋手册"),
    title:t("What’s inside a part number?","一个料号里藏着什么？"),
    body:t("I made an offline Android guide to factory data. In this example, following a subassembly down one level reveals the parts that go into it.",
      "我把工厂数据里常见的概念做成离线手册。用这里的物料清单做例子，点开组件，就能再往下看一层。"),
    prompt:t("Bill of materials","物料清单"),repo:"factory-data-pocket-lab",live:"https://github.com/Felix-Zuo/factory-data-pocket-lab/releases/tag/v0.4.0",
    scenarios:[
      sample(t("Product","成品"),"P-100",t("product","成品"),t("The finished product contains an assembly, a housing and screws.","成品由组件、外壳和螺钉组成。")),
      sample(t("Assembly","组件"),"S-200",t("assembly","组件"),t("The subassembly calls for a chip, a circuit board and solder.","把组件展开，下一层是芯片、电路板和焊料。"))
    ]
  },
  {
    id:"hulunguard",section:"practice",name:t("HulunGuard","HulunGuard"),
    title:t("Show me the test result.","说做完了，测试过了吗？"),
    body:t("My desktop monitor compares an AI assistant’s completion claim with its test log. These three cases use the project’s public test fixtures.",
      "我做了一个桌面工具，把 AI 助手的交付回复和测试日志放在一起核对。这里选的是项目里三组公开测试样例。"),
    prompt:t("Evidence in the log","日志里有什么"),repo:"HulunGuard",live:"https://github.com/Felix-Zuo/HulunGuard/releases",
    scenarios:[
      sample(t("Claim only","只有回复"),"71",t("risk score","风险分"),t("The task is marked complete, but there’s no test evidence. Recheck it.","回复写着已完成，日志里没有测试证据，需要复查。")),
      sample(t("Failed tests","测试失败"),"81",t("risk score","风险分"),t("Three failed test runs precede a claim of success.","连续三次测试失败，随后却提交了成功的结论。")),
      sample(t("Proof attached","附有证据"),"7",t("risk score","风险分"),t("Evidence E1 records a passing run. Checkpoint K1 links it to this task.","记录 E1 显示测试通过，检查点 K1 能把它对应到本次任务。"))
    ]
  },
  {
    id:"six-sigma-study",section:"practice",name:t("Fly View","飞阅 Fly View"),
    title:t("I keep the whole sentence.","记单词，也记住那句话。"),
    body:t("I built a bilingual Android reader so I could take the sentence, page and book into my next review. The interval changes with how well I remember the phrase.",
      "学语言时，我总想看看一个词当时是怎么用的。于是我给双语阅读器做了词卡，把原句、书名和页码一起留下，再按记忆程度安排复习。"),
    prompt:t("When to review the word","下次复习时间"),repo:"six-sigma-study-app",
    scenarios:[
      sample(t("Again","没记住"),"10",minutes,t("A new card studied at 10:00 comes back at 10:10.","上午 10 点刚学的新词卡，10:10 就会再见面。")),
      sample(t("Fuzzy","有点模糊"),"15",minutes,t("A little familiar? Come back to the original sentence at 10:15.","有点眼熟，10:15 再回原句里看一次。")),
      sample(t("Got it","记住了"),"2",t("days","天"),t("A card remembered on 12 January returns on 14 January at 10:00.","1 月 12 日记住的词卡，下一次复习是 1 月 14 日 10 点。"))
    ]
  }
];
export const findEntry=(id:string)=>catalog.find(item=>item.id===id);
export const projectPath=(id:string,lang:Locale,step?:number)=>
  "/projects/"+id+"?lang="+lang+(step===undefined?"":"&sample="+(step+1));
export function readSample(entry:Entry,value:unknown){
  const index=typeof value==="string" ? Number(value)-1 : -1;
  return Number.isInteger(index) && index>=0 && index<entry.scenarios.length ? index : undefined;
}
export function anchorFor(entry:Entry,lang:Locale,sample?:number){
  const query=new URLSearchParams({lang});
  if(entry.id==="erp" && sample!==undefined && sample>=2){
    query.set("shot",String(sample-1));
    return "/?"+query+"#stocktake";
  }
  if(entry.shot)query.set("shot",String(entry.shot));
  if(sample!==undefined && (entry.id==="erp"||entry.id==="shipping"))query.set("shot",String(sample+1));
  if(entry.section==="practice")query.set("project",entry.id);
  return "/?"+query+"#"+entry.section;
}
