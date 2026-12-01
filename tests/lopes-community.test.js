import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { createLopesFarm,lopesSchedules,lopesGameplayContent,upgradeLopesState,parseLopesImport,convertLopesSave } from "../js/lopes-gameplay.js";
import { mapMarkers,createMinimapRenderer } from "../js/overview.js";
import { exportSave } from "../js/persistence.js";
import { findPath,planClick,stillMatches } from "../js/navigation.js";
const farm=createLopesFarm(),legacy=createFarm();
function advance(s,minute){while(s.clock.minute<minute)assert.ok(farm.tick(s));}
test("quatro moradores circulam nos Lopes e chegam aos destinos do dia normal",()=>{
 const s=farm.fresh(),m=farm.map("farm");assert.equal(farm.communityArea,"farm");assert.equal(s.clock.layout,"lopes");
 for(const routine of Object.values(lopesSchedules))for(const [x,y] of Object.values(routine)){assert.ok(!farm.world.staticBlocked("farm",x,y));assert.ok(!m.npcReserved.some(p=>p.x===x&&p.y===y));}
 for(let i=0;i<107;i++){farm.tick(s);assert.ok(farm.valid(s));if(s.clock.minute===1070)for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],lopesSchedules[id].afternoon,id);}
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],lopesSchedules[id].evening,id);
 farm.sleep(s,()=>1);assert.equal(s.clock.minute,360);assert.ok(farm.valid(s));
});
test("dia de feira: moradores se reúnem no núcleo e não ocupam portais ou jogador",()=>{
 const s=farm.fresh();s.day=7;const m=farm.map("farm");
 advance(s,1070);
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],m.eventSchedules[id],id);
 const s2=farm.fresh();s2.x=44;s2.y=39;
 for(let i=0;i<107;i++){farm.tick(s2);assert.ok(farm.valid(s2));assert.ok(!farm.blocked(s2,s2.x,s2.y));}
});
test("conversas, presentes, encomendas e memórias funcionam no exterior dos Lopes",()=>{
 const s=farm.fresh(),p=s.clock.npcs.ze;const plan=planClick(farm,s,p.x,p.y);assert.ok(plan);assert.equal(plan.interaction.kind,"npc");
 for(const step of plan.path)assert.ok(farm.move(s,step.face));s.face=plan.pose.face;assert.ok(stillMatches(farm,s,plan));
 assert.equal(farm.action(s).id,"ze");farm.talk(s,"ze");assert.equal(s.friends.ze.points,1);
 s.stock.milho=3;farm.gift(s,"ze","milho");assert.equal(s.friends.ze.points,3);farm.gift(s,"ze","milho");assert.equal(s.stock.milho,2);
 farm.hear(s,"ze");assert.ok(s.story.memories.includes("ze"));farm.acceptOrder(s,"ze");farm.deliverOrder(s,"ze");assert.equal(s.stock.milho,0);assert.equal(s.money,52);assert.equal(farm.orderStatus(s,"ze"),"done");
});
test("feira e São João reutilizam calendário, economia e contribuição comunitária",()=>{
 const s=farm.fresh(),m=farm.map("farm");Object.assign(s,{x:m.fair.x,y:m.fair.y-1,face:"down"});assert.equal(farm.interaction(s).kind,"info");
 s.day=7;assert.equal(farm.interaction(s).kind,"fair");s.stock.milho=2;const money=s.money;farm.fairSell(s,"milho",1);assert.equal(s.money,money+farm.fairPrice("milho"));
 Object.assign(s,{day:21,x:m.festival.x,y:m.festival.y-1,face:"down"});assert.equal(farm.interaction(s).kind,"festival");farm.celebrate(s,"milho");assert.equal(s.story.festivalYear,1);assert.ok(s.story.memories.includes("festa"));assert.ok(Object.values(s.friends).every(p=>p.points===1));farm.celebrate(s,"milho");assert.equal(s.story.festivalYear,1);
});
test("migração alpha 1.1 v8 mantém toda a fazenda e reposiciona apenas moradores",()=>{
 const previous=createFarm(lopesGameplayContent.map(m=>{if(m.id!=="farm")return m;const {npcSchedules,eventSchedules,fair,festival,npcReserved,natureNodes,...old}=m;return old;}));
 const old=previous.fresh();old.clock.minute=810;old.money=987;old.friends.ze.points=9;old.story.memories.push("letter");old.x=44;old.y=39;
 const serialized=JSON.stringify(old);assert.ok(previous.valid(old));assert.ok(!farm.valid(old));
 const result=upgradeLopesState(old,farm);assert.ok(result.ok,result.error);assert.ok(result.upgraded);assert.ok(farm.valid(result.state));assert.equal(JSON.stringify(old),serialized);
 const {clock:before,stock:oldStock,...a}=old,{clock:after,stock:newStock,nature,...b}=result.state;assert.deepEqual(a,b);assert.deepEqual(newStock,{...oldStock,wildFruit:0,riverFish:0});assert.deepEqual(nature,{taken:{},seen:[]});assert.equal(before.minute,after.minute);assert.equal(after.layout,"lopes");assert.ok(!farm.blocked(result.state,old.x,old.y));
 assert.deepEqual(parseLopesImport(exportSave(old),farm).state,result.state);assert.deepEqual(parseLopesImport(exportSave(result.state),farm).state,result.state);
 assert.equal(parseLopesImport(exportSave({...old,money:-1}),farm).ok,false);
});
test("minimapa apresenta moradores e eventos sem reconstruir fundo quando mudam de posição",()=>{
 const s=farm.fresh();const canvas=()=>({width:160,height:152,getContext:()=>({fillRect(){},drawImage(){}})});
 const r=createMinimapRenderer(canvas(),farm,{makeCanvas:canvas});r.draw(s);
 assert.equal(mapMarkers(farm,s).filter(p=>p.kind==="npc").length,4);assert.ok(mapMarkers(farm,s).some(p=>p.name==="Feira"));
 advance(s,1070);r.draw(s);assert.equal(r.stats().rebuilds,1);
 for(const p of Object.values(farm.residentPositions(s)))assert.ok(mapMarkers(farm,s).some(m=>m.kind==="npc"&&m.x===p.x&&m.y===p.y));
});
