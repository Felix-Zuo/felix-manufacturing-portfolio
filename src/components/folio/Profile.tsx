import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { profileV2 } from "@/data/portfolio-v2";
import type { Locale } from "./guidedShots";
import { InlineFilm } from "./InlineFilm";
import { folioName, workStatus } from "./folioIdentity";
import styles from "./Profile.module.css";

type ProfileProps = {
  lang: Locale;
  links: { erp: string; notice: string; experience: string; contact: string; film: string };
};

export function Profile({ lang, links }: ProfileProps) {
  const en = lang === "en";
  const evidence = [
    {
      title: en ? "Factory ERP" : "简易工厂 ERP",
      text: en ? "Will a late shipment stop assembly? I built a planning tool that checks the production schedule against stock and incoming parts."
        : "到货晚了，装配线会不会断料？我做的排产工具会把生产计划、库存和在途物料放在一起核对。",
      still:"chapters-75/erp-0-end.webp",
      action: en ? "Open the planning case" : "查看计划样例",
      href: links.erp,
    },
    {
      title: en ? "Production notices" : "生产通知单",
      text: en ? "Preparing one notice used to take about 30 minutes. My tool fills it from the schedule in under a minute, ready for the issuer to check."
        : "过去准备一张单约需 30 分钟。现在工具从排程表取数填单，不到 1 分钟就能交给发单人核对。",
      action: en ? "Open the notice desk" : "打开制单台",
      still:"factory-film-75/stop-2.webp",
      href: links.notice,
    },
    {
      title: en ? "Shipping Control Tower" : "海运在途监控",
      text: en ? "I built a way to check a ship’s last reported position, port conditions and delay risks before arranging pickup."
        : "安排提货前，我会用它看船舶最近上报的位置、港口动态，以及哪些事可能耽误靠港。",
      still:"chapters-75/shipping-0-end.webp",
      action: en ? "Visit the live project" : "打开在线作品",
      href: "https://shipping-control-tower.vercel.app/",
      external: true,
    },
  ];

  return <section id="profile" aria-labelledby="profile-name" className={styles.profile} lang={en ? "en" : "zh-CN"}>
    <div className={styles.spread} data-motion-stage="profile-aperture" data-chapter-stop="" data-chapter-duration="1450" data-reading-static="">
      <div className={styles.identity}>
        <p className={styles.role}>{profileV2.role[lang]} <span aria-hidden="true">/</span> {en ? "Philippines" : "菲律宾"}</p>
        <div className={styles.nameWindow}><h2 id="profile-name" translate="no">{folioName[lang]}</h2></div>
        <p className={styles.summary}>{en
          ? "I started on the shop floor. Today I lead a five-person operations team at a bearing plant in the Philippines. I work with customers, engineers and suppliers to get orders out the door, and I build software for the people doing the work."
          : "我从车间一线做起，现在在菲律宾一家轴承厂带一个五人的营运团队。我和客户、研发、供应商一起盯交付，也给现场同事写工具。"}</p>
        <div className={styles.shortcuts}>
          <a href={links.experience}>{en ? "Work experience" : "工作经历"} <ArrowDown size={15} aria-hidden/></a>
          <a href={links.contact}>{workStatus[lang]} <ArrowRight size={15} aria-hidden/></a>
        </div>
      </div>
      <div className={styles.film}>
        <InlineFilm clip="intro-0" english={en} ambient
          alt={en ? "A 3D study of daylight on a gantry-linked machining line" : "三维建模的车间里，阳光落在桁架连线的机床旁"}/>
      </div>
    </div>
    <div className={styles.work}>
      <h2>{en ? "Selected projects" : "代表作品"}</h2>
      <ul data-motion-stage="profile-evidence" data-reading-static="">{evidence.map(project => <li key={project.href}>
        <h3><Image className={styles.print} src={"/portfolio/folio/"+project.still} width={180} height={100} alt="" unoptimized/>{project.title}</h3><p>{project.text}</p>
        <a href={project.href} target={project.external ? "_blank" : undefined} rel={project.external ? "noreferrer" : undefined}>
          {project.action} {project.external ? <ArrowUpRight size={15} aria-hidden/> : <ArrowRight size={15} aria-hidden/>}
        </a>
      </li>)}</ul>
    </div>
  </section>;
}
