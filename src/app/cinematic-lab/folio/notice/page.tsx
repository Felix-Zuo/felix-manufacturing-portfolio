import { Folio } from "@/components/folio/Folio";
import { folioMetadata, type FolioRouteProps } from "../folioMetadata";

export const generateMetadata = (props: FolioRouteProps) => folioMetadata("notice", props);
export default async function Page({searchParams}:FolioRouteProps) {
  const {lang}=await searchParams;
  return <Folio noticeOnly requested={lang==="en"||lang==="zh"?lang:undefined}/>;
}
