import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateSync} from "node:zlib";
import {rasterProfile,CHUNK_MEMORY_BUDGET} from "../js/raster-profile.js";
import {createAssetManager,graphicAssets} from "../js/graphic-assets.js";
import {repairChurchAtlas,CHURCH_ATLAS_SIZE,WALL_PATCHES} from "../js/church-atlas-r2.js";
import {createRenderer} from "../js/renderer.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
test("densidade independente e orçamento por chunk",()=>{for(const [density,w,h,max] of [[24,384,264,48],[48,768,528,14],[64,1024,704,8]]){const p=rasterProfile(24,density);assert.deepEqual([p.width,p.height,p.maxChunks],[w,h,max]);assert.ok(p.chunkBytes*p.maxChunks<=CHUNK_MEMORY_BUDGET);}assert.throws(()=>rasterProfile(24,50));});
test("PNG indexado com transparência, dimensões e dados válidos",()=>{const png=readFileSync(new URL("../assets/buildings/venda-lab-64.png",import.meta.url));assert.equal(png.readUInt32BE(16),384);assert.equal(png.readUInt32BE(20),256);assert.equal(png[25],3);let offset=8,data=[],transparent=false;while(offset<png.length){const n=png.readUInt32BE(offset),type=png.toString("ascii",offset+4,offset+8);if(type==="IDAT")data.push(png.subarray(offset+8,offset+8+n));if(type==="tRNS")transparent=png[offset+8]===0;offset+=12+n;}assert.equal(inflateSync(Buffer.concat(data)).length,385*256);assert.ok(transparent);});
test("asset deduplicado, validado, com variante em cache e recuperação de erro",async()=>{let loads=0,good=false;const manager=createAssetManager({makeImage:()=>({naturalWidth:384,naturalHeight:256,set src(v){loads++;queueMicrotask(()=>good?this.onload():this.onerror());}}),makeCanvas:()=>({getContext:()=>({drawImage(){}})})});await assert.rejects(manager.load("venda-lab"));good=true;const a=manager.load("venda-lab"),b=manager.load("venda-lab");assert.equal(a,b);const image=await a;assert.equal(loads,2);assert.equal(manager.variant("venda-lab",64),image);const v=manager.variant("venda-lab",48);assert.deepEqual([v.width,v.height],[288,192]);assert.equal(manager.variant("venda-lab",48),v);assert.equal(manager.stats().variants,1);});
test("câmera, clique, cache e estado iguais nas três resoluções (Canvas simulado)",()=>{const old=globalThis.document,allocated=[];const ctx=()=>new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});const canvas={getContext:ctx};globalThis.document={createElement(){const c={getContext:ctx};allocated.push(c);return c;}};try{const farm=createNeighborsFarm(),s=farm.fresh();Object.assign(s,{area:"lopes",x:40,y:39,face:"up"});s.clock=farm.clockFor(s,600);const initial=JSON.stringify(s),r=createRenderer({canvas,farm,reducedMotion:true});for(const density of [24,48,64]){r.setGraphicTile(density);r.draw(s,null,0);assert.deepEqual(r.tileAt(canvas.width/2,canvas.height/2),{x:40,y:39});assert.deepEqual(r.anchor(40,39),{x:canvas.width/2,y:canvas.height/2-density/2});assert.ok(r.cacheStats().size<=r.rasterStats().maxChunks);assert.ok(r.rasterStats().cacheBytesUpper<=CHUNK_MEMORY_BUDGET);assert.equal(JSON.stringify(s),initial);}assert.ok(allocated.some(c=>c.width===1024));}finally{globalThis.document=old;}});

test("R2 repara franja externa e substitui muretas sem tocar fachada, torre, escada ou palmeira",()=>{
 const {width:w,height:h}=CHURCH_ATLAS_SIZE,bytes=new Uint8ClampedArray(w*h*4);
 const set=(x,y,rgba)=>bytes.set(rgba,(y*w+x)*4),get=(x,y)=>Array.from(bytes.slice((y*w+x)*4,(y*w+x)*4+4));
 const solid=[144,62,35,255],matte=[210,112,61,80];
 for(let y=100;y<110;y++)for(let x=80;x<90;x++)set(x,y,solid);
 set(79,105,matte);set(250,105,matte);set(50,500,matte);set(20,600,matte);set(650,120,matte);
 repairChurchAtlas(bytes,w,h);
 assert.deepEqual(get(79,105),[0,0,0,0]);assert.equal(get(80,105)[3],160);
 assert.deepEqual(get(85,105),solid);
 for(const [x,y] of [[250,105],[50,500],[20,600],[650,120]])assert.deepEqual(get(x,y),matte);
 for(const [x,y,ww,hh] of Object.values(WALL_PATCHES)){
  for(let j=y;j<y+hh;j++)for(let i=x;i<x+ww;i++)assert.equal(get(i,j)[3],255);
  assert.ok(get(x+3,y+3)[0]>190);
 }
 assert.deepEqual(get(530,320),[0,0,0,0]); // outside the narrow side slot
});
test("R2 prepara atlas uma vez, usa variantes do canvas corrigido e contabiliza memória sem duplicação",async()=>{
 const {width:w,height:h}=CHURCH_ATLAS_SIZE;let reads=0,writes=0,loads=0;
 const manager=createAssetManager({makeImage:()=>({naturalWidth:w,naturalHeight:h,set src(v){loads++;queueMicrotask(()=>this.onload());}}),
  makeCanvas:()=>({getContext:()=>({drawImage(){},getImageData(){reads++;return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){writes++;}})})});
 const id="igreja-b1-objects";assert.equal(typeof graphicAssets[id].prepare,"function");
 const [a,b]=await Promise.all([manager.load(id),manager.load(id)]);
 assert.equal(a,b);assert.equal(manager.variant(id,64),a);
 assert.equal(reads,1);assert.equal(writes,1);assert.equal(loads,1);
 assert.equal(manager.stats().decodedBytes,w*h*4);
 const v=manager.variant(id,48);assert.deepEqual([v.width,v.height],[576,528]);
 assert.equal(manager.stats().decodedBytes,(w*h+576*528)*4);
 assert.ok(manager.release(id));assert.equal(manager.stats().decodedBytes,0);
});
