"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import type { Locale, Localized } from "@/data/portfolio-v2";

type PortfolioContextValue = { locale: Locale; setLocale: (value: Locale) => void; t: (value: Localized) => string };
const PortfolioContext = createContext<PortfolioContextValue>({ locale: "en", setLocale: () => {}, t: (value) => value.en });
let fallbackLocale: Locale = "en";
function subscribe(callback: () => void) {
  window.addEventListener("portfolio-language", callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener("portfolio-language", callback); window.removeEventListener("storage", callback); };
}
function snapshot(): Locale {
  try { const stored = localStorage.getItem("felix-language-v2"); return stored === "zh" || stored === "en" ? stored : fallbackLocale; } catch { return fallbackLocale; }
}
export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, snapshot, () => "en" as Locale);
  useEffect(() => {
    const explicit = new URLSearchParams(location.search).get("lang");
    const language = explicit==="en" || explicit==="zh" ? explicit : locale;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  }, [locale]);
  const setLocale = (value: Locale) => {
    fallbackLocale = value;
    try { localStorage.setItem("felix-language-v2", value); } catch { /* Keep the in-memory selection when storage is unavailable. */ }
    window.dispatchEvent(new Event("portfolio-language"));
  };
  return <PortfolioContext.Provider value={{ locale, setLocale, t: (value) => value[locale] }}>{children}</PortfolioContext.Provider>;
}
export const usePortfolio = () => useContext(PortfolioContext);
