import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { createLopesFarm,lopesGameplayContent,upgradeLopesState,parseLopesImport } from "../js/lopes-gameplay.js";
import { planClick,stillMatches } from "../js/navigation.js";
import { exportSave } from "../js/persistence.js";
import { createMinimapRenderer,mapMarkers } from "../js/overview.js";
const farm=createLopesFarm();
const node=id=>farm.nature.nodes.find(n=>n.id===id);
function approach(s,id){
 const n=node(id),plan=planClick(farm,s,n.x,n.y);
 assert.ok(plan,id);assert.equal(plan.interaction?.kind,"nature");assert.equal(plan.interaction.id,id);
 for(const p of plan.path)assert.ok(farm.move(s,p.face));
 s.face=plan.pose.face;assert.ok(stillMatches(farm,s,plan));return n;
}
test("natureza: 12 pontos alcançáveis, água continua bloqueada e observação livre",()=>{
 const s=farm.fresh();assert.equal(farm.nature.nodes.length,12);assert.ok(farm.valid(s));
 for(const n of farm.nature.nodes){const p=farm.fresh();approach(p,n.id);if(n.kind==="fish")assert.ok(farm.blocked(p,n.x,n.y));assert.ok(farm.valid(p));}
 assert.equal(createFarm().nature,null);assert.equal(createFarm().goods.riverFish,undefined);
});
test("galhos, pedras e frutos renovam no prazo sem duplicar coleta",()=>{
 for(const [id,key,stock] of [["branch-west","wood",false],["stone-serra","stone",false],["fruit-west","wildFruit",true]]){
  const s=farm.fresh(),n=approach(s,id);s.tool="hand";const store=stock?s.stock:s,initial=store[key],energy=s.energy;
  farm.action(s);assert.equal(store[key],initial+n.qty);assert.equal(s.energy,energy-n.energy);
  farm.action(s);assert.equal(store[key],initial+n.qty);assert.equal(s.energy,energy-n.energy);
  s.day+=n.cooldown-1;assert.equal(farm.nature.status(s,n),"resting");s.day++;assert.equal(farm.nature.status(s,n),"ready");
  farm.action(s);assert.equal(store[key],initial+n.qty*2);assert.ok(farm.valid(s));
 }
});
test("pesca nas margens, energia, temporal, venda e reposição",()=>{
 const s=farm.fresh(),n=approach(s,"fish-river");s.tool="hand";
 s.energy=0;farm.action(s);assert.equal(s.stock.riverFish,0);assert.deepEqual(s.nature.taken,{});
 s.energy=100;s.day=Array.from({length:100},(_,i)=>i+1).find(d=>farm.weatherFor(d)==="storm");
 farm.action(s);assert.equal(s.stock.riverFish,0);assert.equal(s.energy,100);
 s.day=1;s.tool="hoe";farm.action(s);assert.equal(s.stock.riverFish,0);s.tool="hand";farm.action(s);assert.equal(s.stock.riverFish,1);assert.equal(s.energy,94);
 farm.action(s);assert.equal(s.stock.riverFish,1);const cash=s.money;farm.sellGood(s,"riverFish");assert.equal(s.money,cash+16);assert.equal(s.stock.riverFish,0);
 assert.equal(n.cooldown,2);assert.ok(farm.valid(s));
});
test("caderno de campo: quatro descobertas, sem custo e sem repetição",()=>{
 const s=farm.fresh();for(const n of farm.nature.nodes.filter(n=>n.kind==="observe")){approach(s,n.id);farm.action(s);farm.action(s);}
 assert.equal(s.nature.seen.length,4);assert.equal(s.energy,100);assert.equal(s.story.memories.length,0);assert.ok(farm.valid(s));
 assert.deepEqual(parseLopesImport(exportSave(s),farm).state,s);
});
test("alpha 2 v8 migra sem alterar posição, relógio, produção ou amizades; rejeita natureza inválida",()=>{
 const oldFarm=createFarm(lopesGameplayContent.map(m=>{const {natureNodes,...rest}=m;return rest;})),old=oldFarm.fresh();
 old.money=134;old.stock.queijo=3;old.friends.ze.points=4;oldFarm.tick(old);
 const prior=JSON.stringify(old),r=upgradeLopesState(old,farm);assert.ok(r.ok,r.error);assert.ok(r.upgraded);assert.equal(JSON.stringify(old),prior);
 const {nature,stock,...rest}=r.state;const {stock:previous,...before}=old;assert.deepEqual(rest,before);assert.deepEqual(stock,{...previous,wildFruit:0,riverFish:0});assert.deepEqual(nature,{taken:{},seen:[]});
 assert.equal(parseLopesImport(exportSave({...r.state,nature:{taken:{"fish-river":999},seen:[]}}),farm).ok,false);
 assert.equal(parseLopesImport(exportSave({...r.state,nature:{taken:{},seen:["birds","birds"]}}),farm).ok,false);
});
test("renovação e descoberta não reconstroem o fundo do minimapa",()=>{
 const s=farm.fresh(),canvas=()=>({width:160,height:152,getContext:()=>({fillRect(){},drawImage(){}})});
 const r=createMinimapRenderer(canvas(),farm,{makeCanvas:canvas});r.draw(s);assert.equal(mapMarkers(farm,s).filter(p=>p.kind==="nature").length,12);
 approach(s,"branch-west");s.tool="hand";farm.action(s);r.draw(s);s.day+=3;r.draw(s);assert.equal(r.stats().rebuilds,1);
});
