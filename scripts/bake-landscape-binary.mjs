// node scripts/bake-landscape-binary.mjs (after bake-landscape.mjs)
import {writeFileSync,mkdirSync} from "node:fs";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {prepareVerge,maskSignature} from "../js/landscape-verges.js?v=0.8.3";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y),records={},parts=[];
let offset=0;
for(let y=16;y<=48;y+=16)for(let x=16;x<=48;x+=16){
 const chunk={x,y,w:16,h:16},raw=prepareVerge(terrain,chunk,store,entry);
 records[x+","+y]={signature:maskSignature(terrain,chunk,store,entry),offset,length:raw.length};parts.push(raw);offset+=raw.length;
}
mkdirSync(new URL("../assets/terrain/",import.meta.url),{recursive:true});
writeFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url),Buffer.concat(parts));
writeFileSync(new URL("../js/landscape-binary-index.js",import.meta.url),"// Gerado por scripts/bake-landscape-binary.mjs.\nexport const binaryLandscape=Object.freeze("+JSON.stringify(records)+");\n");
