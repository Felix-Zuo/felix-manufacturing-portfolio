"use client";

import {memo, useEffect, useRef, useState} from "react";
import {ChevronDown, ChevronUp, GalleryVerticalEnd, List} from "lucide-react";
import {usePagePreparation} from "./usePagePreparation";
import {Monogram} from "./Monogram";
import {AfterHours} from "./AfterHours";
import {CustomerPrograms} from "./CustomerPrograms";
import {ErpCase} from "./ErpCase";
import {FactoryFilm,stationPoster} from "./FactoryFilm";
import {FactoryStudy} from "./FactoryStudy";
import {FolioMotionUI} from "./FolioMotionUI";
import {Entrance} from "./Entrance";
import {Opening} from "./Opening";
import {DemoShortcut,ProjectOverlay} from "./ProjectRoom";
import {Profile} from "./Profile";
import {SceneIndex} from "./SceneIndex";
import {Landfall} from "./Landfall";
import {ShippingCase} from "./ShippingCase";
import {WorkStories} from "./PracticeCases";
import {Experience} from "./WorkIndex";
import {useFolioLanguage} from "./folioLanguage";
import {folioName} from "./folioIdentity";
import {firstOf, indexFromLocation, returnIndex, shots, tourLink, type Locale} from "./guidedShots";
import {useReadingDrag} from "./useReadingDrag";
import {useExhibitPresence} from "./useExhibitPresence";
import {useReadingMotion} from "./useReadingMotion";
import {useChapterMotion} from "./useChapterMotion";
import styles from "./Folio.module.css";
import journey from "./Journey.module.css";

const root="/cinematic-lab/folio";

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

const PortfolioSections=memo(function PortfolioSections({lang}:{lang:Locale}) {
  const en=lang==="en";
  const [initial]=useState(indexFromLocation);
  const [delivery,setDelivery]=useState<15|18>(18);
  const group=shots[initial].group;
  const local=initial-firstOf(group)+1;

  return <>
    <CustomerPrograms lang={lang}/>
    <ErpCase english={en} onChoice={setDelivery}/>
    <ErpCase english={en} count/>
    <ShippingCase english={en} initialShot={group==="shipping"?local:1}/>
    <Landfall en={en}/>
    <WorkStories lang={lang}/>
    <Profile lang={lang} delivery={delivery} links={{experience:"#experience",contact:"#contact"}}/>
    <Experience lang={lang}/>
    <FactoryStudy english={en}/>
  </>;
});

function Portfolio({lang,choose}:{lang:Locale|null;choose:(lang:Locale)=>void}) {
  const en=lang!=="zh";
  const page=useRef<HTMLDivElement>(null);
  const [reading,setReading]=useState(false);
  const [guided,setGuided]=useState(() => {
    try { return sessionStorage.getItem("folio-reading-mode") !== "free"; } catch { return true; }
  });
  const [staging,prepare]=useState<Locale|null>(null);
  const listing=lang??staging;
  const chosen=Boolean(lang);
  usePagePreparation(page,chosen && !!staging && guided);
  useChapterMotion(page,chosen,guided);
  useExhibitPresence(page,chosen);
  useReadingMotion(page,chosen);
  useReadingDrag(page,chosen);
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
  return <div ref={page} data-portfolio="" className={styles.folio+" "+styles.portfolio+" "+journey.book} lang={listing==="zh"?"zh-CN":"en"}
    data-setting={!!staging && !lang || undefined} data-reserve={!!staging && guided || undefined}>
    {lang && <>
      <a className={styles.skip} href="#programs">{en?"Skip to customer programs":"跳到客户项目"}</a>
      <header className={styles.mast} data-reading={reading}>
        <a className={styles.brand} href="#factory" translate="no" aria-label={folioName[lang]}><Monogram/><span>{folioName[lang]}</span></a>
        <FolioMotionUI lang={lang}/>
        <SceneIndex lang={lang}/>
        <DemoShortcut lang={lang}/>
        <div className={styles.chapterTools} role="group" aria-label={en?"Reading controls":"阅读方式"}>
          {guided && <button type="button" data-chapter-step="previous" aria-label={en?"Previous reading stop":"上一个展示点"}><ChevronUp size={16}/></button>}
          <button type="button" className={styles.readMode} aria-pressed={guided}
            title={en?(guided?"Switch to free scrolling":"Switch to guided scrolling"):(guided?"切换为自由滚动":"切换为逐幕浏览")}
            onClick={()=>{
              try { sessionStorage.setItem("folio-reading-mode",guided?"free":"guided"); } catch {}
              setGuided(!guided);
            }}>
            {guided?<GalleryVerticalEnd size={14}/>:<List size={15}/>}
            <span>{en?(guided?"Guided":"Free scroll"):(guided?"逐幕":"自由")}</span>
          </button>
          {guided && <button type="button" data-chapter-step="next" aria-label={en?"Next reading stop":"下一个展示点"}><ChevronDown size={16}/></button>}
        </div>
        <nav aria-label={en?"Portfolio navigation":"网站导航"}>
          <a href="#programs">{en?"Factory":"制造项目"}</a>
          <a href="#erp">{en?"Software":"软件作品"}</a>
          <a href="#profile">{en?"About":"关于我"}</a>
          <a href="#contact">{en?"Contact":"联系"}</a>
          <button type="button" aria-label={en?"切换为中文":"Switch to English"} onClick={()=>choose(en?"zh":"en")}>{en?"中文":"EN"}</button>
        </nav>
      </header>
    </>}
    <main>
      <FactoryFilm lang={lang} choose={choose} prepare={prepare}/>
      {listing && <PortfolioSections lang={listing}/>}
    </main>
    {listing && <AfterHours lang={listing}/>}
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
