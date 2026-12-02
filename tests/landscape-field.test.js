import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js";
import {createLandscapeField,landscapeMasks,textureBlocks,landscapeDetails,supportsLandscape} from "../js/landscape-field.js";
import {createPictorialArtV4} from "../js/art-pictorial-v4.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const left={key:"2,2",x:32,y:32,w:16,h:16},right={key:"3,2",x:48,y:32,w:16,h:16};
test("campo visual determinístico, pesos válidos, sem modificar mapa",()=>{
 const before=JSON.stringify(map),field=createLandscapeField(terrain,left,store,entry);
 for(let y=32.1;y<48;y+=.33)for(let x=32.1;x<48;x+=.37){
  const a=field.sample(x,y);assert.deepEqual(a,field.sample(x,y));assert.ok(Math.abs(a.grass+a.path+a.yard-1)<1e-8);assert.ok([a.grass,a.path,a.yard].every(n=>n>=0&&n<=1+1e-8));assert.ok(Number.isFinite(a.shade));
 }
 assert.equal(field.covers(store.x,store.y),true);assert.equal(supportsLandscape("water"),false);assert.equal(supportsLandscape("bridge"),false);assert.equal(JSON.stringify(map),before);
});
test("halo de máscaras coincide nas junções de chunks",()=>{
 const a=landscapeMasks(terrain,left,store,entry),b=landscapeMasks(terrain,right,store,entry);
 for(const k of ["yard","path","shade"])for(let y=0;y<a.h;y++)for(let i=0;i<2;i++){
  const q=(y*a.w+a.w-2+i)*4,r=(y*b.w+i)*4;assert.deepEqual(a[k].slice(q,q+4),b[k].slice(r,r+4));
 }
});
test("atlas em blocos cobre exatamente a superfície nas três densidades",()=>{
 for(const density of [24,48,64])for(const m of [0,1,2]){
  const chunk={x:7,y:9,w:16,h:13},blocks=textureBlocks(chunk,m,density),seen=new Set();
  for(const [sx,sy,sw,sh,x,y,w,h] of blocks){assert.ok(sx>=m*8*density&&sx+sw<=(m+1)*8*density&&sy>=0&&sy+sh<=8*density);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){assert.ok(!seen.has(i+","+j));seen.add(i+","+j);}}
  assert.equal(seen.size,chunk.w*chunk.h);assert.ok(blocks.length<=9);
 }
});
test("vegetação em grupos, sempre em gramado/pastagem e longe do acesso",()=>{
 const details=landscapeDetails(terrain,store,entry);assert.ok(details.length>0);assert.deepEqual(details,landscapeDetails(terrain,store,entry));
 for(const d of details){const x=Math.floor(d.x),y=Math.floor(d.y);assert.ok(["grass","pasture"].includes(terrain(x,y)));assert.ok(Math.abs(x-entry.x)+Math.abs(y-entry.y)>=2);assert.ok(d.size<.5);}
});
function context(log=[]){return new Proxy({drawImage(...args){log.push(args);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("composição em chunk usa buffers reutilizáveis e fallback",()=>{
 for(const density of [24,48,64]){
  let allocated=0;const makeCanvas=()=>{allocated++;const ctx=context();return {width:0,height:0,getContext:()=>ctx};};
  const art=createPictorialArtV4(map,{variant:id=>id==="lopes-materials-v2"?{}:null},density,{makeCanvas});
  const ctx=context(),covered=art.drawGroundChunk(ctx,map,terrain,left,24);
  assert.equal(typeof covered,"function");assert.equal(covered(store.x,store.y),true);assert.equal(allocated,2);
  art.drawGroundChunk(ctx,map,terrain,right,24);assert.equal(allocated,2);
  assert.equal(art.drawGroundChunk(ctx,{id:"farm"},terrain,left,24),null);
  const fallback=createPictorialArtV4(map,{variant:()=>null},density,{makeCanvas});assert.equal(fallback.drawGroundChunk(ctx,map,terrain,left,24),null);
 }
});
test("instrumentação opt-in, só em misses, hook evita duplicar drawGround",()=>{
 const previous=globalThis.document,screen=context(),canvas={getContext:()=>screen};globalThis.document={createElement:()=>({getContext:()=>context()})};
 try{
  const state=farm.fresh();Object.assign(state,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});state.clock=farm.clockFor(state,600);
  const before=JSON.stringify(state);let calls=0,duplicated=0;
  const r=createRenderer({canvas,farm,profileChunks:true,art:{drawGroundChunk(){calls++;return ()=>true;},drawGround(){duplicated++;return true;}}});
  r.draw(state,null,0);const t=r.chunkTimings();assert.ok(t.length>0);assert.equal(t.length,calls);assert.equal(duplicated,0);assert.ok(t.every(v=>v.totalMs>=v.groundMs&&v.groundMs>=0&&v.tiles>0));
  r.draw(state,null,16);assert.deepEqual(r.chunkTimings(),[]);assert.equal(JSON.stringify(state),before);
  const normal=createRenderer({canvas,farm});normal.draw(state,null,0);assert.deepEqual(normal.chunkTimings(),[]);
 }finally{globalThis.document=previous;}
});
