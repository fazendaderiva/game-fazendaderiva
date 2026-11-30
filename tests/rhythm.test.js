import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { DAWN, LAST_MINUTE, clockLabel, periodLabel, lightAt, schedules } from "../js/clock.js";
import { createConversation, createTypewriter } from "../js/dialogue.js";
const farm=createFarm();
test("relógio começa de manhã, avança e para sem avançar dia ou gastar energia",()=>{
 const s=farm.fresh();assert.equal(s.clock.minute,DAWN);assert.equal(clockLabel(DAWN),"06:00");
 for(let i=0;i<200;i++)farm.tick(s);assert.equal(s.clock.minute,LAST_MINUTE);assert.equal(farm.tick(s),false);assert.equal(s.day,1);assert.equal(s.energy,100);
 assert.equal(periodLabel(s.clock.minute),"Noite");farm.sleep(s,()=>.99);assert.equal(s.clock.minute,DAWN);assert.equal(s.day,2);assert.ok(farm.valid(s));
});
test("rotinas chegam aos destinos e mantêm posições válidas",()=>{
 const s=farm.fresh();
 for(let i=0;i<65;i++){farm.tick(s);assert.ok(farm.valid(s));}
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],schedules[id].afternoon);
 for(let i=0;i<42;i++){farm.tick(s);assert.ok(farm.valid(s));}
 for(const [id,p] of Object.entries(s.clock.npcs))assert.deepEqual([p.x,p.y],schedules[id].evening);
});
test("moradores não atravessam jogador, outros moradores ou entradas",()=>{
 const s=farm.fresh();s.area="village";s.x=14;s.y=5;
 for(let i=0;i<105;i++){farm.tick(s);assert.ok(farm.valid(s));assert.ok(!farm.blocked(s,s.x,s.y));}
 const positions=farm.residentPositions(s);for(const p of Object.values(positions))assert.ok(farm.blocked(s,p.x,p.y));
});
test("interação segue a posição atual do morador",()=>{
 const s=farm.fresh();for(let i=0;i<65;i++)farm.tick(s);
 s.area="village";s.x=14;s.y=6;s.face="up";assert.equal(farm.interaction(s).id,"ze");
 s.x=12;s.y=7;assert.ok(farm.interaction(s)?.id!=="ze");
});
test("iluminação gradual sem escurecer interiores",()=>{
 assert.ok(lightAt(360).night>lightAt(420).night);assert.equal(lightAt(720).night,0);assert.ok(lightAt(1200).night>lightAt(1080).night);
 assert.equal(lightAt(1200,true).night,0);assert.ok(lightAt(1050).warm>0);
});
test("conversas em grafo e escolhas inválidas não avançam",()=>{
 const c=createConversation("ana","Olá!");assert.equal(c.node().text,"Olá!");assert.equal(c.choose(99),false);assert.equal(c.choose(0),true);assert.ok(c.node().text.includes("paciência"));assert.equal(c.choose(0),true);assert.equal(c.node().choices.length,0);
 const d=createConversation("ze","Olá");assert.equal(d.choose(1),true);assert.ok(d.node().text.includes("ritmo da roça"));
});
test("digitação cancelável, texto completo e modo instantâneo",()=>{
 let value="",callback=null;const w=createTypewriter({write:v=>value=v,schedule:fn=>{callback=fn;return 1;},cancel:()=>{callback=null;}});
 w.show("abcdefghi");assert.equal(value,"");callback();assert.equal(value,"abc");w.finish();assert.equal(value,"abcdefghi");assert.equal(callback,null);
 w.show("novo");w.stop();assert.equal(callback,null);
 const instant=createTypewriter({write:v=>value=v,instant:true});instant.show("direto");assert.equal(value,"direto");
});
test("migração v6 preserva narrativa e adiciona relógio",()=>{
 const s=farm.fresh();s.version=6;delete s.clock;s.story.memories.push("letter","ze");s.friends.ze.points=7;s.stock.queijo=2;s.area="home";s.x=10;s.y=12;
 const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.version,7);assert.deepEqual(m.story.memories,["letter","ze"]);assert.equal(m.friends.ze.points,7);assert.equal(m.stock.queijo,2);assert.equal(m.area,"home");assert.equal(m.clock.minute,DAWN);
});
