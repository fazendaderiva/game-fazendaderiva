import { roomFor } from "./quantities.js?v=0.8.0-beta.1";
// Domínio de exploração: estado compacto por ponto, sem timers ou dependências de Canvas.
export const natureGoods=Object.freeze({wildFruit:{name:"Frutos silvestres",sale:7},riverFish:{name:"Peixe do ribeirão",sale:16}});
const faces=[[0,-1],[1,0],[0,1],[-1,0]];
export function createNature(world,area,nodes,spend,weatherFor){
 const byTile=new Map(),byId=new Map();
 for(const n of nodes){
  if(!n.id||byId.has(n.id)||byTile.has(n.x+","+n.y)||!world.inside(area,n.x,n.y)||!["branch","stone","fruit","fish","observe"].includes(n.kind))throw Error("Ponto natural inválido: "+n.id);
  if(n.kind==="fish"?world.terrain(area,n.x,n.y)!=="water":world.staticBlocked(area,n.x,n.y))throw Error("Terreno incompatível: "+n.id);
  if(!faces.some(([dx,dy])=>!world.staticBlocked(area,n.x+dx,n.y+dy)))throw Error("Ponto natural sem margem acessível: "+n.id);
  if(n.kind!=="observe"&&(!Number.isSafeInteger(n.cooldown)||n.cooldown<1||!Number.isSafeInteger(n.energy)||n.energy<0||!Number.isSafeInteger(n.qty)||n.qty<1))throw Error("Recurso inválido: "+n.id);
  byTile.set(n.x+","+n.y,n);byId.set(n.id,n);
 }
 const fresh=()=>({taken:{},seen:[]});
 function valid(s){
  const v=s.nature;if(!v||!v.taken||typeof v.taken!=="object"||Array.isArray(v.taken)||!Array.isArray(v.seen)||new Set(v.seen).size!==v.seen.length)return false;
  return Object.entries(v.taken).every(([id,d])=>byId.has(id)&&byId.get(id).kind!=="observe"&&Number.isSafeInteger(d)&&d>=1&&d<=s.day)&&v.seen.every(id=>byId.get(id)?.kind==="observe");
 }
 function status(s,n){
  if(n.kind==="observe")return s.nature.seen.includes(n.id)?"known":"ready";
  if(n.kind==="fish"&&weatherFor(s.day)==="storm")return "storm";
  const last=s.nature.taken[n.id];return last===undefined||s.day-last>=n.cooldown?"ready":"resting";
 }
 function interaction(s,x,y){
  if(s.area!==area)return null;const n=byTile.get(x+","+y);if(!n)return null;
  const st=status(s,n);
  return {kind:"nature",id:n.id,x,y,label:n.kind==="observe"?(st==="known"?"Revisitar · ":"Observar · ")+n.name:st==="storm"?"Pesca suspensa pelo temporal":st==="resting"?"Em renovação · "+n.name:(n.kind==="fish"?"Pescar · ":"Coletar · ")+n.name,tool:"hand"};
 }
 function act(s,id){
  const n=byId.get(id);if(!n||s.area!==area||Math.abs(s.x-n.x)+Math.abs(s.y-n.y)!==1)return {message:"Aproxime-se do ponto de exploração."};
  if(n.kind==="observe"){if(!s.nature.seen.includes(id))s.nature.seen.push(id);return {message:n.text};}
  const st=status(s,n);if(st==="storm")return {message:"O temporal torna a margem perigosa. Volte em outro dia."};
  if(st==="resting")return {message:"Este ponto está em renovação. Volte em "+(n.cooldown-(s.day-s.nature.taken[id]))+" dia(s)."};
  if(s.tool!=="hand")return {message:n.kind==="fish"?"Selecione Mãos para usar a vara simples da fazenda.":"Selecione Mãos para coletar sem danificar a vegetação."};
  const current=n.kind==="branch"?s.wood:n.kind==="stone"?s.stone:s.stock[n.kind==="fish"?"riverFish":"wildFruit"];
  if(!roomFor(current,n.qty))return {message:"Limite de recursos atingido."};
  if(!spend(s,n.energy))return {message:"Energia insuficiente."};
  if(n.kind==="branch")s.wood+=n.qty;else if(n.kind==="stone")s.stone+=n.qty;else s.stock[n.kind==="fish"?"riverFish":"wildFruit"]+=n.qty;
  s.nature.taken[id]=s.day;return {message:n.kind==="fish"?"Pescou "+n.qty+" peixe! Deixe o ponto descansar.":"Coletou "+n.qty+" × "+n.name+". A natureza precisa de tempo para renovar."};
 }
 return {nodes,area,fresh,valid,status,interaction,act};
}
