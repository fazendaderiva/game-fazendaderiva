import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm,parseNeighborsImport} from "../js/neighbors-world.js";
import {createFarm} from "../js/farm.js";
import {exportSave,parseSave} from "../js/persistence.js";
import {SEMANTIC_LOG_LIMIT} from "../js/semantic-events.js";
const f=createNeighborsFarm(),project="restore-social-center";
const visit=s=>Object.assign(s,{area:"lopes",x:68,y:38,face:"up"});
const events=s=>f.semanticEvents.recent(s);
test("escolhas significativas têm IDs estáveis, sem duplicação diária nem despedidas",()=>{
 const s=visit(f.fresh());const c=f.openConversation(s,"ze");
 assert.equal(c.choose(99),false);assert.equal(events(s).length,0);
 assert.ok(c.choose(0));assert.ok(c.choose(0));
 f.openConversation(s,"ze").choose(0);f.openConversation(s,"ze").choose(2);
 assert.deepEqual(events(s).map(e=>e.detail.choiceId),["ask-story","acknowledge-story"]);
 assert.ok(events(s).every(e=>e.subjectId==="ze"&&e.communityId==="lopes"&&e.actor==="player"));
 assert.ok(f.valid(s));const copy=events(s);copy[0].detail.choiceId="invalid";assert.equal(events(s)[0].detail.choiceId,"ask-story");
});
test("encomendas registram compromisso e cumprimento separadamente, sem registrar falhas",()=>{
 const s=visit(f.fresh());f.deliverOrder(s,"ze");assert.equal(events(s).length,0);
 f.acceptOrder(s,"ze");f.acceptOrder(s,"ze");f.deliverOrder(s,"ze");assert.equal(events(s).length,1);
 s.stock.milho=2;f.deliverOrder(s,"ze");assert.deepEqual(events(s).map(e=>e.kind),["order.accepted","order.delivered"]);assert.ok(f.valid(s));
});
test("mutirão registra aporte e conclusão comunitária mesmo sem jogador presente",()=>{
 const s=visit(f.fresh());f.projects.contribute(s,project,"labor");f.projects.contribute(s,project,"labor");
 assert.equal(events(s).length,1);assert.deepEqual(events(s)[0].detail,{phaseId:"preparation",resource:"labor",quantity:1});
 Object.assign(s,{area:"farm",...f.map("farm").spawn});
 for(let i=0;i<20;i++)f.sleep(s,()=>1);
 const done=events(s).filter(e=>e.kind==="project.phase-completed");
 assert.equal(done.length,2);assert.ok(done.every(e=>e.actor==="community"&&e.area==="lopes"));
 assert.ok(f.valid(s));assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
});
test("partilha registra apenas transferências realizadas",()=>{
 const s=f.fresh(),id="horta-north";f.sleep(s,()=>1);const p=f.neighbors.position(s,id);
 Object.assign(s,{area:p.area,x:p.x+1,y:p.y,face:"left"});
 s.stock.capim=1;f.neighbors.talk(s,id);f.neighbors.gift(s,id,"capim");f.neighbors.gift(s,id,"capim");f.neighbors.receive(s,id);
 assert.deepEqual(events(s).map(e=>e.kind),["neighbor.shared","neighbor.received"]);assert.ok(f.valid(s));
});
test("janela limitada preserva sequência; corrupção e referências falsas são rejeitadas",()=>{
 const s=visit(f.fresh());for(let i=0;i<140;i++){f.openConversation(s,"ze").choose(0);f.sleep(s,()=>1);}
 assert.equal(events(s).length,SEMANTIC_LOG_LIMIT);assert.ok(events(s)[0].seq>1);assert.ok(f.valid(s));
 for(const change of [l=>l.nextSeq++,l=>l.events[0].communityId="other",l=>l.events[0].actor="unknown",l=>l.events[0].day=s.day+1,l=>l.events[0].detail.extra="text",l=>l.events[0].subjectId="missing"]){
  const bad=structuredClone(s);change(bad.semanticLog);assert.equal(parseNeighborsImport(exportSave(bad),f).ok,false);
 }
 assert.deepEqual(parseSave(exportSave(s),f).state,s);
});
test("v13 anterior sem log abre intacto; modo legado permanece sem registro",()=>{
 const s=f.fresh();assert.equal(Object.hasOwn(s,"semanticLog"),false);assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
 const old=createFarm(),v=old.fresh();v.area="village";old.openConversation(v,"ze").choose(0);assert.equal(Object.hasOwn(v,"semanticLog"),false);
});
