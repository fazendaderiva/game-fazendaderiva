import { createFarm } from "./farm.js?v=0.8.0-alpha.1";
import { propertyWorldContent,createPropertyFarm,parsePropertyImport } from "./property-world.js?v=0.8.0-alpha.1";
import { addNeighbors } from "./neighbors-content.js?v=0.8.0-alpha.1";
import { parseSave } from "./persistence.js?v=0.8.0-alpha.1";
export const neighborsContent=addNeighbors(propertyWorldContent);
export const createNeighborsFarm=()=>createFarm(neighborsContent);
let previous;
export function parseNeighborsImport(text,farm){
 const current=parseSave(text,farm);if(current.ok)return current;
 const old=parsePropertyImport(text,previous??=createPropertyFarm());if(!old.ok)return current;
 // Não aceitar estado v10 inválido pelo leitor histórico. v9 não possuía este campo.
 if(Object.hasOwn(old.state,"producers"))return current;
 const s=JSON.parse(JSON.stringify(old.state));s.version=10;s.producers=farm.producers.fresh(s.day);
 if(!farm.valid(s)){
  // A única nova restrição pública são os tiles reservados aos portais de vizinhos.
  if(Object.values(s.clock.npcs).some(p=>farm.map("lopes").npcReserved.some(q=>q.x===p.x&&q.y===p.y)))s.clock=farm.clockFor(s,s.clock.minute);
 }
 return farm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix:":before-0.8-alpha1"}:current;
}
