import { ArrowDown, ArrowRight } from "lucide-react";
import { profileV2 } from "@/data/portfolio-v2";
import type { Locale } from "./guidedShots";
import { InlineFilm } from "./InlineFilm";
import { folioName, workStatus } from "./folioIdentity";
import styles from "./Profile.module.css";

type ProfileProps = {
  lang: Locale;
  links: { experience: string; contact: string };
};

export function Profile({ lang, links }: ProfileProps) {
  const en = lang === "en";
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
  </section>;
}
