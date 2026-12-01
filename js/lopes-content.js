// Croqui autoral: coordenadas de jogo inventadas, sem georreferenciamento.
// Preserva relações funcionais do levantamento oral/cartográfico privado.
// Não é uma digitalização do KML. Nomes particulares foram substituídos.
const rect=(x,y,w,h)=>({x,y,w,h});
const layer=(type,regions)=>({type,regions});
const point=(id,name,x,y,description,kind="place")=>({id,name,x,y,description,kind});
const road=(nodes,width=3)=>{
 const regions=[],half=Math.floor(width/2);
 for(let i=1;i<nodes.length;i++){
  const [a,b]=nodes[i-1],[x,y]=nodes[i];
  if(a!==x&&b!==y)throw Error("Segmento deve ser ortogonal");
  regions.push(a===x?rect(x-half,Math.min(b,y),width,Math.abs(b-y)+1):rect(Math.min(a,x),y-half,Math.abs(a-x)+1,width));
 }
 return regions;
};
export const lopesRoads=[
 {id:"northwest",nodes:[[48,39],[33,39],[33,6],[39,6]]},
 {id:"serra",nodes:[[33,12],[13,12]]},
 {id:"school",nodes:[[48,39],[59,39],[59,25],[110,25]]},
 {id:"farm",nodes:[[59,39],[66,39],[66,32]]},
 {id:"main-ermida",nodes:[[48,39],[26,39],[26,65],[8,65],[8,86]]},
 {id:"productive",nodes:[[48,39],[48,55],[106,55],[106,57],[111,57]]},
 {id:"secondary-ermida",nodes:[[62,55],[62,80],[49,80],[49,86]]},
 {id:"ranches",nodes:[[94,55],[94,80],[103,80]]},
 {id:"horta-west",nodes:[[26,39],[16,39],[16,29]]},
 {id:"dairy-north",nodes:[[33,29],[44,29]]},
 {id:"football",nodes:[[48,39],[48,32],[39,32]]}
];
const water=[rect(0,17,51,2),rect(49,0,2,19),rect(51,11,28,2),rect(77,13,2,73)];
const bridges=[rect(32,17,3,2),rect(77,24,2,3),rect(77,54,2,3)];
export const lopesBuildings=[
 {id:"farm-house",type:"home",...rect(63,29,6,4)},
 {id:"church",type:"church",...rect(52,32,5,5)},
 {id:"social-center",type:"closed",...rect(38,34,6,4)},
 {id:"court",type:"court",...rect(36,41,8,5)},
 {id:"store",type:"shop",...rect(45,34,5,4)},
 {id:"school",type:"closed",...rect(64,20,8,4)},
 {id:"dairy-a",type:"barn",...rect(42,23,6,5)},
 {id:"horta-west",type:"barn",...rect(13,23,6,5)},
 {id:"ranch-west",type:"barn",...rect(16,57,7,5)},
 {id:"livestock",type:"barn",...rect(30,56,7,5)},
 {id:"dairy-b",type:"barn",...rect(65,74,7,5)},
 {id:"horta-east",type:"barn",...rect(88,48,7,5)},
 {id:"ranch-east",type:"barn",...rect(97,73,7,5)}
];
export const lopesPoints=[
 point("player-farm","Fazenda Deriva",66,34,"Propriedade inicial ficcional. Cultivo e casa serão integrados na v0.7."),
 point("church","Igreja Nossa Senhora da Guia",54,37,"Referência cultural e religiosa do núcleo."),
 point("cross","Cruzeiro",58,36,"Local de referência da Festa de Cruz."),
 point("social-center","Centro Social",41,38,"Fechado no início da história; futuro projeto coletivo."),
 point("court","Quadra de esportes",40,40,"Espaço de convivência e atividades."),
 point("football","Campo de futebol",38,32,"Futuro campeonato rural."),
 point("store","Venda local",47,38,"Comércio essencial e futuras encomendas de Ermida."),
 point("school","Antiga escola",68,25,"Espaço inicialmente fechado; memória e educação."),
 point("dairy-a","Fazenda leiteira norte",44,28,"Perfil produtivo ficcionalizado."),
 point("horta-west","Horta oeste",16,28,"Horticultura familiar."),
 point("ranch-west","Rancho oeste",20,62,"Criação de cavalos; sem compra ou montaria nesta prévia."),
 point("livestock","Fazenda de criação",33,61,"Produção pecuária; perfil a definir."),
 point("dairy-b","Fazenda leiteira sul",68,79,"Perfil produtivo ficcionalizado."),
 point("horta-east","Horta leste",91,53,"Horticultura familiar."),
 point("ranch-east","Rancho leste",100,78,"Criação de cavalos."),
 point("serra","Serra do Divino",13,12,"Vegetação natural e futuro circuito de trilhas.", "nature"),
 point("confluence","Encontro das águas",48,10,"Confluência ficcionalizada do Ribeirão e do Corregozinho.", "nature"),
 point("spring","Nascente do Corregozinho",76,85,"Área natural; acesso de contemplação.", "nature"),
 point("bridge-river","Ponte do Ribeirão",33,17,"Travessia para o setor da Serra e acesso norte.", "bridge"),
 point("bridge-creek-north","Ponte do Corregozinho — norte",77,25,"Travessia do caminho da escola para Choro.", "bridge"),
 point("bridge-creek-south","Ponte do Corregozinho — sul",77,55,"Travessia do caminho das propriedades produtivas.", "bridge"),
 point("exit-north","Saída: Branquinhos / Córrego Falso",39,1,"Conexão reservada; destino ainda não jogável.", "exit"),
 point("exit-choro","Saída: Choro",110,25,"Conexão reservada; destino ainda não jogável.", "exit"),
 point("exit-cachoeirinha","Saída: Cachoeirinha",111,57,"Conexão reservada; destino ainda não jogável.", "exit"),
 point("exit-ermida","Saída: Ermida",8,86,"Acesso principal reservado para expansão regional.", "exit"),
 point("exit-ermida-secondary","Saída: Ermida (via rural)",49,86,"Acesso alternativo reservado para expansão regional.", "exit")
];
const has=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
// Produz intervalos horizontais apenas onde há água e não há ponte.
// Colisão e camada de água têm a mesma origem; caminhos não viram travessias por acidente.
const waterSolids=[];
for(let y=0;y<88;y++){
 let start=-1;
 for(let x=0;x<=112;x++){
  const solid=x<112&&water.some(r=>has(r,x,y))&&!bridges.some(r=>has(r,x,y));
  if(solid&&start<0)start=x;
  if(!solid&&start>=0){waterSolids.push(rect(start,y,x-start,1));start=-1;}
 }
}
export const lopesContent={
 id:"lopes-blockout",name:"Lopes — estudo territorial",kind:"outdoor",width:112,height:88,base:"grass",spawn:{x:66,y:34},
 layers:[
  layer("forest",[rect(0,0,25,16),rect(25,0,7,11),rect(37,0,12,5),rect(51,3,28,8),rect(72,13,5,11),rect(79,13,5,73),rect(71,57,6,28),rect(0,19,11,21)]),
  layer("pasture",[rect(12,45,26,24),rect(52,64,24,19),rect(85,62,23,23),rect(36,21,16,10)]),
  layer("field",[rect(13,20,12,3),rect(13,29,11,7),rect(85,42,18,6),rect(86,57,8,8),rect(63,34,10,11)]),
  layer("plaza",[rect(35,31,24,15)]),
  layer("sport",[rect(28,27,10,10)]),
  layer("path",[...lopesRoads.flatMap(r=>road(r.nodes)),...road([[39,6],[39,1]]),...road([[33,10],[48,10]],1),...road([[62,80],[76,80],[76,85]]),...road([[66,55],[66,45],[66,39]]),...road([[59,25],[68,25]]),...road([[16,29],[16,28]],1),...road([[26,62],[20,62]]),...road([[26,61],[33,61]]),...road([[62,79],[68,79]]),...road([[91,55],[91,53]],1),...road([[94,78],[100,78]])]),
  layer("water",water),layer("bridge",bridges),layer("building",lopesBuildings)
 ],
 solids:[...waterSolids,...lopesBuildings],buildings:lopesBuildings,points:lopesPoints,portals:[]
};
