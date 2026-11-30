import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
import { cameraView, project, motionPosition } from "../js/camera.js";
const farm=createFarm();
const params={worldWidth:480,worldHeight:456,width:384,height:264};
test("câmera segue centro e limita bordas",()=>{
 const a=cameraView({...params,x:240,y:228});assert.deepEqual(project(a,240,228),{x:192,y:132});
 const b=cameraView({...params,x:0,y:0});assert.equal(b.offsetX,0);assert.equal(b.offsetY,0);
 const c=cameraView({...params,x:480,y:456});assert.equal(c.offsetX,-96);assert.equal(c.offsetY,-192);
});
test("visão geral contém o mundo e câmera centraliza mapas menores",()=>{
 const a=cameraView({...params,x:0,y:0,mode:"overview"}),b=project(a,480,456);assert.ok(a.offsetX>=0&&a.offsetY>=0&&b.x<=384+1e-8&&b.y<=264+1e-8);
 const c=cameraView({...params,worldWidth:100,worldHeight:80,x:0,y:0});assert.deepEqual(project(c,50,40),{x:192,y:132});
});
test("interpolação não extrapola nem altera posição lógica",()=>{
 const s={x:3,y:4},motion={x:2,y:4,start:100};
 assert.deepEqual(motionPosition(s,motion,165),{x:2.5,y:4,walking:true});
 assert.deepEqual(motionPosition(s,motion,400),{x:3,y:4,walking:false});
 assert.deepEqual(s,{x:3,y:4});
});
test("descritor de interação é puro e viagem usa a mesma regra",()=>{
 const s=farm.fresh();s.x=19;s.y=4;s.face="right";const prior=JSON.stringify(s);
 assert.equal(farm.interaction(s).kind,"travel");assert.equal(JSON.stringify(s),prior);
 assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"village");assert.equal(farm.interaction(s),null);
 s.face="left";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"farm");
 s.x=3;s.y=6;s.face="down";assert.equal(farm.interaction(s).tool,"seed");
 farm.action(s);assert.equal(farm.interaction(s).tool,"water");
});
test("compra em lote e rejeição integral de quantidade inválida",()=>{
 const s=farm.fresh();s.money=100;assert.equal(farm.maxBuy(s,"milho"),20);
 farm.buy(s,"milho",5);assert.equal(s.money,75);assert.equal(s.seeds.milho,7);
 for(const qty of [0,-1,1.5,16,Infinity,NaN])farm.buy(s,"milho",qty);
 assert.equal(s.money,75);assert.equal(s.seeds.milho,7);
 farm.buy(s,"racao",3);assert.equal(s.stock.racao,3);assert.equal(s.money,66);
 s.energy=10;farm.buy(s,"tonic",2);assert.equal(s.energy,10);assert.equal(s.money,66);
 farm.buy(s,"tonic");assert.equal(s.energy,60);assert.equal(s.money,51);
});
test("venda e feira compartilham regras atômicas",()=>{
 const s=farm.fresh();s.stock.ovo=5;s.wood=3;farm.sellGood(s,"ovo",3);assert.equal(s.money,44);assert.equal(s.stock.ovo,2);
 farm.sellGood(s,"ovo",3);farm.sellGood(s,"ovo",-1);assert.equal(s.money,44);assert.equal(s.stock.ovo,2);
 farm.sell(s,"wood",3);assert.equal(s.wood,0);assert.equal(s.money,53);
 s.area="village";s.day=6;farm.fairSell(s,"ovo",2);assert.equal(s.stock.ovo,2);
 s.day=7;farm.fairSell(s,"ovo",2);assert.equal(s.stock.ovo,0);assert.equal(s.money,73);
});
test("save v7 continua válido após serialização",()=>{
 const s=farm.fresh();s.area="village";s.x=0;s.y=8;s.stock.queijo=4;s.friends.ze.points=6;assert.ok(farm.valid(JSON.parse(JSON.stringify(s))));assert.equal(s.version,7);
});
