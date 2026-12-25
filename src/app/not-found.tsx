"use client";

import { useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { usePortfolio } from "@/components/portfolio/PortfolioProvider";
import { folioName } from "@/components/folio/folioIdentity";
import styles from "@/components/folio/FieldNotes.module.css";

function subscribe(refresh:()=>void) {
  window.addEventListener("popstate",refresh);
  window.addEventListener("portfolio-language",refresh);
  return ()=>{
    window.removeEventListener("popstate",refresh);
    window.removeEventListener("portfolio-language",refresh);
  };
}
const read=()=>new URLSearchParams(location.search).get("lang");

export default function NotFound() {
  const {locale,setLocale}=usePortfolio();
  const requested=useSyncExternalStore(subscribe,read,()=>null);
  const lang=requested==="zh"||requested==="en"?requested:locale;
  const en=lang==="en";
  const other=en?"zh":"en";
  return <main className={styles.notes} lang={en?"en":"zh-CN"}>
    <header>
      <a href={"/?lang="+lang}><ArrowLeft size={18}/>{folioName[lang]}</a>
      <nav>
        <span>404</span>
        <a href={"?lang="+other} onClick={e=>{
          if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
          e.preventDefault();
          history.replaceState(history.state,"",e.currentTarget.href);
          setLocale(other);
        }}>{en?"中文":"EN"}</a>
      </nav>
    </header>
    <h1>{en?"I couldn’t find that page.":"找不到这个页面"}</h1>
    <a className={styles.next} href={"/projects?lang="+lang}><span>01</span><strong>{en?"Projects":"作品集"}</strong><ArrowRight/></a>
    <a className={styles.next} href={"/case-studies?lang="+lang}><span>02</span><strong>{en?"Case studies":"现场案例"}</strong><ArrowRight/></a>
    <footer>
      <a href={"/?lang="+lang+"#factory"}>{en?"Factory tour":"走进工厂"}</a>
      <a href={"/?lang="+lang+"#contact"}>{en?"Contact":"联系我"}</a>
    </footer>
  </main>;
}
