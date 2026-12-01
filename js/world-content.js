// Conteúdo espacial legado, agora em descritores serializáveis.
// Coordenadas de gameplay preservadas para o save v7.
export const stations={hen:{x:2,y:14,door:4,name:"Galinheiro",w:4,h:3},kitchen:{x:8,y:14,door:10,name:"Cozinha",w:4,h:3},cow:{x:14,y:14,door:16,name:"Curral",w:4,h:3}};
export const objects=[{x:1,y:6,type:"tree"},{x:2,y:11,type:"tree"},{x:7,y:11,type:"tree"},{x:18,y:6,type:"tree"},{x:17,y:11,type:"tree"},{x:6,y:7,type:"tree"},{x:15,y:9,type:"rock"},{x:4,y:10,type:"rock"},{x:18,y:9,type:"rock"},{x:8,y:2,type:"tree"},{x:11,y:2,type:"tree"}];
const rect=(x,y,w,h)=>({x,y,w,h});
const layer=(type,regions)=>({type,regions});
const farmBuildings=[{id:"farm-house",type:"home",...rect(2,1,4,3)},...Object.entries(stations).map(([id,b])=>({...b,id,type:id}))];
export const villageBuildings=[{x:2,y:1,w:4,h:3,type:"home"},{x:8,y:1,w:4,h:4,type:"church"},{x:14,y:1,w:4,h:3,type:"shop"},{x:1,y:14,w:4,h:3,type:"home"},{x:14,y:14,w:4,h:3,type:"home"}].map((b,i)=>({...b,id:"village-building-"+i}));
export const roomBounds={left:5,right:14,top:5,bottom:13};
export const roomSpawn={x:10,y:12};
export const rooms={
 home:{name:"Casa do sítio",source:{area:"farm",x:4,y:4,face:"up"},fixtures:[
  {x:7,y:6,type:"bed",kind:"sleep",label:"Dormir"},
  {x:12,y:6,type:"chest",kind:"memory",id:"letter",label:"Ler carta antiga"},
  {x:7,y:9,type:"table",kind:"info",label:"Mesa da família",message:"Uma mesa para o café e as conversas de fim de tarde."}]},
 store:{name:"Venda do Seu Zé",source:{area:"village",x:15,y:4,face:"up"},fixtures:[
  {x:10,y:6,type:"counter",kind:"shop",label:"Comprar e vender"},
  {x:7,y:6,type:"shelf",kind:"info",label:"Prateleira de sementes",message:"Sementes e mantimentos para toda a comunidade."},
  {x:13,y:6,type:"shelf",kind:"info",label:"Prateleira de quitandas",message:"Produtos da roça enchem as prateleiras."}]},
 chapel:{name:"Igreja da vila",source:{area:"village",x:9,y:5,face:"up"},fixtures:[
  {x:10,y:6,type:"book",kind:"memory",id:"chapel",label:"Ler caderno da comunidade"},
  {x:7,y:8,type:"bench",kind:"info",label:"Banco de madeira",message:"Um lugar de silêncio e descanso."},
  {x:13,y:8,type:"bench",kind:"info",label:"Banco de madeira",message:"Um lugar de encontro e memória."}]}
};
export const roomPortals=()=>Object.entries(rooms).flatMap(([area,room])=>[
 {...room.source,id:"enter-"+area,label:"Entrar · "+room.name,actionOnly:true,destination:{area,...roomSpawn,face:"up"}},
 {area,...roomSpawn,id:"exit-"+area,face:"down",label:"Sair · "+room.name,destination:{area:room.source.area,x:room.source.x,y:room.source.y,face:"down"}}
]);
export const portals=[
 {id:"farm-village",area:"farm",x:19,y:4,face:"right",label:"Ir à vila",destination:{area:"village",x:0,y:8}},
 {id:"village-farm",area:"village",x:0,y:8,face:"left",label:"Voltar ao sítio",destination:{area:"farm",x:19,y:4}},...roomPortals()
];
const fields=[rect(3,7,5,4),rect(12,7,5,4)];
const fountain=rect(9,9,2,2),fair=rect(7,13,6,1);
export const worldContent=[
 {id:"farm",name:"Sítio Deriva",kind:"farm",width:20,height:19,spawn:{x:4,y:5},base:"grass",layers:[layer("field",fields),layer("path",[rect(1,4,18,1),rect(9,4,2,10),rect(2,6,16,1),rect(1,13,18,1),rect(1,17,18,1),rect(6,13,1,5),rect(12,13,1,5)]),layer("building",farmBuildings)],solids:farmBuildings,buildings:farmBuildings,fields,objects,stations,initialPlots:[7,8,9].flatMap(y=>[3,4,5,12,13,14].map(x=>({x,y})))},
 {id:"village",name:"Vila Deriva",kind:"village",width:20,height:19,spawn:{x:0,y:8},base:"grass",layers:[layer("stonepath",[rect(6,6,8,6),...[8,5,12,14].map(y=>rect(0,y,20,1)),...[6,13].map(x=>rect(x,0,1,19)),rect(15,4,1,5)]),layer("grass",[...villageBuildings,fountain,fair])],solids:[...villageBuildings,fountain,fair],buildings:villageBuildings,fountain,fair,npcReserved:[{x:0,y:8},{x:15,y:4},{x:9,y:5}]},
 ...Object.entries(rooms).map(([id,r])=>({id,name:r.name,kind:"interior",width:16,height:15,spawn:{...roomSpawn},base:"wall",layers:[layer("floor",[rect(6,6,8,7)]),layer("wall",r.fixtures.map(f=>rect(f.x,f.y,1,1)))],solids:[],walkable:[rect(6,6,8,7)],bounds:roomBounds,fixtures:r.fixtures}))
].map(m=>({...m,portals:portals.filter(p=>p.area===m.id)}));
