import { roomFor } from "./quantities.js?v=0.8.0-beta.1";
import { rooms, roomBounds, roomSpawn, roomPortals } from "./world-content.js?v=0.8.0-beta.1";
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
// Compatibilidade: os descritores espaciais são definidos em world-content.js.
export { rooms, roomBounds, roomSpawn, roomPortals };
export function isRoom(area){return Object.hasOwn(rooms,area);}
export function roomBlocked(area,x,y){
 const {left,right,top,bottom}=roomBounds;
 return x<=left||x>=right||y<=top||y>=bottom||rooms[area].fixtures.some(f=>f.x===x&&f.y===y);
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
export function hear(s,id,area="village"){if(s.area!==area||!canHear(s,id))return "Conversem mais um pouco primeiro.";return remember(s,id);}
export function gift(s,id,item,goods,area="village"){
  if(s.area!==area||!Object.hasOwn(preferences,id)||!Object.hasOwn(goods,item)||goods[item].sale===undefined)return "Presente indisponível.";
  if(s.story.lastGift[id]===s.day)return "Já entregou um presente hoje.";
  if(s.stock[item]<1)return "Produto indisponível.";
  const points=preferences[id].includes(item)?2:1;
  if(!roomFor(s.friends[id].points,points))return "Limite de vínculo atingido.";
  s.stock[item]--;s.friends[id].points+=points;s.story.lastGift[id]=s.day;
  return "Presente recebido com carinho! +"+points+" amizade.";
}
export function celebrate(s,item,area="village"){
  if(s.area!==area||!festivalDay(s.day))return "A festa acontece no dia 21 de cada ano.";
  if(s.story.festivalYear===yearOf(s.day))return "Você já participou da festa deste ano.";
  if(!["milho","broa"].includes(item)||s.stock[item]<1)return "Traga um milho ou uma broa para a mesa comunitária.";
  if(!Object.values(s.friends).every(f=>roomFor(f.points,1)))return "Limite de vínculo atingido.";
  s.stock[item]--;s.story.festivalYear=yearOf(s.day);for(const f of Object.values(s.friends))f.points++;
  remember(s,"festa");return "A comunidade agradece! +1 amizade com cada morador e uma nova memória.";
}
