// Old case studies, shared bookmarks and the current chapter menu all land on
// the same physical spreads, including the management spread within Programs.
const redirects = new Map([
  ["impact","programs"],["project-map","programs"],["case-studies","work"],
  ["portfolio-lab","practice"],["methodology","methods"],["about","profile"],
  ["projects","work"],["program-management","methods"],["resume","experience"],["offhours","contact"]
]);
export function sectionFor(hash:string) {
  const id=hash.replace(/^#/,"");
  return redirects.get(id) ?? id;
}
export function resolveSection(hash:string) {
  const dest=sectionFor(hash);
  const query=new URLSearchParams(location.search);
  if(dest==="erp" && query.get("shot")==="3")return document.getElementById("stocktake");
  // Shared links previously selected one tab in a short list. They now
  // identify a physical page inside the same continuous exhibition.
  if(dest==="work" || dest==="practice" || dest==="judgment"){
    const index=Number(query.get("shot"))-1;
    const id=dest==="work"?["takt-simulator","notice-workbench","excel-dashboard"][index]:
      dest==="judgment"?(index===0?"ops-platform":"notice-workbench"):
      query.get("project")??["six-sigma-study","six-sigma-study","hulunguard","data-pocket-lab"][index];
    const page=id && Array.from(document.querySelectorAll<HTMLElement>("[data-exhibit]")).find(el=>el.dataset.exhibit===id);
    if(page)return page;
  }
  return document.getElementById(dest);
}
export const isFolio=(path:string)=>["/","/cinematic-lab/folio"].includes(path.replace(/\/$/,"")||"/");
