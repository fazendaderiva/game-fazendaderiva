import { createFarm } from "./farm.js?v=0.8.0-alpha.2";
import { propertyWorldContent,createPropertyFarm,parsePropertyImport } from "./property-world.js?v=0.8.0-alpha.2";
import { addNeighbors,alpha1Profiles } from "./neighbors-content.js?v=0.8.0-alpha.2";
import { parseSave } from "./persistence.js?v=0.8.0-alpha.2";
export const neighborsContent=addNeighbors(propertyWorldContent);
export const createNeighborsFarm=()=>createFarm(neighborsContent);
let previous,alpha1;
export const createAlpha1Farm=()=>createFarm(addNeighbors(propertyWorldContent,{profiles:alpha1Profiles,saveVersion:10}));
export function parseNeighborsImport(text,farm){
 const current=parseSave(text,farm);if(current.ok)return current;
 // O leitor histórico valida integralmente v10 antes de acrescentar os perfis.
 if(farm.saveVersion===11){
  const historical=parseSave(text,alpha1??=createAlpha1Farm());
  if(historical.ok){
   const s=historical.state;s.version=11;
   const fresh=farm.producers.fresh(s.day);
   s.producers.farms={...fresh.farms,...s.producers.farms};
   if(!farm.valid(s)&&Object.values(s.clock.npcs).some(p=>farm.map("lopes").npcReserved.some(q=>q.x===p.x&&q.y===p.y)))s.clock=farm.clockFor(s,s.clock.minute);
   return farm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix:":before-0.8-alpha2"}:current;
  }
 }
 const old=parsePropertyImport(text,previous??=createPropertyFarm());if(!old.ok)return current;
 // Não aceitar estado v10 inválido pelo leitor histórico. v9 não possuía este campo.
 if(Object.hasOwn(old.state,"producers"))return current;
 const s=JSON.parse(JSON.stringify(old.state));s.version=farm.saveVersion;s.producers=farm.producers.fresh(s.day);
 if(!farm.valid(s)){
  // A única nova restrição pública são os tiles reservados aos portais de vizinhos.
  if(Object.values(s.clock.npcs).some(p=>farm.map("lopes").npcReserved.some(q=>q.x===p.x&&q.y===p.y)))s.clock=farm.clockFor(s,s.clock.minute);
 }
 return farm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix: farm.saveVersion===11?":before-0.8-alpha2":":before-0.8-alpha1"}:current;
}
