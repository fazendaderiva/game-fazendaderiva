// Simulação agregada diária e transações de produtores. Sem timers, DOM ou Canvas.
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const own=(o,k)=>Object.hasOwn(o,k);
const dict=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
const positive=n=>integer(n)&&n>0;
const processes=p=>Array.isArray(p.process)?p.process:p.process?[p.process]:[];
export function createProducerNetwork(profiles,world,goods){
 const byId=new Map();
 for(const p of profiles){
  if(!p.id||byId.has(p.id)||world.get(p.area)?.producerId!==p.id||world.staticBlocked(p.area,p.market.x,p.market.y)||!integer(p.cash))throw Error("Produtor inválido: "+p.id);
  for(const [k,n] of Object.entries(p.capacity))if(!own(goods,k)||!integer(n)||n<1||!integer(p.initial[k])||p.initial[k]>n)throw Error("Estoque inválido: "+p.id);
  for(const table of [p.offers,p.requests])for(const [k,n] of Object.entries(table))if(!own(p.capacity,k)||!integer(n)||n<1)throw Error("Preço inválido: "+p.id);
  if(Object.keys(p.initial).length!==Object.keys(p.capacity).length)throw Error("Estoque inicial inválido: "+p.id);
  for(const [k,rate] of Object.entries(p.harvest??{}))if(!own(p.capacity,k)||!integer(rate.chuvas)||!integer(rate.seca??rate.chuvas))throw Error("Colheita inválida: "+p.id);
  for(const r of processes(p))if(!own(p.capacity,r.input)||!own(p.capacity,r.output)||r.input===r.output||!positive(r.cost)||!positive(r.qty)||r.cost>p.capacity[r.input]||r.qty>p.capacity[r.output])throw Error("Processamento inválido: "+p.id);
  for(const [k,r] of Object.entries(p.outlet??{}))if(!own(p.capacity,k)||!positive(r.qty)||!positive(r.price))throw Error("Demanda inválida: "+p.id);
  byId.set(p.id,p);
 }
 for(const p of profiles)if(p.supply){
  const q=p.supply,supplier=byId.get(q.from);
  if(!supplier||supplier===p||!own(p.capacity,q.item)||!own(supplier.capacity,q.item)||!positive(q.price)||!positive(q.daily)||!positive(q.target)||q.target>p.capacity[q.item])throw Error("Fornecimento inválido: "+p.id);
 }
 const fresh=day=>({lastDay:day,farms:Object.fromEntries(profiles.map(p=>[p.id,{cash:p.cash,stock:{...p.initial},last:{produced:0,received:0,wholesale:0}}]))});
 function valid(s){
  const n=s.producers;if(!dict(n)||n.lastDay!==s.day||!dict(n.farms)||Object.keys(n.farms).length!==profiles.length)return false;
  return profiles.every(p=>{const f=n.farms[p.id];return dict(f)&&integer(f.cash)&&dict(f.stock)&&Object.keys(f.stock).length===Object.keys(p.capacity).length&&Object.entries(p.capacity).every(([k,max])=>integer(f.stock[k])&&f.stock[k]<=max)&&dict(f.last)&&Object.keys(f.last).length===3&&["produced","received","wholesale"].every(k=>integer(f.last[k]));});
 }
 function advance(s,season){
  const n=s.producers;if(n.lastDay===s.day)return false;
  if(n.lastDay!==s.day-1)throw Error("Dia produtivo fora de sequência");
  for(const p of profiles)n.farms[p.id].last={produced:0,received:0,wholesale:0};
  // A horta colhe em lotes. Não simula cada planta ou cabeça de gado.
  for(const p of profiles){const f=n.farms[p.id];for(const [k,rate] of Object.entries(p.harvest??{})){
   const amount=Math.min(rate[season]??rate.chuvas,p.capacity[k]-f.stock[k]);f.stock[k]+=amount;f.last.produced+=amount;
  }}
  // Compra de insumo entre vizinhos com transferência real de dinheiro e estoque.
  for(const p of profiles){if(!p.supply)continue;const f=n.farms[p.id],q=p.supply,supplier=n.farms[q.from];
   const qty=Math.min(q.daily,Math.max(0,q.target-f.stock[q.item]),supplier.stock[q.item],p.capacity[q.item]-f.stock[q.item],Math.floor(f.cash/q.price));
   if(!Number.isSafeInteger(supplier.cash+qty*q.price))continue;
   supplier.stock[q.item]-=qty;f.stock[q.item]+=qty;f.cash-=qty*q.price;supplier.cash+=qty*q.price;f.last.received+=qty;
  }
  for(const p of profiles)for(const r of processes(p)){const f=n.farms[p.id];
   if(f.stock[r.input]>=r.cost&&p.capacity[r.output]-f.stock[r.output]>=r.qty){f.stock[r.input]-=r.cost;f.stock[r.output]+=r.qty;f.last.produced+=r.qty;}
  }
  // A venda representa demanda regional agregada, uma fronteira explícita da
  // economia inicial: não modifica o catálogo ilimitado legado do Seu Zé.
  for(const p of profiles){const f=n.farms[p.id];for(const [item,rate] of Object.entries(p.outlet??{})){
   const qty=Math.min(rate.qty,f.stock[item]);if(!Number.isSafeInteger(f.cash+qty*rate.price))continue;
   f.stock[item]-=qty;f.cash+=qty*rate.price;f.last.wholesale+=qty;
  }}
  n.lastDay=s.day;return true;
 }
 function atMarket(s,id){
  const p=byId.get(id);return !!p&&s.area===p.area&&Math.abs(s.x-p.market.x)+Math.abs(s.y-p.market.y)===1;
 }
 function interaction(s,x,y){
  const p=byId.get(world.get(s.area)?.producerId);
  return p&&p.market.x===x&&p.market.y===y?{kind:"producer",id:p.id,x,y,label:"Negociar · "+p.name}:null;
 }
 function quotes(s,id){
  const p=byId.get(id);if(!p||!s.producers)return [];
  const f=s.producers.farms[id];
  return [...Object.entries(p.offers).map(([item,price])=>({item,price,side:"buy",max:Math.min(f.stock[item],Math.floor(s.money/price),Number.MAX_SAFE_INTEGER-s.stock[item],Math.floor((Number.MAX_SAFE_INTEGER-f.cash)/price)),available:f.stock[item]})),
   ...Object.entries(p.requests).map(([item,price])=>({item,price,side:"sell",max:Math.min(s.stock[item],p.capacity[item]-f.stock[item],Math.floor(f.cash/price),Math.floor((Number.MAX_SAFE_INTEGER-s.money)/price)),available:p.capacity[item]-f.stock[item]}))];
 }
 function trade(s,id,side,item,qty){
  if(!atMarket(s,id))return "Aproxime-se do ponto de comércio da propriedade.";
  const p=byId.get(id),q=quotes(s,id).find(q=>q.side===side&&q.item===item);
  if(!q||!integer(qty)||qty<1||qty>q.max)return "Quantidade, estoque ou saldo indisponível.";
  const f=s.producers.farms[id],total=q.price*qty;
  if(!Number.isSafeInteger(total)||!Number.isSafeInteger(f.cash+(side==="buy"?total:-total)))return "Valor inválido.";
  const sign=side==="buy"?1:-1;
  s.money-=sign*total;f.cash+=sign*total;s.stock[item]+=sign*qty;f.stock[item]-=sign*qty;
  return (side==="buy"?"Comprou ":"Vendeu ")+qty+" × "+goods[item].name+" · R$ "+total+".";
 }
 return {profiles,fresh,valid,advance,interaction,quotes,trade,atMarket};
}
