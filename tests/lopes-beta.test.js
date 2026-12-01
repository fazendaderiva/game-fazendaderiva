import test from "node:test";
import assert from "node:assert/strict";
import { createLopesFarm } from "../js/lopes-gameplay.js";
import { createFarm } from "../js/farm.js";
import { destinations,planDestination,nearbyPlace,ambientAt,paceMs } from "../js/territory-guide.js";
import { createAudio } from "../js/audio.js";
import { motionPosition } from "../js/camera.js";
import { effectFor } from "../js/effects.js";
import { mapMarkers } from "../js/overview.js";
const farm=createLopesFarm();
test("guia: todos os 38 destinos acessíveis, sem executar ações ou consumir energia",t=>{
 const start=farm.fresh(),ds=destinations(farm,start);
 assert.equal(ds.length,38);assert.equal(new Set(ds.map(p=>p.id)).size,38);
 let max=0;
 for(const d of ds){
  const s=farm.fresh(),before=JSON.stringify(s),p=planDestination(farm,s,d.id);
  assert.ok(p,d.name);assert.equal(JSON.stringify(s),before);assert.equal(p.interaction,null);assert.equal(p.total,p.path.length);
  max=Math.max(max,p.total);
  for(const step of p.path){assert.ok(farm.move(s,step.face),d.name);assert.deepEqual([s.x,s.y],[step.x,step.y]);}
  assert.equal(s.area,"farm");assert.ok(Math.abs(s.x-d.x)+Math.abs(s.y-d.y)<=1,d.name);
  assert.equal(s.energy,100);assert.deepEqual(s.stock,start.stock);assert.deepEqual(s.nature,start.nature);assert.ok(farm.valid(s));
 }
 assert.equal(planDestination(farm,start,"missing"),null);
 assert.equal(destinations(farm,{...start,area:"home",x:10,y:12}).length,0);
 const legacy=createFarm();assert.equal(destinations(legacy,legacy.fresh()).length,0);
 t.diagnostic("Maior percurso partindo da fazenda: "+max+" passos; ritmo normal "+(max*.14).toFixed(1)+" s nominal, sem latência de browser.");
});
test("ritmos e interpolação mantêm posição final sem alterar relógio",()=>{
 assert.deepEqual(["relaxed","normal","quick"].map(paceMs),[180,140,110]);
 assert.equal(paceMs("toString"),140);assert.equal(paceMs("invalid"),140);
 const s=farm.fresh(),minute=s.clock.minute;
 for(const pace of ["relaxed","normal","quick"]){
  const duration=Math.min(130,paceMs(pace)-10),motion={x:s.x,y:s.y-1,start:10,duration};
  assert.equal(motionPosition(s,motion,10).walking,true);assert.equal(motionPosition(s,motion,10+duration/2).y,s.y-.5);
  assert.deepEqual(motionPosition(s,motion,10+duration),{x:s.x,y:s.y,walking:false});
 }
 assert.equal(s.clock.minute,minute);assert.equal(nearbyPlace(farm,s).id,"player-farm");
});
test("paisagem sonora: água perto da margem, chuva tem prioridade, interior silencioso",()=>{
 const s=farm.fresh();assert.equal(ambientAt(farm,s),"quiet");
 Object.assign(s,{x:44,y:64});assert.equal(ambientAt(farm,s),"water");
 s.day=Array.from({length:28},(_,i)=>i+1).find(d=>farm.rainy(farm.weatherFor(d)));assert.equal(ambientAt(farm,s),"rain");
 Object.assign(s,{area:"home",x:10,y:12});assert.equal(ambientAt(farm,s),"quiet");
});
test("áudio: loops reutilizam buffers e param quando ocultos ou desativados",async()=>{
 let buffers=0,started=0,stopped=0;
 class Context{
  constructor(){this.state="running";this.sampleRate=100;this.destination={};}
  createGain(){return {gain:{value:0},connect(){},disconnect(){}};}
  createBuffer(n,l){buffers++;const data=new Float32Array(l);return {getChannelData:()=>data};}
  createBufferSource(){return {connect(){},disconnect(){},start(){started++;},stop(){stopped++;}};}
 }
 const audio=createAudio({Context,enabled:true});assert.ok(await audio.unlock());
 audio.setEnvironment({water:true});audio.setEnvironment({water:true});assert.equal(started,1);assert.equal(buffers,1);
 audio.setEnvironment({rainy:true,water:true});assert.equal(started,2);assert.equal(stopped,1);
 audio.setEnvironment({water:true});assert.equal(started,3);assert.equal(buffers,2);
 audio.setEnvironment({water:true,visible:false});assert.equal(stopped,3);
 audio.setEnvironment({water:true});assert.equal(started,4);assert.equal(buffers,2);audio.setEnabled(false);assert.equal(stopped,4);
});
test("feedback natural somente após consumo de energia; minimapa indica estado",()=>{
 const s=farm.fresh(),n=farm.nature.nodes.find(n=>n.kind==="branch");
 const i={kind:"nature",tool:"hand",x:n.x,y:n.y};
 assert.equal(effectFor(i,{energyBefore:100,energyAfter:100,now:0}),null);
 assert.equal(effectFor(i,{energyBefore:100,energyAfter:96,now:0}).sound,"harvest");
 const marker=()=>mapMarkers(farm,s).find(m=>m.kind==="nature"&&m.x===n.x&&m.y===n.y);
 assert.equal(marker().status,"ready");s.nature.taken[n.id]=s.day;assert.equal(marker().status,"resting");s.day+=n.cooldown;assert.equal(marker().status,"ready");
});
test("economia: ciclo inicial de milho permite reinvestimento e mantém saldo positivo",t=>{
 const s=farm.fresh();Object.assign(s,{x:11,y:24,face:"down",tool:"seed"});
 farm.action(s);s.tool="water";farm.action(s);farm.sleep(s,()=>1);s.tool="hand";farm.action(s);
 assert.equal(s.stock.milho,1);const initial=s.money;farm.sellGood(s,"milho");farm.buy(s,"milho");
 assert.equal(s.money,initial+farm.goods.milho.sale-farm.crops.milho.price);assert.ok(s.money>initial);assert.ok(farm.valid(s));
 t.diagnostic("Milho: receita "+farm.goods.milho.sale+", reposição de semente "+farm.crops.milho.price+", margem "+(farm.goods.milho.sale-farm.crops.milho.price)+" antes de outros custos.");
});
test("economia natural: teto de coleta em 28 dias com renovação e temporal",t=>{
 const s=farm.fresh();let revenue=0,energy=0;const results={};
 for(const n of farm.nature.nodes.filter(n=>n.kind!=="observe")){
  const unit=n.kind==="branch"?3:n.kind==="stone"?4:farm.goods[n.kind==="fish"?"riverFish":"wildFruit"].sale;
  let count=0;s.nature.taken={};
  for(s.day=1;s.day<=28;s.day++)if(farm.nature.status(s,n)==="ready"){s.nature.taken[n.id]=s.day;count++;}
  revenue+=count*n.qty*unit;energy+=count*n.energy;results[n.kind]=(results[n.kind]??0)+count*n.qty*unit;
 }
 assert.ok(revenue>0&&energy<2800);assert.ok(results.fish>0&&results.fish<=448);
 t.diagnostic("Teto teórico em 28 dias (sem deslocamentos e sem prêmio da feira): R$ "+revenue+"; energia "+energy+"; "+JSON.stringify(results));
});
