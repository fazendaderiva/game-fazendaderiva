// Nomes e dimensões ficcionais, preservando os setores do croqui aprovado.
import { rect,propertyConnection,fencedProperty } from "./property-map.js?v=0.8.0-alpha.1";
export const producerProfiles=[
 {id:"horta-north",area:"neighbor-horta",name:"Horta norte",role:"Horticultura familiar",market:{x:15,y:9},cash:80,
  capacity:{capim:24,tomate:18},initial:{capim:8,tomate:5},offers:{capim:5,tomate:38},requests:{},
  harvest:{capim:{chuvas:4,seca:2},tomate:{chuvas:3,seca:2}},outlet:{tomate:{qty:1,price:24}}},
 {id:"dairy-south",area:"neighbor-dairy",name:"Fazenda leiteira sul",role:"Produção leiteira",market:{x:15,y:9},cash:100,
  capacity:{capim:16,leite:18},initial:{capim:4,leite:4},offers:{leite:20},requests:{capim:4},
  supply:{from:"horta-north",item:"capim",price:4,daily:3,target:6},process:{input:"capim",cost:2,output:"leite",qty:3},outlet:{leite:{qty:1,price:14}}}
];
export function addNeighbors(base){
 const maps=base.map(m=>({...m})),community=maps.find(m=>m.id==="lopes");
 const extra=[],entries=[];
 for(const p of producerProfiles){
  const point=community.points.find(n=>n.id===p.id);
  const width=32,height=26,perimeter=fencedProperty(width,height,{side:"north",offset:15});
  // Os dois acessos públicos chegam pelo norte/sul conforme a estrada existente.
  const south=p.id==="dairy-south";
  const fence=south?fencedProperty(width,height,{side:"south",offset:15}):perimeter;
  const pair=propertyConnection(p.id,{area:"lopes",x:point.x,y:point.y,face:south?"up":"down",arrive:south?"down":"up"},{area:p.area,...fence.gate,face:fence.face,arrive:south?"up":"down"},p.name).map(q=>({...q,gate:true}));
  entries.push(pair[0]);
  const building={id:p.id,type:"barn",...rect(11,4,9,5)};
  const zones=p.id==="horta-north"?[{type:"field",regions:[rect(5,12,8,7),rect(19,12,8,7)]}]:[{type:"pasture",regions:[rect(5,12,8,8),rect(19,12,8,8)]}];
  extra.push({id:p.area,name:p.name,kind:"outdoor",layout:"neighbor",producerId:p.id,width,height,base:"grass",spawn:{...fence.gate},
    walkable:fence.walkable,solids:[...fence.fences,building],buildings:[building],
    layers:[...zones,{type:"path",regions:[...(south?[rect(14,9,3,15)]:[rect(14,2,3,2),rect(9,3,7,1),rect(8,3,3,7),rect(10,9,6,2)]),rect(14,9,3,12),rect(12,9,7,2)]},{type:"fence",regions:fence.fences},{type:"building",regions:[building]}],
    points:[{id:"market",name:"Ponto de comércio",...p.market},{id:"gate",name:"Porteira · saída para Lopes",...fence.gate,kind:"gate"},{id:"production",name:p.id==="horta-north"?"Canteiros da horta":"Área de pastagem",x:8,y:15}],
    portals:[pair[1]]});
 }
 community.producerProfiles=producerProfiles;
 community.portals=[...community.portals,...entries];
 community.points=community.points.map(p=>producerProfiles.some(n=>n.id===p.id)?{...p,kind:"gate",description:"Acesso à propriedade produtiva."}:p);
 // Mantém os galpões externos como marcos de orientação, não como produção duplicada.
 community.npcReserved=[...community.npcReserved,...entries.map(({x,y})=>({x,y}))];
 const farm=maps.find(m=>m.id==="farm");farm.saveVersion=10;
 return [...maps,...extra];
}
