// Blockout 03: paisagem orgânica sobre o Blockout 02 aprovado.
// croqui cardinal autoral do responsável pelo projeto.
// Norte para cima, sem escala geográfica. Coordenadas de jogo e distâncias
// inventadas; nomes e limites particulares não são publicados.
import { rect,containsTile,maskRegions,strokeRegions,ribbonRegions,organicPatch } from "./terrain-shapes.js?v=0.8.0-alpha.1";
const layer=(type,regions)=>({type,regions});
const point=(id,name,x,y,description,kind="place")=>({id,name,x,y,description,kind});
const W=112,H=88;
export const crossroads={x:46,y:40};
export const communityGround=rect(48,24,16,15);
const road=(nodes,width=3)=>strokeRegions(W,H,nodes,width);
export const lopesRoads=[
 // Dois eixos contínuos se encontram no cruzamento em +.
 {id:"north-south",nodes:[[46,1],[46,15],[44,18],[46,22],[46,40],[46,45],[48,50],[47,55],[46,62],[46,70],[46,74]]},
 {id:"west-east",nodes:[[1,40],[8,40],[14,42],[19,41],[23,40],[46,40],[74,40],[79,39],[83,40],[110,40]]},
 // Eixo secundário acima do centro: sítio a oeste, propriedade e Ermida a leste.
 {id:"secondary-ermida",nodes:[[17,22],[25,22],[30,24],[36,24],[40,22],[46,22],[67,22],[73,24],[79,24],[84,22],[94,22],[102,24],[110,22]]},
 {id:"north-producers",nodes:[[46,4],[69,4]]},
 {id:"spring-trail",width:1,nodes:[[64,4],[64,10],[108,10]]},
 {id:"farm-access",width:1,nodes:[[17,22],[17,27]]},
 {id:"school-access",width:1,nodes:[[27,40],[27,38]]},
 {id:"store-access",width:1,nodes:[[40,40],[40,38]]},
 {id:"community-access",width:1,nodes:[[46,31],[51,31]]},
 {id:"court-access",width:1,nodes:[[56,40],[56,38]]},
 {id:"social-access",width:1,nodes:[[68,40],[68,38]]},
 {id:"football-access",width:1,nodes:[[57,40],[57,44]]},
 {id:"dairy-north-access",width:1,nodes:[[88,22],[88,21]]},
 {id:"livestock-access",width:1,nodes:[[98,40],[98,38]]},
 {id:"horta-east-access",width:1,nodes:[[86,40],[86,43]]},
 {id:"ranch-east-access",width:1,nodes:[[104,40],[104,43]]},
 {id:"dairy-south-access",nodes:[[46,62],[39,62]]},
 {id:"serra",nodes:[[46,74],[53,75],[58,73],[63,74],[66,77]]},
 {id:"south-communities",nodes:[[46,74],[38,76],[29,74],[25,78],[16,80],[8,79],[1,78]]},
 {id:"confluence-trail",width:1,nodes:[[25,78],[18,76],[17,72],[12,70],[7,70],[7,67]]}
];
// O Corregozinho passa pelo norte e oeste; encontra o Ribeirão no sudoeste.
// Continuação até as bordas é uma escolha de composição, não uma medição real.
const water=[
 ...ribbonRegions(W,H,"x",[[4,12],[12,12],[20,14],[29,13],[36,14],[43,12],[49,12],[58,14],[67,13],[78,14],[88,12],[98,13],[111,12]]),
 ...ribbonRegions(W,H,"y",[[12,4],[18,4],[26,7],[33,6],[38,4],[42,4],[51,7],[58,6],[65,4],[66,4]]),
 ...ribbonRegions(W,H,"x",[[4,65],[10,65],[19,67],[28,66],[36,68],[44,65],[49,65],[58,67],[67,64],[78,66],[88,68],[99,65],[111,66]])
];
const bridges=[rect(45,12,3,2),rect(4,39,2,3),rect(45,65,3,2)];
export const lopesBuildings=[
 {id:"farm-house",type:"home",...rect(11,16,10,6)},
 {id:"church",type:"church",...rect(54,25,8,5)},
 {id:"court",type:"court",...rect(52,34,10,4)},
 {id:"social-center",type:"closed",...rect(65,34,8,4)},
 {id:"store",type:"shop",...rect(37,34,6,4)},
 {id:"school",type:"closed",...rect(23,34,9,4)},
 {id:"horta-north",type:"barn",...rect(52,6,8,4)},
 {id:"ranch-north",type:"barn",...rect(70,2,8,7)},
 {id:"dairy-north",type:"barn",...rect(84,16,8,5)},
 {id:"livestock",type:"barn",...rect(94,32,8,6)},
 {id:"horta-east",type:"barn",...rect(82,44,8,6)},
 {id:"ranch-east",type:"barn",...rect(100,44,8,6)},
 {id:"dairy-south",type:"barn",...rect(33,56,9,6)}
];
export const lopesPoints=[
 point("player-farm","Fazenda Deriva",17,22,"Propriedade inicial ficcional no setor oeste; casa e cultivos serão integrados na v0.7."),
 point("crossroads","Cruzamento central",46,40,"Encontro dos quatro eixos: norte, sul, leste e oeste."),
 point("church","Igreja Nossa Senhora da Guia",57,30,"Ao norte da quadra, no mesmo conjunto comunitário, com terreiro entre as duas."),
 point("cross","Cruzeiro",49,27,"Referência da Festa de Cruz, próxima à igreja."),
 point("court","Quadra de esportes",56,38,"Ao sul da igreja, com acesso pela praça e pela estrada central."),
 point("social-center","Centro Social",68,38,"A leste da quadra; fechado no início da história."),
 point("football","Campo de futebol",57,44,"Ao sul da estrada principal, futuro campeonato rural."),
 point("store","Venda local",40,38,"A oeste do cruzamento; comércio essencial."),
 point("school","Antiga escola",27,38,"No caminho para Choro, a oeste; memória e educação."),
 point("horta-north","Horta norte",56,4,"Horticultura familiar no acesso a Cachoeirinha."),
 point("ranch-north","Rancho norte",69,4,"Criação de cavalos no ramal norte."),
 point("dairy-north","Fazenda leiteira norte",88,21,"Perfil produtivo ficcionalizado junto à via secundária de Ermida."),
 point("livestock","Fazenda de criação",98,38,"Pecuária no eixo leste."),
 point("horta-east","Horta leste",86,43,"Horticultura familiar no eixo leste."),
 point("ranch-east","Rancho leste",104,43,"Criação de cavalos no eixo leste."),
 point("dairy-south","Fazenda leiteira sul",39,62,"Propriedade no caminho do Ribeirão, ao sul."),
 point("serra","Serra do Divino",66,77,"Encostas e cumes representados por faixas visuais; futura exploração de trilhas.", "nature"),
 point("confluence","Encontro das águas",7,67,"Acesso pela trilha a sudoeste, junto ao encontro do córrego e do ribeirão.", "nature"),
 point("spring","Nascente do Corregozinho",108,10,"Posição provisória no blockout; confirmar em revisão posterior.", "nature"),
 point("bridge-river","Ponte do Ribeirão",46,65,"Travessia sul em direção à Serra.", "bridge"),
 point("bridge-creek-north","Ponte do Corregozinho — norte",46,12,"Travessia norte rumo a Cachoeirinha e aos produtores.", "bridge"),
 point("bridge-creek-west","Ponte do Corregozinho — oeste",4,40,"Travessia oeste rumo a Choro.", "bridge"),
 point("exit-south","Saída: Branquinhos / Córrego Falso",1,78,"Conexão sudoeste reservada; destino ainda não jogável.", "exit"),
 point("exit-choro","Saída: Choro",1,40,"Conexão oeste reservada; destino ainda não jogável.", "exit"),
 point("exit-cachoeirinha","Saída: Cachoeirinha",46,1,"Conexão norte reservada; destino ainda não jogável.", "exit"),
 point("exit-ermida","Saída: Ermida",110,40,"Acesso principal a leste; expansão futura.", "exit"),
 point("exit-ermida-secondary","Saída: Ermida (via rural)",110,22,"Via secundária acima do eixo principal, passando pela propriedade leiteira norte.", "exit")
];
// Todos os limites físicos da água derivam da camada visual.
const has=(regions,x,y)=>regions.some(r=>containsTile(r,x,y));
const waterSolids=maskRegions(W,H,(x,y)=>has(water,x,y)&&!has(bridges,x,y));
const patch=(x,y,rx,ry,seed)=>organicPatch(W,H,{x,y,rx,ry,seed});
const pasture=[...patch(31,25,14,10,4),...patch(92,29,19,8,5),...patch(32,54,14,12,6),...patch(94,56,17,10,7),...patch(70,18,9,6,8)];
// Faixa ciliar segue a água, incluindo transições de largura e pequenos bosques.
const riparian=maskRegions(W,H,(x,y)=>!has(water,x,y)&&water.some(r=>x>=r.x-2&&x<r.x+r.w+2&&y>=r.y-2&&y<r.y+r.h+2));
const hills=[...patch(73,82,23,9,9),...patch(99,80,16,11,10)];
const ridge=[...patch(76,85,13,6,11),...patch(99,84,8,5,12)];
const forest=[...patch(8,4,10,6,13),...patch(14,53,8,10,14),...patch(61,83,10,7,15),...patch(91,75,13,6,16)];
export const lopesContent={
 id:"lopes-blockout",name:"Lopes — estudo territorial 04",kind:"outdoor",width:W,height:H,spawn:{x:17,y:22},base:"grass",
 crossroads,communityGround,
 layers:[
  layer("pasture",pasture),
  layer("hill",hills),layer("ridge",ridge),layer("forest",forest),layer("riparian",riparian),
  layer("field",[rect(11,25,12,8),rect(49,6,3,4),rect(60,6,8,4),rect(82,50,10,10)]),
  layer("plaza",[communityGround,rect(64,33,10,6),rect(36,33,8,6)]),
  layer("sport",[rect(50,44,15,9)]),
  layer("path",lopesRoads.flatMap(r=>road(r.nodes,r.width??3))),
  layer("water",water),layer("bridge",bridges),layer("building",lopesBuildings)
 ],
 solids:[...waterSolids,...lopesBuildings],buildings:lopesBuildings,points:lopesPoints,portals:[]
};
