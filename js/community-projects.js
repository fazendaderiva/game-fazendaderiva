// Domínio reutilizável de mutirões: contribuição real do jogador, aportes
// comunitários de origem explícita, progressão diária e apresentação derivada.
const resources=Object.freeze({
 wood:{label:"Madeira",unit:1,source:"wood",cost:1},
 stone:{label:"Pedra",unit:1,source:"stone",cost:1},
 money:{label:"Recursos financeiros (R$)",unit:5,source:"money",cost:5},
 labor:{label:"Trabalho",unit:1,source:"energy",cost:10}
});
const keys=Object.keys(resources),own=(o,k)=>Object.hasOwn(o,k),count=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>count(n)&&n>0;
const dict=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
const exact=(o,ks)=>dict(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k));
const zeros=()=>Object.fromEntries(keys.map(k=>[k,0]));
const near=(s,d)=>s.area===d.area&&Math.abs(s.x-d.site.x)+Math.abs(s.y-d.site.y)===1;
const sum=(record,k)=>record.player[k]+Object.values(record.community).reduce((n,a)=>n+a[k],0);
const full=(phase,record)=>keys.every(k=>sum(record,k)===phase.goals[k]);
const activeIndex=p=>p.phases.findIndex(r=>r.completedDay===0);
export function createCommunityProjects(definitions,world,{onEvent=()=>{}}={}){
 const byId=new Map(),buildingIds=new Set(),sites=new Set(),byArea=new Map();
 for(const d of definitions){
  const b=world.get(d.area)?.buildings?.find(b=>b.id===d.buildingId),siteKey=d.area+":"+d.site.x+","+d.site.y,buildingKey=d.area+":"+d.buildingId;
  if(!d.id||byId.has(d.id)||!d.name||!b||buildingIds.has(buildingKey)||sites.has(siteKey)||!world.inside(d.area,d.site.x,d.site.y)||d.site.x<b.x||d.site.x>=b.x+b.w||d.site.y<b.y||d.site.y>=b.y+b.h||!world.staticBlocked(d.area,d.site.x,d.site.y)||world.staticBlocked(d.area,d.meeting.x,d.meeting.y)||!near({...d.meeting,area:d.area},d))throw Error("Local de mutirão inválido: "+d.id);
  if(!Array.isArray(d.contributors)||!d.contributors.length||new Set(d.contributors.map(a=>a.id)).size!==d.contributors.length||!d.contributors.every(a=>a.id&&a.name&&dict(a.daily)&&Object.keys(a.daily).length&&Object.entries(a.daily).every(([k,n])=>own(resources,k)&&positive(n))))throw Error("Participantes inválidos: "+d.id);
  if(!Array.isArray(d.phases)||!d.phases.length||new Set(d.phases.map(p=>p.id)).size!==d.phases.length||!d.phases.every(p=>p.id&&p.name&&["closed","repair"].includes(p.condition)&&positive(p.minimumDays)&&exact(p.goals,keys)&&keys.every(k=>positive(p.goals[k])&&p.goals[k]%resources[k].unit===0&&d.contributors.some(a=>positive(a.daily[k])))))throw Error("Etapas inválidas: "+d.id);
  byId.set(d.id,d);buildingIds.add(buildingKey);sites.add(siteKey);
  if(!byArea.has(d.area))byArea.set(d.area,new Map());byArea.get(d.area).set(d.buildingId,d);
 }
 const ids=[...byId.keys()];
 const fresh=day=>({lastDay:day,projects:Object.fromEntries(definitions.map(d=>[d.id,{startedDay:day,lastWorkDay:0,phases:d.phases.map(()=>({player:zeros(),community:Object.fromEntries(d.contributors.map(a=>[a.id,zeros()])),completedDay:0}))}]))});
 function valid(s){
  const n=s.communityProjects;
  if(!exact(n,["lastDay","projects"])||n.lastDay!==s.day||!exact(n.projects,ids))return false;
  return definitions.every(d=>{
   const p=n.projects[d.id];
   if(!exact(p,["startedDay","lastWorkDay","phases"])||!positive(p.startedDay)||p.startedDay>s.day||!count(p.lastWorkDay)||p.lastWorkDay>s.day||(p.lastWorkDay!==0&&p.lastWorkDay<p.startedDay)||!Array.isArray(p.phases)||p.phases.length!==d.phases.length)return false;
   let start=p.startedDay,unfinished=false;
   for(let i=0;i<p.phases.length;i++){
    const r=p.phases[i],phase=d.phases[i];
    if(!exact(r,["player","community","completedDay"])||!exact(r.player,keys)||!exact(r.community,d.contributors.map(a=>a.id))||!count(r.completedDay)||r.completedDay>s.day)return false;
    if(!keys.every(k=>count(r.player[k])&&r.player[k]%resources[k].unit===0))return false;
    for(const a of d.contributors){const amounts=r.community[a.id];if(!exact(amounts,keys)||!keys.every(k=>count(amounts[k])&&(a.daily[k]||amounts[k]===0)))return false;}
    if(!keys.every(k=>count(sum(r,k))&&sum(r,k)<=phase.goals[k]))return false;
    if(unfinished&&(r.completedDay||keys.some(k=>sum(r,k)!==0)))return false;
    if(r.completedDay){if(r.completedDay-start<phase.minimumDays||!full(phase,r))return false;start=r.completedDay;}
    else unfinished=true;
   }
   return p.lastWorkDay===0||p.phases.some(r=>r.player.labor>0);
  });
 }
 function status(s,id){
  const d=byId.get(id);if(!d)return null;
  const p=s.communityProjects.projects[id],index=activeIndex(p),complete=index===-1;
  const rows=d.phases.map((phase,i)=>{
   const r=p.phases[i];return {id:phase.id,name:phase.name,completedDay:r.completedDay,resources:keys.map(k=>({id:k,label:resources[k].label,goal:phase.goals[k],total:sum(r,k),player:r.player[k],community:sum(r,k)-r.player[k]}))};
  });
  const participants=d.contributors.map(a=>({id:a.id,name:a.name,resources:keys.map(k=>({id:k,label:resources[k].label,total:p.phases.reduce((n,r)=>n+r.community[a.id][k],0)})).filter(r=>r.total>0)}));
  const local=near(s,d),phase=complete?null:d.phases[index],r=complete?null:p.phases[index];
  const actions=complete?[]:keys.map(k=>{
   const spec=resources[k],remaining=phase.goals[k]-sum(r,k),have=s[spec.source];
   const reason=!local?"Visite o mural.":remaining<spec.unit?"Meta atendida.":k==="labor"&&p.lastWorkDay===s.day?"Trabalho de hoje registrado.":!count(have)||have<spec.cost?"Recurso insuficiente.":"";
   return {id:k,label:spec.label,amount:spec.unit,cost:spec.cost,have,remaining,available:!reason,reason};
  });
  const elapsed=complete?0:s.day-(index===0?p.startedDay:p.phases[index-1].completedDay);
  const awaitingDay=!complete&&full(phase,r);
  const minimumRemaining=complete?0:Math.max(0,phase.minimumDays-elapsed);
  return {id,name:d.name,area:d.area,local,complete,index,condition:complete?"restored":phase.condition,phase:complete?"Restaurado":phase.name,description:complete?d.restored:d.intro,rows,participants,actions,awaitingDay,minimumRemaining,completedDay:complete?p.phases.at(-1).completedDay:0};
 }
 function interaction(s,x,y){
  const d=[...(byArea.get(s.area)?.values()??[])].find(d=>d.site.x===x&&d.site.y===y);
  return d?{kind:"project",id:d.id,x,y,label:activeIndex(s.communityProjects.projects[d.id])===-1?"Mural · "+d.name:"Mutirão · "+d.name}:null;
 }
 function contribute(s,id,k){
  const d=byId.get(id);if(!d||!own(resources,k)||!near(s,d))return "Aproxime-se do mural do mutirão.";
  const p=s.communityProjects.projects[id],index=activeIndex(p);if(index<0)return "O mutirão já foi concluído.";
  const spec=resources[k],r=p.phases[index],phase=d.phases[index];
  if(phase.goals[k]-sum(r,k)<spec.unit||!count(s[spec.source])||s[spec.source]<spec.cost||k==="labor"&&p.lastWorkDay===s.day)return "Contribuição indisponível: confira os recursos e o trabalho de hoje.";
  s[spec.source]-=spec.cost;r.player[k]+=spec.unit;if(k==="labor")p.lastWorkDay=s.day;
  onEvent(s,"project.contributed",id,{phaseId:phase.id,resource:k,quantity:spec.unit});
  return k==="labor"?"Você dedicou um pouco do seu trabalho ao mutirão.":"Contribuição registrada. Cada ajuda faz parte da obra coletiva.";
 }
 function advance(s){
  const n=s.communityProjects;if(n.lastDay===s.day)return [];
  if(n.lastDay!==s.day-1)throw Error("Dia de mutirão fora de sequência");
  const news=[];
  for(const d of definitions){
   const p=n.projects[d.id],index=activeIndex(p);if(index<0)continue;
   const phase=d.phases[index],r=p.phases[index];
   // Dotações de famílias fora do inventário simulado: não debitam nem
   // creditam o caixa/estoque do jogador ou dos produtores.
   for(const a of d.contributors)for(const [k,rate] of Object.entries(a.daily)){
    const qty=Math.min(rate,phase.goals[k]-sum(r,k));r.community[a.id][k]+=qty;
   }
   const start=index===0?p.startedDay:p.phases[index-1].completedDay;
   if(full(phase,r)&&s.day-start>=phase.minimumDays){r.completedDay=s.day;onEvent(s,"project.phase-completed",d.id,{phaseId:phase.id},{area:d.area,actor:"community"});news.push(index===d.phases.length-1?d.name+": obra concluída por muitas mãos!":d.name+": "+phase.name+" concluída. Começa a próxima etapa.");}
  }
  n.lastDay=s.day;return news;
 }
 function condition(s,area,buildingId){const d=byArea.get(area)?.get(buildingId);if(!d)return undefined;const i=activeIndex(s.communityProjects.projects[d.id]);return i<0?"restored":d.phases[i].condition;}
 const signature=(s,area)=>[...(byArea.get(area)?.keys()??[])].map(id=>condition(s,area,id));
 return {definitions,fresh,valid,status,interaction,contribute,advance,condition,signature};
}
