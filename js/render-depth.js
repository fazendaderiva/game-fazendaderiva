// Stable painter's order, with feet/base in logical world pixels. No collision rules.
export function paintDepth(entries){
 return entries.slice().sort((a,b)=>a.y-b.y||(a.priority??0)-(b.priority??0)||String(a.id).localeCompare(String(b.id),"en")).forEach(e=>e.draw());
}
