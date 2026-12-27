"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as Click } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, MoveHorizontal, X } from "lucide-react";
import type { Locale } from "./guidedShots";
import { catalog, findEntry, projectPath, anchorFor, readSample } from "./projectCatalog";
import { Monogram } from "./Monogram";
import { ProjectDrawing } from "./ProjectDrawing";
import { foldSheet, enterScene, useFolioDialog } from "./useFolioDialog";
import styles from "./ProjectRoom.module.css";

type Location={id:string;lang:Locale;sample?:number};
const two=(n:number)=>String(n).padStart(2,"0");
const plain=(e:MouseEvent|Click)=>!e.defaultPrevented && e.button===0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const roomAtLocation=():Location|null=>{
  const match=/^\/projects\/([a-z0-9-]+)\/?$/.exec(location.pathname);
  const entry=match && findEntry(match[1]);
  if (!entry)return null;
  const query=new URLSearchParams(location.search);
  return {id:entry.id,lang:query.get("lang")==="zh"?"zh":"en",sample:readSample(entry,query.get("sample"))};
};

const optionalActions:Record<string,Record<Locale,string>>={
  erp:{en:"Change delivery date",zh:"换个到货日"},
  shipping:{en:"See port log",zh:"查看港口记录"},
  "takt-simulator":{en:"Change cycle time",zh:"调整节拍"},
  "notice-workbench":{en:"Check the order",zh:"核对工单"},
  "excel-dashboard":{en:"Trace the total",zh:"追溯数字"},
  "ops-platform":{en:"Review checks",zh:"看放行依据"},
  "data-pocket-lab":{en:"Explore parts",zh:"逐层拆解"},
  hulunguard:{en:"Compare logs",zh:"对比记录"},
  "six-sigma-study":{en:"Try a review",zh:"试一次复习"},
};

// The optional demo button follows the picture under the masthead. Observe
// the centre line instead of sampling rectangles on every scroll event.
// The link remains a real URL, including a changed ETA or delivery date.
export function DemoShortcut({lang}:{lang:Locale}){
  const [demo, setDemo] = useState<{id:string;sample?:number}>({id:"erp"});
  useEffect(()=>{
    const works = document.querySelectorAll<HTMLElement>("#factory, #erp, #stocktake, #shipping, [data-exhibit], #study");
    let observer: IntersectionObserver;
    let current: Element | null = null;
    function update(){
      const link = current?.querySelector("a[data-project-room]");
      const entry = findEntry(link?.getAttribute("data-project-room") || "");
      const id = entry?.id ?? "erp";
      const sample = entry && link ?
        readSample(entry, new URL(link.getAttribute("href")!,location.href).searchParams.get("sample")) : undefined;
      setDemo(last=>last.id===id && last.sample===sample ? last : {id,sample});
    }
    const edits = new MutationObserver(update);
    function follow(){
      observer?.disconnect();
      const inset = Math.max(0, Math.floor(innerHeight/2) - 1);
      observer = new IntersectionObserver(entries=>{
        for (const entry of entries) {
          if (entry.isIntersecting) current=entry.target;
          else if (current===entry.target) current=null;
        }
        edits.disconnect();
        if(current && !current.hasAttribute("data-exhibit")){
          edits.observe(current,{childList:true,subtree:true,attributeFilter:["href","data-project-room"]});
        }
        update();
      },{rootMargin:"-"+inset+"px 0px"});
      works.forEach(el=>observer.observe(el));
    }
    follow();
    window.addEventListener("resize",follow);
    return ()=>{ observer.disconnect(); edits.disconnect(); window.removeEventListener("resize",follow); };
  },[lang]);
  return <ProjectLink {...demo} lang={lang} index/>;
}

export function ProjectLink({id,lang,index=false,sample}:Location & {index?:boolean}) {
  return <a className={index?styles.indexOpen:styles.open} href={projectPath(id,lang,sample)} data-project-room={id} aria-haspopup="dialog">
    {index && <svg viewBox="0 0 22 22" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="11" cy="11" r="4.3"/><circle cx="11" cy="11" r="9" strokeDasharray="9 2.31"/>
    </svg>}
    {index ? (lang==="en"?"Demos":"交互演示")
      : id==="erp" && (sample??0)>=2 ? (lang==="en"?"Review count cards":"核对盘点卡")
      : optionalActions[id]?.[lang]??(lang==="en"?"View details":"查看详情")}
    {!index && <ArrowUpRight size={16} aria-hidden/>}
  </a>;
}

// Only the changed columns move. A rapid second choice redirects the wheels
// from the current fractional pose, while screen readers get the final value.
function Readout({value}:{value:string}){
  return <strong className={styles.readout}>
    <span className={styles.transcript}>{value}</span>
    {Array.from(value).map((c,i)=>/[0-9]/.test(c)
      ? <i key={value.length-i} aria-hidden="true" data-digit="" style={{"--turn":(-Number(c)*10)+"%"} as CSSProperties}/>
      : <i key={value.length-i} aria-hidden="true">{c}</i>)}
  </strong>;
}

function ProjectExample({id,lang,step,pick}:Location & {step:number;pick:(step:number)=>void}) {
  const entry=findEntry(id)!;
  const drag=useRef<{x:number;index:number;id:number;unit:number}|null>(null);
  const result=entry.scenarios[step];
  const en=lang==="en";
  return <div className={styles.exhibit} data-project-visual="">
    <div className={styles.visual} data-scrub=""
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0)return;
        const unit=Math.min(115,e.currentTarget.clientWidth/(entry.scenarios.length+.5));
        drag.current={x:e.clientX,index:step,id:e.pointerId,unit};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const held=drag.current;
        if(!held || held.id!==e.pointerId)return;
        const choice=Math.max(0,Math.min(entry.scenarios.length-1,held.index+Math.round((e.clientX-held.x)/held.unit)));
        if(choice!==step)pick(choice);
      }}
      onLostPointerCapture={()=>{drag.current=null;}}>
      <div className={styles.sheetMark}><i/>{en?"Sample data":"样例数据"}</div>
      <div className={styles.counter} aria-hidden="true"><MoveHorizontal size={15}/>{two(step+1)} / {two(entry.scenarios.length)}</div>
      <div className={styles.plate}><ProjectDrawing id={id} step={step} english={en}/></div>
    </div>
    <div className={styles.console}>
      <div className={styles.options} role="group" aria-label={entry.prompt[lang]}>
        <p>{entry.prompt[lang]}</p>
        <div>{entry.scenarios.map((option,i)=><button type="button" key={i}
          aria-pressed={i===step} onClick={()=>pick(i)}
          onKeyDown={e=>{
            if(e.altKey||e.metaKey||e.ctrlKey||!["ArrowLeft","ArrowRight"].includes(e.key))return;
            e.preventDefault();
            const n=entry.scenarios.length;
            const to=(i+(e.key==="ArrowLeft"?-1:1)+n)%n;
            (e.currentTarget.parentElement?.children[to] as HTMLButtonElement)?.focus({preventScroll:true});
            pick(to);
          }}>{option.label[lang]}</button>)}</div>
      </div>
      <div className={styles.result} aria-live="polite" aria-atomic="true">
        <div><Readout value={result.value}/><span>{result.unit[lang]}</span></div>
        <p>{result.note[lang]}</p>
      </div>
    </div>
  </div>;
}

type RoomProps=Location & {onClose?:()=>void;onReturn?:(url:string)=>void};
export function ProjectRoom({id,lang,sample,onClose,onReturn}:RoomProps) {
  const [spot,setSpot]=useState<Location>({id,lang});
  const [choices,setChoices]=useState<Record<string,number|undefined>>({[id]:sample});
  const en=spot.lang==="en";
  const entry=findEntry(spot.id)!;
  const index=catalog.indexOf(entry);
  const next=catalog[(index+1)%catalog.length],prev=catalog[(index+catalog.length-1)%catalog.length];
  const region=useRef<HTMLElement>(null);
  const links=useRef<HTMLElement>(null);
  const [list,setList]=useState(false);

  useEffect(()=>{
    const prevTitle=document.title,prevLang=document.documentElement.lang;
    document.title=entry.name[spot.lang]+" — "+(en?"Felix Z":"左雅轩");
    document.documentElement.lang=en?"en":"zh-CN";
    return ()=>{document.title=prevTitle;document.documentElement.lang=prevLang;};
  },[entry,spot.lang,en]);
  useLayoutEffect(()=>{
    const nav=links.current;
    const current=nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if(nav&&current){
      if(nav.scrollWidth>nav.clientWidth+2)nav.scrollLeft=current.offsetLeft-(nav.clientWidth-current.offsetWidth)*.5;
      if(nav.scrollHeight>nav.clientHeight+2)nav.scrollTop=current.offsetTop-(nav.clientHeight-current.offsetHeight)*.5;
    }
  },[entry,list]);
  function pick(step:number){
    if(step===choices[entry.id])return;
    setChoices(current=>({...current,[entry.id]:step}));
    history.replaceState(history.state,"",projectPath(entry.id,spot.lang,step));
  }
  function change(to:Location){
    setList(false);
    if(to.id!==spot.id && region.current) region.current.scrollTop=0;
    history.replaceState(history.state,"",projectPath(to.id,to.lang,choices[to.id]));
    setSpot(to);
  }
  function go(event:Click,slug:string){
    if(!plain(event))return;
    event.preventDefault();
    change({id:slug,lang:spot.lang});
  }
  const flip=()=>change({id:spot.id,lang:en?"zh":"en"});
  const step=choices[entry.id]??entry.start??0;
  const counting=entry.id==="erp" && step>=2;
  const home=anchorFor(entry,spot.lang,step);
  const closeLabel=en?"Back to the portfolio":"返回个人主页";
  const sampleUrl=entry.live;
  const originalUrl=entry.repo && "https://github.com/Felix-Zuo/"+entry.repo;
  const more=entry.id==="notice-workbench"?"/cinematic-lab/folio/notice?lang="+spot.lang+"&reader=work"
    :entry.caseStudy?"/case-studies/"+entry.caseStudy+"?lang="+spot.lang:home;
  return <main className={styles.room} ref={region} data-project={entry.id} lang={en?"en":"zh-CN"} data-native-scroll="">
    <header className={styles.head}>
      <a href={home} onClick={onClose?e=>{if(plain(e)){e.preventDefault();onClose();}}:undefined}
        aria-label={closeLabel} className={styles.wordmark}><Monogram/><span>{en?"Felix Z":"左雅轩"}</span></a>
      <button type="button" className={styles.switcher} onClick={()=>setList(v=>!v)} aria-expanded={list}>
        {en?"All projects":"全部作品"} <ChevronDown size={17}/>
      </button>
      <div className={styles.controls}>
        <button type="button" onClick={flip} aria-label={en?"切换为中文":"Switch to English"}>{en?"中文":"EN"}</button>
        {onClose?<button type="button" data-project-close="" aria-label={closeLabel} onClick={onClose}><X size={21}/></button>
          :<a href={home} aria-label={closeLabel}><ArrowLeft size={21}/></a>}
      </div>
    </header>
    <div className={styles.body}>
      <nav ref={links} aria-label={en?"All projects":"全部作品"} className={styles.rail} data-open={list}>
        {catalog.map((item,i)=><a key={item.id} href={projectPath(item.id,spot.lang,choices[item.id])}
          aria-current={item.id===entry.id?"page":undefined} onClick={e=>go(e,item.id)}>
          <span>{two(i+1)}</span>{item.name[spot.lang]}
        </a>)}
      </nav>
      <article className={styles.spread} key={entry.id}>
        <div className={styles.text}>
          <div className={styles.serial}><span>{two(index+1)}</span><i/>{entry.name[spot.lang]}</div>
          <h1>{counting ? (en?"How many seals are on site?":"厂里一共还有多少油封？") : entry.title[spot.lang]}</h1>
          <p>{counting
            ? en?"The warehouse and the line hold the same part. I gave each team a separate count card. At month-end we can check full boxes and loose seals before changing the stock balance."
              :"仓库和线边都存着同一种油封。我让两边各填一张盘点卡，整箱和散件分开记。月底复核库存时，每个数都能对回原卡。"
            : entry.body[spot.lang]}</p>
          <div className={styles.links}>
            {sampleUrl&&<a href={sampleUrl} target="_blank" rel="noopener noreferrer">
              {sampleUrl.includes("github.com/")?(en?"Releases":"下载与版本"):(en?"Live project":"打开在线作品")}<ArrowUpRight size={16}/></a>}
            {entry.id==="six-sigma-study" && <a href="https://github.com/Felix-Zuo/six-sigma-study-app/blob/main/apps/reader/public/content/books/agent-import-sample/manual.json" target="_blank" rel="noreferrer">
              {en?"Sample workbook":"样例教材"} <ArrowUpRight size={16}/></a>}
            {entry.id==="notice-workbench" && <a href={"/case-studies/"+entry.caseStudy+"?lang="+spot.lang}>
              {en?"Case study":"查看案例"} <ArrowUpRight size={16}/></a>}
            {originalUrl&&<a href={originalUrl} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>}
            <a href={more} data-chapter-return={more===home||undefined}
              onClick={more===home&&onReturn?e=>{if(plain(e)){e.preventDefault();onReturn(more);}}:undefined}>
              {entry.id==="notice-workbench"?(en?"Open the notice":"打开制单台"):entry.caseStudy?(en?"Case study":"查看案例"):(en?"See it on the main page":"在主页查看")} <ArrowRight size={16}/>
            </a>
          </div>
        </div>
        <ProjectExample id={entry.id} lang={spot.lang} step={step} pick={pick}/>
      </article>
    </div>
    <footer className={styles.foot}>
      <a href={projectPath(prev.id,spot.lang,choices[prev.id])} onClick={e=>go(e,prev.id)} aria-label={en?"Previous project":"上一个项目"}>
        <ArrowLeft size={20}/><span>{prev.name[spot.lang]}</span>
      </a>
      <div className={styles.position}>{two(index+1)}<i style={{backgroundSize:((index+1)/catalog.length*100)+"% 100%"}}/>{two(catalog.length)}</div>
      <a href={projectPath(next.id,spot.lang,choices[next.id])} onClick={e=>go(e,next.id)} aria-label={en?"Next project":"下一个项目"}>
        <span>{next.name[spot.lang]}</span><ArrowRight size={20}/>
      </a>
    </footer>
  </main>;
}

type OverlaySpot=Location & {opener?:HTMLAnchorElement|SVGAElement};
function Overlay({spot,close,leave}:{spot:OverlaySpot;close:()=>void;leave:()=>void}){
  const dialog=useFolioDialog(spot.opener);
  const fold=()=>foldSheet(dialog.current,close);
  return <dialog className={styles.dialog} ref={dialog} aria-label={spot.lang==="en"?"Project portfolio":"项目作品集"}
    onCancel={e=>{e.preventDefault();fold();}}>
    <ProjectRoom {...spot} onClose={fold} onReturn={url=>enterScene(dialog.current,url,leave,true)}/>
  </dialog>;
}

// The same href also resolves on the server for bookmarks and new tabs.
// Opening in place preserves the underlying camera, language and tab state.
export function ProjectOverlay(){
  const [spot,select]=useState<OverlaySpot|null>(null);
  useEffect(()=>{
    const open=(event:MouseEvent)=>{
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement|SVGAElement>("a[data-project-room]"):null;
      if(!link || !plain(event))return;
      const id=link.dataset.projectRoom!;
      const entry=findEntry(id);
      if(!entry)return;
      event.preventDefault();
      const url=new URL(link.getAttribute("href")!,location.href);
      const lang=url.searchParams.get("lang")==="zh"?"zh":"en";
      history.pushState({...history.state,projectOverlay:true},"",url);
      select({id,lang,opener:link,sample:readSample(entry,url.searchParams.get("sample"))});
    };
    const restore=()=>select(roomAtLocation());
    document.addEventListener("click",open);
    window.addEventListener("popstate",restore);
    return ()=>{
      document.removeEventListener("click",open);
      window.removeEventListener("popstate",restore);
    };
  },[]);
  if(!spot)return null;
  return <Overlay spot={spot} close={()=>history.back()} leave={()=>select(null)}/>;
}
