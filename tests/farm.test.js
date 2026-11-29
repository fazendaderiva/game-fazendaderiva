import test from "node:test";
import assert from "node:assert/strict";
import { createFarm } from "../js/farm.js";
const farm=createFarm();
test("estado inicial, limites, colisões e machado",()=>{
  const s=farm.fresh();
  assert.ok(farm.valid(s));
  s.x=0;s.y=0;assert.equal(farm.move(s,"up"),false);
  s.x=6;s.y=6;s.face="down";
  assert.equal(farm.move(s,"down"),false);
  s.tool="axe";farm.action(s);assert.equal(s.wood,3);
  assert.equal(farm.move(s,"down"),true);
  assert.ok(farm.valid(s));
});
test("plantar, regar, dormir e colher milho",()=>{
  const s=farm.fresh();s.x=3;s.y=6;s.face="down";
  farm.action(s);assert.equal(s.seeds.milho,1);
  s.tool="water";farm.action(s);assert.equal(s.energy,85);
  farm.sleep(s,()=>0);assert.equal(s.plots["3,7"].age,1);
  s.tool="hand";farm.action(s);assert.equal(s.money,32);
  assert.equal(s.plots["3,7"],null);
});
test("planta seca não cresce e praga só atinge muda",()=>{
  const s=farm.fresh();s.x=3;s.y=6;s.face="down";
  farm.action(s);farm.sleep(s,()=>0.99);
  assert.equal(s.plots["3,7"].age,0);
  farm.sleep(s,()=>0);assert.equal(s.plots["3,7"],null);
});
test("novos canteiros, compra, venda e energia",()=>{
  const s=farm.fresh();s.x=7;s.y=6;s.face="down";s.tool="hoe";
  farm.action(s);assert.equal(s.plots["7,7"],null);assert.equal(s.energy,95);
  farm.buy(s,"feijao");assert.equal(s.money,12);assert.equal(s.seeds.feijao,1);
  farm.buy(s,"tonic");assert.equal(s.money,12);
  s.wood=1;farm.sell(s,"wood");assert.equal(s.money,15);
  farm.buy(s,"tonic");assert.equal(s.energy,100);assert.equal(s.money,0);
});
test("portas e migração de save",()=>{
  const s=farm.fresh();s.x=4;s.y=4;s.face="up";assert.equal(farm.action(s).kind,"sleep");
  s.x=15;assert.equal(farm.action(s).kind,"shop");
  const old={dia:4,energia:50,dinheiro:90,inventario:{milho:3},plantacoes:Array(100).fill(null)};
  old.plantacoes[41]={tipo:"milho",dias:1,regada:false};
  const m=farm.migrate(old);assert.ok(farm.valid(m));assert.equal(m.day,4);assert.equal(m.money,90);assert.equal(m.plots["3,7"].age,1);
});
