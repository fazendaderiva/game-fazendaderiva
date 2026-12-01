import test from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { createWorld, contains,MAX_INDEX_TILES } from "../js/world.js";
import { createLopesFarm } from "../js/lopes-gameplay.js";
import { createMinimapRenderer,mapOverview } from "../js/overview.js";
import { createRenderer } from "../js/renderer.js";
const farm=createLopesFarm();
const rawTerrain=(m,x,y)=>{let t=m.base;for(const l of m.layers??[])if(l.regions.some(r=>contains(r,x,y)))t=l.type;return t;};
const rawSolid=(m,x,y)=>!!(m.walkable&&!m.walkable.some(r=>contains(r,x,y)))||(m.solids??[]).some(r=>contains(r,x,y))||(m.fixtures??[]).some(p=>p.x===x&&p.y===y);
test("índice de terreno, colisão e cultivo equivale à geometria em todos os tiles",t=>{
 for(const id of farm.world.ids()){
  const m=farm.map(id);
  for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
   assert.equal(farm.world.terrain(id,x,y),rawTerrain(m,x,y));
   assert.equal(farm.world.staticBlocked(id,x,y),rawSolid(m,x,y));
   assert.equal(farm.world.canPlant(id,x,y),(m.fields??[]).some(r=>contains(r,x,y)));
  }
  assert.equal(farm.world.terrain(id,-1,0),null);assert.ok(farm.world.staticBlocked(id,m.width,0));
 }
 const m=farm.map("farm"),samples=Array.from({length:20_000},(_,i)=>[i%m.width,Math.floor(i/m.width)%m.height]);
 const run=fn=>{const start=performance.now();let n=0;for(const [x,y] of samples)if(fn(x,y))n++;return [performance.now()-start,n];};
 const old=run((x,y)=>rawTerrain(m,x,y)==="path"||rawSolid(m,x,y));
 const now=run((x,y)=>farm.world.terrain(m.id,x,y)==="path"||farm.world.staticBlocked(m.id,x,y));
 assert.equal(old[1],now[1]);t.diagnostic("20 mil consultas: geometria "+old[0].toFixed(2)+" ms; índice "+now[0].toFixed(2)+" ms (Node, não FPS)");
});
test("região acima do limite do índice mantém geometria sem alocação de grade",()=>{
 const m={id:"big",kind:"outdoor",base:"grass",width:2048,height:1024,spawn:{x:0,y:0},layers:[{type:"water",regions:[{x:10,y:10,w:2,h:5}]}],solids:[{x:10,y:10,w:2,h:5}],portals:[]};
 assert.ok(m.width*m.height>MAX_INDEX_TILES);const w=createWorld([m]);assert.equal(w.terrain("big",10,10),"water");assert.ok(w.staticBlocked("big",11,14));assert.ok(!w.staticBlocked("big",12,14));
});
function canvas(width=160,height=152){
 const counts={fill:0,draw:0},ctx=new Proxy({fillRect(){counts.fill++;},drawImage(){counts.draw++;},measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 return {width,height,counts,getContext:()=>ctx};
}
test("minimapa: 100 movimentos reutilizam fundo; objetos, região e dimensão o invalidam",t=>{
 const s=farm.fresh(),screen=canvas(),surfaces=[],r=createMinimapRenderer(screen,farm,{makeCanvas:()=>{const c=canvas();surfaces.push(c);return c;}});
 r.draw(s);const initial=surfaces[0].counts.fill,old=mapOverview(farm,s).tiles.length;
 for(let i=0;i<100;i++){s.x=17+i%2;const m=r.draw(s);assert.equal(m.markers.at(-1).x,s.x);}
 assert.equal(r.stats().rebuilds,1);assert.equal(surfaces[0].counts.fill,initial);assert.equal(screen.counts.draw,101);
 delete s.objects[Object.keys(s.objects)[0]];r.draw(s);assert.equal(r.stats().rebuilds,2);
 Object.assign(s,{area:"home",x:10,y:12});r.draw(s);assert.equal(r.stats().rebuilds,3);
 screen.width++;r.draw(s);assert.equal(r.stats().rebuilds,4);
 t.diagnostic("100 movimentos: "+old*100+" amostras de terreno evitadas, fundo reutilizado 100 vezes");
});
test("renderer não invalida arte em troca de ferramenta, dinheiro, energia ou hora; plantio e estação invalidam",()=>{
 const previous=globalThis.document;let alloc=0;globalThis.document={createElement(){alloc++;return canvas();}};
 try{
  const s=farm.fresh(),r=createRenderer({canvas:canvas(),farm,reducedMotion:true});r.draw(s,null,0);const first=alloc;
  s.tool="water";s.energy--;s.money++;s.clock.minute+=10;r.draw(s,null,10);assert.equal(alloc,first);
  s.plots["11,25"]={type:"milho",age:0,wet:false};r.draw(s,null,20);assert.ok(alloc>first);const after=alloc;
  s.day=15;r.draw(s,null,30);assert.ok(alloc>after);
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
