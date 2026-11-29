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
  const p=farm.fresh();p.x=3;p.y=6;p.face="down";farm.action(p);farm.sleep(p,()=>0);assert.equal(p.plots["3,7"],null);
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

test("calendário, previsão e virada de ano",()=>{
  assert.deepEqual(farm.calendar(14),{year:1,season:"chuvas",date:14});
  assert.deepEqual(farm.calendar(15),{year:1,season:"seca",date:1});
  assert.deepEqual(farm.calendar(29),{year:2,season:"chuvas",date:1});
  const s=farm.fresh();s.day=14;assert.match(farm.sleep(s,()=>.99),/seca/);
  for(let d=1;d<=28;d++)assert.ok(Object.hasOwn(farm.weatherNames,farm.weatherFor(d)));
});
test("chuva rega novas mudas e permite crescer sem ferramenta",()=>{
  const s=farm.fresh();s.day=2;s.x=3;s.y=6;farm.action(s);
  assert.ok(farm.rainy(farm.weatherFor(s.day)));
  assert.equal(s.plots["3,7"].wet,true);assert.equal(s.energy,90);
  farm.sleep(s,()=>.99);assert.equal(s.plots["3,7"].age,1);
});
test("rega manual custa mais na seca com sol",()=>{
  const s=farm.fresh();s.day=15;s.x=3;s.y=6;farm.action(s);s.tool="water";farm.action(s);
  assert.equal(s.energy,83);assert.equal(farm.irrigationCost(s),7);
});
test("cafezal produz novamente e pode ser removido",()=>{
  const s=farm.fresh();s.money=100;farm.buy(s,"cafe");s.x=3;s.y=6;farm.action(s);
  for(let i=0;i<5;i++){s.plots["3,7"].wet=true;farm.sleep(s,()=>.99);}
  s.tool="hand";farm.action(s);assert.equal(s.money,108);assert.equal(s.plots["3,7"].established,true);
  assert.equal(s.plots["3,7"].age,2);
  for(let i=0;i<3;i++){s.plots["3,7"].wet=true;farm.sleep(s,()=>0);}
  farm.action(s);assert.equal(s.money,146);assert.ok(farm.valid(s));
  s.tool="axe";farm.action(s);assert.equal(s.plots["3,7"],null);
});
test("migração v2 preserva recursos, posições e culturas",()=>{
  const s=farm.fresh();s.version=2;delete s.seeds.cafe;s.money=123;s.x=7;s.wood=4;s.stone=2;s.plots["3,7"]={type:"tomate",age:1,wet:true};
  const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.version,3);assert.equal(m.money,123);assert.equal(m.x,7);assert.equal(m.wood,4);assert.equal(m.stone,2);assert.equal(m.seeds.cafe,0);assert.deepEqual(m.plots["3,7"],s.plots["3,7"]);assert.equal(s.version,2);
});
