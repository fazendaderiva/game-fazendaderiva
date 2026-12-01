// Nomes e dimensões ficcionais, preservando os setores do croqui aprovado.
import { rect,propertyConnection,fencedProperty } from "./property-map.js?v=0.8.0-alpha.2";
export const alpha1Profiles=[
 {id:"horta-north",area:"neighbor-horta",name:"Horta norte",role:"Horticultura familiar",site:{gate:"north",publicFace:"down",zone:"field",zoneName:"Canteiros da horta"},market:{x:15,y:9},cash:80,
  capacity:{capim:24,tomate:18},initial:{capim:8,tomate:5},offers:{capim:5,tomate:38},requests:{},
  harvest:{capim:{chuvas:4,seca:2},tomate:{chuvas:3,seca:2}},outlet:{tomate:{qty:1,price:24}}},
 {id:"dairy-south",area:"neighbor-dairy",name:"Fazenda leiteira sul",role:"Produção leiteira",site:{gate:"south",publicFace:"up",zone:"pasture",zoneName:"Área de pastagem"},market:{x:15,y:9},cash:100,
  capacity:{capim:16,leite:18},initial:{capim:4,leite:4},offers:{leite:20},requests:{capim:4},
  supply:{from:"horta-north",item:"capim",price:4,daily:3,target:6},process:{input:"capim",cost:2,output:"leite",qty:3},outlet:{leite:{qty:1,price:14}}}
];
// Novos perfis reutilizam o mesmo contrato; os dois originais mantêm o save histórico.
export const producerProfiles=[...alpha1Profiles,
 {id:"horta-east",area:"neighbor-horta-east",name:"Horta leste",role:"Roçados de milho e capim",site:{gate:"north",publicFace:"down",zone:"field",zoneName:"Roçados da horta"},market:{x:15,y:9},cash:90,
  capacity:{capim:24,milho:20},initial:{capim:8,milho:6},offers:{capim:5,milho:15},requests:{},
  harvest:{capim:{chuvas:4,seca:2},milho:{chuvas:4,seca:2}},outlet:{milho:{qty:2,price:10}}},
 {id:"dairy-north",area:"neighbor-dairy-north",name:"Fazenda leiteira norte",role:"Leite e queijo artesanal",site:{gate:"south",publicFace:"up",zone:"pasture",zoneName:"Área de pastagem"},market:{x:15,y:9},cash:120,
  capacity:{capim:18,leite:20,queijo:12},initial:{capim:4,leite:4,queijo:2},offers:{leite:20,queijo:60},requests:{capim:4,leite:16},
  supply:{from:"horta-east",item:"capim",price:4,daily:4,target:8},process:[{input:"capim",cost:2,output:"leite",qty:3},{input:"leite",cost:2,output:"queijo",qty:1}],outlet:{queijo:{qty:1,price:40}}}
];
export function addNeighbors(base,{communityId="lopes",profiles=producerProfiles,saveVersion=11}={}){
 const maps=base.map(m=>({...m})),community=maps.find(m=>m.id===communityId);
 if(!community)throw Error("Comunidade produtiva inexistente: "+communityId);
 const extra=[],entries=[];
 for(const p of profiles){
  const point=community.points.find(n=>n.id===p.id);
  if(!point)throw Error("Acesso produtivo inexistente: "+p.id);
  const width=32,height=26,{gate,publicFace,zone,zoneName}=p.site;
  if(!["north","south"].includes(gate)||!["up","down","left","right"].includes(publicFace)||!["field","pasture"].includes(zone)||!zoneName)throw Error("Implantação produtiva inválida: "+p.id);
  const south=gate==="south",fence=fencedProperty(width,height,{side:gate,offset:15});
  const opposite={up:"down",down:"up",left:"right",right:"left"};
  const pair=propertyConnection(p.id,{area:communityId,x:point.x,y:point.y,face:publicFace,arrive:opposite[publicFace]},{area:p.area,...fence.gate,face:fence.face,arrive:opposite[fence.face]},p.name).map(q=>({...q,gate:true}));
  entries.push(pair[0]);
  const building={id:p.id,type:"barn",...rect(11,4,9,5)};
  const depth=zone==="field"?7:8,zones=[{type:zone,regions:[rect(5,12,8,depth),rect(19,12,8,depth)]}];
  extra.push({id:p.area,name:p.name,kind:"outdoor",layout:"neighbor",producerId:p.id,width,height,base:"grass",spawn:{...fence.gate},
    walkable:fence.walkable,solids:[...fence.fences,building],buildings:[building],
    layers:[...zones,{type:"path",regions:[...(south?[rect(14,9,3,15)]:[rect(14,2,3,2),rect(9,3,7,1),rect(8,3,3,7),rect(10,9,6,2)]),rect(14,9,3,12),rect(12,9,7,2)]},{type:"fence",regions:fence.fences},{type:"building",regions:[building]}],
    points:[{id:"market",name:"Ponto de comércio",...p.market},{id:"gate",name:"Porteira · saída para "+community.name,...fence.gate,kind:"gate"},{id:"production",name:zoneName,x:8,y:15}],
    portals:[pair[1]]});
 }
 community.producerProfiles=profiles;
 community.portals=[...community.portals,...entries];
 community.points=community.points.map(p=>profiles.some(n=>n.id===p.id)?{...p,kind:"gate",description:"Acesso à propriedade produtiva."}:p);
 // Mantém os galpões externos como marcos de orientação, não como produção duplicada.
 community.npcReserved=[...community.npcReserved,...entries.map(({x,y})=>({x,y}))];
 const farm=maps.find(m=>m.id==="farm");farm.saveVersion=saveVersion;
 return [...maps,...extra];
}
