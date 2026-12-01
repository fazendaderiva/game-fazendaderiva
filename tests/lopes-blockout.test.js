import test from "node:test";
import assert from "node:assert/strict";
import { lopesContent } from "../js/lopes-content.js";
import { createBlockout, createBlockoutRenderer } from "../js/blockout.js";
import { containsTile,maskRegions,strokeRegions,ribbonRegions,organicPatch,tileNoise } from "../js/terrain-shapes.js";
import { buildingPixels,profileFor,conditionFor,conservationStates } from "../js/buildings.js";
import { findPath } from "../js/navigation.js";

test("blockout autoral: dimensões, POIs únicos e saída segura",()=>{
 const model=createBlockout(lopesContent);
 assert.deepEqual([model.map.width,model.map.height],[112,88]);assert.equal(model.points.length,27);
 assert.equal(model.points.filter(p=>p.kind==="bridge").length,3);
 assert.equal(model.points.filter(p=>p.kind==="exit").length,5);
 assert.equal(model.map.portals.length,0);
 assert.ok(!model.blocked(model.state.x,model.state.y));
 const invalid=JSON.parse(JSON.stringify(lopesContent));invalid.points[0].x=-1;assert.throws(()=>createBlockout(invalid));
});
test("todos os destinos têm ida e volta, inclusive pelas estradas",t=>{
 const model=createBlockout(lopesContent),start={...model.state},walkable=new Set(["path","bridge","plaza","sport"]);
 const roadBlocked=(x,y)=>model.blocked(x,y)||!walkable.has(model.world.terrain(model.map.id,x,y));
 let max=0;
 for(const p of model.points){
   model.reset();
   const route=model.pathTo(p.x,p.y);assert.ok(route!==null,p.name);
   assert.ok(findPath(model.state,(x,y)=>x===p.x&&y===p.y,roadBlocked,model.map.width*model.map.height)!==null,p.name+" sem acesso pela estrada");
   for(const step of route){assert.ok(model.move(step.face));assert.deepEqual([model.state.x,model.state.y],[step.x,step.y]);}
   assert.deepEqual([model.state.x,model.state.y],[p.x,p.y]);
   const back=model.pathTo(start.x,start.y);assert.ok(back!==null);
   max=Math.max(max,route.length);
 }
 t.diagnostic("27 destinos alcançáveis; maior rota de "+max+" passos.");
});
test("água bloqueia, pontes liberam e edifícios não podem ser atravessados",()=>{
 const m=createBlockout(lopesContent);let water=0,bridges=0,buildings=0;
 for(let y=0;y<m.map.height;y++)for(let x=0;x<m.map.width;x++){
  const type=m.world.terrain(m.map.id,x,y);
  if(type==="water"){assert.ok(m.blocked(x,y));water++;}
  if(type==="bridge"){assert.ok(!m.blocked(x,y));bridges++;}
  if(type==="building"){assert.ok(m.blocked(x,y));buildings++;}
 }
 assert.ok(water>0&&bridges>0&&buildings>0);assert.ok(m.pathTo(46,11));assert.equal(m.pathTo(20,14),null);assert.equal(m.pathTo(-1,0),null);
 Object.assign(m.state,{x:46,y:67});assert.ok(m.move("up"));assert.ok(m.move("up"));assert.ok(m.move("up"));
});
test("renderer de prévia usa chunks, reutiliza cache e alterna panorama",()=>{
 const prev=globalThis.document,alloc=[];
 function canvas(){const ctx=new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});return {width:0,height:0,getContext:()=>ctx};}
 globalThis.document={createElement(){const c=canvas();alloc.push(c);return c;}};
 try{
  const m=createBlockout(lopesContent),c=canvas(),r=createBlockoutRenderer(c,m);r.draw();const count=alloc.length;assert.ok(count>0&&count<=9);r.draw();assert.equal(alloc.length,count);assert.ok(r.stats().hits>0);
  r.setMode("overview");r.draw();assert.equal(alloc.length,count+1);r.draw();assert.equal(alloc.length,count+1);
  assert.deepEqual([alloc.at(-1).width,alloc.at(-1).height],[336,264]);assert.ok(r.tileAt(288,198));
  r.setMode("follow");r.draw();assert.ok(r.stats().size<=48);
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
});

test("croqui cardinal do autor: cruzamento em + e destinos nos setores corretos",()=>{
 const m=createBlockout(lopesContent),c=m.map.crossroads,point=id=>m.points.find(p=>p.id===id);
 for(const id of ["exit-cachoeirinha","horta-north","ranch-north","dairy-north","exit-ermida-secondary"])assert.ok(point(id).y<c.y,id);
 for(const id of ["livestock","horta-east","ranch-east","exit-ermida","exit-ermida-secondary"])assert.ok(point(id).x>c.x,id);
 for(const id of ["dairy-south","serra","exit-south","confluence","football"])assert.ok(point(id).y>c.y,id);
 for(const id of ["player-farm","school","store","exit-choro"])assert.ok(point(id).x<c.x,id);
 assert.equal(point("exit-choro").y,c.y);assert.equal(point("exit-ermida").y,c.y);assert.equal(point("exit-cachoeirinha").x,c.x);
 assert.ok(point("exit-south").x<c.x);assert.ok(point("exit-ermida-secondary").y<point("exit-ermida").y);
 for(const [dx,dy] of [[0,0],[0,-3],[0,3],[-3,0],[3,0]])assert.equal(m.world.terrain(m.map.id,c.x+dx,c.y+dy),"path");
 const walkable=new Set(["path","bridge","plaza","sport"]),blocked=(x,y)=>m.blocked(x,y)||!walkable.has(m.world.terrain(m.map.id,x,y));
 for(const id of ["exit-cachoeirinha","exit-ermida","exit-choro","exit-south"]){const p=point(id);assert.ok(findPath(c,(x,y)=>x===p.x&&y===p.y,blocked),id);}
});
test("igreja e quadra compartilham terreno com quatro tiles livres entre as construções",()=>{
 const m=createBlockout(lopesContent),b=id=>m.map.buildings.find(p=>p.id===id),church=b("church"),court=b("court"),social=b("social-center"),site=m.map.communityGround;
 for(const p of [church,court])assert.ok(p.x>=site.x&&p.y>=site.y&&p.x+p.w<=site.x+site.w&&p.y+p.h<=site.y+site.h);
 assert.ok(church.y+church.h<=court.y-4);assert.ok(social.x>=court.x+court.w);
 for(let y=church.y+church.h;y<court.y;y++)for(let x=church.x;x<church.x+church.w;x++){assert.ok(!m.blocked(x,y));assert.equal(m.world.terrain(m.map.id,x,y),"plaza");}
});

test("blockout 03 conserva todas as âncoras aprovadas na revisão 02",()=>{
 const m=createBlockout(lopesContent);
 const expected={"player-farm":[17,22],"crossroads":[46,40],"church":[57,30],"cross":[49,27],"court":[56,38],"social-center":[68,38],"football":[57,44],"store":[40,38],"school":[27,38],"horta-north":[56,4],"ranch-north":[69,4],"dairy-north":[88,21],"livestock":[98,38],"horta-east":[86,43],"ranch-east":[104,43],"dairy-south":[39,62],"serra":[66,77],"confluence":[7,67],"spring":[108,10],"bridge-river":[46,65],"bridge-creek-north":[46,12],"bridge-creek-west":[4,40],"exit-south":[1,78],"exit-choro":[1,40],"exit-cachoeirinha":[46,1],"exit-ermida":[110,40],"exit-ermida-secondary":[110,22]};
 assert.deepEqual(Object.fromEntries(m.points.map(p=>[p.id,[p.x,p.y]])),expected);
 const buildings={"farm-house":[11,16,10,6],"church":[54,25,8,5],"court":[52,34,10,4],"social-center":[65,34,8,4],"store":[37,34,6,4],"school":[23,34,9,4],"horta-north":[52,6,8,4],"ranch-north":[70,2,8,7],"dairy-north":[84,16,8,5],"livestock":[94,32,8,6],"horta-east":[82,44,8,6],"ranch-east":[100,44,8,6],"dairy-south":[33,56,9,6]};
 assert.deepEqual(Object.fromEntries(m.map.buildings.map(b=>[b.id,[b.x,b.y,b.w,b.h]])),buildings);
 assert.deepEqual(m.map.crossroads,{x:46,y:40});assert.deepEqual(m.map.spawn,{x:17,y:22});
});
test("geração de formas é determinística, compacta e conectada",()=>{
 const mask=maskRegions(10,10,(x,y)=>x>=2&&x<6&&y>=3&&y<8);assert.deepEqual(mask,[{x:2,y:3,w:4,h:5}]);
 const path=strokeRegions(20,20,[[2,2],[7,9],[17,4]],1),blocked=(x,y)=>!path.some(r=>containsTile(r,x,y));
 assert.ok(findPath({x:2,y:2},(x,y)=>x===17&&y===4,blocked,400));
 const args={x:10,y:10,rx:8,ry:6,seed:5};
 assert.deepEqual(organicPatch(20,20,args),organicPatch(20,20,args));assert.equal(tileNoise(3,4,7),tileNoise(3,4,7));
 assert.ok(ribbonRegions(20,20,"x",[[1,3],[5,5],[15,4]]).length>1);
});
test("paisagem: margens orgânicas, três pontes sobre água e nenhuma construção inundada",()=>{
 const m=createBlockout(lopesContent),regions=type=>m.map.layers.find(l=>l.type===type).regions;
 const water=regions("water"),has=(rs,x,y)=>rs.some(r=>containsTile(r,x,y));
 for(const bridge of regions("bridge"))for(let y=bridge.y;y<bridge.y+bridge.h;y++)for(let x=bridge.x;x<bridge.x+bridge.w;x++){assert.ok(has(water,x,y));assert.ok(!m.blocked(x,y));}
 for(const b of m.map.buildings)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)assert.ok(!has(water,x,y),b.id);
 const counts={};for(let y=0;y<m.map.height;y++)for(let x=0;x<m.map.width;x++){const t=m.world.terrain(m.map.id,x,y);counts[t]=(counts[t]??0)+1;if(t==="riparian")assert.ok(!m.blocked(x,y));}
 for(const t of ["hill","ridge","riparian","forest"])assert.ok(counts[t]>0,t);
 assert.ok(water.length>3,"água não deve voltar ao traçado retangular inicial");
});

test("arquitetura: 13 edifícios, perfis distintos e pixels contidos no footprint",()=>{
 const m=createBlockout(lopesContent);
 assert.equal(m.map.buildings.length,13);
 assert.equal(new Set(m.map.buildings.map(b=>profileFor(b).style)).size,10);
 for(const b of m.map.buildings)for(const state of conservationStates){
   const pixels=buildingPixels(b,{condition:state});
   assert.ok(pixels.length>0,b.id);
   assert.deepEqual(buildingPixels(b,{condition:state}),pixels);
   for(const r of pixels){
    assert.ok(r.w>0&&r.h>0&&r.x>=b.x*24&&r.y>=b.y*24&&r.x+r.w<=(b.x+b.w)*24&&r.y+r.h<=(b.y+b.h)*24,b.id);
   }
 }
});
test("conservação afeta somente a arte da escola e do centro social",()=>{
 const m=createBlockout(lopesContent),before=JSON.stringify(m.map);
 for(const b of m.map.buildings){
  const variants=conservationStates.map(condition=>JSON.stringify(buildingPixels(b,{condition})));
  if(["school","social-center"].includes(b.id)){
   assert.equal(conditionFor(b),"closed");assert.equal(new Set(variants).size,3);
  }else{assert.equal(conditionFor(b,"closed"),"restored");assert.equal(new Set(variants).size,1);}
 }
 assert.equal(JSON.stringify(m.map),before);
});
test("renderer invalida cache ao mudar conservação, sem mover jogador ou alterar colisões",()=>{
 const prev=globalThis.document,alloc=[];
 function canvas(){const ctx=new Proxy({measureText:s=>({width:s.length*5})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});return {width:0,height:0,getContext:()=>ctx};}
 globalThis.document={createElement(){const c=canvas();alloc.push(c);return c;}};
 try{
  const m=createBlockout(lopesContent),r=createBlockoutRenderer(canvas(),m);
  const start={...m.state};r.draw();const first=alloc.length;assert.ok(first>0);
  assert.equal(r.condition(),"closed");assert.equal(r.setCondition("unknown"),false);assert.equal(r.stats().size,first);
  assert.equal(r.setCondition("repair"),true);assert.equal(r.stats().size,0);
  r.draw();assert.equal(alloc.length,first*2);assert.equal(r.condition(),"repair");
  r.setCondition("repair");r.draw();assert.equal(alloc.length,first*2);
  assert.deepEqual(m.state,start);assert.ok(m.blocked(23,34));assert.ok(!m.blocked(57,30));
 }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
});
