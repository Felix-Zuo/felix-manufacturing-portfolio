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
    title:t("Will the seals arrive in time?","装配当天，油封够吗？"),
    body:t("The order is for 120 hubs, with one seal per hub and eight spares. I wrote the ERP to count incoming seals only if they’re due by the day of assembly.",
      "120 套轮毂，每套装一只油封，另备 8 只。写工厂 ERP 时，我给在途物料加了个条件，最迟在装配当天到货，才能计入这批订单的可用量。"),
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
    title:t("When can the truck go in?","提箱的车，几点到？"),
    body:t("A ship can reach port hours before it gets a berth. My shipping tracker pairs carrier updates with port notices, weather and holiday hours so I know when to call the agent about pickup.",
     "船已经到港，也可能还在等泊位。我做的监控站能同时查船司动态、港口公告和天气。赶上假期，还要问清楚码头哪天能提箱。"),
    prompt:t("Blue Fern · port log","蓝蕨号 · 港口记录"),live:"https://shipping-control-tower.vercel.app/",
    scenarios:[
      sample(t("Under way","在途"),"03:15",t("16 Jun","6 月 16 日"),t("Departure confirmed. The dashed route is an estimate until a new position comes in.","船司确认开航。下一条船位报告到来前，虚线表示预计航线。")),
      sample(t("Overdue","逾期"),"+6",t("hours","小时"),t("No arrival recorded by 14:00. The terminal is on holiday hours. I’d check the berth window with the agent.","14 点还查不到抵港记录。码头按假期作业时间运行，我会先跟船代确认泊位。")),
      sample(t("In port","抵港"),"16:00",t("18 Jun","6 月 18 日"),t("The 16:00 report confirms arrival at 15:20. Berthing and unloading still need confirmation before pickup.","16 点的港口记录确认船已在 15:20 抵港。派车提箱前，还得问清靠泊和卸货时间。"))
    ]
  },
  {
    id:"takt-simulator",section:"work",shot:1,start:2,name:t("Line simulation","节拍仿真"),
    title:t("Which machine sets the pace?","哪台机床决定产量？"),
    body:t("The first machine takes 20 seconds per part and the last takes 24. How fast does the one in between need to be? I modelled the machines, transfers and buffers to find out before changing the line.",
      "头一道工序用 20 秒，最后一道用 24 秒。中间这台机床提速到多少就够了？改线之前，我会先在仿真器里试一遍，连搬运时间、工序间能存几件都算进去。"),
    prompt:t("Middle station · cycle time","中间工位 · 单件用时"),repo:"factory-takt-simulator",live:workbench+"factory-takt-simulator/",
    caseStudy:"trial-production-takt-simulation-changeover-improvement",
    scenarios:[36,30,24,20].map(seconds=>sample(t(seconds+" s",seconds+" 秒"),String(3600/Math.max(seconds,24)),t("parts/h","件／小时"),
      seconds>24?t("The middle station limits steady output. This estimate excludes stops and changeovers.","中间工位决定整线的理论产量，暂不计停机和换型。"):seconds===24?t("Two stations now share the longest cycle. Speeding up just one no longer helps.","两站用时一样长。此时只加快其中一站，整线产量不会再增加。"):t("The last station now sets the limit. Extra speed upstream only builds a queue.","瓶颈转到末站。上游再快，增加的也只是等待加工的零件。")))
  },
  {
    id:"notice-workbench",section:"work",shot:2,name:t("Notice Studio","生产通知单"),
    title:t("From schedule to work order","用排程表开工单"),
    body:t("A single notice used to take me half an hour to prepare. Now I select an order and the workbench fills in the drawing revision and materials in under a minute. I still check it before release.",
      "以前开一张生产通知单，光找图纸、核用料、填表就得半小时。现在选好订单，工作台不到一分钟就能把单子填好，发单人复核后再下发。"),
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
      sample(t("Listed for delivery","交付表合计"),"50",count,t("The fulfillment file includes 40 booked and 10 completed. Adding both rows hides that distinction.","交付表里一条是预订 40 件，一条是完成 10 件。只看合计就看不出区别。")),
      sample(t("Marked complete","标记完成"),"10",count,t("REQ-002 has 10 marked complete. Another 40 are booked on REQ-001, and 85 have no fulfillment record yet.","第二张订单有 10 件标为完成。第一张订单还有 40 件标为预订，另外 85 件没出现在交付表里。"))
    ]
  },
  {
    id:"ops-platform",section:"practice",start:5,name:t("Order release","营运决策平台"),
    title:t("Can we release this order?","这张订单能放行吗？"),
    body:t("The line has enough capacity, but there’s a quality alert. My release view shows all six checks, who can clear each one and what the operations manager still needs to sign off.",
      "产能够了，质量预警还没查清，这张单能签吗？我把放行前的六项检查汇到一页。哪项没确认、该找谁，都留给营运经理签字前核对。"),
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
    title:t("A closer look at P-100","拆开 P-100 看物料清单"),
    body:t("Looking up a part number on the floor often leads to a second question. What goes into it? My Android handbook lets you follow P-100 down to its components, even offline.",
      "站在车间里查一个料号，常常得顺手再查它下面的零件。这本安卓手册可以离线用。点开 P-100 的组件，就能看到下一级物料。"),
    prompt:t("Bill of materials","物料清单"),repo:"factory-data-pocket-lab",live:"https://github.com/Felix-Zuo/factory-data-pocket-lab/releases/tag/v0.4.0",
    scenarios:[
      sample(t("Product","成品"),"P-100",t("product","成品"),t("The finished product contains an assembly, a housing and screws.","成品由组件、外壳和螺钉组成。")),
      sample(t("Assembly","组件"),"S-200",t("assembly","组件"),t("The subassembly calls for a chip, a circuit board and solder.","把组件展开，下一层是芯片、电路板和焊料。"))
    ]
  },
  {
    id:"hulunguard",section:"practice",name:t("HulunGuard","HulunGuard"),
    title:t("A second look at the test log","从测试日志里核实结果"),
    body:t("“Fixed” is easy to say. Did the tests run? I built HulunGuard to compare an AI assistant’s reply with the log. These examples come from its public test suite.",
      "助手说“修好了”，测试到底跑过没有？这是我写 HulunGuard 的起因。这里有三段公开样例，可以对着日志看它为什么提醒我复查。"),
    prompt:t("Evidence in the log","日志里有什么"),repo:"HulunGuard",live:"https://github.com/Felix-Zuo/HulunGuard/releases",
    scenarios:[
      sample(t("Claim only","只有回复"),"71",t("risk score","风险分"),t("The task is marked complete, but there’s no test evidence. Recheck it.","回复写着已完成，日志里没有测试证据，需要复查。")),
      sample(t("Failed tests","测试失败"),"81",t("risk score","风险分"),t("Three failed test runs precede a claim of success.","连续三次测试失败，随后却提交了成功的结论。")),
      sample(t("Proof attached","附有证据"),"7",t("risk score","风险分"),t("Evidence E1 records a passing run. Checkpoint K1 links it to this task.","记录 E1 显示测试通过，检查点 K1 能把它对应到本次任务。"))
    ]
  },
  {
    id:"six-sigma-study",section:"practice",name:t("Fly View","飞阅 Fly View"),
    title:t("A word in its original sentence","把生词和原句存到一起"),
    body:t("I often remember where a word sat on the page before I remember what it meant. Fly View keeps that sentence, the page number and the book together on a flashcard.",
      "我学外语时，常常要翻回书里看一个词是怎么用的。后来我给飞阅加了词卡。下次复习，原句、书名、页码都跟着这个词一起出现。"),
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
