// Conteúdo narrativo e regras puras. Novos capítulos usam os mesmos descritores.
export const memories={
  letter:{title:"A carta da casa",text:"Quem vier depois de mim, cuide desta terra sem pressa. A roça guarda os nomes de quem plantou, de quem colheu e de quem repartiu a mesa."},
  chapel:{title:"O caderno da comunidade",text:"As famílias da vila registravam aqui mutirões, festas e histórias. Há páginas de muitas mãos, de gente que ajudou a construir a comunidade."},
  ze:{title:"O balcão de Seu Zé",text:"Meu pai anotava as compras num caderninho. Na época da colheita, a gente acertava as contas. A venda sempre foi também lugar de conversa e de notícias."},
  ana:{title:"As receitas de Dona Ana",text:"Aprendi a fazer broa com minha avó. Ela não media tudo no papel: ensinava pelo cheiro, pela textura da massa e pelo jeito de repartir."},
  chico:{title:"As sementes de Chico",text:"Meu avô guardava sementes de uma safra para outra. A cada ano, escolhia as melhores e trocava com os vizinhos. A terra nunca foi obra de uma pessoa só."},
  rosa:{title:"O saber de Rosa",text:"Minha mãe me ensinou a observar o leite e o tempo. Fazer queijo é aprender com as mãos, com a família e com as pessoas que vieram antes."},
  festa:{title:"Uma noite de São João",text:"A praça se encheu de bandeirinhas, quitandas e música. Cada família trouxe um pouco de sua história. A festa foi feita por todos."}
};
export const preferences={ze:["cafe","milho"],ana:["broa","ovo"],chico:["cafe","feijao"],rosa:["queijo","leite"]};
export const storyThreshold=3;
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
export const roomBounds={left:5,right:14,top:5,bottom:13};
export const roomSpawn={x:10,y:12};
export function isRoom(area){return Object.hasOwn(rooms,area);}
export function roomBlocked(area,x,y){
  const {left,right,top,bottom}=roomBounds;
  return x<=left||x>=right||y<=top||y>=bottom||rooms[area].fixtures.some(f=>f.x===x&&f.y===y);
}
export function roomPortals(){
  return Object.entries(rooms).flatMap(([area,room])=>[
    {...room.source,label:"Entrar · "+room.name,actionOnly:true,destination:{area,...roomSpawn,face:"up"}},
    {area,...roomSpawn,face:"down",label:"Sair · "+room.name,destination:{area:room.source.area,x:room.source.x,y:room.source.y,face:"down"}}
  ]);
}
export function freshStory(residents){return {memories:[],lastGift:Object.fromEntries(Object.keys(residents).map(id=>[id,0])),festivalYear:0};}
export function validStory(s,residents){
  const st=s.story;
  return !!st&&Array.isArray(st.memories)&&new Set(st.memories).size===st.memories.length&&st.memories.every(id=>Object.hasOwn(memories,id))&&!!st.lastGift&&Object.keys(residents).every(id=>Number.isInteger(st.lastGift[id])&&st.lastGift[id]>=0&&st.lastGift[id]<=s.day)&&Number.isInteger(st.festivalYear)&&st.festivalYear>=0&&st.festivalYear<=yearOf(s.day);
}
export const yearOf=day=>Math.floor((day-1)/28)+1;
export const festivalDay=day=>(day-1)%28===20;
export const daysToFestival=day=>(21-((day-1)%28+1)+28)%28;
export function remember(s,id){
  if(!Object.hasOwn(memories,id))return "Memória desconhecida.";
  if(!s.story.memories.includes(id))s.story.memories.push(id);
  return memories[id].text;
}
export function canHear(s,id){return Object.hasOwn(preferences,id)&&s.friends[id].points>=storyThreshold;}
export function hear(s,id){if(s.area!=="village"||!canHear(s,id))return "Conversem mais um pouco primeiro.";return remember(s,id);}
export function gift(s,id,item,goods){
  if(s.area!=="village"||!Object.hasOwn(preferences,id)||!Object.hasOwn(goods,item)||goods[item].sale===undefined)return "Presente indisponível.";
  if(s.story.lastGift[id]===s.day)return "Já entregou um presente hoje.";
  if(s.stock[item]<1)return "Produto indisponível.";
  const points=preferences[id].includes(item)?2:1;
  s.stock[item]--;s.friends[id].points+=points;s.story.lastGift[id]=s.day;
  return "Presente recebido com carinho! +"+points+" amizade.";
}
export function celebrate(s,item){
  if(s.area!=="village"||!festivalDay(s.day))return "A festa acontece no dia 21 de cada ano.";
  if(s.story.festivalYear===yearOf(s.day))return "Você já participou da festa deste ano.";
  if(!["milho","broa"].includes(item)||s.stock[item]<1)return "Traga um milho ou uma broa para a mesa comunitária.";
  s.stock[item]--;s.story.festivalYear=yearOf(s.day);for(const f of Object.values(s.friends))f.points++;
  remember(s,"festa");return "A comunidade agradece! +1 amizade com cada morador e uma nova memória.";
}
