import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { findPath, planClick, stillMatches, tileAt } from "../js/navigation.js";
import { inventorySlots, journalSummary, mapOverview } from "../js/overview.js";
import { exportSave, parseSave, commitImport, readPreference, writePreference } from "../js/persistence.js";
const farm=createFarm();
function follow(s,plan){for(const step of plan.path){assert.ok(farm.move(s,step.face));assert.equal(s.x,step.x);assert.equal(s.y,step.y);}if(plan.pose)s.face=plan.pose.face;}
test("busca compartilhada contorna bloqueios e tem limite",()=>{
 const blocked=(x,y)=>x<0||x>4||y<0||y>4||x===2&&y<4;
 const path=findPath({x:1,y:0},(x,y)=>x===3&&y===0,blocked);
 assert.equal(path.length,10);assert.ok(path.every(p=>!blocked(p.x,p.y)));
 assert.equal(findPath({x:1,y:0},()=>false,blocked,3),null);
});
test("clique em chão livre percorre caminho sem ação",()=>{
 const s=farm.fresh();const p=planClick(farm,s,9,4);assert.ok(p);assert.equal(p.interaction,null);
 follow(s,p);assert.equal(s.x,9);assert.equal(s.y,4);
});
test("clique em plantio usa descritor de trabalho e preserva ferramenta",()=>{
 const s=farm.fresh();const p=planClick(farm,s,3,7);assert.ok(p);assert.equal(p.interaction.kind,"work");assert.equal(p.interaction.tool,"seed");follow(s,p);assert.ok(stillMatches(farm,s,p));assert.equal(s.seeds.milho,2);farm.action(s);assert.equal(s.seeds.milho,1);
});
test("clique em portal e móvel usa a mesma interação do domínio",()=>{
 const s=farm.fresh();let p=planClick(farm,s,4,4);assert.ok(p);assert.equal(p.interaction.kind,"travel");follow(s,p);assert.ok(stillMatches(farm,s,p));farm.action(s);assert.equal(s.area,"home");
 p=planClick(farm,s,12,6);assert.ok(p);follow(s,p);assert.ok(stillMatches(farm,s,p));assert.equal(farm.action(s).id,"letter");
});
test("alvo NPC que mudou de posição não é acionado",()=>{
 const s=farm.fresh();Object.assign(s,{area:"village",x:11,y:6});const p=planClick(farm,s,12,6);assert.equal(p.interaction.id,"ze");follow(s,p);s.clock.npcs.ze.x=13;assert.equal(stillMatches(farm,s,p),false);
});
test("coordenadas inversas em câmera e margem externa",()=>{
 const view={scale:.5,offsetX:20,offsetY:10};assert.deepEqual(tileAt(view,44,34,24,20,19),{x:2,y:2});assert.equal(tileAt(view,19,10,24,20,19),null);assert.equal(tileAt(null,20,20,24,20,19),null);
});
test("slots, diário e minimapa refletem estado real sem mutá-lo",()=>{
 const s=farm.fresh();s.stock.milho=3;s.seeds.milho=2;s.wood=4;const before=JSON.stringify(s);
 const slots=inventorySlots(farm,s);assert.equal(slots.find(x=>x.id==="seed:milho").qty,2);assert.equal(slots.find(x=>x.id==="stock:milho").qty,3);
 assert.equal(slots.find(x=>x.id==="material:wood").qty,4);
 assert.equal(journalSummary(farm,s).orders.find(x=>x.id==="ze").have,3);
 const m=mapOverview(farm,s);assert.equal(m.tiles.length,farm.W*farm.H);assert.ok(m.markers.some(p=>p.kind==="exit"&&p.x===19));assert.equal(JSON.stringify(s),before);
});
test("minimapa atualiza NPCs e mostra saídas de interior",()=>{
 const s=farm.fresh();s.area="village";const m=mapOverview(farm,s);assert.equal(m.markers.filter(p=>p.kind==="npc").length,4);
 s.area="home";s.x=10;s.y=12;const room=mapOverview(farm,s);assert.equal(room.markers.filter(p=>p.kind==="npc").length,0);assert.ok(room.markers.some(p=>p.kind==="exit"));
});
test("backup round-trip preserva v7 e rejeita arquivos inválidos sem fallback",()=>{
 const s=farm.fresh();s.money=123;s.stock.queijo=4;const before=JSON.stringify(s);
 assert.deepEqual(parseSave(exportSave(s),farm).state,s);
 assert.equal(parseSave("{}",farm).ok,false);assert.equal(parseSave("not json",farm).ok,false);
 assert.equal(parseSave(JSON.stringify({...s,version:6}),farm).ok,false);
 assert.equal(parseSave(JSON.stringify({...s,plots:[]}),farm).ok,false);
 assert.equal(parseSave(JSON.stringify({...s,plots:{"3.5,7":null}}),farm).ok,false);
 assert.equal(parseSave(JSON.stringify({...s,money:-10}),farm).ok,false);
 assert.equal(parseSave(exportSave({...s,extra:JSON.parse('{"__proto__":{}}')}),farm).ok,false);
 assert.equal(JSON.stringify(s),before);
});
test("importação grava backup antes do principal e falha sem substituir",()=>{
 const s=farm.fresh(),next={...s,money:88},writes=[];
 const storage={setItem(k,v){writes.push([k,v]);if(k==="main")throw Error("quota");}};
 assert.equal(commitImport(storage,"main","backup",s,next),false);assert.equal(writes[0][0],"backup");assert.deepEqual(parseSave(writes[0][1],farm).state,s);
 const data=new Map();assert.equal(commitImport({setItem:(k,v)=>data.set(k,v)},"main","backup",s,next),true);assert.equal(JSON.parse(data.get("main")).money,88);
});
test("preferências independentes com fallback se armazenamento falhar",()=>{
 const storage={getItem:()=> "unknown",setItem:()=>{throw Error("quota");}};assert.equal(readPreference(storage,"camera","follow",["follow","overview"]),"follow");assert.equal(writePreference(storage,"camera","overview"),false);
});
