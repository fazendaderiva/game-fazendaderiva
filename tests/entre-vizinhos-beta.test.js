import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm,parseNeighborsImport} from "../js/neighbors-world.js";
import {planClick,stillMatches} from "../js/navigation.js";
import {destinations,planDestination} from "../js/territory-guide.js";
import {exportSave,parseSave} from "../js/persistence.js";
const farm=createNeighborsFarm(),id="restore-social-center",MAX=Number.MAX_SAFE_INTEGER;
function go(s,x,y,kind){
 const p=planClick(farm,s,x,y);assert.ok(p);assert.equal(p.interaction.kind,kind);
 for(const step of p.path)assert.ok(farm.move(s,step.face));s.face=p.pose.face;
 assert.ok(stillMatches(farm,s,p));return farm.action(s);
}
function travel(s,id){const p=farm.portals.find(p=>p.id===id);assert.equal(s.area,p.area);assert.equal(go(s,p.x,p.y,"travel").kind,"travel");}
test("Beta: caminho, comércio, vínculo, partilha e mutirão compartilham o mesmo save v13",()=>{
 const s=farm.fresh();farm.sleep(s,()=>1);
 travel(s,"exit-player-farm");travel(s,"enter-horta-north");
 assert.equal(go(s,15,9,"producer").id,"horta-north");
 const before=s.money,h=s.producers.farms["horta-north"],cash=h.cash;
 assert.match(farm.producers.trade(s,"horta-north","buy","capim",1),/Comprou/);assert.equal(s.money,before-5);assert.equal(h.cash,cash+5);
 farm.neighbors.talk(s,"horta-north");farm.neighbors.gift(s,"horta-north","capim");
 assert.equal(s.neighbors.people["horta-north"].points,3);assert.ok(farm.neighbors.context(s,"horta-north").canShare);
 farm.neighbors.receive(s,"horta-north");assert.equal(s.stock.tomate,1);
 assert.match(farm.neighbors.context(s,"horta-north").shareReason,/7 dia/);
 travel(s,"exit-horta-north");
 const target=destinations(farm,s).find(p=>p.id==="project:"+id);assert.ok(target);
 const route=planDestination(farm,s,target.id);assert.ok(route);assert.equal(route.interaction,null);
 assert.equal(go(s,68,37,"project").id,id);assert.ok(farm.projects.status(s,id).local);
 const funds=s.money;farm.projects.contribute(s,id,"money");assert.equal(s.money,funds-5);
 farm.projects.contribute(s,id,"labor");assert.match(farm.projects.status(s,id).actions.find(a=>a.id==="labor").reason,/hoje/);
 assert.ok(farm.valid(s));assert.deepEqual(parseNeighborsImport(exportSave(s),farm).state,s);
});
test("Beta: quatro anos sem jogador mantêm estoque válido e produção periódica",()=>{
 const s=farm.fresh(),money=s.money,totals=Object.fromEntries(farm.producers.profiles.map(p=>[p.id,0]));
 for(let i=0;i<112;i++){
  farm.sleep(s,()=>1);assert.ok(farm.valid(s));assert.equal(s.money,money);
  for(const p of farm.producers.profiles)totals[p.id]+=s.producers.farms[p.id].last.produced;
  if((i+1)%28===0){assert.ok(Object.values(totals).every(n=>n>0));for(const k of Object.keys(totals))totals[k]=0;}
 }
 assert.equal(s.day,113);assert.equal(farm.projects.status(s,id).complete,true);
 assert.equal(s.producers.lastDay,s.day);assert.equal(s.neighbors.lastDay,s.day);assert.equal(s.communityProjects.lastDay,s.day);
 assert.deepEqual(parseSave(exportSave(s),farm).state,s);
});
test("Beta: preços não permitem ganho direto por revenda de produtos acabados",()=>{
 for(const p of farm.producers.profiles)for(const [item,price] of Object.entries(p.offers)){
  const fair=farm.fairPrice(item);if(fair!==null)assert.ok(price>=fair,p.id+":"+item);
  for(const q of farm.producers.profiles)if(q.requests[item]!==undefined)assert.ok(price>=q.requests[item],p.id+":"+q.id+":"+item);
 }
});
test("Beta: limite numérico da venda e produtor reflete o que pode ser comprado sem corromper save",()=>{
 const s=farm.fresh();s.money=100;s.seeds.milho=MAX;
 assert.equal(farm.maxBuy(s,"milho"),0);let before=JSON.stringify(s);farm.buy(s,"milho",1);assert.equal(JSON.stringify(s),before);
 s.stock.capim=MAX;assert.equal(farm.maxBuy(s,"capim"),0);before=JSON.stringify(s);farm.buy(s,"capim",1);assert.equal(JSON.stringify(s),before);
 s.stock.leite=2;s.stock.queijo=MAX;before=JSON.stringify(s);farm.craft(s,"queijo");assert.equal(JSON.stringify(s),before);
 const p=farm.producers.profiles[0];Object.assign(s,{area:p.area,x:p.market.x+1,y:p.market.y,face:"left"});s.producers.farms[p.id].cash=MAX-4;
 assert.equal(farm.producers.quotes(s,p.id).find(q=>q.item==="tomate").max,0);before=JSON.stringify(s);
 farm.producers.trade(s,p.id,"buy","tomate",1);assert.equal(JSON.stringify(s),before);
 assert.ok(farm.valid(s));assert.ok(parseSave(exportSave(s),farm).ok);
});
test("Beta: metas preenchidas aguardam ciclo; interface não oferece contribuição duplicada",()=>{
 const s=farm.fresh();Object.assign(s,{area:"lopes",x:68,y:38,face:"up",wood:8,stone:6,money:30});
 for(let i=0;i<8;i++)farm.projects.contribute(s,id,"wood");
 for(let i=0;i<6;i++){farm.projects.contribute(s,id,"stone");farm.projects.contribute(s,id,"money");}
 let q=farm.projects.status(s,id);assert.equal(q.actions.find(a=>a.id==="wood").available,false);
 assert.match(q.actions.find(a=>a.id==="wood").reason,/Meta/);
 for(let i=0;i<2;i++){farm.projects.contribute(s,id,"labor");farm.sleep(s,()=>1);}
 q=farm.projects.status(s,id);assert.equal(q.index,1);assert.equal(q.condition,"repair");assert.ok(farm.valid(s));
});
