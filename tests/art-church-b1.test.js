import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {lopesPoints} from "../js/lopes-content.js";
import {communityArtPlan,COMMUNITY_ZONE} from "../js/community-art-plan.js";
import {B1_REGIONS,CHURCH_REGION,CROSS_REGION,VENDA_REGION,createPictorialRegionIndex,plateOpaque,hiddenMaskSample,intersection} from "../js/pictorial-regions.js";
import {CHURCH_ATLAS,CHURCH_SPRITES,createChurchDomain,churchPaving,churchPlatePaving,churchVisualTerrain,churchObjectBounds,churchVisualBounds,churchSpriteSlices,createChurchArt,CHURCH_ROUTE,CROSS_ENTRY,CROSS_VISIT} from "../js/art-church-b1.js";
import {graphicAssets} from "../js/graphic-assets.js";
import {REGION_BUDGET,regionBytes,chooseRegions,regionWindow} from "../js/regional-art-stream.js";
import {createBinaryVergeCache} from "../js/landscape-binary.js";
import {findPath} from "../js/navigation.js";
import {createLandscapeFenceDomain} from "../js/art-pictorial-landscape.js";
import {styleAssets,needsBinary} from "../preview/lab-asset-plan.js";
const farm=createNeighborsFarm(),map=farm.map("lopes"),state=farm.fresh();
Object.assign(state,{area:"lopes",x:40,y:39,face:"up"});
const terrain=(x,y)=>farm.world.terrain("lopes",x,y),baseBlocked=(x,y)=>farm.blocked(state,x,y),domain=createChurchDomain(map,terrain,baseBlocked);
const church=map.buildings.find(b=>b.id==="church");
const ctx=(log=[])=>new Proxy({drawImage(...a){log.push(a);},ellipse(...a){assert.ok(a.length>=7,"Canvas ellipse exige sete argumentos");assert.ok(a.slice(0,7).every(Number.isFinite));assert.ok(a[2]>=0&&a[3]>=0);},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};}},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
test("B.1 preserva as âncoras e separa os três registros de pintura, sem sobreposição",()=>{
 const plan=communityArtPlan(map,lopesPoints,{church:true}),index=createPictorialRegionIndex(B1_REGIONS);
 assert.equal(plan.length,6);assert.equal(plan.filter(p=>p.assetId).length,3);
 assert.equal(index.regions.length,3);assert.equal(intersection(CHURCH_REGION,VENDA_REGION),null);assert.equal(intersection(CROSS_REGION,VENDA_REGION),null);
 assert.equal(intersection(CHURCH_REGION,CROSS_REGION),null);
 assert.deepEqual(plan.find(p=>p.id==="igreja").anchors,[{id:"church",x:57,y:30}]);
 assert.equal(plan.find(p=>p.id==="quadra").stage,"02.3B.2");assert.equal(communityArtPlan(map,lopesPoints).length,5);
 for(const density of [24,48,64])assert.ok(B1_REGIONS.reduce((n,p)=>n+regionBytes(p,density),0)<=REGION_BUDGET);
 const near=chooseRegions(index,"lopes",regionWindow(map,{x:53,y:30}).rect,64,new Set());assert.equal(near.desired.length,3);
 assert.equal(plateOpaque({x:52,y:25,w:2,h:2},CHURCH_REGION),false);
 assert.equal(hiddenMaskSample([CHURCH_REGION],56,27),false);
});
test("piso segue a praça lógica; somente seis células de transição sobre a borda da venda, sem invadir a quadra",()=>{
 for(const p of CHURCH_ROUTE)assert.ok(churchPaving(p.x,p.y),JSON.stringify(p));
 for(let x=54;x<62;x++){assert.ok(churchPaving(x,24));assert.ok(churchPaving(x,30));}
 for(let y=25;y<30;y++){assert.ok(churchPaving(53,y));assert.ok(churchPaving(62,y));}
 for(let y=31;y<34;y++)for(let x=48;x<50;x++){assert.equal(churchPaving(x,y),true);assert.equal(churchPlatePaving(x,y),false);}
 let transitions=0;for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)if(churchPaving(x,y)&&!churchPlatePaving(x,y))transitions++;
 assert.equal(transitions,6);
 assert.equal(churchPaving(57,34),false);
});
test("recinto com abertura, pedestal e muretas compartilha colisão, sem bloquear a volta da igreja",()=>{
 assert.equal(domain.enabled,true);assert.ok(domain.objects.some(p=>p.id==="cruzeiro"));
 assert.ok(domain.blocked(49,27));assert.equal(domain.blocked(CROSS_ENTRY.x,CROSS_ENTRY.y),false);assert.equal(domain.blocked(CROSS_VISIT.x,CROSS_VISIT.y),false);
 const blocked=(x,y)=>x<COMMUNITY_ZONE.x||y<COMMUNITY_ZONE.y||x>=COMMUNITY_ZONE.x+COMMUNITY_ZONE.w||y>=COMMUNITY_ZONE.y+COMMUNITY_ZONE.h||baseBlocked(x,y)||domain.blocked(x,y);
 const go=(a,b)=>findPath(a,(x,y)=>x===b.x&&y===b.y,blocked,COMMUNITY_ZONE.w*COMMUNITY_ZONE.h);
 let pos={x:40,y:39};
 for(const p of [...CHURCH_ROUTE,CROSS_ENTRY,CROSS_VISIT,CROSS_ENTRY,{x:40,y:39}]){const route=go(pos,p);assert.ok(route,"Sem rota "+JSON.stringify(p));assert.ok(route.every(q=>!blocked(q.x,q.y)));pos=p;}
 for(const o of domain.objects)for(const p of o.footprint){assert.ok(domain.blocked(p.x,p.y));assert.ok(!baseBlocked(p.x,p.y));}
 assert.equal(createChurchDomain(map,terrain,()=>true).enabled,false);
 assert.deepEqual(churchVisualBounds(church),{x:54,y:20,w:8,h:10});
});
test("atlas e placas têm integridade, dimensões e contrato de memória",()=>{
 for(const [id,w,h,sha] of [[CHURCH_ATLAS,768,704,"104fb07db5ac3bc1d4ed2eda6a0b571c2459807f6cdb65bff59ade7c43b9442a"],[CHURCH_REGION.id,896,704,"69edf629370136023cc617414c355b041c12b64aba2debd0a7bd8020c8d5835f"],[CROSS_REGION.id,384,512,"3c28a375c9d99c1bc8f82eabd3c6f0b93a24af11004523f98677a3618b650bbe"]]){
 const m=graphicAssets[id];assert.equal(m.width,w);assert.equal(m.height,h);assert.equal(createHash("sha256").update(readFileSync(new URL(m.url))).digest("hex"),sha);}
 for(const [x,y,w,h] of Object.values(CHURCH_SPRITES))assert.ok(x>=0&&y>=0&&x+w<=768&&y+h<=704);
 assert.ok(needsBinary("pictorial-church"));assert.ok(styleAssets("pictorial-church").includes(CHURCH_ATLAS));
 assert.ok(!styleAssets("pictorial-church").includes(CHURCH_REGION.id));
 assert.ok(!styleAssets("pictorial-community").includes(CHURCH_ATLAS));
});
test("renderer desenha torre por extensão visual, escada no chão, e mantém quadra no blockout",()=>{
 const imgs=new Map(Object.keys(graphicAssets).map(id=>[id,{id}])),cache=createBinaryVergeCache(new Uint8Array(readFileSync(new URL("../assets/terrain/lopes-masks-v1.bin",import.meta.url))));
 const fences={placements:[],blocked:()=>false,solidAt:()=>false};
 for(const density of [24,48,64]){
  const log=[],c=ctx(log),art=createChurchArt(map,{variant:id=>imgs.get(id)},density,{cache,terrain,fences,churchDomain:domain,refined:true,streaming:true,regions:createPictorialRegionIndex(B1_REGIONS),makeCanvas:()=>({getContext:()=>ctx()})});
  assert.equal(art.drawBuilding(c,map,church,24),true);assert.notEqual(art.drawBuilding(c,map,map.buildings.find(b=>b.id==="court"),24),true);
  // Only the tower is visible; its depth entry still exists.
  const depth=art.depthObjects(c,map,{offsetX:-54*24,offsetY:-20*24,width:8*24,height:3*24,scale:1},24);
  const item=depth.find(p=>p.id==="church");assert.ok(item);assert.equal(item.y,30*24);item.draw();
  assert.ok(log.some(a=>a[0]===imgs.get(CHURCH_ATLAS)&&a[3]===8*density&&a[4]===6*density&&a[8]===7*24));
  assert.ok(log.some(a=>a[0]===imgs.get(CHURCH_ATLAS)&&a[2]===6*density&&a[4]===3*density&&a[8]===3*24));
  art.drawBackdrop(c,map,{x:48,y:16,w:16,h:16},24);
  assert.ok(log.some(a=>a[0]===imgs.get(CHURCH_ATLAS)&&a[2]===9*density));
  assert.equal(art.drawActor(c,map,"player",57*24,32*24,24),true);
  assert.equal(art.drawPortal(c,map,{destination:{area:"chapel"}},24),true);
  assert.equal(art.hideCommunityMarker(map,"SÃO JOÃO",false),true);
  assert.equal(art.hideCommunityMarker(map,"SÃO JOÃO",true),false);
  assert.equal(art.hideCommunityMarker(map,"FEIRA",false),false);
  const transition={x:48,y:31,w:2,h:3};const start=log.length;
  assert.ok(art.drawGroundChunk(c,map,terrain,transition,24)(48,32));
  assert.equal(log.slice(start).filter(a=>a[0]===imgs.get(CHURCH_ATLAS)&&a[1]===8*density&&a[2]===6*density).length,6);
  const sport={x:50,y:44,w:2,h:2};assert.equal(terrain(50,44),"sport");
  assert.equal(art.drawGroundChunk(c,map,terrain,sport,24)(50,44),true);
  const chunk={x:48,y:16,w:16,h:16};assert.equal(typeof art.drawGroundChunk(c,map,terrain,chunk,24),"function");
  assert.ok(log.some(a=>a[0]===imgs.get(CHURCH_REGION.id)));assert.ok(log.some(a=>a[0]===imgs.get(CROSS_REGION.id)));
 }
});

test("percurso B.1 reproduz a sessão real às 10h, cercas e portais, executando farm.move passo a passo",()=>{
 const s=farm.fresh();Object.assign(s,{area:"lopes",x:40,y:39,face:"up"});s.clock=farm.clockFor(s,600);
 const d=createChurchDomain(map,terrain,(x,y)=>farm.blocked(s,x,y)),f=createLandscapeFenceDomain(map,terrain,(x,y)=>farm.blocked(s,x,y));
 const z=COMMUNITY_ZONE,blocked=(x,y)=>x<z.x||y<z.y||x>=z.x+z.w||y>=z.y+z.h||farm.blocked(s,x,y)||d.blocked(x,y)||f.blocked(x,y)||map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y);
 assert.ok(d.enabled);
 for(const t of [{x:57,y:32},{x:53,y:27},{x:58,y:24},{x:62,y:27},CROSS_ENTRY,CROSS_VISIT,{x:40,y:39}]){
  const p=findPath(s,(x,y)=>x===t.x&&y===t.y,blocked,z.w*z.h);assert.ok(p,"Sem rota real de "+s.x+","+s.y+" até "+JSON.stringify(t));
  for(const n of p){assert.ok(!blocked(n.x,n.y));assert.ok(!map.portals.some(q=>!q.actionOnly&&q.x===s.x&&q.y===s.y&&q.face===n.face));assert.equal(farm.move(s,n.face),true);assert.deepEqual([s.area,s.x,s.y],["lopes",n.x,n.y]);}
 }
});

test("B.1: juntas do recinto se encontram sem fechar a entrada",()=>{
 const get=id=>churchObjectBounds(domain.objects.find(p=>p.id===id));
 for(const row of ["norte","sul"]){
  const a=get("cruz-"+row+"-1"),b=get("cruz-"+row+"-2");
  assert.ok(Math.abs(a.x+a.w-b.x)<1e-8);assert.equal(a.x,48.36);assert.ok(Math.abs(b.x+b.w-51.64)<1e-8);
 }
 assert.ok(intersection(get("cruz-norte-1"),get("cruz-oeste-26")));
 assert.ok(intersection(get("cruz-norte-2"),get("cruz-leste-26")));
 assert.ok(intersection(get("cruz-sul-1"),get("cruz-oeste-28")));
 assert.ok(get("cruz-leste-26").y+get("cruz-leste-26").h<=27);
 assert.equal(domain.blocked(CROSS_ENTRY.x,CROSS_ENTRY.y),false);
 assert.equal(churchVisualTerrain(terrain,50,44),"grass");
 assert.equal(terrain(50,44),"sport");
});

test("R2 aumenta só a extensão superior e conserva base, largura e acesso",()=>{
 const b=churchVisualBounds(church),[upper,lower]=churchSpriteSlices(b);
 assert.equal(upper.dest.y,20);assert.equal(upper.dest.y+upper.dest.h,lower.dest.y);
 assert.equal(lower.dest.y+lower.dest.h,church.y+church.h);
 assert.equal(lower.dest.h,3);assert.equal(upper.dest.w,church.w);
 assert.equal(upper.source[1]+upper.source[3],lower.source[1]);
 assert.equal(lower.source[1]+lower.source[3],576);
});
