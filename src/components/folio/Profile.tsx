import { ArrowDown, ArrowRight, CornerUpLeft } from "lucide-react";
import { profileV2 } from "@/data/portfolio-v2";
import type { Locale } from "./guidedShots";
import { InlineFilm } from "./InlineFilm";
import { folioName, workStatus } from "./folioIdentity";
import styles from "./Profile.module.css";

type ProfileProps = {
  lang: Locale;
  delivery: 15|18;
  links: { experience: string; contact: string };
};

export function Profile({ lang, links, delivery }: ProfileProps) {
  const en = lang === "en";
  const inspecting = delivery === 15;
  return <section id="profile" aria-labelledby="profile-name" className={styles.profile} lang={en ? "en" : "zh-CN"}>
    <div className={styles.spread} data-motion-stage="profile-aperture" data-chapter-stop="" data-chapter-duration="1450" data-reading-static="">
      <div className={styles.identity}>
        <p className={styles.role}>{profileV2.role[lang]} <span aria-hidden="true">/</span> {en ? "Philippines" : "菲律宾"}</p>
        <div className={styles.nameWindow}><h2 id="profile-name" translate="no">{folioName[lang]}</h2></div>
        <p className={styles.summary}>{en
          ? "I started on the shop floor. Now I lead a team of five at a bearing plant in the Philippines. I’m the person who calls the customer when a delivery date is at risk."
          : "我从车间一线做起，如今在菲律宾一家轴承厂带着 5 人的营运团队。交期一有变动，通常由我给客户打电话。"}</p>
        <blockquote className={styles.reply} data-reply={delivery}>
          <div><CornerUpLeft size={16} strokeWidth={1.65} aria-hidden/>{en?"My reply on order C4-017":"我会这样回复"} <span>{en?"Friday shipment":"C4-017 · 周五发货"}</span></div>
          <p>{delivery===15
            ?(en?"“The seals are due on the 15th, a day before assembly. If the batch clears final inspection, we can ship on Friday as planned.”":"“油封预计 15 日到，16 日能按计划装配。只要这批货通过终检，周五就可以发出。”")
            :(en?"“I can’t confirm Friday yet. We’re short 48 seals. I’ve asked the supplier to send two boxes ahead of schedule. I’ll call you back by three today.”":"“周五能不能发，还得再确认。装配缺 48 件油封，我已经请供应商先发两盒。今天下午三点前，我给您回电话。”")}</p>
        </blockquote>
        <div className={styles.shortcuts}>
          <a href={links.experience}>{en ? "Work experience" : "工作经历"} <ArrowDown size={15} aria-hidden/></a>
          <a href={links.contact}>{workStatus[lang]} <ArrowRight size={15} aria-hidden/></a>
        </div>
      </div>
      <div className={styles.film}>
        <InlineFilm key={delivery} clip={inspecting ? "signoff" : "late"} english={en} ambient
          alt={inspecting
            ? en ? "A dial indicator tracks the face of the rotating hub at final inspection" : "终检台上，百分表的指针随着轮毂旋转轻轻摆动"
            : en ? "A red stack light on the machining line during the night shift" : "夜班车间的一台机床亮起红色信号灯"}/>
      </div>
    </div>
  </section>;
}
