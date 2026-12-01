// Reciprocidade e encontros agregados. Sem DOM, timers, caminhos por frame ou dinheiro criado.
const own=(o,k)=>Object.hasOwn(o,k),count=n=>Number.isSafeInteger(n)&&n>=0;
const dict=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
const exact=(o,keys)=>dict(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const positive=n=>count(n)&&n>0;
const near=(s,p)=>s.area===p.area&&Math.abs(s.x-p.x)+Math.abs(s.y-p.y)===1;
const weekday=day=>(day-1)%7+1;
export function createNeighborRelations(definitions,network,world,goods,{onEvent=()=>{}}={}){
 const profiles=new Map(network.profiles.map(p=>[p.id,p])),byId=new Map(),anchors=new Set();
 for(const d of definitions){
  const p=profiles.get(d.id),h=d.home,v=d.visit,q=d.share;
  if(!p||byId.has(d.id)||typeof d.name!=="string"||!d.name||typeof d.line!=="string"||h.area!==p.area||h.x!==p.market.x||h.y!==p.market.y||!Array.isArray(v.days)||!v.days.length||new Set(v.days).size!==v.days.length||!v.days.every(n=>positive(n)&&n<=7)||!own(p.capacity,q.item)||!count(q.reserve)||q.reserve>=p.capacity[q.item])throw Error("Relação de vizinhança inválida: "+d.id);
  for(const a of [h,v]){
   const key=a.area+":"+a.x+","+a.y;
   if(anchors.has(key)||world.staticBlocked(a.area,a.x,a.y)||world.portals.some(p=>p.area===a.area&&p.x===a.x&&p.y===a.y))throw Error("Ponto de encontro inválido: "+d.id);
   anchors.add(key);
  }
  if(d.aid){const a=d.aid,t=profiles.get(a.to);if(!t||a.to===d.id||!own(p.capacity,a.item)||!own(t.capacity,a.item)||!count(a.reserve)||a.reserve>=p.capacity[a.item]||!positive(a.target)||a.target>t.capacity[a.item])throw Error("Ajuda de vizinhança inválida: "+d.id);}
  byId.set(d.id,d);
 }
 const ids=[...byId.keys()],aidIds=definitions.filter(d=>d.aid).map(d=>d.id);
 const fresh=day=>({lastDay:day,people:Object.fromEntries(ids.map(id=>[id,{points:0,lastTalk:0,lastGift:0,lastShare:0}])),aid:Object.fromEntries(aidIds.map(id=>[id,{total:0,lastDay:0}]))});
 function valid(s){
  const n=s.neighbors,day=s.day;
  if(!exact(n,["lastDay","people","aid"])||n.lastDay!==day||!exact(n.people,ids)||!exact(n.aid,aidIds))return false;
  return ids.every(id=>{const p=n.people[id];return exact(p,["points","lastTalk","lastGift","lastShare"])&&count(p.points)&&["lastTalk","lastGift","lastShare"].every(k=>count(p[k])&&p[k]<=day);})&&aidIds.every(id=>{const a=n.aid[id];return exact(a,["total","lastDay"])&&count(a.total)&&count(a.lastDay)&&a.lastDay<=day&&(a.total===0)===(a.lastDay===0);});
 }
 function position(s,id){
  const d=byId.get(id);if(!d)return null;
  const visit=s.clock.minute>=720&&s.clock.minute<1080&&d.visit.days.includes(weekday(s.day));
  const {area,x,y}=visit?d.visit:d.home;
  return {id,name:d.name,area,x,y,visiting:visit};
 }
 const positions=s=>ids.map(id=>position(s,id)).filter(p=>p.area===s.area);
 function interaction(s,x,y){
  const p=positions(s).find(p=>p.visiting&&p.x===x&&p.y===y);
  return p?{kind:"producer",id:p.id,x,y,label:"Prosear com "+p.name}:null;
 }
 function context(s,id){
  const d=byId.get(id);if(!d)return null;
  const p=position(s,id),r=s.neighbors.people[id],f=s.producers.farms[id],profile=profiles.get(id);
  const local=near(s,p),canGift=local&&r.lastGift!==s.day;
  const gifts=Object.keys(profile.capacity).filter(item=>canGift&&s.stock[item]>0&&f.stock[item]<profile.capacity[item]);
  const canShare=local&&r.points>=3&&(!r.lastShare||s.day-r.lastShare>=7)&&f.stock[d.share.item]>d.share.reserve&&count(s.stock[d.share.item]+1);
  const shareReason=!local?"Encontre o vizinho para conversar.":r.points<3?"O vínculo ainda está começando.":r.lastShare&&s.day-r.lastShare<7?"Novo excedente possível em "+(7-(s.day-r.lastShare))+" dia(s).":f.stock[d.share.item]<=d.share.reserve?"O estoque está reservado às necessidades da propriedade.":!canShare?"Limite da despensa atingido.":"Há excedente disponível para compartilhar.";
  return {position:p,local,points:r.points,canTalk:local&&r.lastTalk!==s.day&&count(r.points+1),gifts:gifts.filter(()=>count(r.points+2)),canShare,shareReason,shareItem:d.share.item,line:d.line};
 }
 function talk(s,id){
  const c=context(s,id);if(!c?.local)return "Procure o vizinho no horário de encontro.";
  const r=s.neighbors.people[id];if(c.canTalk&&count(r.points+1)){r.points++;r.lastTalk=s.day;}
  return c.line;
 }
 function gift(s,id,item){
  const c=context(s,id);if(!c?.gifts.includes(item))return "Partilha indisponível neste encontro.";
  const r=s.neighbors.people[id];if(!count(r.points+2))return "Partilha indisponível.";
  s.stock[item]--;s.producers.farms[id].stock[item]++;r.points+=2;r.lastGift=s.day;
  onEvent(s,"neighbor.shared",id,{item,quantity:1});
  return "Compartilhou "+goods[item].name+". O vizinho agradece; não há obrigação de retorno.";
 }
 function receive(s,id){
  const c=context(s,id);if(!c?.canShare)return "Não há excedente disponível para repartir agora.";
  const item=c.shareItem;s.producers.farms[id].stock[item]--;s.stock[item]++;s.neighbors.people[id].lastShare=s.day;
  onEvent(s,"neighbor.received",id,{item,quantity:1});
  return "Recebeu "+goods[item].name+" que sobrou na propriedade. Um gesto de vizinhança!";
 }
 function advance(s){
  const n=s.neighbors;if(n.lastDay===s.day)return false;
  if(n.lastDay!==s.day-1)throw Error("Dia de vizinhança fora de sequência");
  if(weekday(s.day)===7)for(const d of definitions){
   if(!d.aid)continue;const a=d.aid,from=s.producers.farms[d.id],to=s.producers.farms[a.to],record=n.aid[d.id];
   if(from.stock[a.item]<=a.reserve||to.stock[a.item]>=a.target||!count(record.total+1))continue;
   from.stock[a.item]--;to.stock[a.item]++;record.total++;record.lastDay=s.day;
   onEvent(s,"neighbor.aid",d.id,{recipientId:a.to,item:a.item,quantity:1},{area:d.home.area,actor:"community"});
  }
  n.lastDay=s.day;return true;
 }
 return {definitions,fresh,valid,position,positions,interaction,context,talk,gift,receive,advance};
}
