import { Folio } from "@/components/folio/Folio";
import { folioMetadata, type FolioRouteProps } from "./folioMetadata";

export const generateMetadata = (props: FolioRouteProps) => folioMetadata("home", props);

export default function Page() {
  return <Folio />;
}
