// Browser-side offline exporter; only the static ground layer, no actors, shadows or buildings.
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createAssetManager} from "../js/graphic-assets.js?v=0.8.3";
import {createPictorialArtV5} from "../js/art-pictorial-v5.js?v=0.8.3";
import {loadBinaryLandscape,createBinaryVergeCache} from "../js/landscape-binary.js?v=0.8.3";
import {terrainRasterKey} from "../js/terrain-raster.js?v=0.8.3";
import {binaryLandscape} from "../js/landscape-binary-index.js?v=0.8.3";
export async function bakeTerrain(density=64){
 if(![24,48,64].includes(density))throw Error("Densidade inválida");
 const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
 const assets=createAssetManager(),bytes=await loadBinaryLandscape();
 await Promise.all(["lopes-materials-v2","lopes-objects-v2","lopes-verges"].map(id=>assets.load(id)));
 const art=createPictorialArtV5(map,assets,density,{cache:createBinaryVergeCache(bytes)}),files=[],manifest={};
 for(const id of Object.keys(binaryLandscape)){
  const [x,y]=id.split(",").map(Number),chunk={x,y,w:16,h:16},c=document.createElement("canvas");c.width=c.height=16*density;
  const ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.scale(density/24,density/24);ctx.translate(-x*24,-y*24);
  if(!art.drawGroundChunk(ctx,map,terrain,chunk,24))throw Error("Falha de composição "+id);
  const data=c.toDataURL("image/webp",.95);if(!data.startsWith("data:image/webp;base64,"))throw Error("WebP indisponível");
  const file=x+"-"+y+"-"+density+".webp";manifest[id]={key:terrainRasterKey(terrain,chunk,store,entry,density),file};files.push({file,data:data.split(",")[1]});
 }
 return {density,manifest,files};
}
