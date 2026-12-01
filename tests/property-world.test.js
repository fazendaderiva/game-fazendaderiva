import { fencedProperty,gatePixels } from "../js/property-map.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createPropertyFarm,propertyPlotMap,propertyObjectMap,convertPropertySave,parsePropertyImport } from "../js/property-world.js";
import { createLopesFarm } from "../js/lopes-gameplay.js";
import { createFarm } from "../js/farm.js";
import { findPath,planClick,stillMatches } from "../js/navigation.js";
import { destinations,planDestination } from "../js/territory-guide.js";
import { createRenderer } from "../js/renderer.js";
import { createMinimapRenderer } from "../js/overview.js";
import { LOPES_SAVE,LEGACY_SAVE,loadLopesRelease } from "../js/release-state.js";
import { exportSave } from "../js/persistence.js";
const farm=createPropertyFarm(),prior=createLopesFarm();
function walk(s,x,y){
 const d=farm.dimensions(s.area),p=findPath(s,(a,b)=>a===x&&b===y,(a,b)=>farm.blocked(s,a,b),d.width*d.height);
 assert.ok(p!==null,s.area+" "+x+","+y);for(const t of p){assert.ok(farm.move(s,t.face));assert.deepEqual([s.x,s.y],[t.x,t.y]);}
}
function travel(s,id){
 const p=farm.portals.find(p=>p.id===id);assert.equal(s.area,p.area);walk(s,p.x,p.y);s.face=p.face;
 const i=farm.interaction(s);assert.equal(i.kind,"travel");assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,p.destination.area);
}
test("propriedade 48×40 cercada, comunidade contínua 112×88 sem horta/instalações antigas",()=>{
 const s=farm.fresh();assert.ok(farm.valid(s));assert.equal(s.version,9);assert.equal(farm.communityArea,"lopes");assert.equal(farm.nature.area,"lopes");
 assert.deepEqual(farm.dimensions("farm"),{width:48,height:40});assert.deepEqual(farm.dimensions("lopes"),{width:112,height:88});
 const m=farm.map("farm"),l=farm.map("lopes");
 assert.equal(m.fields.reduce((n,r)=>n+r.w*r.h,0),40);assert.equal(m.initialPlots.length,18);assert.equal(m.objects.length,11);
 assert.equal(m.buildings.length,4);assert.equal(l.buildings.length,12);assert.equal(l.points.length,27);
 assert.equal(l.buildings.some(b=>["farm-house","hen","cow","kitchen"].includes(b.id)),false);
 assert.notEqual(farm.world.terrain("lopes",15,30),"field");assert.equal(farm.world.terrain("lopes",19,41),"path");
 for(let x=2;x<=45;x++){assert.ok(farm.world.staticBlocked("farm",x,2));assert.ok(farm.world.staticBlocked("farm",x,37));}
 for(let y=3;y<=37;y++){assert.ok(farm.world.staticBlocked("farm",2,y));assert.equal(farm.world.staticBlocked("farm",45,y),y!==11);}
 for(const r of m.fields)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){assert.equal(farm.world.terrain("farm",x,y),"field");assert.ok(!farm.world.staticBlocked("farm",x,y));}
});
test("portais recíprocos: porteira, casa, venda e igreja; clique revalidado",()=>{
 const s=farm.fresh(),gate=farm.portals.find(p=>p.id==="exit-player-farm");
 const p=planClick(farm,s,gate.x,gate.y);assert.equal(p.interaction.kind,"travel");for(const step of p.path)farm.move(s,step.face);s.face=p.pose.face;assert.ok(stillMatches(farm,s,p));farm.action(s);assert.equal(s.area,"lopes");
 travel(s,"enter-store");travel(s,"exit-store");travel(s,"enter-chapel");travel(s,"exit-chapel");travel(s,"enter-player-farm");travel(s,"enter-home");travel(s,"exit-home");assert.ok(farm.valid(s));
});
test("guia local: todos os destinos de ambas as áreas alcançáveis; porteira não aciona sozinha",()=>{
 const s=farm.fresh();
 for(const d of destinations(farm,s)){const p=planDestination(farm,s,d.id);assert.ok(p,d.name);assert.equal(p.interaction,null);}
 assert.equal(destinations(farm,s).length,7);
 travel(s,"exit-player-farm");
 assert.equal(destinations(farm,s).length,35);
 for(const d of destinations(farm,s)){const p=planDestination(farm,s,d.id);assert.ok(p,d.name);assert.equal(p.interaction,null);}
 const p=planDestination(farm,s,"player-farm");for(const t of p.path)farm.move(s,t.face);assert.equal(s.area,"lopes");
});
test("agricultura e produção dentro da propriedade; moradores e natureza continuam nos Lopes",()=>{
 const s=farm.fresh();walk(s,15,12);s.face="down";s.tool="seed";assert.match(farm.action(s).message,/Plantou/);s.tool="water";farm.action(s);assert.ok(s.plots["15,13"].wet);
 const b=farm.stations.hen;walk(s,b.door,b.y+b.h);s.face="up";assert.equal(farm.action(s).kind,"hen");
 const minute=s.clock.minute;farm.tick(s);assert.ok(s.clock.minute>minute);farm.sleep(s,()=>1);assert.equal(s.plots["15,13"].age,1);
 walk(s,15,12);s.face="down";s.tool="hand";farm.action(s);assert.equal(s.stock.milho,1);
 travel(s,"exit-player-farm");const before=JSON.stringify(s.plots);Object.assign(s,{x:15,y:12,face:"down",tool:"hoe"});farm.action(s);assert.equal(JSON.stringify(s.plots),before);
 // Retorna a pose válida antes de testar a natureza e os moradores.
 Object.assign(s,{x:17,y:22,face:"down",tool:"hand"});
 const n=farm.nature.nodes.find(n=>n.id==="branch-west"),p=planClick(farm,s,n.x,n.y);assert.equal(p.interaction.kind,"nature");for(const t of p.path)farm.move(s,t.face);s.face=p.pose.face;farm.action(s);assert.equal(s.wood,2);
 const npc=s.clock.npcs.ze,q=planClick(farm,s,npc.x,npc.y);assert.equal(q.interaction.kind,"npc");for(const t of q.path)farm.move(s,t.face);s.face=q.pose.face;farm.talk(s,"ze");assert.equal(s.friends.ze.points,1);assert.ok(farm.valid(s));
});
test("migração v8->v9: todos os canteiros e objetos remapeados sem perder conteúdo; interiores preservados",()=>{
 assert.equal(Object.keys(propertyPlotMap).length,40);assert.equal(new Set(Object.values(propertyPlotMap)).size,40);assert.equal(Object.keys(propertyObjectMap).length,11);
 const old=prior.fresh();old.money=777;old.stock.queijo=3;old.friends.ze.points=5;old.nature.seen.push("birds");old.plots["11,25"]={type:"cafe",age:3,wet:true,established:true};delete old.objects[Object.keys(old.objects)[0]];
 const raw=JSON.stringify(old),r=convertPropertySave(old,farm);assert.ok(r.ok,r.error);assert.equal(JSON.stringify(old),raw);const n=r.state;
 assert.equal(n.version,9);assert.equal(n.area,"farm");assert.deepEqual([n.x,n.y],[21,10]);assert.ok(farm.valid(n));
 for(const k of ["money","stock","friends","story","nature","animals","seeds","clock","day","energy","wood","stone"])assert.deepEqual(n[k],old[k],k);
 assert.deepEqual(n.plots,Object.fromEntries(Object.entries(old.plots).map(([k,v])=>[propertyPlotMap[k],v])));
 assert.deepEqual(n.objects,Object.fromEntries(Object.entries(old.objects).map(([k,v])=>[propertyObjectMap[k],v])));
 assert.deepEqual(parsePropertyImport(exportSave(old),farm).state,n);assert.deepEqual(parsePropertyImport(exportSave(n),farm).state,n);
 for(const [area,x,y] of [["farm",46,40],["home",10,12],["store",10,12],["chapel",10,12]]){
  const s=prior.fresh();Object.assign(s,{area,x,y});const r=convertPropertySave(s,farm);assert.ok(r.ok,r.error);assert.equal(r.state.area,area==="farm"?"lopes":area);assert.deepEqual([r.state.x,r.state.y],[x,y]);
 }
 assert.ok(parsePropertyImport(exportSave(createFarm().fresh()),farm).ok);assert.equal(parsePropertyImport("{}",farm).ok,false);
});
test("backup da revisão antes da gravação; falha preserva v8",()=>{
 const raw=JSON.stringify(prior.fresh()),v7=JSON.stringify(createFarm().fresh());
 const storage=fail=>{const m=new Map([[LOPES_SAVE,raw],[LEGACY_SAVE,v7]]);return {getItem:k=>m.get(k)??null,setItem(k,v){if(fail)throw Error("quota");m.set(k,v);}};};
 const db=storage(false),r=loadLopesRelease(db,farm);assert.ok(farm.valid(r.state));assert.equal(db.getItem(LOPES_SAVE+":before-0.7.1"),raw);assert.equal(db.getItem(LOPES_SAVE),raw);assert.equal(db.getItem(LEGACY_SAVE),v7);
 const denied=storage(true);assert.ok(loadLopesRelease(denied,farm).blocked);assert.equal(denied.getItem(LOPES_SAVE),raw);
});
test("renderer e minimapa trocam áreas e reutilizam chunks (Canvas simulado)",()=>{
 const original=globalThis.document;let alloc=0;const canvas=()=>({width:576,height:396,getContext:()=>new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)})});
 globalThis.document={createElement(){alloc++;return canvas();}};
 try{const s=farm.fresh(),r=createRenderer({canvas:canvas(),farm,reducedMotion:true}),mini=createMinimapRenderer(canvas(),farm,{makeCanvas:canvas});
  r.draw(s,null,0);mini.draw(s);assert.ok(alloc>0);const first=alloc;r.draw(s,null,10);assert.equal(alloc,first);
  travel(s,"exit-player-farm");r.draw(s,null,20);mini.draw(s);assert.ok(alloc>first);assert.equal(mini.stats().rebuilds,2);assert.ok(r.cacheStats().size<=48);
  travel(s,"enter-player-farm");r.draw(s,null,30);mini.draw(s);assert.equal(mini.stats().rebuilds,3);
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});

test("perímetro reutilizável: quatro orientações, uma única abertura, arte sem barreira no centro",()=>{
 for(const side of ["north","south","east","west"]){
  const r=fencedProperty(48,40,{side,offset:11});
  const expected={north:[11,2,"up"],south:[11,37,"down"],east:[45,11,"right"],west:[2,11,"left"]}[side];
  assert.deepEqual([r.gate.x,r.gate.y,r.face],expected);
  const solid=(x,y)=>r.fences.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
  for(let y=2;y<=37;y++)for(let x=2;x<=45;x++)if(x===2||x===45||y===2||y===37)assert.equal(solid(x,y),x!==r.gate.x||y!==r.gate.y,side+" "+x+","+y);
  const pixels=gatePixels(r.face);
  assert.ok(pixels.every(p=>p.x>=0&&p.y>=0&&p.x+p.w<=24&&p.y+p.h<=24&&p.w>0&&p.h>0));
  for(const p of pixels.filter(p=>p.color!=="#d9c09a"&&p.color!=="#bdab80"))assert.ok(r.face==="left"||r.face==="right"?p.y+p.h<=5||p.y>=19:p.x+p.w<=5||p.x>=19,"vão central deve ficar livre");
 }
 assert.deepEqual(fencedProperty(48,40,23).gate,{x:23,y:37});
 assert.throws(()=>fencedProperty(48,40,{side:"east",offset:2}));
});
test("porteira nordeste: conexão leste/oeste, acesso conectado sem ramal antigo",()=>{
 const s=farm.fresh(),leave=farm.portals.find(p=>p.id==="exit-player-farm"),enter=farm.portals.find(p=>p.id==="enter-player-farm");
 assert.deepEqual([leave.x,leave.y,leave.face],[45,11,"right"]);assert.deepEqual([enter.x,enter.y,enter.face],[13,22,"left"]);
 assert.equal(leave.destination.face,"right");assert.equal(enter.destination.face,"left");
 for(let x=22;x<=45;x++)assert.equal(farm.world.terrain("farm",x,11),"path");
 for(let x=13;x<=20;x++)assert.equal(farm.world.terrain("lopes",x,22),"path");
 assert.notEqual(farm.world.terrain("lopes",17,27),"path");assert.ok(farm.world.staticBlocked("farm",23,37));
 travel(s,"exit-player-farm");assert.deepEqual([s.x,s.y,s.face],[13,22,"right"]);
 const path=findPath(s,(x,y)=>x===46&&y===22,(x,y)=>farm.blocked(s,x,y)||farm.world.terrain("lopes",x,y)!=="path",9856);assert.ok(path);
 travel(s,"enter-player-farm");assert.deepEqual([s.x,s.y,s.face],[45,11,"left"]);
});
test("v9 antigo: salva na antiga porteira sul ou onde entrou a nova cerca, sem perder progresso",()=>{
 for(const [area,x,y,expected] of [["farm",23,37,[23,36]],["lopes",13,24,[14,22]]]){
  const s=farm.fresh();Object.assign(s,{area,x,y,money:721});s.stock.queijo=4;s.nature.seen.push("birds");
  const raw=JSON.stringify(s);assert.equal(farm.valid(s),false);
  const result=parsePropertyImport(exportSave(s),farm);assert.ok(result.ok,result.error);assert.equal(result.backupSuffix,":before-0.7.2");
  assert.deepEqual([result.state.x,result.state.y],expected);assert.ok(farm.valid(result.state));assert.equal(result.state.version,9);
  const {x:a,y:b,face:c,...old}=s,{x:d,y:e,face:f,...next}=result.state;assert.deepEqual(next,old);assert.equal(JSON.stringify(s),raw);
  const db=new Map([[LOPES_SAVE,raw]]),store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
  assert.equal(loadLopesRelease(store,farm).blocked,false);assert.equal(db.get(LOPES_SAVE+":before-0.7.2"),raw);assert.equal(db.get(LOPES_SAVE),raw);
  const denied={getItem:k=>db.get(k)??null,setItem(){throw Error("quota");}};assert.ok(loadLopesRelease(denied,farm).blocked);
 }
 const s=farm.fresh();s.money=444;const r=parsePropertyImport(exportSave(s),farm);assert.deepEqual(r.state,s);assert.equal(r.upgraded,undefined);
 assert.equal(parsePropertyImport(exportSave({...s,x:23,y:37,money:-1}),farm).ok,false);
});
