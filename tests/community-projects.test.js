import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm,createAlpha3Farm,createAlpha2Farm,createAlpha1Farm,parseNeighborsImport} from "../js/neighbors-world.js";
import {createPropertyFarm} from "../js/property-world.js";
import {createFarm} from "../js/farm.js";
import {planClick,stillMatches} from "../js/navigation.js";
import {mapMarkers,createMinimapRenderer} from "../js/overview.js";
import {createRenderer} from "../js/renderer.js";
import {buildingPixels} from "../js/buildings.js";
import {exportSave} from "../js/persistence.js";
import {loadLopesRelease,LOPES_SAVE} from "../js/release-state.js";
const farm=createNeighborsFarm(),projects=farm.projects,id="restore-social-center";
const status=s=>projects.status(s,id);
const record=s=>s.communityProjects.projects[id];
function visit(s){Object.assign(s,{area:"lopes",x:68,y:38,face:"up"});return s;}
test("mural usa interação do domínio, caminho real e minimapa; geografia preservada",()=>{
 const s=farm.fresh();assert.equal(s.version,13);assert.ok(farm.valid(s));
 const gate=farm.portals.find(p=>p.id==="exit-player-farm");Object.assign(s,gate.destination);
 const plan=planClick(farm,s,68,37);assert.ok(plan);assert.equal(plan.interaction.kind,"project");
 for(const step of plan.path)assert.ok(farm.move(s,step.face));s.face=plan.pose.face;assert.ok(stillMatches(farm,s,plan));assert.equal(farm.action(s).id,id);
 assert.ok(mapMarkers(farm,s).some(p=>p.name.includes("Mutirão")));
 assert.deepEqual(farm.map("lopes").buildings,createAlpha3Farm().map("lopes").buildings);
 assert.ok(farm.valid(s));
});
test("contribuições voluntárias debitam exatamente recursos; trabalho limitado e falhas não alteram estado",()=>{
 const s=farm.fresh();s.wood=8;s.stone=6;s.money=100;
 const raw=JSON.stringify(s);projects.contribute(s,id,"wood");assert.equal(JSON.stringify(s),raw);
 visit(s);assert.equal(status(s).local,true);projects.contribute(s,id,"wood");projects.contribute(s,id,"stone");projects.contribute(s,id,"money");projects.contribute(s,id,"labor");
 assert.deepEqual(record(s).phases[0].player,{wood:1,stone:1,money:5,labor:1});assert.deepEqual([s.wood,s.stone,s.money,s.energy],[7,5,95,90]);
 const once=JSON.stringify(s);projects.contribute(s,id,"labor");projects.contribute(s,id,"invalid");assert.equal(JSON.stringify(s),once);
 for(let i=0;i<20;i++)projects.contribute(s,id,"wood");assert.equal(s.wood,0);assert.equal(record(s).phases[0].player.wood,8);
 assert.equal(status(s).complete,false);assert.ok(farm.valid(s));
});
test("moradores concluem ambas as etapas sem visita ou dinheiro do jogador; idempotência",()=>{
 const s=farm.fresh(),money=s.money;
 for(let i=0;i<8;i++)farm.sleep(s,()=>1);
 assert.equal(s.day,9);assert.equal(status(s).condition,"repair");assert.equal(record(s).phases[0].completedDay,9);
 const snapshot=JSON.stringify(s);assert.deepEqual(projects.advance(s),[]);assert.equal(JSON.stringify(s),snapshot);
 for(let i=0;i<8;i++)farm.sleep(s,()=>1);
 assert.equal(s.day,17);assert.equal(status(s).complete,true);assert.equal(status(s).condition,"restored");assert.equal(status(s).completedDay,17);
 assert.equal(s.money,money);assert.deepEqual([s.wood,s.stone],[0,0]);assert.ok(status(s).rows.every(p=>p.resources.every(r=>r.total===r.goal&&r.player===0)));
 assert.ok(status(s).participants.every(p=>p.resources.length>0));assert.ok(farm.valid(s));
 const finished=JSON.stringify(record(s));for(let i=0;i<100;i++){farm.sleep(s,()=>1);assert.ok(farm.valid(s));}assert.equal(JSON.stringify(record(s)),finished);
 visit(s);const old=JSON.stringify(s);projects.contribute(s,id,"money");assert.equal(JSON.stringify(s),old);
});
test("arte de conservação varia apenas por etapa, cache respeita condição e minimapa não recalcula fundo",()=>{
 const s=visit(farm.fresh()),b=farm.map("lopes").buildings.find(b=>b.id==="social-center");
 assert.notDeepEqual(buildingPixels(b,{condition:"closed"}),buildingPixels(b,{condition:"repair"}));assert.notDeepEqual(buildingPixels(b,{condition:"repair"}),buildingPixels(b,{condition:"restored"}));
 const old=globalThis.document,canvas=()=>({width:384,height:264,getContext:()=>new Proxy({measureText:t=>({width:t.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)})});
 globalThis.document={createElement:canvas};
 try{const r=createRenderer({canvas:canvas(),farm,reducedMotion:true}),m=createMinimapRenderer(canvas(),farm,{makeCanvas:canvas});r.draw(s,null,0);m.draw(s);const misses=r.cacheStats().misses;
 s.wood=1;projects.contribute(s,id,"wood");r.draw(s,null,1);m.draw(s);assert.equal(r.cacheStats().misses,misses);assert.equal(m.stats().rebuilds,1);
 for(let i=0;i<8;i++)farm.sleep(s,()=>1);assert.equal(status(s).condition,"repair");r.draw(s,null,2);m.draw(s);assert.ok(r.cacheStats().misses>misses);assert.equal(m.stats().rebuilds,1);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
test("v12 migra integralmente para v13 no dia atual, v7-v11 aceitos, corrupção protegida",()=>{
 const prior=createAlpha3Farm(),old=prior.fresh();for(let i=0;i<9;i++)prior.sleep(old,()=>1);old.money=321;
 const raw=JSON.stringify(old),r=parseNeighborsImport(exportSave(old),farm);assert.ok(r.ok,r.error);assert.equal(r.state.version,13);assert.equal(r.backupSuffix,":before-0.8-alpha4");
 const {version,...before}=old,{version:v,communityProjects,...after}=r.state;assert.deepEqual(after,before);assert.deepEqual(communityProjects,projects.fresh(old.day));
 const data=new Map([[LOPES_SAVE,raw]]),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 assert.ok(loadLopesRelease(db,farm).state.communityProjects);assert.equal(data.get(LOPES_SAVE+":before-0.8-alpha4"),raw);assert.equal(data.get(LOPES_SAVE),raw);
 for(const historical of [createAlpha2Farm(),createAlpha1Farm(),createPropertyFarm(),createFarm()])assert.ok(parseNeighborsImport(exportSave(historical.fresh()),farm).ok);
 assert.deepEqual(parseNeighborsImport(exportSave(r.state),farm).state,r.state);
 r.state.communityProjects.projects[id].phases[1].player.wood=1;assert.equal(parseNeighborsImport(exportSave(r.state),farm).ok,false);
});
