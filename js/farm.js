import { rooms, roomBounds, isRoom, roomBlocked, roomPortals, freshStory, validStory, memories, preferences, storyThreshold, festivalDay, daysToFestival, yearOf, remember, canHear, hear, gift, celebrate } from "./story.js?v=0.6.0";
// Fazenda Deriva v0.6 — regras independentes da interface.
export function createFarm(){
  const W=20,H=19;
  const crops={milho:{name:"Milho",price:5,sale:12,days:1,color:"#e8b94e"},feijao:{name:"Feijão",price:8,sale:20,days:2,color:"#a7c85e"},tomate:{name:"Tomate",price:12,sale:30,days:2,color:"#d95745"},abobora:{name:"Abóbora",price:25,sale:65,days:3,color:"#e98c38"},mandioca:{name:"Mandioca",price:15,sale:44,days:3,color:"#d7b78b"},cafe:{name:"Café",price:30,sale:38,days:5,regrow:3,color:"#bb473e"}};
  const livestock={hen:{name:"Galinha",plural:"Galinhas",price:35,feed:"racao",product:"ovo",capacity:6},cow:{name:"Vaca",plural:"Vacas",price:120,feed:"capim",product:"leite",capacity:3}};
  const goods={...Object.fromEntries(Object.entries(crops).map(([k,c])=>[k,{name:c.name,sale:c.sale}])),racao:{name:"Ração de galinha",price:3},capim:{name:"Capim",price:5},acucar:{name:"Açúcar",price:6},ovo:{name:"Ovo",sale:8},leite:{name:"Leite",sale:16},fuba:{name:"Fubá",sale:30},queijo:{name:"Queijo minas",sale:48},doce:{name:"Doce de leite",sale:60},broa:{name:"Broa de fubá",sale:62}};
  const recipes={fuba:{ingredients:{milho:2},energy:5},queijo:{ingredients:{leite:2},energy:8},doce:{ingredients:{leite:2,acucar:1},energy:8},broa:{ingredients:{fuba:1,ovo:1,leite:1},energy:10}};
  const residents={
    ze:{name:"Seu Zé",role:"Comerciante",x:12,y:6,color:"#b97548",lines:["Bão demais ver ocê por aqui! A venda agora fica na vila.","Quem planta com paciência colhe boas histórias.","Se precisar de sementes, minha venda está logo ali."],order:{item:"milho",qty:2,reward:32}},
    ana:{name:"Dona Ana",role:"Quitandeira",x:4,y:9,color:"#a95860",lines:["Entra, menino! Hoje a conversa é por conta da casa.","Broa quentinha combina com uma prosa sem pressa.","Receita boa a gente aprende com quem veio antes."],order:{item:"ovo",qty:2,reward:24}},
    chico:{name:"Chico",role:"Lavrador",x:15,y:12,color:"#647d92",lines:["A terra ensina a gente a esperar.","Na seca é bom guardar água e poupar o braço.","Um cafezinho e uma sombra: não precisa de mais nada."],order:{item:"cafe",qty:1,reward:50}},
    rosa:{name:"Rosa",role:"Queijeira",x:5,y:12,color:"#8077a0",lines:["Queijo bom começa com cuidado no curral.","A feira é um encontro de sabores e de vizinhos.","Quando fizer queijo, lembra de mim!"],order:{item:"queijo",qty:1,reward:65}}
  };
  const villageBuildings=[{x:2,y:1,w:4,h:3,type:"home"},{x:8,y:1,w:4,h:4,type:"church"},{x:14,y:1,w:4,h:3,type:"shop"},{x:1,y:14,w:4,h:3,type:"home"},{x:14,y:14,w:4,h:3,type:"home"}];
  const villageBlocked=(x,y)=>villageBuildings.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||Object.values(residents).some(p=>p.x===x&&p.y===y)||(x===9&&y===9)||(x===10&&y===9)||(x===9&&y===10)||(x===10&&y===10)||(x>=7&&x<=12&&y===13);
  const villageTerrain=(x,y)=>villageBlocked(x,y)?"grass":(x>=6&&x<=13&&y>=6&&y<=11)||y===8||y===5||y===12||y===14||x===6||x===13||x===15&&y>=4&&y<=8?"stonepath":"grass";
  const fairDay=day=>day%7===0;
  const week=day=>Math.floor((day-1)/7);
  const friendship=()=>Object.fromEntries(Object.keys(residents).map(k=>[k,{points:0,lastTalk:0,accepted:false,completedWeek:-1}]));
  const stations={hen:{x:2,y:14,door:4,name:"Galinheiro"},kitchen:{x:8,y:14,door:10,name:"Cozinha"},cow:{x:14,y:14,door:16,name:"Curral"}};
  const tools={hoe:"Enxada",seed:"Sementes",water:"Regador",axe:"Machado",pick:"Picareta",hand:"Mãos"};
  const objects=[{x:1,y:6,type:"tree"},{x:2,y:11,type:"tree"},{x:7,y:11,type:"tree"},{x:18,y:6,type:"tree"},{x:17,y:11,type:"tree"},{x:6,y:7,type:"tree"},{x:15,y:9,type:"rock"},{x:4,y:10,type:"rock"},{x:18,y:9,type:"rock"},{x:8,y:2,type:"tree"},{x:11,y:2,type:"tree"}];
  const key=(x,y)=>`${x},${y}`;
  const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<W&&y<H;
  const field=(x,y)=>y>=7&&y<=10&&((x>=3&&x<=7)||(x>=12&&x<=16));
  const building=(x,y)=>(y>=1&&y<=3&&(x>=2&&x<=5))||Object.values(stations).some(b=>x>=b.x&&x<b.x+4&&y>=b.y&&y<b.y+3);
  const terrain=(x,y)=>building(x,y)?"building":y===4&&x>=1&&x<=18||((x===9||x===10)&&y>=4&&y<=13)||y===6&&x>=2&&x<=17||y===13&&x>=1&&x<=18||y===17&&x>=1&&x<=18||(x===6||x===12)&&y>=13&&y<=17?"path":field(x,y)?"field":"grass";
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
  const rainy=w=>w==="rain"||w==="storm";
  const irrigationCost=s=>calendar(s.day).season==="seca"&&weatherFor(s.day)==="sun"?7:5;
  function fresh(){
    const plots={}; for(let y=7;y<=9;y++)for(const x of [3,4,5,12,13,14])plots[key(x,y)]=null;
    return {version:6,area:"farm",friends:friendship(),story:freshStory(residents),stock:Object.fromEntries(Object.keys(goods).map(k=>[k,0])),animals:{hen:[],cow:[]},keepHarvest:true,day:1,energy:100,money:20,x:4,y:5,face:"down",tool:"seed",seed:"milho",seeds:{milho:2,feijao:0,tomate:0,abobora:0,mandioca:0,cafe:0},wood:0,stone:0,plots,objects:Object.fromEntries(objects.map(o=>[key(o.x,o.y),o.type]))};
  }
  function blocked(s,x,y){return !inside(x,y)||(isRoom(s.area)?roomBlocked(s.area,x,y):s.area==="village"?villageBlocked(x,y):building(x,y)||!!s.objects[key(x,y)]);}
  const portals=[
    {area:"farm",x:19,y:4,face:"right",label:"Ir à vila",destination:{area:"village",x:0,y:8}},
    {area:"village",x:0,y:8,face:"left",label:"Voltar ao sítio",destination:{area:"farm",x:19,y:4}},...roomPortals()
  ];
  function portalAt(s,face=s.face){return portals.find(p=>p.area===s.area&&p.x===s.x&&p.y===s.y&&p.face===face);}
  function move(s,face){
    if(!Object.hasOwn(direction,face))return false;s.face=face;
    const portal=portalAt(s,face);if(portal&&!portal.actionOnly){Object.assign(s,portal.destination);return true;}
    const [dx,dy]=direction[face];if(blocked(s,s.x+dx,s.y+dy))return false;s.x+=dx;s.y+=dy;return true;
  }
  function target(s){const [dx,dy]=direction[s.face];return [s.x+dx,s.y+dy];}
  const spend=(s,n)=>{if(s.energy<n)return false;s.energy-=n;return true;};
  // Descritor sem efeitos colaterais: usado pelo HUD e pela ação real.
  function interaction(s){
    const [x,y]=target(s),k=key(x,y);
    const result=(kind,label,extra={})=>({kind,label,x,y,...extra});
    const portal=portalAt(s);if(portal)return result("travel",portal.label,{direction:portal.face,x:portal.x,y:portal.y});
    if(isRoom(s.area)){
      const f=rooms[s.area].fixtures.find(f=>f.x===x&&f.y===y);
      return f?result(f.kind,f.label,{id:f.id,message:f.message}):null;
    }
    if(s.area==="village"){
      if(festivalDay(s.day)&&x>=9&&x<=10&&y>=9&&y<=10)return result("festival","Festa de São João");
      const npc=Object.entries(residents).find(([,p])=>p.x===x&&p.y===y);
      if(npc)return result("npc","Conversar com "+npc[1].name,{id:npc[0]});
      if(y===13&&x>=7&&x<=12)return result(fairDay(s.day)?"fair":"info",fairDay(s.day)?"Vender na feira":"Feira fechada",{message:"A feira acontece nos dias 7, 14, 21 e 28 do ano."});
      if(y>=1&&y<=4&&x>=8&&x<=11)return result("info","Igreja da comunidade",{message:"Igreja da comunidade. Um lugar de encontro e memória."});
      return null;
    }

    for(const [kind,b] of Object.entries(stations))if(s.x===b.door&&s.y===b.y+3&&s.face==="up")return result(kind,b.name);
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
    if(i?.kind==="info")return {message:i.message};
    if(i&&i.kind!=="work")return i;
    if(isRoom(s.area))return {message:"Explore o interior e interaja com os móveis."};
    if(s.area==="village"){
      return {message:"Explore a praça, converse com os moradores ou visite a venda."};
    }
    if(!inside(x,y)||building(x,y))return {message:"Não há como interagir aqui."};
    const o=s.objects[k],p=s.plots[k],has=Object.hasOwn(s.plots,k);
    if(o){
      const right=o==="tree"?"axe":"pick";
      if(s.tool!==right)return {message:o==="tree"?"Use o machado para cortar esta árvore.":"Use a picareta para retirar a pedra."};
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
    let produced=0,missed=0;
    for(const group of Object.values(s.animals))for(const a of group){
      if(a.fed&&a.cared){if(a.pending<3){a.pending++;produced++;}}
      else missed++;
      a.fed=false;a.cared=false;
    }
    s.day++;s.energy=100;
    const tomorrow=weatherFor(s.day);
    for(const p of Object.values(s.plots))if(p)p.wet=rainy(tomorrow);
    const news=[];
    if(previous!==calendar(s.day).season)news.push(calendar(s.day).season==="seca"?"Começou o tempo da seca!":"Chegou o tempo das chuvas!");
    if(rainy(tomorrow))news.push("A chuva regou todas as plantações.");
    else if(calendar(s.day).season==="seca"&&tomorrow==="sun")news.push("Dia seco de sol: regar custa 7% de energia.");
    if(produced)news.push(`${produced} produto(s) dos animais aguardam coleta.`);
    if(missed)news.push(`${missed} animal(is) sem alimentação ou cuidado não produziram.`);
    if(plague)news.push("Uma praga atingiu uma muda durante a noite.");
    return news.join(" ")||"Bom dia! A roça está esperando por você.";
  }
  const quantityOk=n=>Number.isSafeInteger(n)&&n>0;
  function purchasePrice(item){return item==="tonic"?15:Object.hasOwn(crops,item)?crops[item].price:Object.hasOwn(goods,item)?goods[item].price:undefined;}
  function maxBuy(s,item){const cost=purchasePrice(item);return cost===undefined?0:item==="tonic"?Math.min(s.energy<100?1:0,Math.floor(s.money/cost)):Math.floor(s.money/cost);}
  function buy(s,item,qty=1){
    const cost=purchasePrice(item);
    if(cost===undefined)return "Item desconhecido.";
    if(item==="tonic"&&s.energy===100)return "Sua energia já está cheia.";
    if(!quantityOk(qty)||item==="tonic"&&qty!==1)return "Quantidade inválida.";
    const total=cost*qty;
    if(!Number.isSafeInteger(total)||s.money<total)return "Dinheiro insuficiente.";
    s.money-=total;if(item==="tonic"){s.energy=Math.min(100,s.energy+50);return "Energia recuperada.";}
    if(!Object.hasOwn(crops,item)){s.stock[item]+=qty;return `Comprou ${qty} × ${goods[item].name}.`;}
    s.seeds[item]+=qty;s.seed=item;s.tool="seed";return `Comprou ${qty} × ${crops[item].name}.`;
  }
  function sellFrom(s,inventory,item,qty,price,label){
    if(!quantityOk(qty))return "Quantidade inválida.";
    if(!Number.isSafeInteger(price)||price<=0||!Object.hasOwn(inventory,item)||inventory[item]<qty)return "Quantidade indisponível.";
    const total=price*qty;if(!Number.isSafeInteger(total)||!Number.isSafeInteger(s.money+total))return "Valor inválido.";
    inventory[item]-=qty;s.money+=total;return `Vendeu ${qty} × ${label} por R$ ${total}.`;
  }
  function sell(s,item,qty=1){if(!["wood","stone"].includes(item))return "Material desconhecido.";return sellFrom(s,s,item,qty,item==="wood"?3:4,item==="wood"?"Madeira":"Pedra");}
  function buyAnimal(s,type){
    if(!Object.hasOwn(livestock,type))return "Animal desconhecido.";
    const d=livestock[type],group=s.animals[type];
    if(group.length>=d.capacity)return "Instalação cheia.";
    if(s.money<d.price)return "Dinheiro insuficiente.";
    s.money-=d.price;group.push({fed:false,cared:false,pending:0});return `Comprou ${d.name}! Alimente e cuide hoje.`;
  }
  function animalAction(s,type,index,operation,food){
    if(!Object.hasOwn(livestock,type)||!Number.isInteger(index))return "Animal desconhecido.";
    const d=livestock[type],a=s.animals[type][index];if(!a)return "Animal desconhecido.";
    if(operation==="feed"){
      if(a.fed)return "Já recebeu alimento hoje.";
      const item=food??d.feed;
      if(item!==d.feed&&!(type==="hen"&&item==="milho"))return "Alimento inadequado.";
      if(s.stock[item]<1)return `Falta ${goods[item].name} na despensa.`;
      if(!spend(s,2))return "Energia insuficiente.";
      s.stock[item]--;a.fed=true;return "Animal alimentado!";
    }
    if(operation==="care"){
      if(a.cared)return "Já recebeu cuidado hoje.";
      if(!spend(s,3))return "Energia insuficiente.";
      a.cared=true;return "Animal cuidado com carinho!";
    }
    if(operation==="collect"){
      if(!a.pending)return "Nada para coletar ainda.";
      if(!spend(s,2))return "Energia insuficiente.";
      const n=a.pending;s.stock[d.product]+=n;a.pending=0;return `Coletou ${n} × ${goods[d.product].name}!`;
    }
    return "Ação desconhecida.";
  }
  function sellGood(s,item,qty=1){
    if(!Object.hasOwn(goods,item))return "Produto desconhecido.";
    return sellFrom(s,s.stock,item,qty,goods[item].sale,goods[item].name);
  }
  function craft(s,item){
    if(!Object.hasOwn(recipes,item))return "Receita desconhecida.";
    const recipe=recipes[item];
    if(!Object.entries(recipe.ingredients).every(([k,n])=>s.stock[k]>=n))return "Faltam ingredientes.";
    if(!spend(s,recipe.energy))return "Energia insuficiente.";
    for(const [k,n] of Object.entries(recipe.ingredients))s.stock[k]-=n;
    s.stock[item]++;return `Preparou ${goods[item].name}!`;
  }
  function talk(s,id){
    if(s.area!=="village"||!Object.hasOwn(residents,id))return "Morador desconhecido.";
    const f=s.friends[id],p=residents[id];
    if(f.lastTalk!==s.day){f.lastTalk=s.day;f.points++;}
    return p.lines[(s.day-1)%p.lines.length];
  }
  function orderStatus(s,id){
    const f=s.friends[id];
    return f.accepted?"accepted":f.completedWeek===week(s.day)?"done":"available";
  }
  function acceptOrder(s,id){
    if(s.area!=="village"||!Object.hasOwn(residents,id)||orderStatus(s,id)!=="available")return "Encomenda indisponível.";
    s.friends[id].accepted=true;return "Encomenda anotada! Entregue quando puder.";
  }
  function deliverOrder(s,id){
    if(s.area!=="village"||!Object.hasOwn(residents,id)||orderStatus(s,id)!=="accepted")return "Aceite a encomenda primeiro.";
    const o=residents[id].order,f=s.friends[id];
    if(s.stock[o.item]<o.qty)return "Ainda faltam produtos.";
    s.stock[o.item]-=o.qty;s.money+=o.reward;f.points+=2;f.accepted=false;f.completedWeek=week(s.day);
    return `Encomenda entregue! R$ ${o.reward} e +2 amizade.`;
  }
  function fairPrice(item){return Object.hasOwn(goods,item)&&goods[item].sale!==undefined?Math.ceil(goods[item].sale*1.25):null;}
  function fairSell(s,item,qty=1){
    const price=fairPrice(item);
    if(s.area!=="village"||!fairDay(s.day))return "A feira está fechada.";
    if(price===null)return "Nada para vender.";
    return sellFrom(s,s.stock,item,qty,price,goods[item].name+" na feira");
  }
  function migrate(old){
    const s=fresh();if(!old||typeof old!=="object")return s;
    if(old.version===5){const converted={...old,version:6,story:freshStory(residents)};return valid(converted)?converted:s;}
    if([2,3,4].includes(old.version)){
      const converted={...old,version:6,area:"farm",friends:s.friends,story:s.story,seeds:{...s.seeds,...old.seeds},stock:old.version===4?old.stock:s.stock,animals:old.version===4?old.animals:s.animals,keepHarvest:true};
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
    const count=n=>Number.isInteger(n)&&n>=0;
    return !!s&&s.version===6&&(["farm","village"].includes(s.area)||isRoom(s.area))&&validStory(s,residents)&&!!s.friends&&Object.keys(residents).every(k=>{const f=s.friends[k];return !!f&&count(f.points)&&count(f.lastTalk)&&f.lastTalk<=s.day&&typeof f.accepted==="boolean"&&Number.isInteger(f.completedWeek)&&f.completedWeek>=-1&&f.completedWeek<=week(s.day);})&&count(s.day)&&s.day>0&&count(s.energy)&&s.energy<=100&&count(s.money)&&inside(s.x,s.y)&&Object.hasOwn(direction,s.face)&&Object.hasOwn(tools,s.tool)&&Object.hasOwn(crops,s.seed)&&!!s.seeds&&Object.keys(crops).every(c=>count(s.seeds[c]))&&count(s.wood)&&count(s.stone)&&typeof s.keepHarvest==="boolean"&&!!s.stock&&Object.keys(goods).every(k=>count(s.stock[k]))&&!!s.animals&&Object.entries(livestock).every(([k,d])=>Array.isArray(s.animals[k])&&s.animals[k].length<=d.capacity&&s.animals[k].every(a=>!!a&&typeof a.fed==="boolean"&&typeof a.cared==="boolean"&&count(a.pending)&&a.pending<=3))&&!!s.plots&&!!s.objects&&Object.entries(s.plots).every(([k,p])=>{const [x,y]=k.split(",").map(Number);return field(x,y)&&(p===null||!!p&&Object.hasOwn(crops,p.type)&&count(p.age)&&typeof p.wet==="boolean"&&(p.established===undefined||(p.type==="cafe"&&p.established===true)));})&&Object.entries(s.objects).every(([k,o])=>objects.some(a=>key(a.x,a.y)===k&&a.type===o))&&!blocked(s,s.x,s.y);
  }
  return {W,H,crops,tools,portals,rooms,roomBounds,isRoom,memories,preferences,storyThreshold,festivalDay,daysToFestival,yearOf,remember,canHear,hear,gift:(s,id,item)=>gift(s,id,item,goods),celebrate,interaction,maxBuy,purchasePrice,residents,villageBuildings,villageTerrain,fairDay,week,talk,orderStatus,acceptOrder,deliverOrder,fairPrice,fairSell,livestock,goods,recipes,stations,buyAnimal,animalAction,sellGood,craft,calendar,weatherFor,weatherNames,rainy,irrigationCost,field,terrain,building,key,fresh,blocked,move,target,action,sleep,buy,sell,migrate,valid};
}
