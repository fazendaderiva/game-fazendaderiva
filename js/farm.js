import { createSemanticEvents } from "./semantic-events.js?v=0.8.2";
import { createConversation } from "./dialogue.js?v=0.8.2";
import { createCommunityRegistry } from "./communities.js?v=0.8.2";
import { residentContent } from "./residents-content.js?v=0.8.2";
import { roomFor, isCount } from "./quantities.js?v=0.8.2";
import { createCommunityProjects } from "./community-projects.js?v=0.8.2";
import { createNeighborRelations } from "./neighbor-relations.js?v=0.8.2";
import { createProducerNetwork } from "./producers.js?v=0.8.2";
import { createNature,natureGoods } from "./nature.js?v=0.8.2";
import { createWorld, contains, tileKey } from "./world.js?v=0.8.2";
import { worldContent } from "./world-content.js?v=0.8.2";
import { DAWN, initialClock, validClock, advanceClock, clockLabel, periodLabel, lightAt, period, schedules } from "./clock.js?v=0.8.2";
import { crops, livestock, goods as baseGoods, recipes, spend, createProduction } from "./production.js?v=0.8.2";
import { rooms, roomBounds, freshStory, validStory, memories, preferences, storyThreshold, festivalDay, daysToFestival, yearOf, remember, canHear, hear, gift, celebrate } from "./story.js?v=0.8.2";
// Fazenda Deriva v0.6.3 — regras independentes da interface.
export function createFarm(content=worldContent){
  const world=createWorld(content),{width:W,height:H}=world.dimensions("farm"); // compatibilidade de consumidores anteriores
  const dimensions=area=>world.dimensions(area),map=area=>world.get(area),isRoom=area=>map(area)?.kind==="interior";
  const communities=createCommunityRegistry(world),primaryCommunity=communities.forArea("farm");
  // Leitores históricos sem vínculo territorial mantêm o fallback anterior.
  const communityArea=primaryCommunity?.centerArea??content.find(m=>m.npcSchedules)?.id??"village",communityMap=map(communityArea),routines=communityMap.npcSchedules??schedules;
  const natureNodes=communityMap.natureNodes??[],goods=natureNodes.length?{...baseGoods,...natureGoods}:baseGoods;
  const producerProfiles=content.flatMap(m=>m.producerProfiles??[]);
  const producers=producerProfiles.length?createProducerNetwork(producerProfiles,world,goods):null;
  const saveVersion=map("farm").saveVersion??7;
  const relationshipDefinitions=content.flatMap(m=>m.neighborRelations??[]);
  const projectDefinitions=content.flatMap(m=>m.communityProjects??[]);
  const residents=structuredClone(communityMap.residents??residentContent);
  const semanticEvents=primaryCommunity?createSemanticEvents({world,communities,residents,goods,projects:projectDefinitions,neighbors:relationshipDefinitions}):null;
  const onEvent=(...args)=>semanticEvents?.record(...args);
  const neighbors=relationshipDefinitions.length?createNeighborRelations(relationshipDefinitions,producers,world,goods,{onEvent}):null;
  const projects=projectDefinitions.length?createCommunityProjects(projectDefinitions,world,{onEvent}):null;
  const stations=map("farm").stations,villageBuildings=map("village").buildings;
  const villageBlocked=(x,y)=>world.staticBlocked("village",x,y);
  const villageTerrain=(x,y)=>world.terrain("village",x,y);
  const fairDay=day=>day%7===0;
  const {purchasePrice,maxBuy,buy,sell,buyAnimal,animalAction,sellGood,craft,fairPrice,fairSell,animalNight}=createProduction(fairDay,communityArea,goods);
  const week=day=>Math.floor((day-1)/7);
  const friendship=()=>Object.fromEntries(Object.keys(residents).map(k=>[k,{points:0,lastTalk:0,accepted:false,completedWeek:-1}]));
  const tools={hoe:"Enxada",seed:"Sementes",water:"Regador",axe:"Machado",pick:"Picareta",hand:"Mãos"};
  const key=tileKey;
  const inside=(x,y,area="farm")=>world.inside(area,x,y);
  const field=(x,y)=>world.canPlant("farm",x,y);
  const building=(x,y)=>world.staticBlocked("farm",x,y);
  const terrain=(x,y)=>world.terrain("farm",x,y);
  const direction={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]};
  // Calendário ficcional: 14 dias chuvosos e 14 secos, repetidos a cada ano.
  const weatherNames={sun:"Sol",cloud:"Nublado",rain:"Chuva",storm:"Temporal"};
  function calendar(day){
    const cycle=(day-1)%28;
    return {year:Math.floor((day-1)/28)+1,season:cycle<14?"chuvas":"seca",date:cycle%14+1};
  }
  function weatherFor(day){
    if(day===1)return "sun";
    // Previsão determinística para o dia; recarregar o save não muda o clima.
    const u=((Math.imul(day,2654435761)>>>0)%1000)/1000;
    if(calendar(day).season==="chuvas")return u<.1?"storm":u<.55?"rain":u<.75?"cloud":"sun";
    return u<.02?"storm":u<.12?"rain":u<.35?"cloud":"sun";
  }
  const nature=natureNodes.length?createNature(world,communityArea,natureNodes,spend,weatherFor):null;
  const rainy=w=>w==="rain"||w==="storm";
  const irrigationCost=s=>calendar(s.day).season==="seca"&&weatherFor(s.day)==="sun"?7:5;
  const villageSolid=(x,y)=>villageBlocked(x,y)||(map("village").npcReserved??[]).some(p=>p.x===x&&p.y===y);
  function residentPositions(s){return Object.fromEntries(Object.entries(residents).map(([id,p])=>[id,{...p,...s.clock.npcs[id]}]));}
  const communitySolid=(x,y)=>world.staticBlocked(communityArea,x,y)||(communityMap.npcReserved??[]).some(p=>p.x===x&&p.y===y);
  const npcSolid=(s,x,y)=>communitySolid(x,y)||(communityArea==="farm"&&!!s.objects?.[key(x,y)]);
  const clockFor=(s,minute=DAWN)=>initialClock(routines,minute,(x,y)=>communitySolid(x,y)||(s&&((communityArea==="farm"&&!!s.objects[key(x,y)])||(s.area===communityArea&&s.x===x&&s.y===y))),communityMap.npcSchedules?"lopes":undefined);
  const tick=s=>advanceClock(s,(x,y)=>npcSolid(s,x,y),{routines,area:communityArea,cached:!!communityMap.npcSchedules,goalFor:(id,phase)=>communityMap.eventSchedules&&s.clock.minute>=480&&phase!=="evening"&&fairDay(s.day)?communityMap.eventSchedules[id]:routines[id][phase]});
  function fresh(){
    const plots=Object.fromEntries((map("farm").initialPlots??[]).map(p=>[key(p.x,p.y),null]));
    return {version:saveVersion,...(projects?{communityProjects:projects.fresh(1)}:{}),...(neighbors?{neighbors:neighbors.fresh(1)}:{}),...(producers?{producers:producers.fresh(1)}:{}),...(nature?{nature:nature.fresh()}:{}),clock:clockFor(),area:"farm",friends:friendship(),story:freshStory(residents),stock:Object.fromEntries(Object.keys(goods).map(k=>[k,0])),animals:{hen:[],cow:[]},keepHarvest:true,day:1,energy:100,money:20,...map("farm").spawn,face:"down",tool:"seed",seed:"milho",seeds:{milho:2,feijao:0,tomate:0,abobora:0,mandioca:0,cafe:0},wood:0,stone:0,plots,objects:Object.fromEntries((map("farm").objects??[]).map(o=>[key(o.x,o.y),o.type]))};
  }
  const blocked=(s,x,y)=>world.blocked(s,x,y);
  const portals=world.portals,portalAt=world.portalAt;
  function move(s,face){
    if(!Object.hasOwn(direction,face))return false;s.face=face;
    const portal=portalAt(s,face);if(portal&&!portal.actionOnly){Object.assign(s,portal.destination);return true;}
    const [dx,dy]=direction[face];if(blocked(s,s.x+dx,s.y+dy))return false;s.x+=dx;s.y+=dy;return true;
  }
  function target(s){const [dx,dy]=direction[s.face];return [s.x+dx,s.y+dy];}
  // Descritor sem efeitos colaterais: usado pelo HUD e pela ação real.
  function interaction(s){
    const [x,y]=target(s),k=key(x,y);
    const result=(kind,label,extra={})=>({kind,label,x,y,...extra});
    const portal=portalAt(s);if(portal)return result("travel",portal.label,{direction:portal.face,x:portal.x,y:portal.y});
    if(isRoom(s.area)){
      const f=map(s.area).fixtures.find(f=>f.x===x&&f.y===y);
      return f?result(f.kind,f.label,{id:f.id,message:f.message}):null;
    }
    const project=projects?.interaction(s,x,y);if(project)return project;
    if(s.area===communityArea){
      const npc=Object.entries(residentPositions(s)).find(([,p])=>p.x===x&&p.y===y);
      if(npc)return result("npc","Conversar com "+npc[1].name,{id:npc[0]});
      const encounter=neighbors?.interaction(s,x,y);if(encounter)return encounter;
      if(communityMap.festival&&!festivalDay(s.day)&&contains(communityMap.festival,x,y))return result("info","Terreiro da festa",{message:"A festa de São João acontece no dia 21 de cada ano."});
      if(festivalDay(s.day)&&contains(communityMap.festival??communityMap.fountain,x,y))return result("festival","Festa de São João");
      if(contains(communityMap.fair,x,y))return result(fairDay(s.day)?"fair":"info",fairDay(s.day)?"Vender na feira":"Feira fechada",{message:"A feira acontece nos dias 7, 14, 21 e 28 do ano."});
      if(communityArea==="village"&&map("village").buildings.some(b=>b.type==="church"&&contains(b,x,y)))return result("info","Igreja da comunidade",{message:"Igreja da comunidade. Um lugar de encontro e memória."});
      if(communityArea==="village")return null;
    }

    const trade=producers?.interaction(s,x,y);if(trade)return trade;
    const natural=nature?.interaction(s,x,y);if(natural)return natural;
    if(s.area!=="farm")return null;
    for(const [kind,b] of Object.entries(map(s.area).stations??{}))if(s.x===b.door&&s.y===b.y+b.h&&s.face==="up")return result(kind,b.name);
    if(!inside(x,y)||building(x,y))return null;
    const o=s.objects[k],p=s.plots[k],has=Object.hasOwn(s.plots,k);
    if(o)return result("work",o==="tree"?"Cortar árvore · Machado":"Retirar pedra · Picareta",{tool:o==="tree"?"axe":"pick"});
    if(field(x,y)&&!has)return result("work","Preparar terra · Enxada",{tool:"hoe"});
    if(!has)return null;
    if(!p)return result("work","Plantar "+crops[s.seed].name,{tool:"seed"});
    if(p.type==="cafe"&&s.tool==="axe")return result("work","Remover cafeeiro · Machado",{tool:"axe"});
    if(p.age>=crops[p.type].days)return result("work","Colher "+crops[p.type].name,{tool:"hand"});
    return result("work",p.wet?"Já regada · "+crops[p.type].name:"Regar "+crops[p.type].name,{tool:"water"});
  }
  function action(s){
    const [x,y]=target(s),k=key(x,y),i=interaction(s);
    if(i?.kind==="travel"){Object.assign(s,portalAt(s).destination);return {kind:"travel"};}
    if(i?.kind==="nature")return nature.act(s,i.id);
    if(i?.kind==="info")return {message:i.message};
    if(i&&i.kind!=="work")return i;
    if(isRoom(s.area))return {message:"Explore o interior e interaja com os móveis."};
    if(s.area==="village"){
      return {message:"Explore a praça, converse com os moradores ou visite a venda."};
    }
    if(s.area!=="farm"||!inside(x,y)||building(x,y))return {message:"Não há como interagir aqui."};
    const o=s.objects[k],p=s.plots[k],has=Object.hasOwn(s.plots,k);
    if(o){
      const right=o==="tree"?"axe":"pick";
      if(s.tool!==right)return {message:o==="tree"?"Use o machado para cortar esta árvore.":"Use a picareta para retirar a pedra."};
      if(!roomFor(o==="tree"?s.wood:s.stone,o==="tree"?3:2))return {message:"Limite de materiais atingido."};
      if(!spend(s,10))return {message:"Energia insuficiente."};
      delete s.objects[k];if(o==="tree")s.wood+=3;else s.stone+=2;
      return {message:o==="tree"?"+3 madeiras!":"+2 pedras!"};
    }
    if(s.tool==="hoe"&&field(x,y)&&!has){if(!spend(s,5))return {message:"Energia insuficiente."};s.plots[k]=null;return {message:"Terra preparada para o plantio."};}
    if(!has)return {message:"Prepare a terra da horta com a enxada."};
    if(p?.type==="cafe"&&s.tool==="axe"){
      if(!spend(s,10))return {message:"Energia insuficiente."};
      s.plots[k]=null;return {message:"Cafeeiro removido. O canteiro está livre."};
    }
    if(p&&p.age>=crops[p.type].days){
      if(s.tool!=="hand")return {message:"Selecione Mãos para colher."};
      if(!roomFor(s.stock[p.type],1))return {message:"Limite da despensa atingido."};
      if(!spend(s,10))return {message:"Energia insuficiente."};
      const c=crops[p.type],destination="guardou na despensa";
      s.stock[p.type]++;
      if(c.regrow){p.age=c.days-c.regrow;p.established=true;return {message:`Colheu café e ${destination}! O pé produzirá novamente após ${c.regrow} dias regados.`};}
      s.plots[k]=null;return {message:`Colheu ${c.name} e ${destination}.`};
    }
    if(s.tool==="seed"&&!p){if(!s.seeds[s.seed])return {message:"Sem sementes desse tipo. Visite a venda."};if(!spend(s,10))return {message:"Energia insuficiente."};s.seeds[s.seed]--;s.plots[k]={type:s.seed,age:0,wet:rainy(weatherFor(s.day))};return {message:`Plantou ${crops[s.seed].name}. ${rainy(weatherFor(s.day))?"A chuva já regou!":"Agora regue!"}`};}
    if(s.tool==="water"&&p){if(p.wet)return {message:"Já está regada hoje."};const cost=irrigationCost(s);if(!spend(s,cost))return {message:`Energia insuficiente (regar custa ${cost}%).`};p.wet=true;return {message:`Terra molhada. Rega: ${cost}% de energia.`};}
    return {message:p?"Regue enquanto cresce e colha com as mãos quando estiver pronta.":"Selecione sementes para plantar."};
  }
  function sleep(s,random=Math.random){
    if(!roomFor(s.day,1))return "Limite do calendário atingido; seu progresso foi preservado."
    const today=weatherFor(s.day),previous=calendar(s.day).season;
    const vulnerable=[];
    for(const [k,p] of Object.entries(s.plots)){
      if(!p)continue;
      if((p.wet||rainy(today))&&p.age<crops[p.type].days)p.age++;
      if(p.age<crops[p.type].days&&!p.established)vulnerable.push(k);
    }
    let plague=false;
    if(vulnerable.length&&random()<0.12){
      const k=vulnerable[Math.min(vulnerable.length-1,Math.floor(random()*vulnerable.length))];
      s.plots[k]=null;plague=true;
    }
    const {produced,missed}=animalNight(s);
    s.day++;s.energy=100;s.clock=clockFor(s);if(producers)producers.advance(s,calendar(s.day).season);if(neighbors)neighbors.advance(s);const projectNews=projects?.advance(s)??[];
    const tomorrow=weatherFor(s.day);
    for(const p of Object.values(s.plots))if(p)p.wet=rainy(tomorrow);
    const news=[...projectNews];
    if(previous!==calendar(s.day).season)news.push(calendar(s.day).season==="seca"?"Começou o tempo da seca!":"Chegou o tempo das chuvas!");
    if(rainy(tomorrow))news.push("A chuva regou todas as plantações.");
    else if(calendar(s.day).season==="seca"&&tomorrow==="sun")news.push("Dia seco de sol: regar custa 7% de energia.");
    if(produced)news.push(`${produced} produto(s) dos animais aguardam coleta.`);
    if(missed)news.push(`${missed} animal(is) sem alimentação ou cuidado não produziram.`);
    if(plague)news.push("Uma praga atingiu uma muda durante a noite.");
    return news.join(" ")||"Bom dia! A roça está esperando por você.";
  }
  function talk(s,id){
    if(s.area!==communityArea||!Object.hasOwn(residents,id))return "Morador desconhecido.";
    const f=s.friends[id],p=residents[id];
    if(f.lastTalk!==s.day&&roomFor(f.points,1)){f.lastTalk=s.day;f.points++;}
    return p.lines[(s.day-1)%p.lines.length];
  }
  function openConversation(s,id){
    const greeting=talk(s,id);
    return createConversation(id,greeting,{onChoice:choiceId=>{if(s.area===communityArea)onEvent(s,"dialogue.choice",id,{choiceId});}});
  }
  function orderStatus(s,id){
    const f=s.friends[id];
    return f.accepted?"accepted":f.completedWeek===week(s.day)?"done":"available";
  }
  function acceptOrder(s,id){
    if(s.area!==communityArea||!Object.hasOwn(residents,id)||orderStatus(s,id)!=="available")return "Encomenda indisponível.";
    s.friends[id].accepted=true;const o=residents[id].order;onEvent(s,"order.accepted",id,{item:o.item,quantity:o.qty});return "Encomenda anotada! Entregue quando puder.";
  }
  function deliverOrder(s,id){
    if(s.area!==communityArea||!Object.hasOwn(residents,id)||orderStatus(s,id)!=="accepted")return "Aceite a encomenda primeiro.";
    const o=residents[id].order,f=s.friends[id];
    if(s.stock[o.item]<o.qty)return "Ainda faltam produtos.";
    if(!roomFor(s.money,o.reward)||!roomFor(f.points,2))return "Limite de recursos ou vínculo atingido.";
    s.stock[o.item]-=o.qty;s.money+=o.reward;f.points+=2;f.accepted=false;f.completedWeek=week(s.day);
    onEvent(s,"order.delivered",id,{item:o.item,quantity:o.qty});
    return `Encomenda entregue! R$ ${o.reward} e +2 amizade.`;
  }
  function migrate(old){
    const s=fresh();if(!old||typeof old!=="object")return s;
    if(saveVersion!==7)return valid(old)?old:s;
    if(old.version===7)return valid(old)?old:s;
    if(old.version===5||old.version===6){const converted={...old,version:7,clock:initialClock(),story:old.version===6?old.story:freshStory(residents)};return valid(converted)?converted:s;}
    if([2,3,4].includes(old.version)){
      const converted={...old,version:7,clock:s.clock,area:"farm",friends:s.friends,story:s.story,seeds:{...s.seeds,...old.seeds},stock:old.version===4?old.stock:s.stock,animals:old.version===4?old.animals:s.animals,keepHarvest:true};
      if(valid(converted))return converted;
      return s;
    }
    if(Number.isInteger(old.dia)&&old.dia>0)s.day=old.dia;
    if(Number.isFinite(old.energia))s.energy=Math.max(0,Math.min(100,old.energia));
    if(Number.isFinite(old.dinheiro))s.money=Math.max(0,old.dinheiro);
    for(const c of Object.keys(crops))if(Number.isInteger(old.inventario?.[c])&&old.inventario[c]>=0)s.seeds[c]=old.inventario[c];
    if(Object.hasOwn(crops,old.sementeAtual))s.seed=old.sementeAtual;
    for(let row=4;row<=6;row++)for(const col of [1,2,3,5,6,7]){const p=old.plantacoes?.[row*10+col];if(p&&Object.hasOwn(crops,p.tipo)&&Number.isInteger(p.dias)&&p.dias>=0){const x=col<5?col+2:col+7; s.plots[key(x,row+3)]={type:p.tipo,age:p.dias,wet:!!p.regada};}}
    return s;
  }
  function valid(s){
    const count=isCount;
    return !!s&&s.version===saveVersion&&validClock(s.clock,(x,y)=>npcSolid(s,x,y))&&(!communityMap.npcSchedules||s.clock.layout==="lopes")&&!!map(s.area)&&!map(s.area).legacyOnly&&(!producers||producers.valid(s))&&(!neighbors||neighbors.valid(s))&&(!projects||projects.valid(s))&&(!nature||nature.valid(s))&&(!semanticEvents?!Object.hasOwn(s,"semanticLog"):semanticEvents.valid(s))&&validStory(s,residents)&&!!s.friends&&Object.keys(residents).every(k=>{const f=s.friends[k];return !!f&&count(f.points)&&count(f.lastTalk)&&f.lastTalk<=s.day&&typeof f.accepted==="boolean"&&Number.isInteger(f.completedWeek)&&f.completedWeek>=-1&&f.completedWeek<=week(s.day);})&&count(s.day)&&s.day>0&&count(s.energy)&&s.energy<=100&&count(s.money)&&inside(s.x,s.y,s.area)&&Object.hasOwn(direction,s.face)&&Object.hasOwn(tools,s.tool)&&Object.hasOwn(crops,s.seed)&&!!s.seeds&&Object.keys(crops).every(c=>count(s.seeds[c]))&&count(s.wood)&&count(s.stone)&&typeof s.keepHarvest==="boolean"&&!!s.stock&&Object.keys(goods).every(k=>count(s.stock[k]))&&!!s.animals&&Object.entries(livestock).every(([k,d])=>Array.isArray(s.animals[k])&&s.animals[k].length<=d.capacity&&s.animals[k].every(a=>!!a&&typeof a.fed==="boolean"&&typeof a.cared==="boolean"&&count(a.pending)&&a.pending<=3))&&!!s.plots&&!!s.objects&&Object.entries(s.plots).every(([k,p])=>{const [x,y]=k.split(",").map(Number);return k===key(x,y)&&field(x,y)&&(p===null||!!p&&Object.hasOwn(crops,p.type)&&count(p.age)&&typeof p.wet==="boolean"&&(p.established===undefined||(p.type==="cafe"&&p.established===true)));})&&Object.entries(s.objects).every(([k,o])=>(map("farm").objects??[]).some(a=>key(a.x,a.y)===k&&a.type===o))&&!blocked(s,s.x,s.y);
  }
  return {W,H,saveVersion,communities,primaryCommunity,semanticEvents,openConversation,nature,producers,neighbors,projects,communityArea,routines,clockFor,world,map,dimensions,crops,tools,tick,clockLabel,periodLabel,lightAt,period,schedules,residentPositions,portals,rooms,roomBounds,isRoom:area=>map(area)?.kind==="interior",memories,preferences,storyThreshold,festivalDay,daysToFestival,yearOf,remember,canHear,hear:(s,id)=>hear(s,id,communityArea),gift:(s,id,item)=>gift(s,id,item,goods,communityArea),celebrate:(s,item)=>celebrate(s,item,communityArea),interaction,maxBuy,purchasePrice,residents,villageBuildings,villageTerrain,fairDay,week,talk,orderStatus,acceptOrder,deliverOrder,fairPrice,fairSell,livestock,goods,recipes,stations,buyAnimal,animalAction,sellGood,craft,calendar,weatherFor,weatherNames,rainy,irrigationCost,field,terrain,building,key,fresh,blocked,move,target,action,sleep,buy,sell,migrate,valid};
}
