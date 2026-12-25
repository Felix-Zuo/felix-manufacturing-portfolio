// Same two synthetic CONTAINER records in the notebook and the detailed view.
// One carton is a 5 × 5 insert. A separate ring is an unpacked seal.
export const countCards = [
  { area: "Stores rack", boxes: 2, perBox: 25, loose: 4 },
  { area: "Line-side rack", boxes: 1, perBox: 25, loose: 6 },
] as const;
type Card = (typeof countCards)[number];
export const cardQuantity = (card: Card) => card.boxes * card.perBox + card.loose;
export const counted = (both: boolean) =>
  cardQuantity(countCards[0]) + (both ? cardQuantity(countCards[1]) : 0);

// Emit one path per tray so the animation never has to move 85 DOM nodes.
function rings(n:number, columns:number, spacing:number) {
  return Array.from({length:n}, (_,i)=>{
    const x=(i%columns)*spacing, y=Math.floor(i/columns)*spacing;
    return "M"+(x-4)+" "+y+"a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z";
  }).join("");
}
const insert=rings(25,5,11);
export function SealTray({card}:{card:Card}){
  return <g stroke="currentColor" strokeWidth="1.8" fill="none">
    {Array.from({length:card.boxes}, (_,i)=>
      <g key={i} transform={"translate("+(i*70+1)+" 2)"}>
        <rect width="62" height="62" rx="4" opacity=".8"/>
        <path d={insert} transform="translate(9 9)"/>
      </g>)}
    <path d={rings(card.loose,2,14)} stroke="var(--seal-ink, currentColor)" strokeWidth="2.3"
      transform={"translate("+(card.boxes*70+9)+" "+(card.loose===4?26:19)+")"}/>
  </g>;
}
