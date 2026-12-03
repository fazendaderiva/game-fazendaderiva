import test from "node:test";
import assert from "node:assert/strict";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {lopesPoints} from "../js/lopes-content.js";
import {COMMUNITY_ZONE,communityArtPlan} from "../js/community-art-plan.js";
import {VENDA_REGION,createPictorialRegionIndex,createRegionPainter,intersection} from "../js/pictorial-regions.js";
import {REGION_BUDGET,regionBytes,regionWindow,chooseRegions,affectedChunks,createRegionStream,nextPrefetchChunk} from "../js/regional-art-stream.js";
import {createAssetManager,graphicAssets} from "../js/graphic-assets.js";
import {createChunkCache,visibleChunks} from "../js/chunks.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),index=createPictorialRegionIndex(),start={x:40,y:39},far={x:70,y:40};
const tick=()=>new Promise(r=>setTimeout(r,0));
function fakeAssets(){
 const loaded=new Set(),pending=new Map(),requests=[];
 return {loaded,pending,requests,has:id=>loaded.has(id),variant:id=>loaded.has(id)?{id}:null,release:id=>loaded.delete(id),load(id){requests.push(id);return new Promise((resolve,reject)=>pending.set(id,{resolve:()=>{loaded.add(id);pending.delete(id);resolve({id});},reject:()=>{pending.delete(id);reject(Error("offline"));}}));}};
}
test("cartografia de autoria preserva posições oficiais e distingue pinturas de planos",()=>{
 const before=JSON.stringify(map),plan=communityArtPlan(map,lopesPoints);
 assert.equal(plan.length,5);assert.equal(plan.filter(p=>p.assetId).length,1);assert.equal(plan[0].assetId,VENDA_REGION.id);
 for(const p of plan){assert.ok(p.bounds.x>=COMMUNITY_ZONE.x&&p.bounds.y>=COMMUNITY_ZONE.y);assert.ok(p.bounds.x+p.bounds.w<=COMMUNITY_ZONE.x+COMMUNITY_ZONE.w);for(const a of p.anchors){assert.deepEqual(a,{id:a.id,x:lopesPoints.find(q=>q.id===a.id).x,y:lopesPoints.find(q=>q.id===a.id).y});}}
 for(let i=0;i<plan.length;i++)for(let j=0;j<i;j++)assert.equal(intersection(plan[i].bounds,plan[j].bounds),null);
 assert.ok(lopesPoints.find(p=>p.id==="church").y<lopesPoints.find(p=>p.id==="court").y);assert.equal(JSON.stringify(map),before);
});
test("orçamento estima fonte nativa e variantes e prioriza região visível",()=>{
 const p=VENDA_REGION;assert.equal(regionBytes(p,64),4718592);assert.equal(regionBytes(p,48),7372800);assert.equal(regionBytes(p,24),5382144);
 const b={...p,id:"other",x:50},idx=createPictorialRegionIndex([p,b]);
 const chosen=chooseRegions(idx,"lopes",{x:35,y:33,w:8,h:8},64,new Set(),{budget:regionBytes(p,64)});
 assert.deepEqual(chosen.desired.map(r=>r.id),[p.id]);assert.ok(chosen.bytes<=REGION_BUDGET);
 const edge=chooseRegions(index,"lopes",regionWindow(map,{x:65,y:40}).rect,64,new Set([p.id]));assert.ok(edge.desired.length);
 assert.equal(chooseRegions(index,"lopes",regionWindow(map,far).rect,64,new Set([p.id])).desired.length,0);
});
test("fonte real pode sair e voltar sem cache duplicado; deduplica requisições",async()=>{
 const a=fakeAssets(),events=[],s=createRegionStream({index,assets:a,onChange:(p,k)=>events.push(k)});
 const near=regionWindow(map,start).rect,away=regionWindow(map,far).rect,id=VENDA_REGION.id;
 s.update("lopes",near);s.update("lopes",near);await tick();assert.deepEqual(a.requests,[id]);a.pending.get(id).resolve();await tick();
 assert.deepEqual(s.stats().resident,[id]);assert.equal(s.stats().bytes,regionBytes(VENDA_REGION,64));
 s.update("lopes",away);assert.equal(s.stats().bytes,0);assert.equal(a.has(id),false);assert.equal(s.stats().evictions,1);
 s.update("lopes",near);await tick();a.pending.get(id).resolve();await tick();assert.equal(s.stats().loads,2);assert.ok(s.stats().peak<=REGION_BUDGET);assert.ok(events.includes("evicted"));
 s.stop();assert.equal(a.has(id),false);
});
test("mudança de janela durante download não publica região obsoleta; falha usa fallback",async()=>{
 const a=fakeAssets(),s=createRegionStream({index,assets:a}),id=VENDA_REGION.id,near=regionWindow(map,start).rect,away=regionWindow(map,far).rect;
 s.update("lopes",near);await tick();s.update("lopes",away);a.pending.get(id).resolve();await tick();assert.equal(a.has(id),false);assert.equal(s.stats().loads,0);
 s.update("lopes",near);await tick();a.pending.get(id).reject();await tick();assert.deepEqual(s.stats().failed,[id]);assert.equal(s.stats().errors,1);
 s.update("lopes",near);await tick();assert.equal(a.requests.length,2);s.update("lopes",away);s.update("lopes",near);await tick();assert.equal(a.requests.length,3);
 s.stop();a.pending.get(id).resolve();await tick();assert.equal(a.has(id),false);
});
test("gerenciador libera fonte e variantes, pintor vivo não mantém referência antiga",async()=>{
 const id=VENDA_REGION.id,m=graphicAssets[id],a=createAssetManager({makeImage:()=>({naturalWidth:m.width,naturalHeight:m.height,set src(v){queueMicrotask(()=>this.onload());}}),makeCanvas:()=>({getContext:()=>({drawImage(){}})})});
 const painter=createRegionPainter(index,a,48,{live:true}),chunk={x:32,y:32,w:16,h:16};
 assert.equal(painter.active("lopes",chunk).length,0);await a.load(id);assert.equal(painter.active("lopes",chunk).length,1);assert.equal(a.stats().decodedBytes,regionBytes(VENDA_REGION,48));
 assert.ok(a.release(id));assert.equal(a.stats().decodedBytes,0);assert.equal(painter.active("lopes",chunk).length,0);
});
test("invalidação afeta apenas chunks da pintura e prefetch evita o conjunto visível",()=>{
 const keys=affectedChunks(VENDA_REGION,map);assert.deepEqual(keys,["2,1","3,1","2,2","3,2"]);
 const cache=createChunkCache(8);for(const key of [...keys,"4,2"])cache.get(key,()=>({key}));for(const k of keys)cache.delete(k);assert.ok(cache.has("4,2"));assert.equal(cache.stats().size,1);
 const view=regionWindow(map,start).view,visible=new Set(visibleChunks(map,view,24).map(c=>c.key)),next=nextPrefetchChunk(map,start,{x:60,y:40},k=>visible.has(k),8);
 assert.ok(next&&!visible.has(next.key));assert.equal(nextPrefetchChunk(map,start,{x:60,y:40},()=>false,visible.size),null);
 assert.ok(needsBinary("pictorial-community"));assert.ok(!styleAssets("pictorial-community").includes(VENDA_REGION.id));
});

test("duas fontes disputando o orçamento não são mantidas simultaneamente; janela mais recente vence",async()=>{
 const first=VENDA_REGION,second={...first,id:"church-synthetic",x:50},idx=createPictorialRegionIndex([first,second]),a=fakeAssets(),budget=regionBytes(first,64);
 const s=createRegionStream({index:idx,assets:a,budget}),near={x:35,y:33,w:5,h:5},away={x:60,y:33,w:5,h:5};
 s.update("lopes",near);await tick();assert.deepEqual(a.requests,[first.id]);
 s.update("lopes",away);await tick();assert.equal(a.requests.length,1);
 a.pending.get(first.id).resolve();await tick();assert.equal(a.has(first.id),false);assert.deepEqual(a.requests,[first.id,second.id]);
 a.pending.get(second.id).resolve();await tick();assert.deepEqual(s.stats().resident,[second.id]);assert.equal(s.stats().bytes,budget);assert.ok(s.stats().peak<=budget);
 s.update("lopes",near);assert.equal(a.has(second.id),false);await tick();a.pending.get(first.id).resolve();await tick();assert.deepEqual(s.stats().resident,[first.id]);assert.ok(s.stats().peak<=budget);
});
