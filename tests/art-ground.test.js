import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateSync} from "node:zlib";
import {groundCell,createGroundArt} from "../js/art-ground.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
test("atlas nativo 64: 24 tiles, dados válidos e bordas comuns por família",()=>{
 const png=readFileSync(new URL("../assets/tilesets/lopes-solo-64.png",import.meta.url)),meta=graphicAssets["lopes-solo"];
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[meta.width,meta.height,3]);
 let off=8,parts=[];while(off<png.length){const n=png.readUInt32BE(off);if(png.toString("ascii",off+4,off+8)==="IDAT")parts.push(png.subarray(off+8,off+8+n));off+=n+12;}
 const raw=inflateSync(Buffer.concat(parts));assert.equal(raw.length,513*192);
 const at=(x,y)=>raw[y*513+1+x];
 for(let row=0;row<3;row++){const base=at(0,row*64),signatures=new Set();for(let col=0;col<8;col++){const data=[];for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=at(col*64+x,row*64+y);if(x===0||y===0||x===63||y===63)assert.equal(v,base);data.push(v);}signatures.add(data.join(","));}assert.equal(signatures.size,8);}
});
test("variações determinísticas, todos os índices e exclusão de terrenos não previstos",()=>{
 const cols=new Set();for(let y=0;y<30;y++)for(let x=0;x<30;x++){const c=groundCell("grass",x,y);assert.deepEqual(c,groundCell("grass",x,y));assert.equal(c.row,0);assert.ok(c.col>=0&&c.col<8);cols.add(c.col);}assert.equal(cols.size,8);
 assert.equal(groundCell("pasture",4,5).row,1);assert.equal(groundCell("plaza",4,5).row,2);for(const t of ["path","water","field","constructor"])assert.equal(groundCell(t,4,5),null);
});
test("atlas respeita zona, geometria lógica e fallback em 24/48/64",()=>{
 const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),x=store.x-1,y=store.y;
 const state=JSON.stringify(map);
 for(const density of [24,48,64]){const image={width:8*density,height:3*density},calls=[],assets={variant:id=>id==="lopes-solo"?image:null},art=createGroundArt(map,assets,density),ctx={drawImage(...args){calls.push(args);},fillRect(){}};
 assert.equal(art.drawGround(ctx,map,()=>"grass",x,y,24),true);const c=groundCell("grass",x,y);assert.deepEqual(calls[0],[image,c.col*density,c.row*density,density,density,x*24,y*24,24,24]);
 assert.equal(art.drawGround(ctx,map,()=>"grass",0,0,24),false);assert.equal(art.drawGround(ctx,map,()=>"water",x,y,24),false);assert.equal(art.drawGround(ctx,map,()=>"path",x,y,24),true);assert.equal(calls.length,1);
 const fallback=createGroundArt(map,{variant:()=>null},density);assert.equal(fallback.drawGround(ctx,map,()=>"grass",x,y,24),true);assert.equal(calls.length,1);}
 assert.equal(JSON.stringify(map),state);
});
