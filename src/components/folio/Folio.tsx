"use client";

import {useEffect, useRef, useState} from "react";
import {ArrowUp, ArrowUpRight, ChevronDown, ChevronUp, GalleryVerticalEnd, List} from "lucide-react";
import {profileV2} from "@/data/portfolio-v2";
import {AfterHours} from "./AfterHours";
import {CustomerPrograms} from "./CustomerPrograms";
import {DeskNotes} from "./DeskNotes";
import {ErpCase} from "./ErpCase";
import {FactoryFilm,stationPoster} from "./FactoryFilm";
import {useNearbyArt} from "./useNearbyArt";
import {FactoryStudy} from "./FactoryStudy";
import {FolioMotionUI} from "./FolioMotionUI";
import {Entrance} from "./Entrance";
import {Opening} from "./Opening";
import {ProjectLink,ProjectOverlay} from "./ProjectRoom";
import {Profile} from "./Profile";
import {SceneIndex} from "./SceneIndex";
import {ShippingCase} from "./ShippingCase";
import {WorkIndex} from "./WorkIndex";
import {useFolioLanguage} from "./folioLanguage";
import {folioName} from "./folioIdentity";
import {firstOf, indexFromLocation, returnIndex, shots, tourLink, type Locale} from "./guidedShots";
import {useReadingDrag} from "./useReadingDrag";
import {useReadingMotion} from "./useReadingMotion";
import {useChapterMotion} from "./useChapterMotion";
import styles from "./Folio.module.css";
import journey from "./Journey.module.css";

const root="/cinematic-lab/folio";
const noticeLink=(lang:Locale, reader:"profile"|"work") => root+"/notice?"+new URLSearchParams({lang, reader});

function NoticePage({lang, switchLanguage}:{lang:Locale;switchLanguage:()=>void}) {
  const en=lang==="en";
  const reader=new URLSearchParams(location.search).get("reader");
  const origin=returnIndex(2);
  const shot=shots[origin];
  const workUrl=root+"?lang="+lang+"&shot=2#work";
  const back=reader==="profile" ? root+"?lang="+lang+"#profile"
    : reader==="work" ? workUrl : tourLink(origin,lang);
  const label=reader==="profile" ? (en?"Back to my profile":"返回个人简介")
    : reader==="work" || shot.group!=="factory" ? (en?"Back to the project":"返回项目") : (en?"Back to the factory":"返回工厂");
  return <div className={styles.noticeStatic} lang={en?"en":"zh-CN"}>
    <Opening returnTo={back} returnLabel={label} toolsHref={workUrl} erpHref={root+"?lang="+lang+"#erp"} english={en} onLanguage={switchLanguage}/>
  </div>;
}

function PortfolioSections({lang,selected,onSelect}:{lang:Locale; selected:number|null; onSelect:(index:number)=>void}) {
  const en=lang==="en";
  const [initial]=useState(indexFromLocation);
  const group=shots[initial].group;
  const local=initial-firstOf(group)+1;

  return <>
    <CustomerPrograms lang={lang}/>
    <ErpCase english={en} initialShot={group==="erp"?local:1}/>
    <ShippingCase english={en} initialShot={group==="shipping"?local:1}/>
    <WorkIndex english={en} selected={selected ?? (group==="work" ? local-1 : 0)} onSelect={onSelect}
      onOpenNotice={()=>location.assign(noticeLink(lang,"work"))}
      profile={<Profile lang={lang} links={{erp:"#erp",notice:noticeLink(lang,"profile"),experience:"#experience",contact:"#contact",film:"#factory"}}/>}/>
    <DeskNotes lang={lang} initialShot={group==="judgment"?local:1}/>
    <FactoryStudy english={en}/>
    <AfterHours lang={lang} initialShot={group==="offhours"?local:1}/>
  </>;
}

function Portfolio({lang,choose}:{lang:Locale|null;choose:(lang:Locale)=>void}) {
  const en=lang!=="zh";
  const page=useRef<HTMLDivElement>(null);
  const [reading,setReading]=useState(false);
  const [selected,setSelected]=useState<number|null>(null);
  const [guided,setGuided]=useState(() => {
    try { return sessionStorage.getItem("folio-reading-mode") !== "free"; } catch { return true; }
  });
  const chosen=Boolean(lang);
  const footer=useRef<HTMLElement>(null);
  useNearbyArt(footer,chosen);
  useChapterMotion(page,chosen,guided);
  useReadingMotion(page,chosen);
  useReadingDrag(page,chosen);
  useEffect(()=>{
    const readSelection=()=>{
      if(location.hash==="#work" && new URLSearchParams(location.search).has("shot")){
        setSelected(indexFromLocation()-firstOf("work"));
      }
    };
    window.addEventListener("folio-project",readSelection);
    return ()=>window.removeEventListener("folio-project",readSelection);
  },[]);
  useEffect(()=>{
    const hero=document.getElementById("factory");
    if (!hero || !chosen) return;
    // A section anchor leaves 66px of the preceding shot behind the masthead.
    // Switch to the solid reading header before the film controls pass under it.
    const observer=new IntersectionObserver(([entry])=>setReading(!entry.isIntersecting),
      {rootMargin:"-68px 0px 0px 0px"});
    observer.observe(hero);
    return ()=>observer.disconnect();
  },[chosen]);
  return <div ref={page} className={styles.folio+" "+styles.portfolio+" "+journey.book} lang={en?"en":"zh-CN"}>
    {lang && <>
      <a className={styles.skip} href="#programs">{en?"Skip to customer programs":"跳到客户项目"}</a>
      <header className={styles.mast} data-reading={reading}>
        <a className={styles.brand} href="#factory" translate="no">{folioName[lang]}</a>
        <FolioMotionUI lang={lang}/>
        <SceneIndex lang={lang}/>
        <ProjectLink id="erp" lang={lang} index/>
        <div className={styles.chapterTools} role="group" aria-label={en?"Reading controls":"阅读方式"}>
          {guided && <button type="button" data-chapter-step="previous" aria-label={en?"Previous reading stop":"上一个展示点"}><ChevronUp size={16}/></button>}
          <button type="button" className={styles.readMode} aria-pressed={guided}
            title={en?(guided?"Switch to free scrolling":"Switch to guided scrolling"):(guided?"切换为自由滚动":"切换为逐幕浏览")}
            onClick={()=>{
              try { sessionStorage.setItem("folio-reading-mode",guided?"free":"guided"); } catch {}
              setGuided(!guided);
            }}>
            {guided?<GalleryVerticalEnd size={14}/>:<List size={15}/>}
            {en?(guided?"Guided":"Free scroll"):(guided?"逐幕浏览":"自由滚动")}
          </button>
          {guided && <button type="button" data-chapter-step="next" aria-label={en?"Next reading stop":"下一个展示点"}><ChevronDown size={16}/></button>}
        </div>
        <nav aria-label={en?"Portfolio navigation":"网站导航"}>
          <a href="#programs">{en?"Programs":"客户项目"}</a>
          <a href="#erp">{en?"Software":"软件作品"}</a>
          <a href="#profile">{en?"About":"关于我"}</a>
          <a href="#contact">{en?"Contact":"联系"}</a>
          <button type="button" aria-label={en?"切换为中文":"Switch to English"} onClick={()=>choose(en?"zh":"en")}>{en?"中文":"EN"}</button>
        </nav>
      </header>
    </>}
    <main>
      <FactoryFilm lang={lang} choose={choose} onProject={setSelected}/>
      {lang && <PortfolioSections lang={lang} selected={selected} onSelect={setSelected}/>}
    </main>
    {lang && <footer ref={footer} id="contact" className={styles.contact} data-motion-stage="contact-card" data-chapter-stop="" data-chapter-duration="1380">
      <div className={styles.pressPlate} aria-hidden="true"/>
      <div className={styles.contactInner}>
        <div>
          <p>{en?"Open to roles in manufacturing operations and project management":"期待制造运营和工厂项目管理方面的工作机会"}</p>
          <h2 data-reveal="title">{en?"Get in touch":"联系我"}</h2>
        </div>
        <div className={styles.addresses} data-reveal="row">
          <a href={"mailto:"+profileV2.email}>{profileV2.email}<ArrowUpRight size={20}/></a>
          <a href={profileV2.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={20}/></a>
        </div>
      </div>
      <div className={styles.colophon}><a href="#factory"><ArrowUp size={16}/>{en?"Back to the factory":"回到工厂"}</a></div>
    </footer>}
  </div>;
}

export function Folio({noticeOnly=false,requested,station}:{noticeOnly?:boolean;requested?:Locale;station?:string}) {
  const {lang,choose}=useFolioLanguage();
  // A direct link already includes a language. Never flash the choice screen
  // or boot a second movie while the client resolves the chapter bookmark.
  const poster=stationPoster(station);
  if(!lang && requested)return <main className={styles.bootstrap} lang={requested==="zh"?"zh-CN":"en"}
    style={poster?{backgroundImage:"url("+poster+")"}:undefined}
    data-direct={noticeOnly?"notice":"folio"} aria-busy="true">
    <div role="status" aria-label={requested==="zh"?"正在打开":"Loading"}>
      <span translate="no">{folioName[requested]}</span><i/>
    </div>
    <noscript><a href={"/projects?lang="+requested}>{requested==="zh"?"查看作品集":"Browse the projects"}</a></noscript>
  </main>;
  if (noticeOnly) return lang ? <NoticePage lang={lang} switchLanguage={()=>choose(lang==="en"?"zh":"en")}/> :
    <main className={styles.noticeStatic}><Entrance onChoose={choose}/></main>;
  return <><Portfolio lang={lang} choose={choose}/>{lang && <ProjectOverlay/>}</>;
}
