import { Folio } from "@/components/folio/Folio";
import { folioMetadata, type FolioRouteProps } from "./folioMetadata";

export const generateMetadata = (props: FolioRouteProps) => folioMetadata("home", props);

export default async function Page({searchParams}:FolioRouteProps) {
  const {lang,station}=await searchParams;
  return <Folio station={typeof station==="string"?station:undefined} requested={lang==="en"||lang==="zh"?lang:undefined}/>;
}
