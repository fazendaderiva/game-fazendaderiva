import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { effectFor, effectProgress, particles, rainDrops } from "../js/effects.js";
import { appearances, drawCharacter, drawPortrait } from "../js/sprites.js";
import { createAudio } from "../js/audio.js";
const farm=createFarm();
test("efeitos são disparados somente por trabalho bem-sucedido",()=>{
 const s=farm.fresh();s.x=3;s.y=6;s.face="down";const before=JSON.stringify(s);
 const i=farm.interaction(s);assert.equal(effectFor(i,{energyBefore:100,energyAfter:100,now:100}),null);assert.equal(JSON.stringify(s),before);
 const energyBefore=s.energy;farm.action(s);const e=effectFor(i,{energyBefore,energyAfter:s.energy,now:100});
 assert.equal(e.type,"seed");assert.equal(e.sound,"seed");assert.equal(effectProgress(e,100),0);assert.equal(effectProgress(e,100+e.duration),1);
 assert.ok(particles(e,120).length>0);assert.deepEqual(particles(e,100+e.duration),[]);
});
test("transição e todos os efeitos de ferramenta são parametrizados",()=>{
 for(const tool of ["hoe","seed","water","axe","pick","hand"]){
  const e=effectFor({kind:"work",tool,x:4,y:5},{energyBefore:100,energyAfter:95,now:0});
  assert.equal(e.type,tool);assert.ok(e.duration>0);assert.ok(particles(e,20).every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.alpha>=0));
 }
 const e=effectFor({kind:"travel"},{energyBefore:100,energyAfter:100,now:0});
 assert.equal(e.type,"travel");assert.deepEqual(particles(e,20),[]);assert.equal(effectProgress(e,999),1);
});
test("chuva animada permanece no viewport",()=>{
 const a=rainDrops(384,264,0),b=rainDrops(384,264,1500);
 assert.equal(a.length,36);assert.notDeepEqual(a,b);assert.equal(rainDrops(384,264,100,true).length,64);
 assert.ok(b.every(p=>p.x>=0&&p.x<384&&p.y>=0&&p.y<264));
});
test("personagens distintos e retratos usam a mesma fonte visual",()=>{
 const frames={};for(const id of Object.keys(appearances)){
  const calls=[],ctx={fillStyle:"",fillRect(...args){calls.push([this.fillStyle,...args]);}};
  drawCharacter(ctx,0,0,id);assert.ok(calls.length>10);frames[id]=JSON.stringify(calls);
 }
 assert.equal(new Set(Object.values(frames)).size,Object.keys(appearances).length);
 const ctx={fillRect(){},save(){},restore(){},scale(){}};const canvas={getContext:()=>ctx};
 drawPortrait(canvas,"rosa");assert.equal(canvas.width,72);assert.equal(canvas.height,72);
});
test("áudio indisponível ou desligado nunca impede a partida",async()=>{
 const audio=createAudio({Context:null});assert.equal(audio.supported(),false);
 assert.equal(audio.play("water"),false);audio.setEnabled(true);assert.equal(await audio.unlock(),false);
 audio.setEnvironment({rainy:true,visible:false});assert.equal(audio.play("water"),false);
});
