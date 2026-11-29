// Fazenda Deriva v0.3 — regras independentes da interface.
export function createFarm(){
  const W=20,H=14;
  const crops={milho:{name:"Milho",price:5,sale:12,days:1,color:"#e8b94e"},feijao:{name:"Feijão",price:8,sale:20,days:2,color:"#a7c85e"},tomate:{name:"Tomate",price:12,sale:30,days:2,color:"#d95745"},abobora:{name:"Abóbora",price:25,sale:65,days:3,color:"#e98c38"},mandioca:{name:"Mandioca",price:15,sale:44,days:3,color:"#d7b78b"},cafe:{name:"Café",price:30,sale:38,days:5,regrow:3,color:"#bb473e"}};
  const tools={hoe:"Enxada",seed:"Sementes",water:"Regador",axe:"Machado",pick:"Picareta",hand:"Mãos"};
  const objects=[{x:1,y:6,type:"tree"},{x:2,y:11,type:"tree"},{x:7,y:11,type:"tree"},{x:18,y:6,type:"tree"},{x:17,y:11,type:"tree"},{x:6,y:7,type:"tree"},{x:15,y:9,type:"rock"},{x:4,y:10,type:"rock"},{x:18,y:9,type:"rock"},{x:8,y:2,type:"tree"},{x:11,y:2,type:"tree"}];
  const key=(x,y)=>`${x},${y}`;
  const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<W&&y<H;
  const field=(x,y)=>y>=7&&y<=10&&((x>=3&&x<=7)||(x>=12&&x<=16));
  const building=(x,y)=>y>=1&&y<=3&&((x>=2&&x<=5)||(x>=14&&x<=17));
  const terrain=(x,y)=>building(x,y)?"building":y===4&&x>=1&&x<=18||((x===9||x===10)&&y>=4&&y<=12)||y===6&&x>=2&&x<=17?"path":field(x,y)?"field":"grass";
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
    return {version:3,day:1,energy:100,money:20,x:4,y:5,face:"down",tool:"seed",seed:"milho",seeds:{milho:2,feijao:0,tomate:0,abobora:0,mandioca:0,cafe:0},wood:0,stone:0,plots,objects:Object.fromEntries(objects.map(o=>[key(o.x,o.y),o.type]))};
  }
  function blocked(s,x,y){return !inside(x,y)||building(x,y)||!!s.objects[key(x,y)];}
  function move(s,face){if(!direction[face])return false;s.face=face;const [dx,dy]=direction[face];if(blocked(s,s.x+dx,s.y+dy))return false;s.x+=dx;s.y+=dy;return true;}
  function target(s){const [dx,dy]=direction[s.face];return [s.x+dx,s.y+dy];}
  const spend=(s,n)=>{if(s.energy<n)return false;s.energy-=n;return true;};
  function action(s){
    const [x,y]=target(s),k=key(x,y);
    if(s.y===4&&s.face==="up"&&s.x===4)return {kind:"sleep"};
    if(s.y===4&&s.face==="up"&&s.x===15)return {kind:"shop"};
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
      const c=crops[p.type];s.money+=c.sale;
      if(c.regrow){p.age=c.days-c.regrow;p.established=true;return {message:`Colheu café por R$ ${c.sale}! O pé produzirá novamente após ${c.regrow} dias regados.`};}
      s.plots[k]=null;return {message:`Colheu e vendeu ${c.name} por R$ ${c.sale}.`};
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
    s.day++;s.energy=100;
    const tomorrow=weatherFor(s.day);
    for(const p of Object.values(s.plots))if(p)p.wet=rainy(tomorrow);
    const news=[];
    if(previous!==calendar(s.day).season)news.push(calendar(s.day).season==="seca"?"Começou o tempo da seca!":"Chegou o tempo das chuvas!");
    if(rainy(tomorrow))news.push("A chuva regou todas as plantações.");
    else if(calendar(s.day).season==="seca"&&tomorrow==="sun")news.push("Dia seco de sol: regar custa 7% de energia.");
    if(plague)news.push("Uma praga atingiu uma muda durante a noite.");
    return news.join(" ")||"Bom dia! A roça está esperando por você.";
  }
  function buy(s,item){
    const cost=item==="tonic"?15:crops[item]?.price;
    if(cost===undefined)return "Item desconhecido.";
    if(item==="tonic"&&s.energy===100)return "Sua energia já está cheia.";
    if(s.money<cost)return "Dinheiro insuficiente.";
    s.money-=cost;if(item==="tonic"){s.energy=Math.min(100,s.energy+50);return "Energia recuperada.";}
    s.seeds[item]++;s.seed=item;s.tool="seed";return `Comprou uma semente de ${crops[item].name}.`;
  }
  function sell(s,item){if(!["wood","stone"].includes(item)||s[item]<1)return "Sem material para vender.";s[item]--;s.money+=item==="wood"?3:4;return "Material vendido.";}
  function migrate(old){
    const s=fresh();if(!old||typeof old!=="object")return s;
    if(old.version===2){
      const converted={...old,version:3,seeds:{...old.seeds,cafe:0}};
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
    return !!s&&s.version===3&&count(s.day)&&s.day>0&&count(s.energy)&&s.energy<=100&&count(s.money)&&inside(s.x,s.y)&&Object.hasOwn(direction,s.face)&&Object.hasOwn(tools,s.tool)&&Object.hasOwn(crops,s.seed)&&!!s.seeds&&Object.keys(crops).every(c=>count(s.seeds[c]))&&count(s.wood)&&count(s.stone)&&!!s.plots&&!!s.objects&&Object.entries(s.plots).every(([k,p])=>{const [x,y]=k.split(",").map(Number);return field(x,y)&&(p===null||!!p&&Object.hasOwn(crops,p.type)&&count(p.age)&&typeof p.wet==="boolean"&&(p.established===undefined||(p.type==="cafe"&&p.established===true)));})&&Object.entries(s.objects).every(([k,o])=>objects.some(a=>key(a.x,a.y)===k&&a.type===o))&&!blocked(s,s.x,s.y);
  }
  return {W,H,crops,tools,calendar,weatherFor,weatherNames,rainy,irrigationCost,field,terrain,building,key,fresh,blocked,move,target,action,sleep,buy,sell,migrate,valid};
}
