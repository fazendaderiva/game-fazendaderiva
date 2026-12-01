import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm,createAlpha2Farm,createAlpha1Farm,parseNeighborsImport} from "../js/neighbors-world.js";
import {createPropertyFarm} from "../js/property-world.js";
import {planClick,stillMatches} from "../js/navigation.js";
import {mapMarkers} from "../js/overview.js";
import {exportSave} from "../js/persistence.js";
import {loadLopesRelease,LOPES_SAVE} from "../js/release-state.js";
const farm=createNeighborsFarm(),social=farm.neighbors;
function meet(s,id){
 const p=social.position(s,id);
 for(const [dx,dy,face] of [[1,0,"left"],[-1,0,"right"],[0,1,"up"],[0,-1,"down"]]){
  const pose={...s,area:p.area,x:p.x+dx,y:p.y+dy,face};if(farm.blocked(pose,pose.x,pose.y))continue;
  Object.assign(s,pose);return p;
 }
 throw Error("Sem acesso ao encontro");
}
test("encontros entre propriedade e comunidade, clique e minimapa, sem deslocamento por frame",()=>{
 const s=farm.fresh();assert.equal(s.version,12);assert.ok(farm.valid(s));
 const id="horta-north";assert.equal(social.position(s,id).area,"neighbor-horta");
 meet(s,id);assert.equal(farm.action(s).kind,"producer");assert.ok(mapMarkers(farm,s).some(m=>m.name==="Lúcia"));
 s.clock.minute=720;assert.equal(social.position(s,id).area,"lopes");
 assert.equal(social.context(s,id).local,false);
 const p=meet(s,id),plan=planClick(farm,s,p.x,p.y);assert.ok(plan);assert.equal(plan.interaction.id,id);assert.ok(stillMatches(farm,s,plan));
 assert.equal(farm.action(s).kind,"producer");assert.ok(mapMarkers(farm,s).some(m=>m.name==="Lúcia"));assert.ok(farm.valid(s));
 s.clock.minute=1080;assert.equal(social.position(s,id).area,"neighbor-horta");assert.ok(!stillMatches(farm,s,plan));
});
test("prosa e partilha local, sem lucro monetário, repetição ou estoque fantasma",()=>{
 const s=farm.fresh(),id="horta-north";s.stock.capim=2;
 const snapshot=JSON.stringify(s);social.gift(s,id,"capim");social.talk(s,id);social.receive(s,id);assert.equal(JSON.stringify(s),snapshot);
 meet(s,id);const f=s.producers.farms[id],cash=s.money+f.cash,capim=s.stock.capim+f.stock.capim;
 social.talk(s,id);social.talk(s,id);assert.equal(s.neighbors.people[id].points,1);
 social.gift(s,id,"capim");assert.equal(s.neighbors.people[id].points,3);assert.equal(s.stock.capim+f.stock.capim,capim);
 const after=JSON.stringify(s);social.gift(s,id,"capim");assert.equal(JSON.stringify(s),after);
 assert.equal(social.context(s,id).canShare,false);f.stock.tomate=6;
 const total=s.stock.tomate+f.stock.tomate;social.receive(s,id);assert.equal(s.stock.tomate+f.stock.tomate,total);assert.equal(s.money+f.cash,cash);
 f.stock.tomate=7;const once=JSON.stringify(s);social.receive(s,id);assert.equal(JSON.stringify(s),once);assert.ok(farm.valid(s));
});
test("ajuda autônoma semanal conservadora e idempotente, mesmo sem visita",()=>{
 const s=farm.fresh();for(let i=0;i<5;i++)farm.sleep(s,()=>1);assert.equal(s.day,6);
 s.day=7;farm.producers.advance(s,"chuvas");const h=s.producers.farms["horta-north"],d=s.producers.farms["dairy-south"];
 h.stock.capim=12;d.stock.capim=4;const sum=h.stock.capim+d.stock.capim,cash=h.cash+d.cash;
 assert.equal(social.advance(s),true);assert.equal(h.stock.capim,11);assert.equal(d.stock.capim,5);assert.equal(h.stock.capim+d.stock.capim,sum);assert.equal(h.cash+d.cash,cash);assert.equal(s.neighbors.aid["horta-north"].total,1);
 const before=JSON.stringify(s);assert.equal(social.advance(s),false);assert.equal(JSON.stringify(s),before);
 for(let i=0;i<100;i++){farm.sleep(s,()=>1);assert.ok(farm.valid(s));}
});
test("migração v11/v10/v9 preserva produção e progresso; v12 inválido não cai em migração histórica",()=>{
 const historical=createAlpha2Farm(),old=historical.fresh();historical.sleep(old,()=>1);old.money=222;
 const raw=JSON.stringify(old),r=parseNeighborsImport(exportSave(old),farm);assert.ok(r.ok,r.error);assert.equal(r.state.version,12);assert.equal(r.backupSuffix,":before-0.8-alpha3");
 const {version,...before}=old,{version:v,neighbors,...after}=r.state;assert.deepEqual(after,before);assert.deepEqual(neighbors,social.fresh(old.day));
 const db=new Map([[LOPES_SAVE,raw]]),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 assert.ok(loadLopesRelease(storage,farm).state.neighbors);assert.equal(db.get(LOPES_SAVE+":before-0.8-alpha3"),raw);
 for(const prior of [createAlpha1Farm(),createPropertyFarm()])assert.ok(parseNeighborsImport(exportSave(prior.fresh()),farm).ok);
 assert.deepEqual(parseNeighborsImport(exportSave(r.state),farm).state,r.state);
 r.state.neighbors.people["horta-north"].lastGift=999;assert.equal(parseNeighborsImport(exportSave(r.state),farm).ok,false);
});
