import test from "node:test";
import assert from "node:assert/strict";
import {createWorld} from "../js/world.js";
import {assignCommunity,createCommunityRegistry} from "../js/communities.js";
import {createNeighborsFarm,neighborsContent,parseNeighborsImport} from "../js/neighbors-world.js";
import {createFarm} from "../js/farm.js";
import {exportSave} from "../js/persistence.js";
const tile=(id,name=id)=>({id,name,kind:"outdoor",width:4,height:4,base:"grass",spawn:{x:1,y:1}});
const other=assignCommunity([tile("test-center","Comunidade sintética"),tile("test-home")],{id:"synthetic",centerArea:"test-center",mapIds:["test-center","test-home"],residents:{"test-person":{name:"Pessoa fictícia"}}});
test("Lopes possui identidade explícita e mapas, moradores e produtores indexados",()=>{
 const f=createNeighborsFarm(),c=f.communities.get("lopes");
 assert.equal(f.primaryCommunity,c);assert.equal(f.communityArea,"lopes");
 assert.equal(c.mapIds.length,9);assert.equal(c.residentIds.length,8);assert.equal(c.producerIds.length,4);
 for(const id of ["farm","lopes","home","store","chapel","neighbor-horta","neighbor-dairy","neighbor-horta-east","neighbor-dairy-north"])assert.equal(f.communities.forArea(id),c);
 assert.equal(f.communities.forArea("village"),undefined);
 assert.equal(f.communities.forResident("ze"),c);assert.equal(f.communities.forResident("horta-north"),c);assert.equal(f.communities.forProducer("horta-north"),c);
 assert.ok(Object.isFrozen(c.mapIds));assert.equal(f.saveVersion,13);
});
test("segunda comunidade sintética coexiste sem substituir o núcleo ativo",()=>{
 const f=createFarm([...other,...neighborsContent]),s=f.fresh();
 assert.deepEqual(new Set(f.communities.ids()),new Set(["lopes","synthetic"]));
 assert.equal(f.communityArea,"lopes");assert.equal(f.communities.forArea("test-home").id,"synthetic");
 assert.equal(f.communities.forResident("test-person").id,"synthetic");
 assert.equal(f.communities.forResident("ze").id,"lopes");
 assert.ok(f.valid(s));assert.equal(s.friends["test-person"],undefined);
 assert.deepEqual(s,createNeighborsFarm().fresh());
});
test("registro rejeita centro ausente, duplicado, moradores repetidos e produtor órfão",()=>{
 const registry=maps=>createCommunityRegistry(createWorld(maps));
 assert.throws(()=>registry([{...tile("orphan"),communityId:"missing"}]),/desconhecida/);
 assert.throws(()=>registry([...other,{...tile("second"),communityId:"synthetic",communityCenter:true}]),/duplicado/);
 assert.throws(()=>registry([...other,{...tile("third"),communityId:"third",communityCenter:true,residents:{"test-person":{}}}]),/Morador duplicado/);
 assert.throws(()=>registry([...other,{...tile("plot"),communityId:"synthetic",producerId:"missing"}]),/sem produtor/);
 assert.throws(()=>assignCommunity(other,{id:"different",centerArea:"test-center",mapIds:["test-center"],residents:{}}),/já atribuída/);
});
test("estado v13 continua sem metadados territoriais e modo legado não muda",()=>{
 const f=createNeighborsFarm(),s=f.fresh();s.money=123;s.friends.ze.points=4;f.sleep(s,()=>1);
 assert.ok(f.valid(s));assert.deepEqual(parseNeighborsImport(exportSave(s),f).state,s);
 assert.equal(Object.hasOwn(s,"communities"),false);
 const old=createFarm();assert.equal(old.communityArea,"village");assert.equal(old.communities.ids().length,0);assert.ok(old.valid(old.fresh()));
});
