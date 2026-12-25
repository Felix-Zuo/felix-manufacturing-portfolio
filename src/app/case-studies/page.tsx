import {FieldNotes} from "@/components/folio/FieldNotes";

type Props={searchParams:Promise<{lang?:string|string[]}>};
export async function generateMetadata({searchParams}:Props){
  return {title:(await searchParams).lang==="zh"?"现场案例 — 左雅轩":"Field notes — Felix Z"};
}
export default async function Page({searchParams}:Props) {
  return <FieldNotes lang={(await searchParams).lang==="zh"?"zh":"en"}/>;
}
