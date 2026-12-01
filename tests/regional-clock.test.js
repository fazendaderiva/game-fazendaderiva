import test from "node:test";
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {createFarm} from "../js/farm.js";
import {createNeighborsFarm,neighborsContent,parseNeighborsImport} from "../js/neighbors-world.js";
import {assignCommunity} from "../js/communities.js";
import {mapMarkers} from "../js/overview.js";
import {exportSave,parseSave} from "../js/persistence.js";
const f=createNeighborsFarm();
const advance=(farm,s,minute)=>{while(s.clock.minute<minute)assert.ok(farm.tick(s));};
const tile=(id,routines)=>({id,name:id,kind:"outdoor",width:24,height:24,spawn:{x:1,y:1},base:"grass",npcSchedules:routines});
function synthetic(i){
 const id="test-center-"+i,person="test-person-"+i,routines={[person]:{morning:[3,3],afternoon:[8,3],evening:[3,8]}};
 return assignCommunity([tile(id,routines)],{id:"synthetic-"+i,centerArea:id,mapIds:[id],residents:{[person]:{name:"Pessoa "+i}}});
}
test("Lopes distante: apenas destinos de turno, sem movimento local; relógio único",()=>{
 const s=f.fresh();advance(f,s,710);assert.equal(f.regionalClock.stats(s).activeSteps,0);assert.equal(f.regionalClock.stats(s).distantRefreshes,1);
 advance(f,s,1070);assert.equal(f.regionalClock.stats(s).distantRefreshes,2);
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],f.routines[id].afternoon);
 advance(f,s,1430);assert.equal(f.regionalClock.stats(s).distantRefreshes,3);
 assert.equal(f.tick(s),false);assert.equal(s.day,1);assert.ok(f.valid(s));
});
test("mapa ativo: trajetos locais respeitam colisão e não se teletransportam",()=>{
 const s=f.fresh();advance(f,s,710);
 Object.assign(s,{area:"lopes",...f.map("lopes").spawn});
 const before=structuredClone(s.clock.npcs);assert.ok(f.tick(s));
 for(const [id,p] of Object.entries(s.clock.npcs))assert.ok(Math.abs(p.x-before[id].x)+Math.abs(p.y-before[id].y)<=1);
 assert.equal(f.regionalClock.stats(s).activeSteps,1);assert.ok(f.valid(s));
 Object.assign(s,{area:"farm",...f.map("farm").spawn});f.tick(s);
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],f.routines[id].afternoon);
 assert.ok(f.valid(s));
});
test("segunda comunidade com agenda real: isolamento, colisão, minimapa e persistência",()=>{
 const farm=createFarm([...synthetic(1),...neighborsContent]),s=farm.fresh(),area="test-center-1",id="test-person-1";
 assert.equal(s.clock.minute,360);assert.deepEqual(farm.regionalClock.ids(),["lopes",area]);
 assert.deepEqual(s.clock.regions[area][id],{x:3,y:3,face:"down"});
 advance(farm,s,710);Object.assign(s,{area,x:4,y:3,face:"left"});
 assert.equal(farm.blocked(s,3,3),true);assert.ok(mapMarkers(farm,s).some(p=>p.kind==="npc"&&p.name==="Pessoa 1"));
 assert.equal(farm.interaction(s).kind,"info");
 farm.tick(s);const p=s.clock.regions[area][id];assert.ok(Math.abs(p.x-3)+Math.abs(p.y-3)<=1);assert.ok(farm.valid(s));
 assert.deepEqual([s.clock.npcs.ze.x,s.clock.npcs.ze.y],farm.routines.ze.afternoon);
 assert.deepEqual(parseSave(exportSave(s),farm).state,s);
 const bad=structuredClone(s);bad.clock.regions[area][id].x=100;assert.equal(parseSave(exportSave(bad),farm).ok,false);
 const missing=structuredClone(s);delete missing.clock.regions;assert.equal(farm.valid(missing),false);
});
test("dia de feira distante respeita agenda especial, inclusive ao retornar",()=>{
 const s=f.fresh();for(let i=0;i<6;i++)f.sleep(s,()=>1);
 advance(f,s,480);for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],f.map("lopes").eventSchedules[id]);
 advance(f,s,1080);for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],f.routines[id].evening);
 assert.ok(f.valid(s));assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
});
test("ajuda entre produtores gera fato comunitário uma vez e não altera recursos do jogador",()=>{
 const s=f.fresh();for(let i=0;i<5;i++)f.sleep(s,()=>1);
 s.day=7;s.clock=f.clockFor(s);f.producers.advance(s,"chuvas");
 const h=s.producers.farms["horta-north"],d=s.producers.farms["dairy-south"];h.stock.capim=12;d.stock.capim=4;
 const money=s.money,stock=structuredClone(s.stock);assert.equal(f.neighbors.advance(s),true);f.projects.advance(s);
 const events=f.semanticEvents.recent(s).filter(e=>e.kind==="neighbor.aid"&&e.subjectId==="horta-north");
 assert.equal(events.length,1);assert.equal(events[0].actor,"community");assert.equal(events[0].area,"neighbor-horta");
 assert.deepEqual(events[0].detail,{recipientId:"dairy-south",item:"capim",quantity:1});
 assert.equal(s.money,money);assert.deepEqual(s.stock,stock);assert.equal(h.stock.capim+d.stock.capim,16);
 const before=JSON.stringify(s);assert.equal(f.neighbors.advance(s),false);assert.equal(JSON.stringify(s),before);
 assert.ok(f.valid(s));assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
 const corrupt=structuredClone(s);corrupt.semanticLog.events.find(e=>e.kind==="neighbor.aid").detail.recipientId="missing";assert.equal(parseSave(exportSave(corrupt),f).ok,false);
});
test("benchmark sintético: 16 comunidades adicionais em um dia, sem rotas distantes",t=>{
 const farm=createFarm([...neighborsContent,...Array.from({length:16},(_,i)=>synthetic(i+1)).flat()]),s=farm.fresh(),start=performance.now();
 advance(farm,s,1430);const elapsed=performance.now()-start,stats=farm.regionalClock.stats(s);
 assert.equal(stats.activeSteps,0);assert.equal(stats.distantRefreshes,17*3);assert.ok(farm.valid(s));
 t.diagnostic("17 centros, 107 ticks: "+elapsed.toFixed(2)+" ms em Node; "+stats.distantRefreshes+" atualizações agregadas, 0 passos locais (não FPS).");
});
test("descritor de rotina inválido falha na criação, modo legado e save v13 permanecem",()=>{
 const bad=synthetic(1);bad[0].npcSchedules["test-person-1"].morning=[100,100];
 assert.throws(()=>createFarm([...neighborsContent,...bad]),/Rotina inválida/);
 const old=createFarm();assert.ok(old.valid(old.fresh()));assert.equal(old.regionalClock.ids().length,1);
 const s=f.fresh();assert.equal(Object.hasOwn(s.clock,"regions"),false);assert.equal(s.version,13);assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
});
