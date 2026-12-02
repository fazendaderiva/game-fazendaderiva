import {CHUNK_SIZE} from "./chunks.js?v=0.8.3";
// Choose a walkable out-and-back route using the existing navigation implementation.
const opposite={up:"down",down:"up",left:"right",right:"left"};
const chunk=(x,y)=>Math.floor(x/CHUNK_SIZE)+":"+Math.floor(y/CHUNK_SIZE);
export function planBenchmarkRoute(start,zone,blocked,findPath){
 const inside=(x,y)=>x>=zone.x&&x<zone.x+zone.w&&y>=zone.y&&y<zone.y+zone.h;
 if(!inside(start.x,start.y))return [];
 const isBlocked=(x,y)=>!inside(x,y)||blocked(x,y);
 const candidates=[];
 for(let y=zone.y;y<zone.y+zone.h;y++)for(let x=zone.x;x<zone.x+zone.w;x++){
  const d=Math.abs(x-start.x)+Math.abs(y-start.y);if(d&&!isBlocked(x,y))candidates.push({x,y,d,cross:chunk(x,y)!==chunk(start.x,start.y)});
 }
 candidates.sort((a,b)=>Number(b.cross)-Number(a.cross)||b.d-a.d||a.y-b.y||a.x-b.x);
 for(const end of candidates){const out=findPath(start,(x,y)=>x===end.x&&y===end.y,isBlocked,zone.w*zone.h);
  if(!out?.length)continue;
  const vertices=[{x:start.x,y:start.y},...out];const back=out.map((step,i)=>({...vertices[i],face:opposite[step.face]})).reverse();
  if(back.some(step=>!step.face))continue;
  return [...out,...back];
 }
 return [];
}
