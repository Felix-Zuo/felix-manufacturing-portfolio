// Old case studies, shared bookmarks and the current chapter menu all land on
// the same physical spreads, including the management spread within Programs.
const redirects = new Map([
  ["impact","programs"],["project-map","programs"],["case-studies","work"],
  ["portfolio-lab","practice"],["methodology","methods"],["about","profile"],
  ["projects","work"],["program-management","methods"],["resume","experience"]
]);
export function sectionFor(hash:string) {
  const id=hash.replace(/^#/,"");
  return redirects.get(id) ?? id;
}
export function resolveSection(hash:string) {
  return document.getElementById(sectionFor(hash));
}
export const isFolio=(path:string)=>["/","/cinematic-lab/folio"].includes(path.replace(/\/$/,"")||"/");
