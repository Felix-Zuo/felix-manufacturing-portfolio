"use client";

import {useEffect,useState,type MouseEvent} from "react";
import {createPortal} from "react-dom";
import {ArrowDownRight,ArrowUpRight,X} from "lucide-react";
import {folioName} from "./folioIdentity";
import {useFolioDialog,enterScene,foldSheet} from "./useFolioDialog";
import type {Locale} from "./guidedShots";
import styles from "./SceneIndex.module.css";

const scene=(id:string,en:string,zh:string,image:string)=>({id,en,zh,
  image:image.startsWith("/")?image:"/portfolio/folio/"+image});
const still=(n:number)=>"factory-film-75/stop-"+n+".webp";
const closeup=(file:string)=>"chapters-75/mobile/"+file+"-end.webp";
const chapters=[
  scene("factory","Factory tour","走进工厂",still(0)),
  scene("programs","Customer programs","客户项目","hub-orbit/hub-016.webp"),
  scene("hub","Wheel hub unit","轮毂轴承单元","hub-motion/hub-067.webp"),
  scene("markets","Global projects","海外项目","cedar-terminal.webp"),
  scene("methods","Project management","项目管理",still(1)),
  scene("erp","Factory ERP","工厂 ERP","materials-desk.webp"),
  scene("shipping","Shipping Control Tower","海运在途监控",closeup("shipping-1")),
  scene("work","Shop-floor software","制造现场的工具","/evidence/takt-cinematic.png"),
  scene("practice","Independent projects","独立作品",closeup("practice-1")),
  scene("profile","About me","关于我",closeup("intro-0")),
  scene("experience","Experience","工作经历",still(4)),
  scene("judgment","Shift handover","交接班",still(2)),
  scene("study","Modelling the plant","车间建模","factory-film/structure-0.webp"),
  scene("offhours","After hours","下班以后",closeup("offhours-0")),
  scene("contact","Get in touch","联系我",closeup("welcome")),
];
const number=(i:number)=>String(i+1).padStart(2,"0");

function Frame({index}:{index:number}) {
  const [pages,setPages]=useState([index]);
  const plate=pages[0];
  const item=chapters[plate];
  useEffect(()=>{
    if(plate===index)return;
    let valid=true;
    // Pass quickly over a row without requesting a whole sheet of stills.
    const start=window.setTimeout(()=>{
      const im=new Image();
      im.src=chapters[index].image;
      im.decode().then(()=>{if(valid)setPages([index,plate]);}).catch(()=>{});
    },46);
    return ()=>{valid=false;clearTimeout(start);};
  },[index,plate]);
  return <div className={styles.window} data-image={item.id} aria-hidden="true">
    {pages.map((id,i)=>
      /* eslint-disable-next-line @next/next/no-img-element */
      <img key={id} data-current={i===0} data-scene={chapters[id].id} src={chapters[id].image} alt="" draggable="false"/>
    )}
    <i/><i/><i/><i/>
    <div className={styles.frameCount}>{number(index)} <span>/ {chapters.length}</span></div>
    <div className={styles.ticks}>{chapters.map((c,i)=><b key={c.id} data-active={i===index}/>)}</div>
  </div>;
}

function Sheet({lang,opener,close,initial}:{
  lang:Locale;opener:HTMLButtonElement;close:()=>void;initial:number;
}) {
  const dialog=useFolioDialog(opener);
  const fold=()=>foldSheet(dialog.current,close);
  const [active,setActive]=useState(initial);
  const en=lang==="en";
  const title=en?"Index":"目录";
  const dest=(i:number)=>"?lang="+lang+"#"+chapters[i].id;
  function pick(e:MouseEvent<HTMLAnchorElement>){
    if(e.button || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey)return;
    e.preventDefault();
    const url=e.currentTarget.href;
    enterScene(dialog.current,url,close);
  }
  useEffect(()=>{
    window.addEventListener("popstate",close);
    return ()=>window.removeEventListener("popstate",close);
  },[close]);
  return <dialog ref={dialog} className={styles.sheet} lang={en?"en":"zh-CN"} data-scene-index="" aria-label={title}
    onCancel={e=>{e.preventDefault();fold();}}>
    <div className={styles.page} data-native-scroll="">
      <div className={styles.head}>
        <strong translate="no">{folioName[lang]}</strong>
        <span>{title}</span>
        <button type="button" data-index-close="" onClick={fold} aria-label={en?"Close index":"关闭目录"}><X size={21}/></button>
      </div>
      <div className={styles.grid}>
        <a href={dest(active)} onClick={pick} className={styles.preview} tabIndex={-1} aria-hidden="true">
          <Frame index={active}/>
          <span><em key={active}>{chapters[active][lang]}</em><ArrowDownRight size={35} strokeWidth={1.3}/></span>
        </a>
        <nav aria-label={title} className={styles.list}>
          {chapters.map((item,i)=><a href={dest(i)} key={item.id} data-index-dest={item.id}
            data-selected={active===i} aria-current={initial===i?"location":undefined}
            onPointerEnter={event=>{if(event.pointerType==="mouse")setActive(i);}}
            onFocus={()=>setActive(i)} onClick={pick}>
            <small>{number(i)}</small>{item[lang]}<ArrowUpRight size={21} strokeWidth={1.55} aria-hidden/>
          </a>)}
        </nav>
      </div>
      <div className={styles.supplement}>
        <a href={"/case-studies?lang="+lang}>{en?"Case studies":"现场案例"} <ArrowUpRight size={17}/></a>
        <a href={"/cinematic-lab/folio/notice?lang="+lang+"&reader=work"}>{en?"Production notice":"生产通知单"} <ArrowUpRight size={17}/></a>
      </div>
    </div>
  </dialog>;
}

export function SceneIndex({lang}:{lang:Locale}) {
  const [selection,setSelection]=useState<{index:number;opener:HTMLButtonElement}|null>(null);
  function show(event:MouseEvent<HTMLButtonElement>){
    const index=chapters.findLastIndex(({id})=>{
      const el=document.getElementById(id);
      return el && el.getBoundingClientRect().top<innerHeight*.36;
    });
    setSelection({index:Math.max(0,index),opener:event.currentTarget});
  }
  return <>
    <button type="button" className={styles.button} data-index-open="" onClick={show}
      aria-haspopup="dialog" aria-expanded={selection!==null} aria-label={lang==="en"?"Index":"目录"}>
      <i aria-hidden="true"/><span>{lang==="en"?"Index":"目录"}</span>
    </button>
    {selection!==null && createPortal(<Sheet opener={selection.opener} lang={lang}
      initial={selection.index} close={()=>setSelection(null)}/>,document.body)}
  </>;
}
