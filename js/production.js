import { roomFor, remainingCapacity } from "./quantities.js?v=0.8.0-beta.1";
// Catálogo, economia e produção animal: regras de domínio sem interface.
export const crops={milho:{name:"Milho",price:5,sale:12,days:1,color:"#e8b94e"},feijao:{name:"Feijão",price:8,sale:20,days:2,color:"#a7c85e"},tomate:{name:"Tomate",price:12,sale:30,days:2,color:"#d95745"},abobora:{name:"Abóbora",price:25,sale:65,days:3,color:"#e98c38"},mandioca:{name:"Mandioca",price:15,sale:44,days:3,color:"#d7b78b"},cafe:{name:"Café",price:30,sale:38,days:5,regrow:3,color:"#bb473e"}};
export const livestock={hen:{name:"Galinha",plural:"Galinhas",price:35,feed:"racao",product:"ovo",capacity:6},cow:{name:"Vaca",plural:"Vacas",price:120,feed:"capim",product:"leite",capacity:3}};
export const goods={...Object.fromEntries(Object.entries(crops).map(([k,c])=>[k,{name:c.name,sale:c.sale}])),racao:{name:"Ração de galinha",price:3},capim:{name:"Capim",price:5},acucar:{name:"Açúcar",price:6},ovo:{name:"Ovo",sale:8},leite:{name:"Leite",sale:16},fuba:{name:"Fubá",sale:30},queijo:{name:"Queijo minas",sale:48},doce:{name:"Doce de leite",sale:60},broa:{name:"Broa de fubá",sale:62}};
export const recipes={fuba:{ingredients:{milho:2},energy:5},queijo:{ingredients:{leite:2},energy:8},doce:{ingredients:{leite:2,acucar:1},energy:8},broa:{ingredients:{fuba:1,ovo:1,leite:1},energy:10}};
export const spend=(s,n)=>{if(s.energy<n)return false;s.energy-=n;return true;};
export function createProduction(fairDay,communityArea="village",catalog=goods){
  const quantityOk=n=>Number.isSafeInteger(n)&&n>0;
  function purchasePrice(item){return item==="tonic"?15:Object.hasOwn(crops,item)?crops[item].price:Object.hasOwn(catalog,item)?catalog[item].price:undefined;}
  function maxBuy(s,item){
    const cost=purchasePrice(item);if(cost===undefined)return 0;
    if(item==="tonic")return Math.min(s.energy<100?1:0,Math.floor(s.money/cost));
    const inventory=Object.hasOwn(crops,item)?s.seeds:s.stock;
    return Math.min(Math.floor(s.money/cost),remainingCapacity(inventory[item]));
  }
  function buy(s,item,qty=1){
    const cost=purchasePrice(item);
    if(cost===undefined)return "Item desconhecido.";
    if(item==="tonic"&&s.energy===100)return "Sua energia já está cheia.";
    if(!quantityOk(qty)||item==="tonic"&&qty!==1)return "Quantidade inválida.";
    const total=cost*qty;
    if(!Number.isSafeInteger(total)||s.money<total)return "Dinheiro insuficiente.";
    if(qty>maxBuy(s,item))return "Limite de quantidade atingido.";
    s.money-=total;if(item==="tonic"){s.energy=Math.min(100,s.energy+50);return "Energia recuperada.";}
    if(!Object.hasOwn(crops,item)){s.stock[item]+=qty;return `Comprou ${qty} × ${catalog[item].name}.`;}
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
      if(s.stock[item]<1)return `Falta ${catalog[item].name} na despensa.`;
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
      if(!roomFor(s.stock[d.product],a.pending))return "Limite da despensa atingido.";
      if(!spend(s,2))return "Energia insuficiente.";
      const n=a.pending;s.stock[d.product]+=n;a.pending=0;return `Coletou ${n} × ${catalog[d.product].name}!`;
    }
    return "Ação desconhecida.";
  }
  function sellGood(s,item,qty=1){
    if(!Object.hasOwn(catalog,item))return "Produto desconhecido.";
    return sellFrom(s,s.stock,item,qty,catalog[item].sale,catalog[item].name);
  }
  function craft(s,item){
    if(!Object.hasOwn(recipes,item))return "Receita desconhecida.";
    const recipe=recipes[item];
    if(!Object.entries(recipe.ingredients).every(([k,n])=>s.stock[k]>=n))return "Faltam ingredientes.";
    if(!roomFor(s.stock[item],1))return "Limite da despensa atingido.";
    if(!spend(s,recipe.energy))return "Energia insuficiente.";
    for(const [k,n] of Object.entries(recipe.ingredients))s.stock[k]-=n;
    s.stock[item]++;return `Preparou ${catalog[item].name}!`;
  }
  function fairPrice(item){return Object.hasOwn(catalog,item)&&catalog[item].sale!==undefined?Math.ceil(catalog[item].sale*1.25):null;}
  function fairSell(s,item,qty=1){
    const price=fairPrice(item);
    if(s.area!==communityArea||!fairDay(s.day))return "A feira está fechada.";
    if(price===null)return "Nada para vender.";
    return sellFrom(s,s.stock,item,qty,price,catalog[item].name+" na feira");
  }
  function animalNight(s){
    let produced=0,missed=0;
    for(const group of Object.values(s.animals))for(const a of group){
      if(a.fed&&a.cared){if(a.pending<3){a.pending++;produced++;}}
      else missed++;
      a.fed=false;a.cared=false;
    }
    return {produced,missed};
  }
  return {purchasePrice,maxBuy,buy,sell,buyAnimal,animalAction,sellGood,craft,fairPrice,fairSell,animalNight};
}
