import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import "./legacy.css";
export default function Layout({children}:{children: React.ReactNode}) {
  return <><SiteNav/>{children}<SiteFooter/></>;
}
