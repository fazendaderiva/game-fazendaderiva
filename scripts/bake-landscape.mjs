// Regerar dados estáticos do Lab 02.1F após mudança na cartografia ou no campo visual.
// node scripts/bake-landscape.mjs
import {writeFileSync} from "node:fs";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {bakeVergeRecord} from "../js/landscape-verges.js?v=0.8.3";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const records={};
for(let y=16;y<=48;y+=16)for(let x=16;x<=48;x+=16){
 const chunk={x,y,w:Math.min(16,map.width-x),h:Math.min(16,map.height-y)};
 records[x+","+y]=bakeVergeRecord(terrain,chunk,store,entry);
}
writeFileSync(new URL("../js/landscape-baked.js",import.meta.url),"// Gerado por scripts/bake-landscape.mjs; não editar manualmente.\nexport const bakedLandscape=Object.freeze("+JSON.stringify(records)+");\n");
