import { findPath } from "./navigation.js?v=0.8.3";
// Relógio e rotinas: domínio puro, sem timers ou dependência de renderização.
export const DAWN=360, LAST_MINUTE=1430, TICK_MS=5000, TICK_MINUTES=10;
export const schedules={
 ze:{morning:[12,6],afternoon:[14,5],evening:[11,7]},
 ana:{morning:[4,9],afternoon:[7,11],evening:[4,12]},
 chico:{morning:[15,12],afternoon:[16,8],evening:[14,11]},
 rosa:{morning:[5,12],afternoon:[8,7],evening:[5,8]}
};
export function period(minute){return minute<720?"morning":minute<1080?"afternoon":"evening";}
export function clockLabel(minute){return String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0");}
export function periodLabel(minute){return minute<720?"Manhã":minute<1080?"Tarde":"Noite";}
export function lightAt(minute,inside=false){
 if(inside)return {night:0,warm:minute>=1080?.10:0};
 const night=minute<420?(420-minute)/120:minute>=1080?Math.min(.50,(minute-1080)/240):0;
 const warm=minute>=960&&minute<1140?.18*Math.sin((minute-960)/180*Math.PI):minute<480?.10*(480-minute)/120:0;
 return {night,warm};
}
export function initialClock(routines=schedules,minute=DAWN,blocked=()=>false,layout){
 const occupied=new Set(),npcs={};
 for(const [id,p] of Object.entries(routines)){
  const [x,y]=p[period(minute)];let chosen=null;
  for(let r=0;r<=8&&!chosen;r++)for(let dy=-r;dy<=r&&!chosen;dy++)for(let dx=-r;dx<=r&&!chosen;dx++){
   if(Math.abs(dx)+Math.abs(dy)!==r)continue;const a=x+dx,b=y+dy;
   if(!blocked(a,b)&&!occupied.has(a+","+b))chosen={x:a,y:b,face:"down"};
  }
  if(!chosen)throw Error("Sem posição segura para "+id);
  npcs[id]=chosen;occupied.add(chosen.x+","+chosen.y);
 }
 return {minute,npcs,...(layout?{layout}:{})};
}
export function validClock(clock,solid,routines=schedules){
 if(!clock||!Number.isInteger(clock.minute)||clock.minute<DAWN||clock.minute>LAST_MINUTE||!clock.npcs||Object.keys(clock.npcs).length!==Object.keys(routines).length)return false;
 const seen=new Set();
 return Object.keys(routines).every(id=>{const p=clock.npcs[id];if(!p||!Number.isInteger(p.x)||!Number.isInteger(p.y)||solid(p.x,p.y)||!["up","down","left","right"].includes(p.face)||seen.has(p.x+","+p.y))return false;seen.add(p.x+","+p.y);return true;});
}
function nextStep(start,goal,blocked){return findPath(start,(x,y)=>x===goal[0]&&y===goal[1],blocked)?.[0]??null;}
// Rotas efêmeras por estado; não persistem e não executam por frame.
const routeCaches=new WeakMap();
export function advanceClock(s,solid,{routines=schedules,area="village",cached=false,goalFor=(id,phase)=>routines[id][phase]}={}){
 if(s.clock.minute>=LAST_MINUTE)return false;
 s.clock.minute=Math.min(LAST_MINUTE,s.clock.minute+TICK_MINUTES);
 advanceResidents(s,solid,{npcs:s.clock.npcs,routines,area,cached,goalFor});
 return true;
}
// Movimento local compartilhado; relógio regional avança uma única vez.
export function advanceResidents(s,solid,{npcs=s.clock.npcs,routines=schedules,area="village",cached=false,goalFor=(id,phase)=>routines[id][phase]}={}){
 const phase=period(s.clock.minute);let cache=routeCaches.get(npcs);if(!cache){cache=new Map();routeCaches.set(npcs,cache);}
 for(const [id,p] of Object.entries(npcs)){
  const blocked=(x,y)=>solid(x,y)||(s.area===area&&s.x===x&&s.y===y)||Object.entries(npcs).some(([other,a])=>other!==id&&a.x===x&&a.y===y);
  const goal=goalFor(id,phase);
  if(p.x===goal[0]&&p.y===goal[1]){cache.delete(id);continue;}
  if(!cached){const next=nextStep(p,goal,blocked);if(next)Object.assign(p,next);continue;}
  const signature=goal.join(",");let entry=cache.get(id);
  if(!entry||entry.goal!==signature||entry.x!==p.x||entry.y!==p.y||(entry.path?.length&&blocked(entry.path[0].x,entry.path[0].y))){
   entry={goal:signature,x:p.x,y:p.y,path:findPath(p,(x,y)=>x===goal[0]&&y===goal[1],blocked,10000),retry:s.clock.minute+30};cache.set(id,entry);
  }else if(!entry.path?.length&&s.clock.minute>=entry.retry){cache.delete(id);continue;}
  const next=entry.path?.shift();if(next){Object.assign(p,next);entry.x=p.x;entry.y=p.y;}
 
 }
 return true;
}
