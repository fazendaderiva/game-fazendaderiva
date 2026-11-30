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
  s.tool="hand";farm.action(s);assert.equal(s.money,20);assert.equal(s.stock.milho,1);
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
  const s=farm.fresh();s.x=4;s.y=4;s.face="up";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"home");s.area="farm";s.y=4;s.face="up";
  s.x=15;assert.ok(farm.action(s).kind!=="shop");s.area="village";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"store");s.x=10;s.y=7;s.face="up";assert.equal(farm.action(s).kind,"shop");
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
  s.tool="hand";farm.action(s);assert.equal(s.money,70);assert.equal(s.stock.cafe,1);assert.equal(s.plots["3,7"].established,true);
  assert.equal(s.plots["3,7"].age,2);
  for(let i=0;i<3;i++){s.plots["3,7"].wet=true;farm.sleep(s,()=>0);}
  farm.action(s);assert.equal(s.money,70);assert.equal(s.stock.cafe,2);assert.ok(farm.valid(s));
  s.tool="axe";farm.action(s);assert.equal(s.plots["3,7"],null);
});
test("migração v2 preserva recursos, posições e culturas",()=>{
  const s=farm.fresh();s.version=2;delete s.seeds.cafe;s.money=123;s.x=7;s.wood=4;s.stone=2;s.plots["3,7"]={type:"tomate",age:1,wet:true};
  const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.version,6);assert.equal(m.money,123);assert.equal(m.x,7);assert.equal(m.wood,4);assert.equal(m.stone,2);assert.equal(m.seeds.cafe,0);assert.deepEqual(m.plots["3,7"],s.plots["3,7"]);assert.equal(s.version,2);
});

test("animais produzem só quando alimentados e cuidados; coleta não duplica",()=>{
 const s=farm.fresh();s.money=200;farm.buyAnimal(s,"hen");farm.buyAnimal(s,"cow");assert.equal(s.money,45);
 farm.buy(s,"racao");farm.buy(s,"capim");farm.animalAction(s,"hen",0,"feed");farm.animalAction(s,"cow",0,"feed");farm.animalAction(s,"hen",0,"care");farm.animalAction(s,"cow",0,"care");assert.equal(s.energy,90);
 farm.animalAction(s,"hen",0,"care");assert.equal(s.energy,90);farm.sleep(s,()=>.99);assert.equal(s.animals.hen[0].pending,1);assert.equal(s.animals.cow[0].pending,1);
 farm.sleep(s,()=>.99);assert.equal(s.animals.hen[0].pending,1);
 farm.animalAction(s,"hen",0,"collect");farm.animalAction(s,"cow",0,"collect");farm.animalAction(s,"hen",0,"collect");assert.equal(s.stock.ovo,1);assert.equal(s.stock.leite,1);
});
test("limites do galinheiro, alimentação com milho e estoque pendente",()=>{
 const s=farm.fresh();s.money=1000;for(let i=0;i<7;i++)farm.buyAnimal(s,"hen");assert.equal(s.animals.hen.length,6);assert.equal(s.money,790);
 s.stock.milho=4;for(let i=0;i<4;i++){farm.animalAction(s,"hen",0,"feed","milho");farm.animalAction(s,"hen",0,"care");farm.sleep(s,()=>.99);}
 assert.equal(s.stock.milho,0);assert.equal(s.animals.hen[0].pending,3);assert.ok(farm.valid(s));
});
test("despensa, cozinha e venda sem consumo em receita inválida",()=>{
 const s=farm.fresh();s.keepHarvest=true;s.x=3;s.y=6;s.plots["3,7"]={type:"milho",age:1,wet:false};s.tool="hand";farm.action(s);assert.equal(s.stock.milho,1);assert.equal(s.money,20);
 farm.craft(s,"fuba");assert.equal(s.stock.milho,1);assert.equal(s.energy,90);
 s.stock.milho=2;s.stock.leite=5;s.stock.ovo=1;s.stock.acucar=1;farm.craft(s,"fuba");farm.craft(s,"queijo");farm.craft(s,"doce");farm.craft(s,"broa");
 assert.equal(s.stock.milho,0);assert.equal(s.stock.leite,0);assert.equal(s.stock.ovo,0);assert.equal(s.stock.acucar,0);assert.equal(s.stock.queijo,1);assert.equal(s.stock.doce,1);assert.equal(s.stock.broa,1);
 farm.sellGood(s,"broa");assert.equal(s.money,82);farm.sellGood(s,"broa");assert.equal(s.money,82);
});
test("novas estações acessíveis, colisões e migração v3",()=>{
 const s=farm.fresh();for(const [kind,b] of Object.entries(farm.stations)){s.x=b.door;s.y=17;s.face="up";assert.equal(farm.action(s).kind,kind);assert.equal(farm.move(s,"up"),false);}
 s.x=7;s.y=12;s.money=200;s.version=3;delete s.stock;delete s.animals;delete s.keepHarvest;
 const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.version,6);assert.equal(m.x,7);assert.equal(m.money,200);assert.equal(m.animals.hen.length,0);assert.equal(m.keepHarvest,true);
});

test("viagem ida e volta e venda somente na vila",()=>{
 const s=farm.fresh();s.x=19;s.y=4;const day=s.day;assert.ok(farm.move(s,"right"));assert.equal(s.area,"village");assert.equal(s.x,0);assert.equal(s.y,8);assert.ok(farm.valid(s));assert.ok(farm.move(s,"left"));assert.equal(s.area,"farm");assert.equal(s.day,day);assert.equal(s.energy,100);
 s.x=15;s.y=4;s.face="up";assert.ok(farm.action(s).kind!=="shop");s.area="village";assert.equal(farm.action(s).kind,"travel");assert.equal(s.area,"store");s.x=10;s.y=7;s.face="up";assert.equal(farm.action(s).kind,"shop");
});
test("amizade e encomendas sem duplicação",()=>{
 const s=farm.fresh();s.area="village";s.x=12;s.y=7;s.face="up";assert.equal(farm.action(s).id,"ze");farm.talk(s,"ze");farm.talk(s,"ze");assert.equal(s.friends.ze.points,1);
 farm.acceptOrder(s,"ze");farm.deliverOrder(s,"ze");assert.equal(s.money,20);s.stock.milho=2;farm.deliverOrder(s,"ze");assert.equal(s.money,52);assert.equal(s.stock.milho,0);assert.equal(s.friends.ze.points,3);farm.deliverOrder(s,"ze");assert.equal(s.money,52);assert.equal(farm.orderStatus(s,"ze"),"done");s.day=8;assert.equal(farm.orderStatus(s,"ze"),"available");
});
test("feira semanal e preço premium",()=>{
 const s=farm.fresh();s.area="village";s.x=7;s.y=12;s.face="down";s.stock.ovo=2;assert.ok(farm.action(s).kind!=="fair");farm.fairSell(s,"ovo");assert.equal(s.stock.ovo,2);s.day=7;assert.equal(farm.action(s).kind,"fair");farm.fairSell(s,"ovo");assert.equal(s.stock.ovo,1);assert.equal(s.money,30);
});
test("migração v4 preserva despensa, animais e posição",()=>{
 const s=farm.fresh();s.version=4;s.x=15;s.y=4;s.stock.ovo=5;s.stock.queijo=1;s.animals.hen.push({fed:true,cared:true,pending:2});const m=farm.migrate(s);assert.ok(farm.valid(m));assert.equal(m.area,"farm");assert.equal(m.x,15);assert.equal(m.stock.ovo,5);assert.equal(m.stock.queijo,1);assert.equal(m.animals.hen[0].pending,2);
});
