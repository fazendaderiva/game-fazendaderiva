import { assignCommunity } from "./communities.js?v=0.8.1";
import { residentContent } from "./residents-content.js?v=0.8.1";
import { lopesCommunityProjects } from "./community-projects-content.js?v=0.8.1";
import { lopesNeighborRelations } from "./neighbor-relations-content.js?v=0.8.1";
import { createFarm } from "./farm.js?v=0.8.1";
import { propertyWorldContent,createPropertyFarm,parsePropertyImport } from "./property-world.js?v=0.8.1";
import { addNeighbors,alpha1Profiles } from "./neighbors-content.js?v=0.8.1";
import { parseSave } from "./persistence.js?v=0.8.1";
export const alpha2Content=addNeighbors(propertyWorldContent);
export const createAlpha2Farm=()=>createFarm(alpha2Content);
export const alpha3Content=addNeighbors(propertyWorldContent,{saveVersion:12}).map(m=>m.id==="lopes"?{...m,neighborRelations:lopesNeighborRelations}:m);
export const createAlpha3Farm=()=>createFarm(alpha3Content);
const releaseContent=alpha3Content.map(m=>m.id==="farm"?{...m,saveVersion:13}:m.id==="lopes"?{...m,communityProjects:lopesCommunityProjects}:m);
const lopesProfiles=releaseContent.find(m=>m.id==="lopes").producerProfiles;
export const neighborsContent=assignCommunity(releaseContent,{id:"lopes",centerArea:"lopes",mapIds:["farm","lopes","home","store","chapel",...lopesProfiles.map(p=>p.area)],residents:residentContent});
export const createNeighborsFarm=()=>createFarm(neighborsContent);
let previous,alpha1,alpha2,alpha3;
export const createAlpha1Farm=()=>createFarm(addNeighbors(propertyWorldContent,{profiles:alpha1Profiles,saveVersion:10}));
export function parseNeighborsImport(text,farm){
 const current=parseSave(text,farm);if(current.ok)return current;
 if(farm.saveVersion===13){
  const historical=parseNeighborsImport(text,alpha3??=createAlpha3Farm());
  if(!historical.ok||Object.hasOwn(historical.state,"communityProjects"))return current;
  const s=historical.state;s.version=13;s.communityProjects=farm.projects.fresh(s.day);
  return farm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix:":before-0.8-alpha4"}:current;
 }
 if(farm.saveVersion===12){
  const historical=parseNeighborsImport(text,alpha2??=createAlpha2Farm());
  if(!historical.ok||Object.hasOwn(historical.state,"neighbors"))return current;
  const s=historical.state;s.version=12;s.neighbors=farm.neighbors.fresh(s.day);
  return farm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix:":before-0.8-alpha3"}:current;
 }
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
