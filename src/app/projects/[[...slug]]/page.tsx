import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {catalog,findEntry,readSample} from "@/components/folio/projectCatalog";
import {ProjectRoom} from "@/components/folio/ProjectRoom";

type Props = {
  params: Promise<{slug?:string[]}>;
  searchParams: Promise<{lang?:string|string[];sample?:string|string[]}>;
};

async function resolve({params,searchParams}:Props) {
  const [{slug},{lang,sample}]=await Promise.all([params,searchParams]);
  const entry=slug?findEntry(slug[0]):catalog[0];
  if(!entry || (slug && slug.length!==1))notFound();
  return {entry,sample:readSample(entry,sample),lang:lang==="zh"?"zh" as const:"en" as const};
}
export async function generateMetadata(props:Props):Promise<Metadata> {
  const {entry,lang}=await resolve(props);
  return {title:entry.name[lang]+" — "+(lang==="zh"?"左雅轩":"Felix Z"),description:entry.body[lang]};
}

export default async function Page(props:Props) {
  const {entry,lang,sample}=await resolve(props);
  return <ProjectRoom key={entry.id+lang} id={entry.id} lang={lang} sample={sample}/>;
}
