// Primeiro recorte funcional dos Lopes. O mundo estável v7 permanece intacto.
import { lopesContent } from "./lopes-content.js?v=4";
import { worldContent } from "./world-content.js?v=0.6.3";
import { createFarm } from "./farm.js?v=0.7-alpha1.1";
import { parseSave } from "./persistence.js?v=0.6.3";
const rect=(x,y,w,h)=>({x,y,w,h});
const key=(x,y)=>x+","+y;
const legacy=worldContent.find(m=>m.id==="farm");
// Mapeamento injetivo de TODOS os 40 tiles cultiváveis, inclusive os não preparados.
export const plotMap=Object.fromEntries(legacy.fields.flatMap((r,i)=>Array.from({length:r.w*r.h},(_,n)=>{
 const x=n%r.w,y=Math.floor(n/r.w);
 return [key(r.x+x,r.y+y),key((i===0?11:18)+x,25+y)];
})));
const objectPositions=[[10,24],[12,30],[15,30],[22,24],[22,30],[14,25],[21,27],[12,31],[22,31],[9,20],[23,20]];
export const objectMap=Object.fromEntries(legacy.objects.map((o,i)=>[key(o.x,o.y),key(...objectPositions[i])]));
const point=k=>{const [x,y]=k.split(",").map(Number);return {x,y};};
const fields=[rect(11,25,5,4),rect(18,25,5,4)];
const stations={hen:{x:10,y:34,w:4,h:3,door:12,name:"Galinheiro"},kitchen:{x:15,y:34,w:4,h:3,door:17,name:"Cozinha"},cow:{x:19,y:34,w:4,h:3,door:21,name:"Curral"}};
const stationBuildings=Object.entries(stations).map(([id,b])=>({...b,id,type:id}));
const roomEntries={home:{x:17,y:22},store:{x:40,y:38},chapel:{x:57,y:30}};
const homePortals=Object.entries(roomEntries).flatMap(([area,p])=>[
 {id:"enter-"+area,area:"farm",...p,face:"up",actionOnly:true,label:"Entrar · "+({home:"Casa da Fazenda Deriva",store:"Venda local",chapel:"Igreja Nossa Senhora da Guia"}[area]),destination:{area,x:10,y:12,face:"up"}},
 {id:"exit-"+area,area,x:10,y:12,face:"down",label:"Voltar aos Lopes",destination:{area:"farm",...p,face:"down"}}
]);
export const lopesGameplayContent=[
 {...lopesContent,id:"farm",kind:"farm",name:"Lopes",layout:"lopes-alpha1",saveVersion:8,
  fields,stations,objects:legacy.objects.map(o=>({...point(objectMap[key(o.x,o.y)]),type:o.type})),
  initialPlots:legacy.initialPlots.map(p=>point(plotMap[key(p.x,p.y)])),
  buildings:[...lopesContent.buildings,...stationBuildings],solids:[...lopesContent.solids,...stationBuildings],
  layers:[...lopesContent.layers,{type:"path",regions:[rect(12,37,10,1),rect(17,33,1,5),rect(17,37,1,5)]},{type:"building",regions:stationBuildings}],
  portals:homePortals.filter(p=>p.area==="farm")},
 // Mantém o descritor da vila somente para o relógio legado e validação das
 // coordenadas dos NPCs. Não há portal nem área jogável acessível para ela.
 {...worldContent.find(m=>m.id==="village"),legacyOnly:true,portals:[]},
 ...worldContent.filter(m=>m.kind==="interior").map(m=>({...m,name:({home:"Casa da Fazenda Deriva",store:"Venda local",chapel:"Igreja Nossa Senhora da Guia"}[m.id]),portals:homePortals.filter(p=>p.area===m.id)}))
];
export const createLopesFarm=()=>createFarm(lopesGameplayContent);
export function convertLopesSave(old,legacyFarm=createFarm(),nextFarm=createLopesFarm()){
 try{
  if(!legacyFarm.valid(old))return {ok:false,error:"Save v7 inválido; nenhuma parcela foi convertida."};
  const next=JSON.parse(JSON.stringify(old));
  function remap(entries,table){return Object.fromEntries(Object.entries(entries).map(([k,v])=>{if(!Object.hasOwn(table,k))throw Error("Coordenada sem correspondência: "+k);return [table[k],v];}));}
  next.version=8;next.plots=remap(next.plots,plotMap);next.objects=remap(next.objects,objectMap);
  if(next.area==="farm")Object.assign(next,nextFarm.map("farm").spawn,{face:"down"});
  else if(next.area==="village")Object.assign(next,{area:"farm",...roomEntries.store,face:"down"});
  if(!nextFarm.valid(next))return {ok:false,error:"A conversão não passou na validação do novo mapa."};
  return {ok:true,state:next};
 }catch(e){return {ok:false,error:"Não foi possível converter o save: "+e.message};}
}
export function parseLopesImport(text,nextFarm){
 const current=parseSave(text,nextFarm);if(current.ok)return current;
 const legacy=parseSave(text,createFarm());
 return legacy.ok?convertLopesSave(legacy.state,createFarm(),nextFarm):current;
}
