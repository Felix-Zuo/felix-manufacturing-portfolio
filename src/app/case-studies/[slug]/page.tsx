import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {FieldNotes,stories} from "@/components/folio/FieldNotes";

type Props={params:Promise<{slug:string}>;searchParams:Promise<{lang?:string|string[]}>};
async function resolve(props:Props) {
  const [{slug},{lang}]=await Promise.all([props.params,props.searchParams]);
  const story=stories.find(item=>item.slug===slug);
  if(!story)notFound();
  return {story,lang:lang==="zh"?"zh" as const:"en" as const};
}
export async function generateMetadata(props:Props):Promise<Metadata> {
  const {story,lang}=await resolve(props);
  return {title:story.title[lang]+" — "+(lang==="zh"?"左雅轩":"Felix Z"),description:story.intro[lang]};
}
export default async function Page(props:Props){
  const {story,lang}=await resolve(props);
  return <FieldNotes lang={lang} story={story}/>;
}
