import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {VENDA_REGION,createPictorialRegionIndex,createRegionPainter,hiddenMaskSample,plateSlice} from "../js/pictorial-regions.js";
import {fenceSegments,createLandscapeFenceDomain,landscapePlants,createLandscapeArt} from "../js/art-pictorial-landscape.js";
import {masterMasks} from "../js/art-pictorial-master.js";
import {calibrateMasks} from "../js/art-calibration.js";
import {calibrationOptions} from "../js/art-contract.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store");
const state=farm.fresh();Object.assign(state,{area:"lopes",x:entry.x,y:entry.y+1,face:"up"});
const terrain=(x,y)=>farm.world.terrain(map.id,x,y),fences=createLandscapeFenceDomain(map,terrain,(x,y)=>farm.blocked(state,x,y)),chunk={x:32,y:32,w:16,h:16};
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url)));
function ctx(log=[]){return new Proxy({drawImage(...a){log.push(a);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});}
test("registro indexado valida coordenadas, IDs, feather e sobreposições; consulta múltiplas regiões",()=>{
 const a=VENDA_REGION,b={...a,id:"church-test",x:64},c={...a,id:"other-area",area:"synthetic"};
 const index=createPictorialRegionIndex([a,b,c]);assert.deepEqual(index.query("lopes",chunk),[a]);assert.deepEqual(index.query("synthetic",chunk),[c]);assert.deepEqual(index.query("lopes",{x:60,y:32,w:32,h:16}),[b]);
 assert.deepEqual(index.query("lopes",{x:50,y:32,w:14,h:16}),[]);
 for(const invalid of [{...a,w:0},{...a,feather:8},{...a,x:.5},{...a,native:24}])assert.throws(()=>createPictorialRegionIndex([invalid]));
 assert.throws(()=>createPictorialRegionIndex([a,a]));assert.throws(()=>createPictorialRegionIndex([a,{...a,id:"overlap",x:48}]));
 const synthetic=Array.from({length:64},(_,i)=>({...a,id:"r"+i,x:i*32,y:0})),many=createPictorialRegionIndex(synthetic);
 assert.deepEqual(many.query("lopes",{x:32*50,y:0,w:16,h:16}),[synthetic[50]]);
});
test("pintor regional recorta sem repetir, ignora imagens indisponíveis e áreas distintas",()=>{
 const b={...VENDA_REGION,id:"test-2",x:64},index=createPictorialRegionIndex([VENDA_REGION,b]),image={};
 for(const density of [24,48,64]){const p=createRegionPainter(index,{variant:id=>id===VENDA_REGION.id?image:null},density),active=p.active("lopes",chunk),log=[];
 assert.deepEqual(active,[VENDA_REGION]);assert.deepEqual(p.active("lopes",{x:64,y:32,w:16,h:16}),[]);assert.deepEqual(p.active("other",chunk),[]);
 p.draw(ctx(log),chunk,24,active);assert.deepEqual(log,[[image,...plateSlice(chunk,density,24)]]);
 }
});
test("otimização só ignora amostras ocultas e mantém byte a byte a faixa visível das máscaras",()=>{
 const raw=createBinaryVergeCache(bytes).get(terrain,chunk,store,entry),options=calibrationOptions(2.15,1.1),skip=(c,x,y)=>hiddenMaskSample([VENDA_REGION],x,y);
 const full=calibrateMasks(masterMasks(raw,chunk,store,entry),chunk,store,entry,options);
 const fast=calibrateMasks(masterMasks(raw,chunk,store,entry,skip),chunk,store,entry,options,skip);
 let skipped=0,changed=0;
 for(let j=0;j<raw.h;j++)for(let i=0;i<raw.w;i++){
  const k=(j*raw.w+i)*4,x=chunk.x+(i-.5)/8,y=chunk.y+(j-.5)/8;
  if(skip(chunk,x,y)){skipped++;if(fast.path[k+3]!==full.path[k+3]||fast.shade[k+3]!==full.shade[k+3])changed++;continue;}
  for(const id of ["path","yard","shade"])assert.deepEqual(fast[id].slice(k,k+4),full[id].slice(k,k+4));
 }
 assert.ok(skipped>0&&changed>0);assert.equal(hiddenMaskSample([VENDA_REGION],32.5,38),false);assert.equal(hiddenMaskSample([],40,40),false);
});
test("junções de cerca removem só o poste repetido sem mudar footprints nem extremidades",()=>{
 const p=fences.placements,segments=fenceSegments(p);assert.equal(segments.length,p.length);assert.ok(segments.some(s=>s.joined));
 for(const s of segments){const orig=p.find(q=>q.id===s.id);assert.deepEqual(s.footprint,orig.footprint);assert.equal(s.drawX+s.drawW,s.x+2);assert.equal(s.sourceX+s.sourceW,128);if(s.joined){assert.equal(s.sourceX,14);assert.ok(s.drawX<s.x);}else assert.equal(s.sourceX,0);}
 const single=fenceSegments([p[0]])[0];assert.equal(single.joined,false);
});
test("E reutiliza os mesmos assets da D, vegetação pictórica e colisões; cerca desenhada com recorte de junção",()=>{
 assert.deepEqual(styleAssets("pictorial-landscape-e"),styleAssets("pictorial-landscape"));assert.ok(needsBinary("pictorial-landscape-e"));
 const images=new Map(Object.keys(graphicAssets).map(id=>[id,{id}])),cache=createBinaryVergeCache(bytes),before=JSON.stringify(map),placements=landscapePlants(terrain,fences,true);
 assert.ok(placements.length>landscapePlants(terrain,fences).length);
 for(const density of [24,48,64]){
 const art=createLandscapeArt(map,{variant:id=>images.get(id)},density,{cache,terrain,fences,refined:true,makeCanvas:()=>({getContext:()=>ctx()})}),log=[],context=ctx(log);
 assert.equal(typeof art.drawGroundChunk(context,map,terrain,chunk,24),"function");assert.ok(log.some(a=>a[0]===images.get("venda-ground-d")));
 const entries=art.depthObjects(context,map,{offsetX:-32*24,offsetY:-32*24,width:16*24,height:16*24,scale:1},24);entries.forEach(d=>d.draw());
 assert.ok(log.some(a=>a[0]===images.get("venda-fence-d")&&a[1]===14*density/64));assert.deepEqual(art.fencePlacements,fences.placements);
 }
 assert.equal(JSON.stringify(map),before);
});
