// Contrato factual, local e versionado. Não atribui mérito ou intenção.
/** @typedef {"dialogue.choice"|"order.accepted"|"order.delivered"|"project.contributed"|"project.phase-completed"|"neighbor.shared"|"neighbor.received"|"neighbor.aid"} EventKind */
/** @typedef {{seq:number,day:number,minute:number,communityId:string,area:string,actor:"player"|"community",kind:EventKind,subjectId:string,detail:Record<string,string|number>}} SemanticEvent */
/** @typedef {{version:1,nextSeq:number,events:SemanticEvent[]}} SemanticLog */
export const SEMANTIC_LOG_VERSION=1;
export const SEMANTIC_LOG_LIMIT=128;
const own=(o,k)=>Object.hasOwn(o,k);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const dict=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
const exact=(o,keys)=>dict(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
const choices=new Set(["ask-story","ask-community","acknowledge-story"]);
const resources={wood:1,stone:1,money:5,labor:1};
const eventKeys=["seq","day","minute","communityId","area","actor","kind","subjectId","detail"];
/** Registro derivado dos catálogos. Não depende de DOM, relógio real ou rede. */
export function createSemanticEvents({world,communities,residents,goods,projects,neighbors}){
 const projectById=new Map(projects.map(p=>[p.id,p]));
 const neighborById=new Map(neighbors.map(p=>[p.id,p]));
 function validEvent(e,day,minute){
  if(!exact(e,eventKeys)||!positive(e.seq)||!positive(e.day)||e.day>day||!Number.isInteger(e.minute)||e.minute<360||e.minute>1430||e.day===day&&e.minute>minute)return false;
  if(typeof e.subjectId!=="string"||typeof e.area!=="string"||typeof e.communityId!=="string")return false;
  const community=communities.forArea(e.area),m=world.get(e.area),d=e.detail;
  if(!m||!community||community.id!==e.communityId)return false;
  if(!dict(d)||!Object.values(d).every(v=>typeof v==="string"||Number.isSafeInteger(v)))return false;
  const resident=own(residents,e.subjectId)&&communities.forResident(e.subjectId)===community&&community.centerArea===e.area;
  const project=projectById.get(e.subjectId);
  const neighbor=neighborById.get(e.subjectId);
  switch(e.kind){
   case "dialogue.choice":return e.actor==="player"&&resident&&exact(d,["choiceId"])&&choices.has(d.choiceId);
   case "order.accepted":case "order.delivered":return e.actor==="player"&&resident&&exact(d,["item","quantity"])&&d.item===residents[e.subjectId].order.item&&d.quantity===residents[e.subjectId].order.qty;
   case "project.contributed":return e.actor==="player"&&project?.area===e.area&&exact(d,["phaseId","resource","quantity"])&&project.phases.some(p=>p.id===d.phaseId)&&own(resources,d.resource)&&d.quantity===resources[d.resource];
   case "project.phase-completed":return e.actor==="community"&&project?.area===e.area&&exact(d,["phaseId"])&&project.phases.some(p=>p.id===d.phaseId);
   case "neighbor.shared":case "neighbor.received":return e.actor==="player"&&!!neighbor&&communities.forResident(e.subjectId)===community&&(neighbor.home.area===e.area||neighbor.visit.area===e.area)&&exact(d,["item","quantity"])&&own(goods,d.item)&&d.quantity===1&&(e.kind!=="neighbor.received"||d.item===neighbor.share.item);
   case "neighbor.aid":return e.actor==="community"&&!!neighbor?.aid&&neighbor.home.area===e.area&&exact(d,["recipientId","item","quantity"])&&d.recipientId===neighbor.aid.to&&d.item===neighbor.aid.item&&own(goods,d.item)&&d.quantity===1&&!!communities.forProducer(d.recipientId);
   default:return false;
  }
 }
 function valid(s){
  if(!own(s,"semanticLog"))return true; // v13 anteriores, sem inventar fatos retroativos
  const l=s.semanticLog;
  if(!exact(l,["version","nextSeq","events"])||l.version!==SEMANTIC_LOG_VERSION||!positive(l.nextSeq)||!Array.isArray(l.events)||l.events.length>SEMANTIC_LOG_LIMIT||l.events.length!==Math.min(l.nextSeq-1,SEMANTIC_LOG_LIMIT))return false;
  return l.events.every((e,i)=>{
   if(!validEvent(e,s.day,s.clock?.minute)||e.seq!==l.nextSeq-l.events.length+i)return false;
   const prev=l.events[i-1];
   return !prev||e.day>prev.day||e.day===prev.day&&e.minute>=prev.minute;
  });
 }
 /**
  * Registra somente após a operação de domínio ter sido confirmada.
  * @param {object} s estado da partida
  * @param {EventKind} kind
  * @param {string} subjectId
  * @param {Record<string,string|number>} detail
  * @param {{area?:string,actor?:"player"|"community"}} options
  */
 function record(s,kind,subjectId,detail,{area=s.area,actor="player"}={}){
  const community=communities.forArea(area);
  if(!community)return false;
  const l=s.semanticLog??{version:SEMANTIC_LOG_VERSION,nextSeq:1,events:[]};
  if(!positive(l.nextSeq)||l.nextSeq>=Number.MAX_SAFE_INTEGER)return false;
  const e={seq:l.nextSeq,day:s.day,minute:s.clock.minute,communityId:community.id,area,actor,kind,subjectId,detail:{...detail}};
  if(!validEvent(e,s.day,s.clock.minute))return false;
  const prev=l.events.at(-1);
  if(prev&&(e.day<prev.day||e.day===prev.day&&e.minute<prev.minute))return false;
  // Uma escolha significativa repetida no mesmo dia não é nova evidência.
  if(kind==="dialogue.choice"&&l.events.some(p=>p.day===e.day&&p.kind===kind&&p.subjectId===subjectId&&p.detail.choiceId===detail.choiceId))return false;
  l.events.push(e);l.nextSeq++;
  if(l.events.length>SEMANTIC_LOG_LIMIT)l.events.shift();
  s.semanticLog=l;return true;
 }
 const recent=(s)=>structuredClone(s.semanticLog?.events??[]);
 return Object.freeze({valid,record,recent});
}
