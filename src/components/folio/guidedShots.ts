const text = (en:string,zh:string) => ({en,zh});
export type Locale = "en" | "zh";
export const chapters = {
  factory: text("Factory film","工厂影片"),
  erp: text("Factory ERP","工厂 ERP"),
  shipping: text("Shipping Control Tower","海运在途监控"),
  work: text("Shop-floor tools","现场工具"),
  practice: text("Independent projects","独立作品"),
  experience: text("Experience","工作经历"),
  judgment: text("At my desk","工作手记"),
  study: text("Making the film","影片制作"),
  offhours: text("After hours","下班以后"),
  contact: text("Contact","联系"),
} as const;
export type Chapter = keyof typeof chapters;
export type Shot = {group:Chapter; file:string; station?:string; title:ReturnType<typeof text>; body:ReturnType<typeof text>};

export const offHoursEntries = [
  {
    file: "offhours-0",
    label: text("Making little tools", "做小工具"),
    title: text("Where was I?", "上次读到哪儿了？"),
    body: text(
      "I like using AI to build little tools for myself. I added a bookmark to my reader, Fly View, so I can close a book halfway through a paragraph and pick up on the same line next time.",
      "我喜欢用 AI 做些自己用得上的小工具。我给自己的阅读器「飞阅」加了个书签，哪怕一段话只读了一半，下次打开也能从那一行接着看。"
    ),
    alt: text("A ribbon marks a line in an open book.", "一条书签带标出了书页上读到的那一行。"),
  },
  {
    file: "offhours-1",
    label: text("Music", "听音乐"),
    title: text("One more song", "再听一首"),
    body: text(
      "Some evenings, all I want to do after work is put on a song and listen for a while.",
      "有时候下班以后，就想放首歌，安安静静地听一会儿。"
    ),
    alt: text("A record player with a needle and a level meter.", "一台唱机，唱片旁边有一只指针表。"),
  },
  {
    file: "offhours-2",
    label: text("Languages", "学语言"),
    title: text("What comes to mind when you see “pie”?", "看到 pie，你想到什么？"),
    body: text(
      "I picture a slice of pie. In Spanish, though, pie means “foot.” I love those little surprises when I’m learning a language. That’s one word I won’t forget.",
      "我先想到的是馅饼。后来才知道，西班牙语里的 pie 是“脚”。我喜欢学语言时遇到这种小意外，一下就记住了。"
    ),
    alt: text("Two cards show the word pie, one with a slice of pie and one with a footprint.", "两张词卡都写着 pie，一张画着馅饼，另一张画着脚印。"),
  },
  {
    file: "offhours-3",
    label: text("My desk", "我的书桌"),
    title: text("A little room to write", "桌上空一点"),
    body: text(
      "I like simple things. A lamp and a sheet of paper are plenty when I just want to sit down and write.",
      "我喜欢简单的东西。把桌上的零碎收一收，留一盏灯、一张纸，想写点什么的时候就有地方了。"
    ),
    alt: text("The desk clears until only a lamp and a sheet of paper are left.", "桌上的文具一件件收走，最后只剩一盏灯和一张纸。"),
  },
] as const;

export const shots: Shot[] = [
  {group:"factory",file:"intro-0",station:"floor",title:text("Inside the bearing plant.","走进轮毂轴承车间。"),
    body:text("In the Philippines, I supervise a five-person operations team at a plant that makes third-generation wheel hub bearings. A lot of my tools start with a question from the floor.","我在菲律宾一家做三代轮毂轴承的工厂带一个五人营运团队。我写的工具，大多是从现场同事问的一个问题开始的。")},
  {group:"factory",file:"move-0",station:"takt",title:text("What’s holding up the line?","这台机床在等什么？"),
    body:text("When a machine runs out of parts, I look upstream. The simulator lets me follow a part through the machines, the gantry and the buffers in between.","机床断料了，我会先往前几道工序找。节拍仿真里能跟着一个工件，看它在哪台机床、哪次搬运、哪个缓冲位停下来。")},
  {group:"factory",file:"move-1",station:"handover",title:text("For the next shift.","给下一班的那张单。"),
    body:text("The shift lead needs the order number, the right revision and a due date. My notice tool puts all three on the same sheet.","接班的人要知道做哪张工单、用哪个版本、哪天交。我把这几项放进了同一张生产通知单。")},
  {group:"factory",file:"move-2",station:"erp",title:text("Will we have enough seals?","装配那天，油封够吗？"),
    body:text("The answer changes with the delivery date. I built a factory ERP that checks the schedule against the bill of materials, stock and open purchases.","同一批油封，早到两天和晚到两天，答案可能完全不同。我做的工厂 ERP 会按排产日期核对用量、库存和采购到货。")},
  {group:"factory",file:"move-3",station:"studio",title:text("Beyond the factory floor.","车间之外。"),
    body:text("A bilingual reader, a tool for checking an AI agent’s work, and an Android guide to factory data. I built these for quite different reasons.","双语阅读、检查 AI 有没有把活做完、在手机上看懂物料清单。这几件看似不相干的事，我都写过工具。")},
  {group:"erp",file:"erp-0",title:text("120 hubs. 128 seals.","120 套轮毂轴承，要备 128 件油封。"),
    body:text("In this sample run, each hub uses one seal and the planner keeps eight in reserve. There are 80 on the shelf and another 64 due before assembly.","这张样例排程每套用一件油封，还要留八件备用。货架上有 80 件，另外 64 件预计在装配前到货。")},
  {group:"erp",file:"erp-1",title:text("Three days later, 48 short.","晚到三天，就差 48 件。"),
    body:text("Move the delivery from April 15 to April 18. Assembly is on the 16th. Seals come in packs of 25, so the planner reviews a purchase of 50.","把到货日从 4 月 15 日改到 18 日，就赶不上 16 日装配。油封每包 25 件，系统给计划员的采购建议是 50 件。")},
  {group:"erp",file:"erp-2",title:text("54 in stores. 31 on the line.","仓库 54 件，线边 31 件。"),
    body:text("Both counts belong to the same seal. The reviewer can see who counted each area before posting the total of 85.","两张盘点卡记的是同一种油封。汇总是 85 件，复核时仍能回到仓库和线边各自的记录。")},
  {group:"shipping",file:"shipping-0",title:text("One container at sea.","这个柜到哪儿了？"),
    body:text("Open the sample shipment and you’ll find twelve crates of bearing outer rings. Departure is confirmed. Until a fresh position comes in, the vessel follows an estimated route on the chart.","示例集装箱里是十二箱轴承外圈。开航已有记录。收到新船位前，图上的位置只能沿计划航线推算。")},
  {group:"shipping",file:"shipping-1",title:text("Six hours past ETA.","预计抵港时间，已经过了六小时。"),
    body:text("Still no arrival record. Before booking a truck, I’d check the berthing window, the terminal’s holiday hours and the container’s last free day.","系统还没收到抵港记录。派车前，我会再核实靠泊窗口、码头假期的提柜时间，还有这个柜的最后免费日。")},
  {group:"shipping",file:"shipping-2",title:text("Arrived at 15:20.","15:20，确认抵港。"),
    body:text("The arrival is on record. The next call is about the berth and discharge. A truck can wait until we know when the cargo will be ready.","抵港时间有了，接下来问清什么时候靠泊、什么时候卸货。问到预计可提货的时间，再安排车辆。")},
  {group:"work",file:"work-0",title:text("Follow the queue.","看工件在哪里排队。"),
    body:text("I can shorten one cycle in the simulator and watch what happens next. Sometimes the queue just moves to the next machine.","在仿真里把一道工序调快一点，看看会发生什么。有时产量没有上去，队伍只是排到了下一台机床前。")},
  {group:"work",file:"work-1",title:text("Preparing a notice in under a minute.","备好一张生产通知单，不到一分钟。"),
    body:text("I used to spend about half an hour putting one together. Now the tool fills it from the schedule. The person issuing it checks the details before release.","以前光准备单子就要约半小时。现在工具从排程表取数填单，发单人核过关键字段再发。")},
  {group:"work",file:"work-2",title:text("Five files, one number to explain.","五份表，一个数得说得清。"),
    body:text("Demand, stock, replenishment, output and deliveries each arrive in their own format. I can open a total in the workbench and trace it back to the rows that make it up.","需求、库存、补货、产出、交付各有各的表头。工作台汇总以后，点开一个数，还能找到它来自哪几行。")},
  {group:"practice",file:"practice-0",title:text("Things I wanted to use.","我自己也想用的工具。"),
    body:text("I wanted a better way to revisit a word, check an AI’s work and unpack a bill of materials. Each turned into a small project of its own.","读到的词想过几天再见，AI 说做完了想看依据，物料清单想装进口袋。后来，我把这几个念头各写成了一个小项目。")},
  {group:"practice",file:"practice-1",title:text("When should a word come back?","这个词，什么时候再见？"),
    body:text("Fly View schedules the next review from my answer. Try the same new card at 10 a.m. and see what changes when it feels familiar.","飞阅会根据上一次回答安排复习。拿上午十点的同一张新词卡试试，选「模糊」和「记住了」，下次见面的时间不同。")},
  {group:"practice",file:"practice-2",title:text("“Done” is worth checking.","它说「做完了」。依据呢？"),
    body:text("HulunGuard runs locally. Give it a completion claim and the test output behind it. Its assessment changes when the evidence changes.","HulunGuard 在本地运行。把智能体的交付声明和测试记录放在一起看，附了通过记录、没附记录、测试一直失败，结果各不相同。")},
  {group:"practice",file:"practice-3",title:text("A bill of materials in your pocket.","把物料清单装进口袋。"),
    body:text("Pocket Lab is an offline Android app. Open a finished item, then a subassembly, and follow the links down to its components.","Pocket Lab 是个离线 Android 应用。从成品点进子装配，再往下一层，零件之间的关系就看清了。")},
  {group:"experience",file:"experience-0",title:text("From sample approval to dispatch.","从样品确认跟到发货。"),
    body:text("May 2024 to May 2025. On automotive film projects I followed up with purchasing, production and the warehouse after a customer approved a sample.","2024 年 5 月至 2025 年 5 月，我跟汽车膜项目。客户确认样品之后，接着找采购、生产和仓库，把货一路跟到出库。")},
  {group:"experience",file:"experience-1",title:text("Planning on the shop floor.","到菲律宾现场做计划。"),
    body:text("May 2025 to June 2026. I checked stock and work in progress, chased supplier deliveries and followed sample trials. The notice tool and takt simulator grew out of that work.","2025 年 5 月至 2026 年 6 月，我核对库存和在制品，跟供应商交期，也跟样品试验。生产通知单工具和节拍仿真都从这段经历里长出来。")},
  {group:"experience",file:"experience-2",title:text("Supervising the operations team.","带营运团队做计划。"),
    body:text("In June 2026 I became operations supervisor. My team handles operating plans and coordinates production ramp-ups for customer projects. For the plant’s ERP rollout, I coordinated data preparation, testing and training.","2026 年 6 月，我接任营运部门主管，带团队编制经营计划，跟进客户项目放量。分厂上线 ERP 时，我负责协调数据准备、测试和培训。")},
  {group:"judgment",file:"judgment-0",title:text("Would I release this order?","这笔订单，现在放行吗？"),
    body:text("This sample order is for 1,200 control kits. Two checks have passed, three need review and one needs a person’s approval. I’d leave the order open and take the outstanding checks to their owners.","这张样例订单要交 1,200 套控制组件。六项检查里，两项通过、三项待复核、一项等人批准。我会先把待办交到相应负责人手里，等确认再放行。")},
  {group:"judgment",file:"judgment-1",title:text("What I’d circle for the next shift.","交班前，我会圈出哪一栏？"),
    body:text("The day shift has R3 on its sheet. The afternoon order calls for R2. I’d circle the revision next to the order number so both shifts know exactly which drawing to use.","早班那张工单用 R3，中班这张用 R2。我会把版本圈在各自的工单号旁边，让接班的人一眼就找到该用的图。")},
  {group:"study",file:"study-0",title:text("Daylight in the machine hall.","给车间引一束日光。"),
    body:text("I laid out the machines around the gantry’s travel, then lit the steel, glass and floor from the same camera position. Open the comparison to move between the two passes.","我先按机械手的行程排机床，再从同一个机位给钢材、玻璃和地面布光。拖动对照线，就能看见这一层日光改变了什么。")},
  ...offHoursEntries.map(({file, title, body}) => ({group: "offhours" as const, file, title, body})),
  {group:"contact",file:"contact-0",title:text("Let’s talk.","聊聊？"),
    body:text("I’d love to compare notes on production planning, overseas plant operations or a tool you’ve been meaning to build.","如果你也在做生产计划、海外工厂营运，或者手头正有个想做的小工具，欢迎来聊。")},
];

const film = "/portfolio/folio/factory-film-75/";
const editorial = "/portfolio/folio/chapters-75/";
const still = "/portfolio/folio/factory-film/";
export const featuredFiles = ["intro-0", "move-0", "work-1", "erp-1", "shipping-1", "practice-1", "experience-2", "contact-0"];
export const featured = featuredFiles.map(file => shots.findIndex(shot => shot.file === file));
export type Track = "selected" | "chapter";
export function trackFromLocation(index:number):Track {
  const url=new URL(location.href);
  const selected=url.searchParams.get("tour")==="selected" || (!url.hash && !url.searchParams.has("station"));
  return selected && featured.includes(index) ? "selected" : "chapter";
}
export function pathFor(index:number, track:Track) {
  return track==="selected" ? featured : shots.flatMap((shot,i)=>shot.group===shots[index].group?[i]:[]);
}
export function firstOf(group: Chapter) { return shots.findIndex(s => s.group === group); }
export function indexFromLocation() {
  const url = new URL(location.href);
  const group = url.hash.slice(1);
  if (group && group !== "factory" && Object.prototype.hasOwnProperty.call(chapters,group)) {
    const indexes = shots.map((s, i) => s.group === group ? i : -1).filter(i => i >= 0);
    return indexes[Math.min(indexes.length - 1, Math.max(0, Number.parseInt(url.searchParams.get("shot") ?? "1", 10) - 1 || 0))];
  }
  return Math.max(0, shots.findIndex(s => s.station && s.station === url.searchParams.get("station")));
}
export function assetFor(index: number, from = -1) {
  const shot = shots[index];
  if (from > index && from <= 4 && from === index + 1) {
    return {base:film, file:"back-" + index, start:still+"stop-"+from+".webp", end:still+"stop-"+index+".webp"};
  }
  if (shot.station && index > 0) {
    return {base:film, file:shot.file, start:still+"stop-"+(index-1)+".webp", end:still+"stop-"+index+".webp"};
  }
  return {base:editorial, file:shot.file, start:editorial+shot.file+"-start.webp", end:editorial+shot.file+"-end.webp"};
}
export function tourLink(index: number, lang: Locale, read = false, origin?:number, track?:Track) {
  const shot = shots[index];
  const params = new URLSearchParams({lang});
  if (read) params.set("view","read");
  if (track==="selected" || (read && track===undefined && typeof window!=="undefined" && new URLSearchParams(location.search).get("tour")==="selected")) params.set("tour","selected");
  if (read && origin!==undefined) params.set("from",shots[origin].file);
  if (read && shot.group==="practice") {
    const project=["six-sigma-study","six-sigma-study","hulunguard","data-pocket-lab"][index-firstOf("practice")];
    if (project) params.set("project",project);
  }
  if (shot.station && index) params.set("station",shot.station);
  const position = index - firstOf(shot.group) + 1;
  if (!shot.station && position > 1) params.set("shot",String(position));
  return "/cinematic-lab/folio?"+params+"#"+shot.group;
}
export function returnIndex(fallback:number) {
  const from=new URLSearchParams(location.search).get("from");
  if (!from) return fallback;
  const oldOrder=["intro-0","move-0","move-1","move-2","move-3","erp-0","erp-1","erp-2","shipping-0","shipping-1","shipping-2","work-0","work-1","work-2","practice-0","experience-0","experience-1","experience-2","study-0","contact-0"];
  const file=/^\d+$/.test(from) ? oldOrder[Number(from)-1] : from;
  const index=shots.findIndex(shot=>shot.file===file);
  return index<0?fallback:index;
}
export function resumeLink(index:number,lang:Locale) {return tourLink(index,lang,false,undefined,trackFromLocation(index)).replace("#","&hold=1#");}
export const factorySurfaces = [
  "", "653,347 1470,354 1454,867 661,786", "1146,374 1547,366 1729,791 1221,804",
  "522,311 1252,271 1238,662 546,757", "590,353 1125,311 1117,600 607,671",
];
