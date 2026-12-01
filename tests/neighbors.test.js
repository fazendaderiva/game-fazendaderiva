import test from "node:test";
import assert from "node:assert/strict";
import { createNeighborsFarm,createAlpha1Farm,parseNeighborsImport } from "../js/neighbors-world.js";
import { createPropertyFarm } from "../js/property-world.js";
import { createFarm } from "../js/farm.js";
import { planClick,stillMatches,findPath } from "../js/navigation.js";
import { destinations,planDestination } from "../js/territory-guide.js";
import { exportSave } from "../js/persistence.js";
import { loadLopesRelease,LOPES_SAVE } from "../js/release-state.js";
import { createMinimapRenderer } from "../js/overview.js";
import { createRenderer } from "../js/renderer.js";
const farm=createNeighborsFarm(),prior=createPropertyFarm(),profiles=farm.producers.profiles;
function travel(s,id){
 const p=farm.portals.find(p=>p.id===id);assert.equal(s.area,p.area);
 const plan=planClick(farm,s,p.x,p.y);assert.ok(plan,id);assert.equal(plan.interaction.kind,"travel");
 for(const step of plan.path)assert.ok(farm.move(s,step.face));s.face=plan.pose.face;assert.ok(stillMatches(farm,s,plan));
 assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,p.destination.area);
}
function market(s,p){
 if(s.area==="farm")travel(s,"exit-player-farm");
 travel(s,"enter-"+p.id);
 const q=planClick(farm,s,p.market.x,p.market.y);assert.ok(q);assert.equal(q.interaction.kind,"producer");
 for(const t of q.path)assert.ok(farm.move(s,t.face));s.face=q.pose.face;assert.ok(stillMatches(farm,s,q));assert.equal(farm.action(s).id,p.id);
}
test("quatro propriedades independentes, acessos no setor aprovado, ida e volta e guia",()=>{
 const s=farm.fresh();assert.equal(s.version,11);assert.ok(farm.valid(s));assert.equal(profiles.length,4);
 assert.deepEqual(farm.map("farm"),{...prior.map("farm"),saveVersion:11});
 assert.equal(farm.map("lopes").points.length,27);
 travel(s,"exit-player-farm");
 for(const p of profiles){
  const access=farm.portals.find(q=>q.id==="enter-"+p.id),old=prior.map("lopes").points.find(q=>q.id===p.id);
  assert.deepEqual([access.x,access.y],[old.x,old.y]);
  market(s,p);assert.deepEqual(farm.dimensions(p.area),{width:32,height:26});
  for(const d of destinations(farm,s))assert.ok(planDestination(farm,s,d.id),d.name);
  const before=JSON.stringify(s.plots);farm.action(s);assert.equal(JSON.stringify(s.plots),before);
  travel(s,"exit-"+p.id);
 }
 travel(s,"enter-player-farm");assert.ok(farm.valid(s));
});
test("produção diária fora das propriedades: compras de insumo, processamento e atacado rastreáveis",()=>{
 const s=farm.fresh(),h=s.producers.farms["horta-north"],d=s.producers.farms["dairy-south"],before=s.money;
 farm.sleep(s,()=>1);assert.equal(s.day,2);assert.equal(s.area,"farm");assert.equal(s.money,before);
 assert.equal(h.stock.capim,10);assert.equal(h.stock.tomate,7);assert.equal(h.cash,112);assert.deepEqual(h.last,{produced:7,received:0,wholesale:1});
 assert.equal(d.stock.capim,4);assert.equal(d.stock.leite,6);assert.equal(d.cash,106);assert.deepEqual(d.last,{produced:3,received:2,wholesale:1});
 const serialized=JSON.stringify(s);assert.equal(farm.producers.advance(s,"chuvas"),false);assert.equal(JSON.stringify(s),serialized);
 for(let i=0;i<100;i++){farm.sleep(s,()=>1);assert.ok(farm.valid(s));}
 assert.equal(s.producers.lastDay,s.day);
});
test("estoque e caixa finitos: transações locais conservam dinheiro e mercadorias; falhas não alteram estado",()=>{
 const s=farm.fresh(),p=profiles[0];s.money=200;
 const initial=JSON.stringify(s);assert.match(farm.producers.trade(s,p.id,"buy","tomate",1),/Aproxime/);assert.equal(JSON.stringify(s),initial);
 market(s,p);const h=s.producers.farms[p.id],cash=s.money+h.cash,qty=s.stock.tomate+h.stock.tomate;
 assert.match(farm.producers.trade(s,p.id,"buy","tomate",2),/Comprou/);
 assert.equal(s.money+h.cash,cash);assert.equal(s.stock.tomate+h.stock.tomate,qty);assert.equal(s.stock.tomate,2);
 const serialized=JSON.stringify(s);
 for(const n of [0,-1,1.5,999,NaN])farm.producers.trade(s,p.id,"buy","tomate",n);
 farm.producers.trade(s,p.id,"sell","tomate",1);assert.equal(JSON.stringify(s),serialized);
 assert.ok(p.offers.tomate>=farm.fairPrice("tomate"));travel(s,"exit-"+p.id);
 const d=profiles[1];market(s,d);s.stock.capim=3;const f=s.producers.farms[d.id],sum=s.money+f.cash,feed=s.stock.capim+f.stock.capim;
 assert.match(farm.producers.trade(s,d.id,"sell","capim",2),/Vendeu/);assert.equal(s.money+f.cash,sum);assert.equal(s.stock.capim+f.stock.capim,feed);
 f.cash=0;const poor=JSON.stringify(s);farm.producers.trade(s,d.id,"sell","capim",1);assert.equal(JSON.stringify(s),poor);
 assert.ok(farm.valid(s));
});
test("migração v9/v8/v7 -> v11: mantém o progresso e inicia economia no dia atual, sem lucro retroativo",()=>{
 const old=prior.fresh();old.day=12;old.money=888;old.stock.queijo=3;old.friends.ze.points=4;old.nature.seen.push("birds");
 const raw=JSON.stringify(old),r=parseNeighborsImport(exportSave(old),farm);assert.ok(r.ok,r.error);assert.ok(r.upgraded);assert.equal(r.state.version,11);assert.equal(r.state.producers.lastDay,12);
 const {version,...before}=old,{version:next,producers,...after}=r.state;assert.deepEqual(before,after);assert.equal(JSON.stringify(old),raw);
 assert.deepEqual(producers,farm.producers.fresh(12));assert.deepEqual(parseNeighborsImport(exportSave(r.state),farm).state,r.state);
 assert.ok(parseNeighborsImport(exportSave(createFarm().fresh()),farm).ok);
 const db=new Map([[LOPES_SAVE,raw]]),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 assert.ok(loadLopesRelease(storage,farm).state.producers);assert.equal(db.get(LOPES_SAVE+":before-0.8-alpha2"),raw);assert.equal(db.get(LOPES_SAVE),raw);
 const bad={...r.state,producers:{...producers,lastDay:11}};assert.equal(parseNeighborsImport(exportSave(bad),farm).ok,false);
 assert.ok(loadLopesRelease({getItem:k=>db.get(k)??null,setItem(){throw Error("quota");}},farm).blocked);
});
test("produção e comércio não invalidam o fundo do minimapa; renderer visita os quatro mapas (Canvas simulado)",()=>{
 const old=globalThis.document,canvas=()=>({width:576,height:396,getContext:()=>new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)})});
 globalThis.document={createElement:canvas};
 try{const s=farm.fresh(),mini=createMinimapRenderer(canvas(),farm,{makeCanvas:canvas}),renderer=createRenderer({canvas:canvas(),farm,reducedMotion:true});
 mini.draw(s);farm.sleep(s,()=>1);mini.draw(s);assert.equal(mini.stats().rebuilds,1);
 travel(s,"exit-player-farm");
 for(const p of profiles){market(s,p);renderer.draw(s,null,0);mini.draw(s);assert.ok(renderer.cacheStats().size<=48);travel(s,"exit-"+p.id);}
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});

test("nova cadeia leste/norte: milho, capim, leite e queijo por etapas, sem alterar a cadeia original",()=>{
 const s=farm.fresh(),h=s.producers.farms["horta-east"],d=s.producers.farms["dairy-north"];
 farm.sleep(s,()=>1);
 assert.deepEqual(h.stock,{capim:8,milho:8});assert.equal(h.cash,126);
 assert.deepEqual(d.stock,{capim:6,leite:5,queijo:2});assert.equal(d.cash,144);
 assert.deepEqual(d.last,{produced:4,received:4,wholesale:1});
 assert.ok(farm.valid(s));
});
test("migração v10 preserva caixa, estoque, dia e posição e rejeita v10 corrompido",()=>{
 const previous=createAlpha1Farm(),old=previous.fresh();previous.sleep(old,()=>1);old.money=123;
 const raw=JSON.stringify(old),r=parseNeighborsImport(exportSave(old),farm);
 assert.ok(r.ok,r.error);assert.equal(r.state.version,11);assert.equal(r.backupSuffix,":before-0.8-alpha2");
 for(const id of ["horta-north","dairy-south"])assert.deepEqual(r.state.producers.farms[id],old.producers.farms[id]);
 for(const id of ["horta-east","dairy-north"])assert.deepEqual(r.state.producers.farms[id],farm.producers.fresh(old.day).farms[id]);
 const {version,producers,...rest}=old,{version:v,producers:p,...next}=r.state;assert.deepEqual(next,rest);
 assert.equal(JSON.stringify(old),raw);assert.ok(farm.valid(r.state));
 old.producers.farms["horta-north"].cash=-1;assert.equal(parseNeighborsImport(exportSave(old),farm).ok,false);
});
