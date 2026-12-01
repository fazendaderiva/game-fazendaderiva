// Pontos ficcionais sobre o território aprovado. Não representam inventário
// biológico local nem locais reais de pesca. A nascente é apenas contemplativa.
const resource=(id,kind,name,x,y,qty,energy,cooldown)=>({id,kind,name,x,y,qty,energy,cooldown});
const observe=(id,name,x,y,text)=>({id,kind:"observe",name,x,y,text});
export const lopesNature=[
 resource("branch-west","branch","Galhos caídos",11,53,2,4,3),
 resource("branch-serra","branch","Galhos caídos",64,80,2,4,3),
 resource("stone-serra","stone","Pedras soltas",68,76,2,5,5),
 resource("stone-south","stone","Pedras soltas",80,70,2,5,5),
 resource("fruit-west","fruit","Frutos silvestres",14,55,2,4,3),
 resource("fruit-serra","fruit","Frutos silvestres",67,79,2,4,3),
 resource("fish-creek","fish","Corregozinho",33,14,1,6,2),
 resource("fish-river","fish","Ribeirão dos Lopes",44,65,1,6,2),
 observe("serra","Mirante da Serra",66,77,"Do alto da serra, os caminhos parecem costurar as propriedades. A paisagem guarda vestígios de muitas gerações."),
 observe("confluence","Encontro das águas",7,67,"O Corregozinho encontra o Ribeirão. A água une lugares e sustenta a vida de toda a comunidade."),
 observe("spring","Nascente",108,10,"A água começa pequena. Preservar a vegetação ao redor das nascentes é cuidar de quem vive mais abaixo."),
 observe("birds","Escuta do bosque",63,79,"Entre as copas, ouvem-se aves e insetos. A mata é abrigo e alimento; observar também é uma forma de conhecer.")
];
