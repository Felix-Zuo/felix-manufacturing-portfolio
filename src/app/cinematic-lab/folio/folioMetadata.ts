import type { Metadata } from "next";
import { folioName, folioPages } from "@/components/folio/folioIdentity";

export type FolioRouteProps = { searchParams: Promise<{ lang?: string | string[]; station?:string|string[] }> };

export async function folioMetadata(page: keyof typeof folioPages, props: FolioRouteProps): Promise<Metadata> {
  const lang = (await props.searchParams).lang === "zh" ? "zh" : "en";
  const { title, description } = folioPages[page][lang];
  const preview = {
    url: "/portfolio/folio/press/felix-z.jpg", width: 1200, height: 630,
    alt: lang === "en" ? "Felix Z and a three-dimensional study of a wheel hub bearing" : "左雅轩的作品集封面与三代轮毂轴承模型",
  };
  return {
    title,
    description,
    openGraph: { title, description, images: [preview], type: "website", siteName: folioName[lang], locale: lang === "zh" ? "zh_CN" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images: [preview] },
    robots: { index: page === "home", follow: true },
  };
}
