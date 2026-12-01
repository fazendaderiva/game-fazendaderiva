import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {pictorialRegions,pictorialCell,createPictorialArt} from "../js/art-pictorial.js";
import {graphicAssets} from "../js/graphic-assets.js";
test("atlas pictórico WebP tem dimensões e regiões dentro da imagem",()=>{
 const bytes=readFileSync(new URL("../assets/tilesets/lopes-pictorico-lab.webp",import.meta.url)),meta=graphicAssets["lopes-pictorico"];
 assert.equal(bytes.toString("ascii",0,4),"RIFF");assert.equal(bytes.toString("ascii",8,16),"WEBPVP8X");assert.equal(bytes.readUInt32LE(4),bytes.length-8);
 assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[meta.width,meta.height]);assert.ok(bytes[20]&16);
 for(const [x,y,w,h] of Object.values(pictorialRegions)){assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=meta.tilesWide&&y+h<=meta.tilesHigh);}
});
test("materiais pictóricos repetem em 2×2 e preservam tipos não tratados",()=>{
 assert.deepEqual(pictorialCell("grass",0,0),[6,0]);assert.deepEqual(pictorialCell("grass",1,1),[7,1]);assert.deepEqual(pictorialCell("path",2,3),[8,1]);assert.deepEqual(pictorialCell("plaza",1,1),[11,1]);assert.equal(pictorialCell("water",0,0),null);
});
test("arte pictórica independente do domínio; fachada, terreno, atores e fallback nas três densidades",()=>{
 const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),before=JSON.stringify(map);
 const x=store.x,y=store.y,terrain=(a,b)=>a===x&&b===y?"path":"grass";
 for(const density of [24,48,64]){
  const image={},calls=[],ctx=new Proxy({drawImage(...args){calls.push(args);}}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
  const art=createPictorialArt(map,{variant:id=>id==="lopes-pictorico"?image:null},density);
  assert.ok(art.drawGround(ctx,map,terrain,x,y,24));assert.deepEqual(calls[0],[image,(8+x%2)*density,y%2*density,density,density,x*24,y*24,24,24]);
  assert.ok(art.drawBuilding(ctx,map,store,24));assert.ok(calls.some(c=>c[1]===0&&c[2]===0&&c[3]===6*density&&c[4]===4*density));
  art.drawBackdrop(ctx,map,{x:x-4,y:y-2,w:16,h:16},24);assert.ok(calls.some(c=>c[2]===4*density&&c[3]===3*density));
  assert.ok(art.drawActor(ctx,map,"ze",x*24,y*24,24));assert.equal(art.drawActor(ctx,map,"ana",x*24,y*24,24),false);
  assert.equal(art.drawActor(ctx,{id:"farm"},"player",x*24,y*24,24),false);
  const fallback=createPictorialArt(map,{variant:()=>null},density);assert.equal(fallback.drawActor(ctx,map,"ze",x*24,y*24,24),false);assert.ok(fallback.drawBuilding(ctx,map,store,24));
 }
 assert.equal(JSON.stringify(map),before);
});
