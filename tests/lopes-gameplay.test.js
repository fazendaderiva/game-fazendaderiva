import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { createLopesFarm,convertLopesSave,parseLopesImport,plotMap,objectMap } from "../js/lopes-gameplay.js";
import { lopesContent } from "../js/lopes-content.js";
import { exportSave,parseSave } from "../js/persistence.js";
import { findPath,planClick,stillMatches } from "../js/navigation.js";
import { createRenderer } from "../js/renderer.js";
const legacy=createFarm(),farm=createLopesFarm();
function walk(s,x,y){
 const p=findPath(s,(a,b)=>a===x&&b===y,(a,b)=>farm.blocked(s,a,b),farm.W*farm.H);
 assert.ok(p!==null,"inacessível "+x+","+y);
 for(const t of p){assert.ok(farm.move(s,t.face));assert.deepEqual([s.x,s.y],[t.x,t.y]);}
}
function enter(s,id){
 const p=farm.portals.find(p=>p.id==="enter-"+id);walk(s,p.x,p.y);s.face=p.face;
 assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,id);
}
function leave(s){
 walk(s,10,12);s.face="down";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"farm");
}
test("recorte funcional mantém geografia aprovada e 40 parcelas mapeadas sem colisão",()=>{
 const s=farm.fresh();assert.ok(farm.valid(s));assert.equal(s.version,8);assert.equal(legacy.fresh().version,7);
 assert.deepEqual(farm.dimensions("farm"),{width:112,height:88});
 assert.deepEqual(farm.map("farm").points,lopesContent.points);
 assert.deepEqual(farm.map("farm").buildings.slice(0,13),lopesContent.buildings);
 assert.equal(Object.keys(plotMap).length,40);assert.equal(new Set(Object.values(plotMap)).size,40);
 for(const k of Object.values(plotMap)){const [x,y]=k.split(",").map(Number);assert.ok(farm.field(x,y));assert.ok(!farm.world.staticBlocked("farm",x,y));}
 assert.equal(Object.keys(objectMap).length,11);assert.equal(new Set(Object.values(objectMap)).size,11);
 for(const k of Object.values(objectMap)){const [x,y]=k.split(",").map(Number);assert.ok(!farm.world.staticBlocked("farm",x,y));}
 assert.ok(!farm.valid({...s,area:"village",x:0,y:8}));assert.ok(farm.portals.every(p=>p.area!=="village"&&p.destination.area!=="village"));
});
test("todos os POIs, instalações e entradas continuam acessíveis no mapa funcional",()=>{
 const s=farm.fresh();
 for(const p of [...farm.map("farm").points,...Object.values(farm.stations).map(b=>({x:b.door,y:b.y+b.h,name:b.name}))]){
  const path=findPath(s,(x,y)=>x===p.x&&y===p.y,(x,y)=>farm.blocked(s,x,y),farm.W*farm.H);
  assert.ok(path!==null,p.name);
 }
});
test("plantio, rega, descanso em casa, colheita e venda no novo território",()=>{
 const s=farm.fresh();
 walk(s,11,24);s.face="down";s.tool="seed";assert.match(farm.action(s).message,/Plantou Milho/);assert.equal(s.seeds.milho,1);
 s.tool="water";farm.action(s);assert.ok(s.plots["11,25"].wet);
 enter(s,"home");walk(s,7,7);s.face="up";assert.equal(farm.action(s).kind,"sleep");
 farm.sleep(s,()=>1);assert.equal(s.day,2);assert.equal(s.plots["11,25"].age,1);leave(s);
 walk(s,11,24);s.face="down";s.tool="hand";assert.match(farm.action(s).message,/Colheu/);assert.equal(s.stock.milho,1);
 enter(s,"store");walk(s,10,7);s.face="up";assert.equal(farm.action(s).kind,"shop");
 farm.sellGood(s,"milho");assert.equal(s.money,32);farm.buy(s,"milho");assert.equal(s.seeds.milho,2);
 leave(s);assert.ok(farm.valid(s));
});
test("galinheiro, curral e cozinha usam a produção existente",()=>{
 const s=farm.fresh();s.money=500;s.stock.racao=1;s.stock.capim=1;s.stock.milho=2;s.stock.leite=2;
 for(const kind of ["hen","cow","kitchen"]){
  const b=farm.stations[kind];walk(s,b.door,b.y+b.h);s.face="up";
  assert.equal(farm.action(s).kind,kind);
  if(kind==="kitchen"){farm.craft(s,"fuba");farm.craft(s,"queijo");}
  else{farm.buyAnimal(s,kind);farm.animalAction(s,kind,0,"feed");farm.animalAction(s,kind,0,"care");}
 }
 assert.equal(s.stock.fuba,1);assert.equal(s.stock.queijo,1);
 farm.sleep(s,()=>1);
 for(const kind of ["hen","cow"])farm.animalAction(s,kind,0,"collect");
 assert.equal(s.stock.ovo,1);assert.equal(s.stock.leite,1);assert.ok(farm.valid(s));
});
test("interiores, memórias e navegação por clique mantêm portais recíprocos",()=>{
 const s=farm.fresh();
 for(const [id,fixture,memory] of [["home",[12,7],"letter"],["chapel",[10,7],"chapel"]]){
  const p=farm.portals.find(p=>p.id==="enter-"+id);
  const plan=planClick(farm,s,p.x,p.y);assert.ok(plan);for(const step of plan.path)assert.ok(farm.move(s,step.face));s.face=plan.pose.face;assert.ok(stillMatches(farm,s,plan));farm.action(s);assert.equal(s.area,id);
  walk(s,...fixture);s.face="up";const result=farm.action(s);assert.equal(result.kind,"memory");assert.equal(result.id,memory);farm.remember(s,result.id);leave(s);
 }
 assert.deepEqual(s.story.memories,["letter","chapel"]);assert.ok(farm.valid(s));
});
test("migração v7 é injetiva, preserva estado e não modifica original",()=>{
 const s=legacy.fresh();s.day=12;s.money=875;s.energy=63;s.stock.queijo=3;s.clock.minute=810;s.friends.ze.points=9;s.friends.ze.accepted=true;s.story.memories.push("letter");
 s.animals.hen.push({fed:true,cared:false,pending:2});s.plots["3,7"]={type:"cafe",age:4,wet:true,established:true};s.plots["16,10"]={type:"milho",age:1,wet:false};delete s.objects["1,6"];
 const old=JSON.stringify(s);assert.ok(legacy.valid(s));const result=convertLopesSave(s);assert.ok(result.ok,result.error);
 const n=result.state;assert.equal(JSON.stringify(s),old);assert.equal(n.version,8);assert.ok(farm.valid(n));
 for(const k of ["day","money","energy","friends","story","animals","seeds","wood","stone","seed","tool","keepHarvest"])assert.deepEqual(n[k],s[k],k);
 assert.deepEqual(n.stock,{...s.stock,wildFruit:0,riverFish:0});
 assert.equal(n.clock.minute,s.clock.minute);assert.equal(n.clock.layout,"lopes");
 assert.deepEqual(n.plots,Object.fromEntries(Object.entries(s.plots).map(([k,v])=>[plotMap[k],v])));
 assert.deepEqual(n.objects,Object.fromEntries(Object.entries(s.objects).map(([k,v])=>[objectMap[k],v])));
 assert.deepEqual([n.x,n.y],[17,22]);
 assert.deepEqual(parseLopesImport(exportSave(s),farm).state,n);
 assert.deepEqual(parseSave(exportSave(n),farm).state,n);assert.equal(parseSave(exportSave(n),legacy).ok,false);
});
test("migração de interiores e posição na vila; arquivos inválidos rejeitados",()=>{
 for(const area of ["home","store","chapel","village"]){
  const s=legacy.fresh();Object.assign(s,{area,x:area==="village"?0:10,y:area==="village"?8:12});
  const r=convertLopesSave(s);assert.ok(r.ok,r.error);
  assert.equal(r.state.area,area==="village"?"farm":area);assert.deepEqual([r.state.x,r.state.y],area==="village"?[40,38]:[10,12]);
 }
 assert.equal(parseLopesImport("{}",farm).ok,false);assert.equal(convertLopesSave({...legacy.fresh(),plots:{"99,99":null}}).ok,false);
 assert.equal(parseLopesImport(JSON.stringify({...legacy.fresh(),money:-2}),farm).ok,false);
});
test("renderer funcional: construções, terreno, plantas e interiores em chunks (Canvas simulado)",()=>{
 const original=globalThis.document,alloc=[];
 function canvas(){const ctx=new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});return {width:0,height:0,getContext:()=>ctx};}
 globalThis.document={createElement(){const c=canvas();alloc.push(c);return c;}};
 try{const s=farm.fresh(),r=createRenderer({canvas:canvas(),farm,reducedMotion:true});r.draw(s,null,0);assert.ok(alloc.length>0);r.draw(s,null,20);assert.ok(r.cacheStats().hits>0);r.setMode("overview");r.draw(s,null,30);assert.ok(r.cacheStats().size<=48);enter(s,"home");r.draw(s,null,40);assert.ok(farm.isRoom(s.area));}
 finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});
