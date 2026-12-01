// v0.7.2: a propriedade inicial é independente; Lopes mantém os eixos aprovados.
// O descritor 0.7.0 permanece intacto como leitor de saves históricos.
import { createFarm } from "./farm.js?v=0.8.0-alpha.4";
import { lopesGameplayContent,createLopesFarm,parseLopesImport } from "./lopes-gameplay.js?v=0.8.0-alpha.4";
import { lopesContent,lopesRoads } from "./lopes-content.js?v=0.8.0-alpha.4";
import { strokeRegions } from "./terrain-shapes.js?v=0.8.0-alpha.4";
import { parseSave } from "./persistence.js?v=0.8.0-alpha.4";
import { rect,propertyConnection,fencedProperty } from "./property-map.js?v=0.8.0-alpha.4";
const old=lopesGameplayContent.find(m=>m.id==="farm");
const W=48,H=40;
const shift=p=>({...p,x:p.x+4,y:p.y-12});
const key=(x,y)=>x+","+y;
const translateKey=k=>{const [x,y]=k.split(",").map(Number);const p=shift({x,y});return key(p.x,p.y);};
export const propertyPlotMap=Object.fromEntries(old.fields.flatMap(r=>Array.from({length:r.w*r.h},(_,i)=>{const k=key(r.x+i%r.w,r.y+Math.floor(i/r.w));return [k,translateKey(k)];})));
export const propertyObjectMap=Object.fromEntries(old.objects.map(o=>[key(o.x,o.y),translateKey(key(o.x,o.y))]));
const communityGate={x:13,y:22};
function makePropertyWorldContent(historical=false){
const perimeter=fencedProperty(W,H,historical?23:{side:"east",offset:11});
const gate=perimeter.gate,access=historical?{x:17,y:22}:communityGate;
const portals=propertyConnection("player-farm",{area:"lopes",...access,face:historical?"up":"left",arrive:historical?"down":"right"},{area:"farm",...gate,face:perimeter.face,arrive:historical?"up":"left"},"Fazenda Deriva");
const house=shift(old.buildings.find(b=>b.id==="farm-house"));
const stations={hen:{...old.stations.hen,x:8,y:25,door:10},kitchen:{...old.stations.kitchen,x:20,y:25,door:22},cow:{...old.stations.cow,x:32,y:25,door:34}};
const buildings=[house,...Object.entries(stations).map(([id,b])=>({...b,id,type:id}))];
const fields=old.fields.map(shift);
const homeEntry=shift({x:17,y:22});
const housePortals=old.portals.filter(p=>p.destination.area==="home").map(p=>({...p,...homeEntry}));
const farm={
 id:"farm",name:"Fazenda Deriva",kind:"farm",layout:"property",saveVersion:9,width:W,height:H,base:"grass",spawn:historical?{x:23,y:35}:{x:42,y:11},
 fields,stations,initialPlots:old.initialPlots.map(shift),objects:old.objects.map(shift),buildings,
 walkable:perimeter.walkable,solids:[...perimeter.fences,...buildings],
 layers:[
  {type:"pasture",regions:[rect(30,5,13,15),rect(5,5,8,15)]},
  {type:"field",regions:fields},
  {type:"path",regions:[...(historical?[rect(22,30,3,8)]:[rect(21,10,25,3),rect(22,30,3,2)]),rect(10,29,25,2),rect(21,10,1,3),rect(21,12,1,1),rect(21,13,1,17),rect(10,28,1,2),rect(34,28,1,2)]},
  {type:"fence",regions:perimeter.fences},{type:"building",regions:buildings}
 ],
 points:[{id:"house",name:"Casa",...homeEntry},{id:"gate",name:"Porteira · saída para Lopes",...gate,kind:"gate"},{id:"orchard-space",name:"Área livre para futuro pomar",x:35,y:12},{id:"expansion-space",name:"Área livre para expansão",x:7,y:20}],
 portals:[...housePortals,...portals.filter(p=>p.area==="farm")]
};
// Mantém todos os POIs, travessias e demais edifícios. Retira só a casa e a
// mancha de cultivo inicial; a faixa entre a porteira e a estrada volta a ser rural.
const isHouse=b=>b.id==="farm-house";
const entranceFences=historical?[rect(12,21,5,1),rect(18,21,5,1)]:[rect(13,18,1,4),rect(13,23,1,4)];
const entrancePath=historical?null:[...lopesRoads.filter(r=>r.id!=="farm-access").flatMap(r=>strokeRegions(lopesContent.width,lopesContent.height,r.nodes,r.width??3)),rect(13,21,8,3)];
const community={
 ...lopesContent,id:"lopes",name:"Lopes",kind:"outdoor",layout:"community",spawn:access,
 natureNodes:old.natureNodes,npcSchedules:old.npcSchedules,eventSchedules:old.eventSchedules,fair:old.fair,festival:old.festival,
 npcReserved:historical?old.npcReserved:[...old.npcReserved,access],
 buildings:lopesContent.buildings.filter(b=>!isHouse(b)),
 solids:[...lopesContent.solids.filter(b=>!isHouse(b)),...entranceFences],
 layers:[...lopesContent.layers.map(l=>({...l,regions:l.type==="path"&&entrancePath?entrancePath:l.regions.filter(r=>!isHouse(r)&&!(l.type==="field"&&r.x===11&&r.y===25&&r.w===12&&r.h===8))})),{type:"fence",regions:entranceFences}],
 points:lopesContent.points.map(p=>p.id==="player-farm"?{...p,...access,name:"Porteira da Fazenda Deriva",description:"Acesso à propriedade em mapa próprio.",kind:"gate"}:p),
 portals:[...old.portals.filter(p=>p.destination.area!=="home").map(p=>({...p,area:"lopes"})),...portals.filter(p=>p.area==="lopes")]
};
return [farm,community,...lopesGameplayContent.filter(m=>m.id!=="farm").map(m=>m.kind==="interior"?{...m,portals:m.portals.map(p=>({...p,label:m.id==="home"?"Voltar à Fazenda Deriva":"Voltar aos Lopes",destination:m.id==="home"?{...p.destination,...homeEntry}:{...p.destination,area:"lopes"}}))}:m)];
}
export const propertyWorldContent=makePropertyWorldContent();
export const createPropertyFarm=()=>createFarm(propertyWorldContent);
let previousProperty;
function previousPropertyFarm(){return previousProperty??=createFarm(makePropertyWorldContent(true));}
let prior;
function priorFarm(){return prior??=createLopesFarm();}
export function convertPropertySave(oldState,nextFarm=createPropertyFarm()){
 try{
  if(!priorFarm().valid(oldState))return {ok:false,error:"Save v8 inválido."};
  const s=JSON.parse(JSON.stringify(oldState));s.version=9;
  const remap=(entries,table)=>Object.fromEntries(Object.entries(entries).map(([k,v])=>{if(!Object.hasOwn(table,k))throw Error("Sem correspondência: "+k);return [table[k],v];}));
  s.plots=remap(s.plots,propertyPlotMap);s.objects=remap(s.objects,propertyObjectMap);
  if(s.area==="farm"){
   // Região produtiva antiga: jogador passa ao mapa privado. Demais posições
   // conservam as coordenadas dos Lopes; fallback apenas se houver colisão.
   if(s.x>=9&&s.x<=22&&s.y>=16&&s.y<=37){
    Object.assign(s,shift({x:s.x,y:s.y}));
    if(nextFarm.blocked(s,s.x,s.y))Object.assign(s,nextFarm.map("farm").spawn,{face:"up"});
   }else{
    s.area="lopes";if(nextFarm.blocked(s,s.x,s.y))Object.assign(s,communityGate,{face:"down"});
   }
  }
  if(Object.values(s.clock.npcs).some(p=>nextFarm.world.staticBlocked("lopes",p.x,p.y)||(p.x===communityGate.x&&p.y===communityGate.y)))s.clock=nextFarm.clockFor(s,s.clock.minute);
  if(!nextFarm.valid(s))return {ok:false,error:"A migração da propriedade não passou na validação."};
  return {ok:true,state:s,upgraded:true};
 }catch(e){return {ok:false,error:"Falha na migração: "+e.message};}
}
export function parsePropertyImport(text,nextFarm){
 const current=parseSave(text,nextFarm);if(current.ok)return current;
 // v9 continua sendo o mesmo esquema. Só adaptar uma posição se ela era
 // válida no layout anterior e agora está bloqueada; nunca descartar progresso.
 const previous=parseSave(text,previousPropertyFarm());
 if(previous.ok){
  const s=JSON.parse(JSON.stringify(previous.state));
  if(Object.values(s.clock.npcs).some(p=>nextFarm.world.staticBlocked("lopes",p.x,p.y)||(p.x===communityGate.x&&p.y===communityGate.y)))s.clock=nextFarm.clockFor(s,s.clock.minute);
  if(nextFarm.blocked(s,s.x,s.y)){
   if(s.area==="farm"&&s.x===23&&s.y===37)Object.assign(s,{x:23,y:36,face:"up"});
   else if(s.area==="lopes")Object.assign(s,{x:14,y:22,face:"right"});
  }
  return nextFarm.valid(s)?{ok:true,state:s,upgraded:true,backupSuffix:":before-0.7.2"}:current;
 }
 const old=parseLopesImport(text,priorFarm());return old.ok?convertPropertySave(old.state,nextFarm):current;
}
