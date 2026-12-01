// O Centro Social preserva a implantação e o footprint do croqui aprovado.
export const lopesCommunityProjects=[
 {id:"restore-social-center",name:"Recuperação do Centro Social",area:"lopes",buildingId:"social-center",site:{x:68,y:37},meeting:{x:68,y:38},
  intro:"O espaço está fechado há tempos. Os moradores se organizaram para recuperar o telhado, as paredes e preparar um lugar de encontro. Cada pessoa ajuda como pode.",
  restored:"O Centro Social voltou a ter uma fachada cuidada e um ponto de encontro. A comunidade poderá decidir seus próximos usos. Este mural guarda o registro de quem participou.",
  contributors:[
   {id:"chico",name:"Chico",daily:{wood:1}},
   {id:"rosa",name:"Rosa",daily:{stone:1}},
   {id:"ze",name:"Seu Zé",daily:{money:5}},
   {id:"ana",name:"Dona Ana",daily:{labor:1}},
   {id:"neighbors",name:"Famílias dos Lopes",daily:{labor:1}}
  ],
  phases:[
   {id:"preparation",name:"Preparar e organizar",condition:"closed",minimumDays:2,goals:{wood:8,stone:6,money:30,labor:6}},
   {id:"repair",name:"Reparar e cuidar",condition:"repair",minimumDays:2,goals:{wood:6,stone:4,money:40,labor:8}}
  ]}
];
