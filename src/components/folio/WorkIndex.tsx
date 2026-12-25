import Image from "next/image";
import {useId} from "react";
import type {Locale} from "./guidedShots";
import styles from "./WorkIndex.module.css";

const text = (zh: string, en: string) => ({ zh, en });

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
    body: text("我带团队编制经营计划，跟进客户项目从试产到放量。分厂上线 ERP 时，数据准备、测试和培训也由我协调。", "I lead the plant’s operations team. We prepare operating plans and take customer programs from trials to volume production. I also coordinate data preparation, testing and training for the plant’s ERP rollout."),
  },
];

export function Experience({lang}:{lang:Locale}) {
  const prefix = useId();
  const english = lang==="en";
  return (
    <div className={styles.paper}>
      <section id="experience" className={styles.experience} aria-labelledby={prefix + "experience"}>
        <div className={styles.section + " " + styles.history} data-motion-stage="career-timeline" data-chapter-stop="" data-chapter-duration="2490" data-reading-static="">
          <div className={styles.intro}>
            <h2 id={prefix + "experience"} className={styles.title} data-reveal="title">{english ? "Experience" : "工作经历"}</h2>
            <p data-reveal="text">{english ? "I’m interested in overseas manufacturing roles that bring together project delivery, supply planning and team leadership." : "接下来，我希望继续在海外制造现场带团队，承担项目交付、供应计划与流程改善。"}</p>
            <div className={styles.chronicle} data-chronicle="" aria-hidden="true">
              <div className={styles.floor}>
                <Image fill unoptimized src="/portfolio/folio/factory-film-75/stop-0.webp" alt="" sizes="35vw"/>
                <span>2026</span>
              </div>
              <div className={styles.planning}>
                <Image fill unoptimized src="/portfolio/folio/factory-film-75/stop-2.webp" alt="" sizes="14vw"/>
                <span>2025</span>
              </div>
              <div className={styles.filmStock}><i/><i/><i/><span>2024</span></div>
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
