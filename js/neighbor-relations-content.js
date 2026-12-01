// Pessoas, lugares e ritmos ficcionais; apenas a composição dos Lopes conhece estes IDs.
// O mesmo contrato permite declarar outros núcleos sem regras específicas no motor.
export const lopesNeighborRelations=[
 {id:"horta-north",name:"Lúcia",home:{area:"neighbor-horta",x:15,y:9},visit:{area:"lopes",x:60,y:39,days:[1,3,5,7]},share:{item:"tomate",reserve:5},aid:{to:"dairy-south",item:"capim",reserve:8,target:6},line:"Quando sobra um pouco da colheita, a gente reparte com os vizinhos."},
 {id:"dairy-south",name:"Bento",home:{area:"neighbor-dairy",x:15,y:9},visit:{area:"lopes",x:62,y:39,days:[2,4,6,7]},share:{item:"leite",reserve:5},line:"O leite depende do pasto, da chuva e da ajuda de quem planta."},
 {id:"horta-east",name:"Célia",home:{area:"neighbor-horta-east",x:15,y:9},visit:{area:"lopes",x:64,y:39,days:[2,4,6,7]},share:{item:"milho",reserve:5},aid:{to:"dairy-north",item:"capim",reserve:8,target:8},line:"Cada roçado tem seu tempo. Quando dá, guardo um pouco para repartir."},
 {id:"dairy-north",name:"Vicente",home:{area:"neighbor-dairy-north",x:15,y:9},visit:{area:"lopes",x:66,y:39,days:[1,3,5,7]},share:{item:"queijo",reserve:2},line:"Queijo bom tem história: começa na terra, passa por muitas mãos e chega à mesa."}
];
