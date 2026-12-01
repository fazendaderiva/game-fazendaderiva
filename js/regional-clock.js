import { DAWN,LAST_MINUTE,TICK_MINUTES,initialClock,validClock,advanceResidents,advanceClock,period } from "./clock.js?v=0.8.3";
const own=(o,k)=>Object.hasOwn(o,k);
const dict=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
const phases=["morning","afternoon","evening"];
/** @typedef {{morning:[number,number],afternoon:[number,number],evening:[number,number]}} Routine */
/** Um relógio global, populações locais por área; caches efêmeros nunca integram o save. */
export function createRegionalClock({world,communities,primaryArea,primaryRoutines,primaryResidents,fairDay,enabled}){
 const primaryMap=world.get(primaryArea),areas=new Map(),secondary=[];
 const add=(area,routines,residents,explicit)=>{
  const m=world.get(area),reserved=new Set((m.npcReserved??[]).map(p=>p.x+","+p.y));
  if(explicit)for(const p of m.portals??[])reserved.add(p.x+","+p.y);
  const staticSolid=(x,y)=>world.staticBlocked(area,x,y)||reserved.has(x+","+y);
  const solid=(s,x,y)=>staticSolid(x,y)||(area==="farm"&&!!s?.objects?.[x+","+y]);
  if(explicit){
   if(!dict(routines)||!dict(residents)||Object.keys(routines).length!==Object.keys(residents).length)throw Error("Rotinas incompatíveis: "+area);
   const anchor=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isSafeInteger)&&!staticSolid(...p);
   for(const [id,r] of Object.entries(routines)){
    if(!own(residents,id)||!dict(r)||Object.keys(r).length!==3||!phases.every(k=>anchor(r[k])))throw Error("Rotina inválida: "+id);
    if(m.eventSchedules&&!anchor(m.eventSchedules[id]))throw Error("Rotina de evento inválida: "+id);
   }
   if(m.eventSchedules&&Object.keys(m.eventSchedules).length!==Object.keys(routines).length)throw Error("Rotinas de evento incompatíveis: "+area);
  }
  const goal=(s,id,phase)=>m.eventSchedules&&s.clock.minute>=480&&phase!=="evening"&&fairDay(s.day)?m.eventSchedules[id]:routines[id][phase];
  areas.set(area,{area,routines,residents,solid,goal,eventSchedules:m.eventSchedules,cached:!!m.npcSchedules});
 };
 add(primaryArea,primaryRoutines,primaryResidents,enabled);
 if(enabled)for(const id of communities.ids()){
  const area=communities.get(id).centerArea,m=world.get(area);
  if(area===primaryArea||!m.npcSchedules)continue;
  add(area,m.npcSchedules,m.residents??{},true);secondary.push(area);
 }
 const ids=[...areas.keys()],memo=new WeakMap(),metrics=new WeakMap();
 const npcs=(s,area)=>area===primaryArea?s.clock.npcs:s.clock.regions?.[area];
 function fresh(s,minute=DAWN){
  const start=(a)=>initialClock(a.routines,minute,(x,y)=>a.solid(s,x,y)||(s?.area===a.area&&s.x===x&&s.y===y)).npcs;
  const clock={minute,npcs:start(areas.get(primaryArea)),...(primaryMap.npcSchedules?{layout:"lopes"}:{})};
  if(secondary.length)clock.regions=Object.fromEntries(secondary.map(area=>[area,start(areas.get(area))]));
  return clock;
 }
 function valid(s){
  if(!s?.clock)return false;
  const c=s.clock;
  if(!validClock(c,(x,y)=>areas.get(primaryArea).solid(s,x,y),primaryRoutines))return false;
  if(primaryMap.npcSchedules&&c.layout!=="lopes")return false;
  if(!secondary.length)return !own(c,"regions");
  return dict(c.regions)&&Object.keys(c.regions).length===secondary.length&&secondary.every(area=>own(c.regions,area)&&validClock({minute:c.minute,npcs:c.regions[area]},(x,y)=>areas.get(area).solid(s,x,y),areas.get(area).routines));
 }
 function tick(s){
  const a=areas.get(primaryArea);
  // Leitores históricos e modo legado conservam o movimento anterior.
  if(!enabled)return advanceClock(s,(x,y)=>a.solid(s,x,y),{routines:a.routines,area:a.area,cached:a.cached,goalFor:(id,p)=>a.goal(s,id,p)});
  if(s.clock.minute>=LAST_MINUTE)return false;
  s.clock.minute=Math.min(LAST_MINUTE,s.clock.minute+TICK_MINUTES);
  const phase=period(s.clock.minute);
  let last=memo.get(s.clock);if(!last){last=new Map();memo.set(s.clock,last);}
  let stats=metrics.get(s);if(!stats){stats={activeSteps:0,distantRefreshes:0};metrics.set(s,stats);}
  for(const a of areas.values()){
   const p=npcs(s,a.area),active=s.area===a.area;
   if(active){
    advanceResidents(s,(x,y)=>a.solid(s,x,y),{npcs:p,routines:a.routines,area:a.area,cached:true,goalFor:(id,phase)=>a.goal(s,id,phase)});
    stats.activeSteps++;last.delete(a.area);continue;
   }
   // Destinos discretos em mapas não observados, sem busca de caminhos.
   const signature=s.day+":"+phase+":"+!!(a.eventSchedules&&s.clock.minute>=480&&phase!=="evening"&&fairDay(s.day));
   if(last.get(a.area)===signature)continue;
   const goals=Object.fromEntries(Object.keys(a.routines).map(id=>[id,{[phase]:a.goal(s,id,phase)}]));
   const settled=initialClock(goals,s.clock.minute,(x,y)=>a.solid(s,x,y)).npcs;
   // Novo dicionário invalida rotas locais antigas, sem persistir caches.
   if(a.area===primaryArea)s.clock.npcs=settled;else s.clock.regions[a.area]=settled;
   last.set(a.area,signature);stats.distantRefreshes++;
  }
  return true;
 }
 function positions(s,area=primaryArea){
  const a=areas.get(area);if(!a)return {};
  return Object.fromEntries(Object.entries(a.residents).map(([id,p])=>[id,{...p,...npcs(s,area)[id]}]));
 }
 return Object.freeze({ids:()=>[...ids],fresh,valid,tick,positions,stats:s=>({...metrics.get(s)??{activeSteps:0,distantRefreshes:0}})});
}
