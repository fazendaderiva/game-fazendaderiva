import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ART_CONTRACT,ART_SCALE,calibrationFrame,calibrationOptions} from "../js/art-contract.js";
import {calibratedWeights,calibrateMasks,roadDistance} from "../js/art-calibration.js";
import {MASTER_SCALE,masterMasks} from "../js/art-pictorial-master.js";
import {cameraView,project} from "../js/camera.js";
import {tileAt} from "../js/navigation.js";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
import {graphicAssets} from "../js/graphic-assets.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),store=map.buildings.find(b=>b.id==="store"),entry=map.portals.find(p=>p.destination.area==="store"),terrain=(x,y)=>farm.world.terrain(map.id,x,y);
const bytes=new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url)));
test("contrato único e parâmetros finitos, limitados",()=>{
 assert.deepEqual(MASTER_SCALE,ART_SCALE);assert.equal(ART_SCALE.tile,64);assert.ok(Object.isFrozen(ART_CONTRACT));assert.equal(calibrationOptions(-1,99).roadWidth,1.8);assert.equal(calibrationOptions(-1,99).shadowStrength,1.5);assert.deepEqual(calibrationOptions(NaN,Infinity),calibrationOptions());
});
test("estrada visual estreita nas margens, preserva eixo, acesso e áreas distantes",()=>{
 const narrow=calibrationOptions(1.8),wide=calibrationOptions(3);
 assert.equal(roadDistance(40.5,40.5),0);
 assert.equal(calibratedWeights(40.5,40.5,store,entry,1,0,narrow).path,1);
 assert.ok(calibratedWeights(40.5,41.8,store,entry,1,0,narrow).path<calibratedWeights(40.5,41.8,store,entry,1,0,wide).path);
 assert.deepEqual(calibratedWeights(entry.x+.5,entry.y+.5,store,entry,.6,.2,narrow),{path:.6,yard:.2});
 assert.deepEqual(calibratedWeights(90,40.5,store,entry,.9,.1,narrow),{path:.9,yard:.1});
 for(let y=32;y<47;y+=.17)for(let x=32;x<52;x+=.19){const p=calibratedWeights(x,y,store,entry,.7,.2,narrow);assert.ok(p.path>=0&&p.path<=.7&&p.yard>=0&&p.path+p.yard<=1);}
});
test("máscaras calibradas preservam halo e não modificam cache nem cartografia",()=>{
 const before=JSON.stringify(map),cache=createBinaryVergeCache(bytes),a={x:32,y:32,w:16,h:16},b={x:48,y:32,w:16,h:16};
 const raw=masterMasks(cache.get(terrain,a,store,entry),a,store,entry),copy=raw.path.slice(),shade=raw.shade.slice(),u=calibrateMasks(raw,a,store,entry,calibrationOptions()),v=calibrateMasks(masterMasks(cache.get(terrain,b,store,entry),b,store,entry),b,store,entry,calibrationOptions());
 assert.deepEqual(raw.path,copy);assert.deepEqual(raw.shade,shade);assert.notDeepEqual(u.path,copy);assert.notDeepEqual(u.shade,shade);assert.equal(u.covers,raw.covers);
 for(const k of ["path","yard","shade"])for(let y=0;y<130;y++)for(let i=0;i<2;i++){const p=(y*130+128+i)*4,q=(y*130+i)*4;assert.deepEqual(u[k].slice(p,p+4),v[k].slice(q,q+4));}
 assert.equal(JSON.stringify(map),before);
});
test("câmera fixa alinha fachada e mantém projeção inversa de tiles",()=>{
 const frame=calibrationFrame(store),view=cameraView({worldWidth:map.width*24,worldHeight:map.height*24,width:384,height:264,...frame,zoom:frame.scale}),p=project(view,(store.x+store.w/2)*24,(store.y+store.h)*24);
 assert.ok(Math.abs(p.x/384-ART_CONTRACT.reference.footX)<1e-9);assert.ok(Math.abs(p.y/264-ART_CONTRACT.reference.footY)<1e-9);
 const t=project(view,(entry.x+.5)*24,(entry.y+.5)*24);assert.deepEqual(tileAt(view,t.x,t.y,24,map.width,map.height),{x:entry.x,y:entry.y});
 assert.equal(cameraView({worldWidth:1000,worldHeight:1000,width:384,height:264,x:500,y:500}).scale,1);
});
test("carregamento seletivo mantém dependências e evita atlas H no modo B",()=>{
 const b=styleAssets("pictorial-calibrated");assert.ok(b.includes("lopes-materials-master"));assert.ok(!b.includes("lopes-materials-h"));assert.ok(styleAssets("pictorial-h").includes("lopes-materials-h"));assert.deepEqual(styleAssets("base"),[]);assert.ok(needsBinary("pictorial-calibrated"));assert.ok(!needsBinary("pictorial-v5"));
 for(const id of b)assert.ok(Object.hasOwn(graphicAssets,id));b.length=0;assert.ok(styleAssets("pictorial-calibrated").length);
});
