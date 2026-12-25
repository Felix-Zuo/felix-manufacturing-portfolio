import type { Metadata } from "next";
import { folioName, folioPages } from "@/components/folio/folioIdentity";

export type FolioRouteProps = { searchParams: Promise<{ lang?: string | string[]; station?:string|string[] }> };

export async function folioMetadata(page: keyof typeof folioPages, props: FolioRouteProps): Promise<Metadata> {
  const lang = (await props.searchParams).lang === "zh" ? "zh" : "en";
  const { title, description } = folioPages[page][lang];
  return {
    title,
    description,
    openGraph: { title, description, type: "website", siteName: folioName[lang], locale: lang === "zh" ? "zh_CN" : "en_US" },
    twitter: { card: "summary", title, description },
    robots: { index: page === "home", follow: true },
  };
}
