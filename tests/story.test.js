import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
const farm=createFarm();
test("interiores acessíveis, portas simétricas e móveis sólidos",()=>{
 for(const [id,room] of Object.entries(farm.rooms)){
  const s=farm.fresh();Object.assign(s,room.source);
  assert.equal(farm.interaction(s).kind,"travel");assert.equal(farm.move(s,"up"),false);
  assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,id);assert.ok(farm.valid(s));
  const q=[[s.x,s.y]],seen=new Set([farm.key(s.x,s.y)]);
  for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){const a=x+dx,b=y+dy,k=farm.key(a,b);if(!seen.has(k)&&!farm.blocked(s,a,b)){seen.add(k);q.push([a,b]);}}}
  for(const f of room.fixtures){assert.ok(farm.blocked(s,f.x,f.y));assert.ok([[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dy])=>seen.has(farm.key(f.x+dx,f.y+dy))));}
  s.face="down";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,room.source.area);assert.equal(s.x,room.source.x);assert.equal(s.y,room.source.y);assert.ok(farm.valid(s));
 }
});
test("cama e carta da casa",()=>{
 const s=farm.fresh();Object.assign(s,{area:"home",x:7,y:7,face:"up"});
 assert.equal(farm.action(s).kind,"sleep");s.x=12;assert.equal(farm.action(s).id,"letter");
 farm.remember(s,"letter");farm.remember(s,"letter");assert.deepEqual(s.story.memories,["letter"]);
});
test("presentes favoritos e limite diário, histórias desbloqueáveis",()=>{
 const s=farm.fresh();s.area="village";s.stock.milho=2;s.stock.tomate=2;
 farm.talk(s,"ze");assert.equal(farm.canHear(s,"ze"),false);
 farm.gift(s,"ze","milho");assert.equal(s.stock.milho,1);assert.equal(s.friends.ze.points,3);
 farm.gift(s,"ze","tomate");assert.equal(s.stock.tomate,2);
 assert.ok(farm.canHear(s,"ze"));farm.hear(s,"ze");farm.hear(s,"ze");assert.deepEqual(s.story.memories,["ze"]);
 s.day=2;farm.gift(s,"ze","tomate");assert.equal(s.friends.ze.points,4);assert.equal(s.stock.tomate,1);
});
test("festa anual, contribuição única e feira coexistem",()=>{
 const s=farm.fresh();s.area="village";s.x=9;s.y=8;s.face="down";s.stock.milho=3;
 assert.equal(farm.daysToFestival(1),20);farm.celebrate(s,"milho");assert.equal(s.stock.milho,3);
 s.day=21;assert.equal(farm.interaction(s).kind,"festival");assert.ok(farm.fairDay(s.day));farm.celebrate(s,"milho");
 assert.equal(s.stock.milho,2);assert.equal(s.friends.rosa.points,1);assert.deepEqual(s.story.memories,["festa"]);
 farm.celebrate(s,"milho");assert.equal(s.stock.milho,2);s.day=49;farm.celebrate(s,"milho");assert.equal(s.stock.milho,1);assert.equal(s.story.festivalYear,2);assert.ok(farm.valid(s));
});
test("migração v5 preserva posição, amizade, dinheiro, estoque e animais",()=>{
 const s=farm.fresh();s.version=5;delete s.story;s.area="village";s.x=0;s.y=8;s.money=321;s.friends.ze.points=9;s.stock.ovo=4;s.animals.hen.push({fed:true,cared:false,pending:1});
 const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.version,7);assert.equal(m.area,"village");assert.equal(m.x,0);assert.equal(m.money,321);assert.equal(m.friends.ze.points,9);assert.equal(m.stock.ovo,4);assert.equal(m.animals.hen.length,1);assert.deepEqual(m.story.memories,[]);assert.equal(s.version,5);
});
