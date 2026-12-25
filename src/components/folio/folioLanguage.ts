"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePortfolio } from "@/components/portfolio/PortfolioProvider";
import { folioName, folioPages } from "./folioIdentity";

type Language = "en" | "zh";
const key = "felix-folio-language";
function saved(): Language | null {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl === "en" || fromUrl === "zh") return fromUrl;
  if(location.hash || new URLSearchParams(location.search).has("station")){
    try {
      const previous=localStorage.getItem(key);
      if(previous==="en" || previous==="zh")return previous;
    } catch {}
    return navigator.language.startsWith("zh")?"zh":"en";
  }
  return null;
}
function subscribe(notify: () => void) {
  const events = ["popstate", "hashchange", "folio-language"];
  events.forEach(event => window.addEventListener(event, notify));
  return () => events.forEach(event => window.removeEventListener(event, notify));
}
export function useFolioLanguage() {
  const lang = useSyncExternalStore(subscribe, saved, () => null);
  const { setLocale } = usePortfolio();
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    if (lang) {
      try { localStorage.setItem(key, lang); } catch { /* Private browsing. */ }
    }
    const page = location.pathname.replace(/\/$/, "").endsWith("/notice") ? "notice" : "home";
    const locale = lang ?? "en";
    const { title, description } = folioPages[page][locale];
    document.title = title;
    const tags = [
      ['name="description"', description],
      ['name="twitter:title"', title],
      ['name="twitter:description"', description],
      ['property="og:title"', title],
      ['property="og:description"', description],
      ['property="og:site_name"', folioName[locale]],
      ['property="og:locale"', locale === "zh" ? "zh_CN" : "en_US"],
    ] as const;
    for (const [selector, value] of tags) {
      document.querySelectorAll<HTMLMetaElement>("meta["+selector+"]").forEach(tag => { tag.content = value; });
    }
  }, [lang]);
  function choose(value: Language) {
    const url = new URL(location.href);
    url.searchParams.set("lang", value);
    history.replaceState(history.state, "", url);
    try { localStorage.setItem(key, value); } catch { /* URL is sufficient. */ }
    setLocale(value);
    window.dispatchEvent(new Event("folio-language"));
  }
  return { lang, choose };
}
