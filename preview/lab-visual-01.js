import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js?v=0.8.3";
import {createControls} from "../js/controls.js?v=0.8.3";
import {directions,findPath} from "../js/navigation.js?v=0.8.3";
import {createVendaArt} from "../js/art-venda.js?v=0.8.3";
import {createAssetManager} from "../js/graphic-assets.js?v=0.8.3";
import {createAssetVendaArt} from "../js/art-venda-assets.js?v=0.8.3";
import {createGroundArt} from "../js/art-ground.js?v=0.8.3";
import {createPictorialArt} from "../js/art-pictorial.js?v=0.8.3";
import {createPictorialArtV2} from "../js/art-pictorial-v2.js?v=0.8.3";
import {createPictorialArtV3} from "../js/art-pictorial-v3.js?v=0.8.3";
import {createPictorialArtV4} from "../js/art-pictorial-v4.js?v=0.8.3";
import {createPictorialArtV5} from "../js/art-pictorial-v5.js?v=0.8.3";
import {createPictorialArtH} from "../js/art-pictorial-h.js?v=0.8.3";
import {createMasterArt} from "../js/art-pictorial-master.js?v=0.8.3";
import {createRuralArt} from "../js/art-pictorial-rural.js?v=0.8.3";
import {createChurchArt,createChurchDomain,CHURCH_ATLAS} from "../js/art-church-b1.js?v=0.8.3";
import {PICTORIAL_REGIONS,B1_REGIONS,createPictorialRegionIndex} from "../js/pictorial-regions.js?v=0.8.3";
import {COMMUNITY_ZONE,communityArtPlan} from "../js/community-art-plan.js?v=0.8.3";
import {createRegionStream,regionWindow,affectedChunks,nextPrefetchChunk} from "../js/regional-art-stream.js?v=0.8.3";
import {lopesPoints} from "../js/lopes-content.js?v=0.8.3";
import {installCommunityMap} from "./lab-community-map.js?v=0.8.3";
import {createLandscapeArt,createLandscapeFenceDomain} from "../js/art-pictorial-landscape.js?v=0.8.3";
import {installRuralCatalog} from "./lab-rural-catalog.js?v=0.8.3";
import {createVergeCache} from "../js/landscape-verges.js?v=0.8.3";
import {bakedLandscape} from "../js/landscape-baked.js?v=0.8.3";
import {loadBinaryLandscape,createBinaryVergeCache} from "../js/landscape-binary.js?v=0.8.3";
import {createTerrainRasterStore,createRasterArt,routeChunks,loadOfflineRaster} from "../js/terrain-raster.js?v=0.8.3";
import {planBenchmarkRoute} from "../js/lab-benchmark-route.js?v=0.8.3";
import {CHUNK_SIZE} from "../js/chunks.js?v=0.8.3";
import {ART_CONTRACT,calibrationOptions,calibrationFrame} from "../js/art-contract.js?v=0.8.3";
import {styleAssets,needsBinary} from "./lab-asset-plan.js?v=0.8.3";
import {drawCalibrationOverlay} from "./lab-calibration-overlay.js?v=0.8.3";
const $=id=>document.getElementById(id),canvas=$("world"),farm=createNeighborsFarm(),map=farm.map("lopes"),art=createVendaArt(map);
const entry=map.portals.find(p=>p.destination.area==="store"),s=farm.fresh();
const start={area:"lopes",x:entry.x,y:entry.y+1,face:"up"};
Object.assign(s,start);s.clock=farm.clockFor(s,600);
const assets=createAssetManager(),vergeCache=createVergeCache(bakedLandscape),rasters=createTerrainRasterStore();let binaryCache=createBinaryVergeCache(null),binaryLoaded=false,preparing=false,prepToken=0;
let density=64,loaded=false,groundLoaded=false,pictorialLoaded=false,materialLoaded=false,objectsLoaded=false,isolatedLoaded=false,vergesLoaded=false,loadStatus="Carregando imagens",style="pictorial-church",bench=null,hLoaded=false,hPrepared=false,masterLoaded=false;
const prefersReducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches??false;
const renderer=createRenderer({canvas,farm,reducedMotion:prefersReducedMotion,art,graphicTile:density,profileChunks:true});
let lightIndex=1,route=[],timer=null,loadingStyle=false,loadToken=0,binaryPromise=null;
const ready=new Set();let regionalFrame=null,prefetchFrame=null,prefetched=0,prefetchMs=0;
let regionIndex=createPictorialRegionIndex(B1_REGIONS),communityPlan=communityArtPlan(map,lopesPoints,{church:true});
const newStream=()=>createRegionStream({index:regionIndex,assets,onChange(p,kind){if(kind==="loaded"||kind==="evicted"){renderer.invalidateChunks(affectedChunks(p,map));hPrepared=false;}
 if(isRegional()&&!loadingStyle&&!bench&&!preparing&&regionalFrame===null)regionalFrame=requestAnimationFrame(()=>{regionalFrame=null;if(isRegional()&&!loadingStyle&&!bench&&!preparing)render();});}});let stream=newStream(),regionalProbe=null,frameTarget="store";let calibration=calibrationOptions(ART_CONTRACT.roadWidth,1.10);
const store=map.buildings.find(b=>b.id==="store");
const churchBuilding=map.buildings.find(b=>b.id==="church");
const fixedFrame=()=>!$("fixed-frame").checked?null:frameTarget==="church"&&isChurch()?{scale:.64,x:(churchBuilding.x+churchBuilding.w/2-2)*24,y:(churchBuilding.y+churchBuilding.h-4.25)*24}:calibrationFrame(store);
const terrainAt=(x,y)=>farm.world.terrain(map.id,x,y);
const fenceDomain=createLandscapeFenceDomain(map,terrainAt,(x,y)=>farm.blocked(s,x,y));
const churchDomain=createChurchDomain(map,terrainAt,(x,y)=>farm.blocked(s,x,y));
const churchActive=()=>isChurch()&&assets.has(CHURCH_ATLAS);
const fencesActive=()=>isLandscape()&&ready.has("venda-fence-d");
const labBlocked=(state,x,y)=>farm.blocked(state,x,y)||(fencesActive()&&fenceDomain.blocked(x,y))||(churchActive()&&churchDomain.blocked(x,y));
const diagnosticFarm={blocked:labBlocked};
const styleLabel=()=>isChurch()?"02.3B.1":isRegional()?"02.3A":isRefined()?"02.2E":isLandscape()?"02.2D":isRural()?"02.2C":isCalibrated()?"02.2B":isMaster()?"02.2A":"H";
const activeZone=()=>isRegional()?COMMUNITY_ZONE:art.zone;
const within=(x,y)=>{const z=activeZone();return x>=z.x&&y>=z.y&&x<z.x+z.w&&y<z.y+z.h;};
const blocked=(x,y)=>!within(x,y)||labBlocked(s,x,y);
const mib=n=>(n/1048576).toFixed(2)+" MiB";
function render(){const probeStart=regionalProbe?performance.now():0;if(isRegional()&&!loadingStyle&&!bench&&!preparing){const frame=fixedFrame();stream.update(map.id,regionWindow(map,s,frame).rect,density);}renderer.draw(s,null,performance.now());drawCalibrationOverlay(canvas,renderer,diagnosticFarm,s,map,activeZone(),{grid:$("show-grid").checked,blocked:$("show-blocked").checked,anchors:$("show-anchors").checked,regions:$("show-regions").checked&&isLandscape()?(isRegional()?regionIndex.regions:PICTORIAL_REGIONS):[]});const p=renderer.rasterStats(),c=renderer.cacheStats();$("metrics").textContent=p.width+" × "+p.height+" pixels · cache "+c.size+"/"+c.max+" (até "+mib(p.cacheBytesUpper)+" usados; teto "+mib(p.maxChunks*p.chunkBytes)+") · viewport "+mib(p.screenBytes)+" · assets "+mib(assets.stats().decodedBytes)+(style==="pictorial-v5"?" · máscaras "+vergeCache.stats().size+"/"+vergeCache.stats().limit+" ("+mib(vergeCache.stats().bytes)+")":"")+(isG()?" · máscaras G "+binaryCache.stats().size+"/"+binaryCache.stats().limit+" ("+mib(binaryCache.stats().bytes)+")":"")+(style==="pictorial-g2"?" · solo pronto "+rasters.stats().size+" ("+mib(rasters.stats().bytes)+"), "+rasters.stats().offline+" offline":"")+(isH()?" · "+styleLabel()+": cache único de chunks; sem segunda superfície retida":"")+(isLandscape()?" · pintura 18×16 tiles; "+(fencesActive()?fenceDomain.placements.length:0)+" cercas experimentais; sem SVG no cenário":"")+(isChurch()?" · igreja "+(churchActive()?"pictórica":"fallback")+"; recinto "+(churchActive()&&churchDomain.enabled?"acessível":"não instalado"):"")+" · "+(isRegional()?loadStatus.replace(/\d+ imagens carregadas na sessão/,assets.stats().loaded+" imagens carregadas na sessão"):loadStatus);updateCommunityPanel();if(regionalProbe&&isChurch()&&!bench&&!preparing){if(regionalProbe.samples.length<4096)regionalProbe.samples.push(performance.now()-probeStart);else regionalProbe.truncated=true;}}
function benchmarkButtons(disabled){$("benchmark").disabled=disabled;$("benchmark-walk").disabled=disabled;}
function stopBenchmark(reason){if(!bench)return;cancelAnimationFrame(bench.raf);bench=null;benchmarkButtons(false);$("benchmark-result").textContent=reason;render();}
const isChurch=()=>style==="pictorial-church";
const isRegional=()=>style==="pictorial-community"||isChurch();
const isRefined=()=>style==="pictorial-landscape-e"||isRegional();
const isLandscape=()=>style==="pictorial-landscape"||isRefined();
const isRural=()=>style==="pictorial-rural";
const isCalibrated=()=>style==="pictorial-calibrated"||isRural();
const isMaster=()=>style==="pictorial-master"||isCalibrated()||isLandscape();
const isH=()=>style==="pictorial-h"||isMaster();
const isG=()=>style==="pictorial-g1"||style==="pictorial-g2"||isH();
function gArt(){return createPictorialArtV5(map,assets,density,{cache:binaryCache});}
function applyStyle(){hPrepared=false;if(isH())rasters.clear();renderer.setArt(isChurch()?createChurchArt(map,assets,density,{cache:binaryCache,terrain:terrainAt,fences:fenceDomain,churchDomain,refined:true,streaming:true,regions:regionIndex,shadowStrength:calibration.shadowStrength}):isLandscape()?createLandscapeArt(map,assets,density,{cache:binaryCache,terrain:terrainAt,fences:fenceDomain,refined:isRefined(),streaming:isRegional(),regions:regionIndex,shadowStrength:calibration.shadowStrength}):isRural()?createRuralArt(map,assets,density,{cache:binaryCache,calibration,terrain:(x,y)=>farm.world.terrain(map.id,x,y)}):isMaster()?createMasterArt(map,assets,density,{cache:binaryCache,calibration:isCalibrated()?calibration:null}):isH()?createPictorialArtH(map,assets,density,{cache:binaryCache}):style==="pictorial-g2"?createRasterArt(gArt(),map,density,rasters):style==="pictorial-g1"?gArt():style==="base"?null:style==="pictorial-v5"?createPictorialArtV5(map,assets,density,{cache:vergeCache}):style==="pictorial-v4"?createPictorialArtV4(map,assets,density):style==="pictorial-v3"?createPictorialArtV3(map,assets,density):style==="pictorial-v2"?createPictorialArtV2(map,assets,density):style==="pictorial"?createPictorialArt(map,assets,density):style==="ground"?createGroundArt(map,assets,density):style==="asset"?createAssetVendaArt(map,assets,density):art);render();}
async function setStyle(){
 const token=++loadToken,selected=style,t=performance.now();loadingStyle=true;hPrepared=false;cancel();controls.clear();
 finishRegionalProbe("Medição encerrada por troca de estilo/resolução.");
 stream.stop();renderer.setArt(art);
 if(selected!=="pictorial-church"){assets.release(CHURCH_ATLAS);ready.delete(CHURCH_ATLAS);if(frameTarget==="church"){frameTarget="store";$("fixed-frame").checked=false;renderer.setCameraFrame(null);}}
 regionIndex=createPictorialRegionIndex(selected==="pictorial-church"?B1_REGIONS:PICTORIAL_REGIONS);
 communityPlan=communityArtPlan(map,lopesPoints,{church:selected==="pictorial-church"});stream=newStream();
 if(!within(s.x,s.y))Object.assign(s,start);
 $("road-width").disabled=isLandscape();$("grass-tone").disabled=isLandscape();
 $("prepare-raster").disabled=true;benchmarkButtons(true);
 loadStatus="Carregando recursos de "+selected;renderer.setArt(art);render();
 const ids=styleAssets(selected);
 const jobs=ids.map(id=>assets.load(id).then(()=>ready.add(id)));
 if(needsBinary(selected)&&!binaryLoaded){
  if(!binaryPromise)binaryPromise=loadBinaryLandscape().then(bytes=>{binaryCache=createBinaryVergeCache(bytes);binaryLoaded=true;}).finally(()=>{binaryPromise=null;});
  jobs.push(binaryPromise);
 }
 await Promise.allSettled(jobs);
 if(token!==loadToken)return false;
 loaded=ready.has("venda-lab");groundLoaded=ready.has("lopes-solo");pictorialLoaded=ready.has("lopes-pictorico");materialLoaded=ready.has("lopes-materials-v2");objectsLoaded=ready.has("lopes-objects-v2");isolatedLoaded=ready.has("lopes-isolated-v3");vergesLoaded=ready.has("lopes-verges");hLoaded=ready.has("lopes-materials-h")&&ready.has("lopes-verges-h");masterLoaded=ready.has("lopes-materials-master");
 loadingStyle=false;if(labBlocked(s,s.x,s.y))Object.assign(s,start);$("prepare-raster").disabled=false;benchmarkButtons(false);
 loadStatus="Arte "+(isMaster()?styleLabel():selected)+": "+(fallbackActive()?"fallback":isRural()?"WebP + SVG":isMaster()||style.startsWith("pictorial")?"WebP":ids.length?"PNG":"sem imagens")+" · "+assets.stats().loaded+" imagens carregadas na sessão · "+(needsBinary(selected)?(binaryLoaded?"binário G carregado":"binário fallback")+" · ":"")+(performance.now()-t).toFixed(1)+" ms de carga do estilo (inclui rede/decodificação/cache)";
 applyStyle();return !fallbackActive();
}
function notice(t){$("status").textContent=t;}
function cancel(){if(timer!==null)clearInterval(timer);timer=null;route=[];if(prefetchFrame!==null)cancelAnimationFrame(prefetchFrame);prefetchFrame=null;}
function move(face){if(preparing||loadingStyle)return false;stopBenchmark("Medição cancelada por movimento.");const d=directions.find(p=>p[0]===face);if(!d)return false;s.face=face;const x=s.x+d[1],y=s.y+d[2];if(blocked(x,y)){render();return false;}if(map.portals.some(p=>!p.actionOnly&&p.x===s.x&&p.y===s.y&&p.face===face)){render();return false;}const ok=farm.move(s,face);render();if(ok&&isRegional())schedulePrefetch(face);return ok;}
function cancelPreparation(){if(preparing){prepToken++;preparing=false;$("prepare-raster").disabled=false;benchmarkButtons(false);$("raster-status").textContent="Preparação interrompida.";}}
function toggleArt(){cancelPreparation();stopBenchmark("Medição cancelada por mudança de estilo.");const styles=["base","procedural","asset","ground","pictorial","pictorial-v2","pictorial-v3","pictorial-v4","pictorial-v5","pictorial-g1","pictorial-g2","pictorial-h","pictorial-master","pictorial-calibrated","pictorial-rural","pictorial-landscape","pictorial-landscape-e","pictorial-community","pictorial-church"];style=styles[(styles.indexOf(style)+1)%styles.length];$("style").value=style;setStyle();}
$("style").onchange=()=>{cancelPreparation();stopBenchmark("Medição cancelada por mudança de estilo.");style=$("style").value;setStyle();};
$("density").onchange=()=>{cancelPreparation();rasters.clear();$("raster-status").textContent="Resolução alterada; prepare G2 novamente.";stopBenchmark("Medição cancelada por mudança de resolução.");density=Number($("density").value);renderer.setGraphicTile(density);setStyle();};
const lightPresets=Object.freeze([[360,"Amanhecer · 06:00"],[600,"Luz do dia · 10:00"],[1080,"Entardecer · 18:00"],[1260,"Noite · 21:00"]]);
function toggleLight(){cancelPreparation();stopBenchmark("Medição cancelada por mudança de luz.");lightIndex=(lightIndex+1)%lightPresets.length;const [minute,label]=lightPresets[lightIndex];s.clock.minute=minute;$("light").textContent=label;render();}
async function fullscreen(){cancelPreparation();stopBenchmark("Medição cancelada por mudança de tela.");try{if(document.fullscreenElement)await document.exitFullscreen();else await $("lab").requestFullscreen();}catch{notice("Tela cheia indisponível.");}}
const controls=createControls({move:face=>{cancel();move(face);},act:()=>notice("Prévia visual: interações e comércio desativados."),selectTool:()=>{},locked:()=>document.hidden||preparing||loadingStyle,onFullscreen:fullscreen,onView:toggleArt,stepMs:130});
function frameChanged(){
 cancelPreparation();stopBenchmark("Medição cancelada por mudança de câmera.");
 renderer.setCameraFrame(fixedFrame());render();
}
$("fixed-frame").onchange=()=>{frameTarget="store";frameChanged();};
$("church-frame").onclick=()=>{if(!isChurch())return;const enable=frameTarget!=="church"||!$("fixed-frame").checked;frameTarget=enable?"church":"store";$("fixed-frame").checked=enable;const panel=$("master-panel");panel.hidden=true;$("scene-comparison").classList.remove("compare");$("compare-master").setAttribute("aria-expanded","false");$("compare-master").textContent="Comparar com cena-mestra";frameChanged();};
for(const id of ["show-grid","show-blocked","show-anchors","show-regions"])$(id).onchange=()=>{cancelPreparation();stopBenchmark("Medição cancelada por mudança de diagnóstico.");render();};
function calibrationChanged(){
 cancelPreparation();stopBenchmark("Medição cancelada por calibração.");
 calibration=calibrationOptions(Number($("road-width").value),Number($("shadow-strength").value),$("grass-tone").checked);
 $("road-value").textContent=calibration.roadWidth.toFixed(2)+" tiles";$("shadow-value").textContent=Math.round(calibration.shadowStrength*100)+"%";
 if((isCalibrated()||isLandscape())&&!loadingStyle)applyStyle();
}
for(const id of ["road-width","shadow-strength","grass-tone"])$(id).onchange=calibrationChanged;
$("reset-calibration").onclick=()=>{$("road-width").value=ART_CONTRACT.roadWidth;$("shadow-strength").value=isRural()||isLandscape()?1.10:ART_CONTRACT.shadowStrength;$("grass-tone").checked=true;calibrationChanged();};
$("capture").onclick=()=>{if(bench||preparing||loadingStyle)return;render();canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="fazenda-deriva-"+style+"-"+density+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/png");};
$("compare-master").onclick=()=>{const panel=$("master-panel"),show=panel.hidden;panel.hidden=!show;$("scene-comparison").classList.toggle("compare",show);$("compare-master").setAttribute("aria-expanded",String(show));$("compare-master").textContent=show?"Ocultar cena-mestra":"Comparar com cena-mestra";frameTarget="store";$("fixed-frame").checked=show;frameChanged();};
$("light").onclick=toggleLight;$("fullscreen").onclick=fullscreen;
$("reset").onclick=()=>{cancelPreparation();stopBenchmark("Medição cancelada por reinício.");cancel();controls.clear();Object.assign(s,start);render();notice("De volta à venda.");};
function walkTo(t){
 if(preparing||loadingStyle||bench)return;controls.clear();cancel();
 if(!t||blocked(t.x,t.y)||map.portals.some(p=>!p.actionOnly&&p.x===t.x&&p.y===t.y)){notice("Ponto fora da área de teste ou bloqueado.");return;}
 const path=findPath(s,(x,y)=>x===t.x&&y===t.y,(x,y)=>blocked(x,y)||map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y),activeZone().w*activeZone().h);
 if(!path){notice("Não há percurso livre até "+t.x+","+t.y+".");return;}route=path;
 notice("Percurso até "+t.x+","+t.y+" · "+route.length+" passos.");
 if(route.length)timer=setInterval(()=>{
  const next=route[0];if(!next){cancel();return;}
  try{
   if(!move(next.face)||s.x!==next.x||s.y!==next.y){cancel();notice("Percurso interrompido em "+s.x+","+s.y+"; próximo tile "+next.x+","+next.y+".");return;}
   route.shift();
   if(!route.length){cancel();notice("Destino alcançado: "+s.x+","+s.y+".");}
  }catch(error){cancel();notice("Falha durante percurso em "+s.x+","+s.y+": "+error.message);console.error(error);}
 },130);else notice("Destino alcançado: "+s.x+","+s.y+".");
}
canvas.addEventListener("click",e=>{if(preparing||loadingStyle)return;stopBenchmark("Medição cancelada por navegação.");const r=canvas.getBoundingClientRect();walkTo(renderer.tileAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height));});
function schedulePrefetch(face){
 if(prefetchFrame!==null||$("fixed-frame").checked||bench||preparing||loadingStyle)return;
 const d=directions.find(p=>p[0]===face),future=route[Math.min(3,route.length-1)]??(d?{x:s.x+d[1]*3,y:s.y+d[2]*3}:null);
 if(!future||!within(future.x,future.y))return;
 prefetchFrame=requestAnimationFrame(()=>{prefetchFrame=null;if(!isRegional()||bench||preparing||loadingStyle)return;
  const region=stream.stats();if(region.pending||region.visible.some(id=>!region.resident.includes(id)))return;
  const c=nextPrefetchChunk(map,s,future,renderer.hasChunk,renderer.cacheStats().max);
  if(c){const times=renderer.prepareChunks(s,[c]);prefetched+=times.length;prefetchMs+=times.reduce((n,v)=>n+v.totalMs,0);updateCommunityPanel();}
 });
}
window.addEventListener("blur",()=>{cancel();stopBenchmark("Medição cancelada: janela sem foco.");});document.addEventListener("visibilitychange",()=>{if(document.hidden){cancel();stopBenchmark("Medição cancelada: aba oculta.");}else render();});
function fallbackActive(){return styleAssets(style).some(id=>!assets.has(id))||needsBinary(style)&&!binaryLoaded;}
function regionalBenchmarkReady(){if(!isRegional())return true;const r=stream.stats();return s.x===start.x&&s.y===start.y&&!r.pending&&r.resident.includes("venda-ground-d");}
function startBenchmark(walking){
 if(bench||preparing||loadingStyle||document.hidden)return;
 if(prefetchFrame!==null){cancelAnimationFrame(prefetchFrame);prefetchFrame=null;}
 finishRegionalProbe("Medição regional encerrada antes do benchmark local.");
 if(!regionalBenchmarkReady()){$("benchmark-result").textContent="Volte à venda e aguarde a pintura regional antes de medir o percurso local.";return;}
 if($("fixed-frame").checked){$("benchmark-result").textContent="Desative a câmera fixa para medir o percurso padrão.";return;}
 if(fallbackActive()){$("benchmark-result").textContent="Recursos do estilo indisponíveis; medição cancelada.";return;}
 if(isH()&&!$("cold-h").checked&&!hPrepared){$("benchmark-result").textContent="Prepare o terreno ou marque reconstrução fria.";return;}
 if(style==="pictorial-g2"&&!rasters.stats().size){$("benchmark-result").textContent="Prepare o terreno G2 antes de medir.";return;}cancel();controls.clear();
 const state=structuredClone(s);
 // Both benchmarks use the same start position; no change to the player's state.
 Object.assign(state,start);
 const isPortal=(x,y)=>map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y);
 const walk=walking?planBenchmarkRoute(state,art.zone,(x,y)=>labBlocked(state,x,y)||isPortal(x,y),findPath):[];
 if(walking&&!walk.length){$("benchmark-result").textContent="Não há percurso livre para medir.";return;}
 benchmarkButtons(true);$("benchmark-result").textContent=walking?"Medindo caminhada de 10 segundos…":"Medindo cena parada de 5 segundos…";
 const selectedCache=isG()?binaryCache:vergeCache;if(style==="pictorial-v5"||isG())selectedCache.clear();const masksBefore=selectedCache.stats(),rasterBefore=rasters.stats();
 const preparedH=isH()&&!$("cold-h").checked;
 if(!preparedH){renderer.invalidate();if(isH())hPrepared=false;}
 const t=performance.now();renderer.draw(state,null,t);const cold=performance.now()-t;
 const coldChunks=renderer.chunkTimings(),before=renderer.cacheStats(),masksCold=selectedCache.stats(),rasterCold=rasters.stats();
 const sample={walking,state,walk,start:null,nextStep:null,durations:[],frameIntervals:[],previousFrame:null,chunkTotal:0,chunkMax:0,raf:null,steps:0,crossings:0,motion:null};bench=sample;
 const chunk=(x,y)=>Math.floor(x/CHUNK_SIZE)+":"+Math.floor(y/CHUNK_SIZE);
 function frame(timestamp){
  if(bench!==sample)return;
  if(sample.start===null){sample.start=timestamp;sample.nextStep=timestamp+130;}
  if(walking&&timestamp>=sample.nextStep){
   const step=walk[sample.steps%walk.length],from={x:state.x,y:state.y},d=directions.find(p=>p[0]===step.face);
   if(!d||from.x+d[1]!==step.x||from.y+d[2]!==step.y||!within(step.x,step.y)||labBlocked(state,step.x,step.y)||isPortal(step.x,step.y)||map.portals.some(p=>!p.actionOnly&&p.x===from.x&&p.y===from.y&&p.face===step.face)){stopBenchmark("Medição interrompida: percurso bloqueado.");return;}
   if(!farm.move(state,step.face)||state.area!==start.area||state.x!==step.x||state.y!==step.y){stopBenchmark("Medição interrompida: movimento divergente.");return;}
   sample.motion={...from,start:timestamp,duration:130};sample.steps++;if(chunk(from.x,from.y)!==chunk(state.x,state.y))sample.crossings++;
   sample.nextStep=timestamp+130;
  }
  if(sample.previousFrame!==null)sample.frameIntervals.push(timestamp-sample.previousFrame);sample.previousFrame=timestamp;
  const t0=performance.now();renderer.draw(state,sample.motion,timestamp);sample.durations.push(performance.now()-t0);
  for(const c of renderer.chunkTimings()){sample.chunkTotal+=c.totalMs;sample.chunkMax=Math.max(sample.chunkMax,c.totalMs);}
  const elapsed=timestamp-sample.start;if(elapsed>=(walking?10000:5000)){
   const n=sample.durations.length,sorted=sample.durations.slice().sort((a,b)=>a-b),p=q=>sorted[Math.floor((n-1)*q)].toFixed(2),after=renderer.cacheStats();
   bench=null;benchmarkButtons(false);
   $("benchmark-result").textContent=density+" px/tile · "+style+(fallbackActive()?" (fallback parcial ou total)":"")+" · "+((n-1)*1000/elapsed).toFixed(1)+" FPS · CPU p50 "+p(.5)+" ms / p95 "+p(.95)+" ms · "+(preparedH?"draw inicial preparado ":"draw frio ")+cold.toFixed(2)+" ms · "+n+" frames · "+(after.misses-before.misses)+" novas alocações de chunk. "+(walking?"Caminhada automática: "+sample.steps+" passos, "+sample.crossings+" travessias de limite de chunk"+(prefersReducedMotion?" (movimento reduzido).":".")+" Não é playtest completo.":"Cena parada, não playtest.");
   const sum=(a,k)=>a.reduce((n,v)=>n+v[k],0),max=coldChunks.reduce((n,v)=>Math.max(n,v.totalMs),0),ground=sum(coldChunks,"groundMs"),built=sum(coldChunks,"totalMs");
   const slow=sample.frameIntervals.filter(v=>v>25).length;
   $("benchmark-result").textContent+=" · "+(preparedH?"Inicial preparado: ":"Frio: ")+coldChunks.length+" chunks, "+built.toFixed(2)+" ms construção / "+ground.toFixed(2)+" ms solo, maior "+max.toFixed(2)+" ms · durante: "+sample.chunkTotal.toFixed(2)+" ms chunks, maior "+sample.chunkMax.toFixed(2)+" ms · CPU máximo "+sorted.at(-1).toFixed(2)+" ms · intervalos >25 ms: "+slow+". Origem padronizada na venda.";
   if(style==="pictorial-v5"||isG()){const m=selectedCache.stats(),delta=(a,b,k)=>a[k]-b[k];$("benchmark-result").textContent+=" · Máscaras frias: "+delta(masksCold,masksBefore,"baked")+" pré-calculadas, "+delta(masksCold,masksBefore,"computed")+" recalculadas, "+delta(masksCold,masksBefore,"prepareMs").toFixed(2)+" ms leitura/cálculo + "+delta(masksCold,masksBefore,"expandMs").toFixed(2)+" ms expansão/detalhes · durante: "+delta(m,masksCold,"hits")+" hits, "+delta(m,masksCold,"baked")+" pré-calculadas, "+delta(m,masksCold,"computed")+" recalculadas, "+(delta(m,masksCold,"prepareMs")+delta(m,masksCold,"expandMs")).toFixed(2)+" ms preparação · memória de máscaras "+mib(m.bytes)+". Cache decodificado limpo no início.";}
   if(isH())$("benchmark-result").textContent+=" · "+styleLabel()+": cache único "+mib(renderer.rasterStats().cacheBytesUpper)+"; "+(preparedH?"preparação anterior excluída da medição; veja relatório H.":"reconstrução fria incluída.")+" Superfícies G2 retidas: "+mib(rasters.stats().bytes)+".";
   if(isLandscape())$("benchmark-result").textContent+=" · "+styleLabel()+": pintura registrada 18×16 tiles; sombras "+Math.round(calibration.shadowStrength*100)+"%; "+fenceDomain.placements.length+" módulos de cerca com colisão experimental · luz "+$("light").textContent+(isRefined()?"; máscaras ocultas dispensam calibração.":".");
   if(isRegional())$("benchmark-result").textContent+=" · percurso local comparável; streaming e prefetch de chunks fora da janela medida.";
   if(isCalibrated())$("benchmark-result").textContent+=" · calibração: estrada "+calibration.roadWidth.toFixed(2)+" tiles; sombras "+Math.round(calibration.shadowStrength*100)+"%; variação tonal "+(calibration.tone?"ativa":"inativa")+".";
   if(style==="pictorial-g2"){const r=rasters.stats();$("benchmark-result").textContent+=" · G2 frio: "+(rasterCold.hits-rasterBefore.hits)+" rasters prontos, "+(rasterCold.misses-rasterBefore.misses)+" fallback; durante: "+(r.hits-rasterCold.hits)+" prontos, "+(r.misses-rasterCold.misses)+" fallback. "+r.offline+" arquivos offline no cache; "+mib(r.bytes)+" de superfícies prontas. Preparação anterior ao benchmark: veja relatório G2.";}
   render();return;
  }
  sample.raf=requestAnimationFrame(frame);
 }
 sample.raf=requestAnimationFrame(frame);
}
$("prepare-raster").onclick=async()=>{
 if(preparing||bench||loadingStyle)return;
 if($("fixed-frame").checked){$("raster-status").textContent="Desative a câmera fixa antes de preparar o percurso.";return;}
 if(isH()){if(!regionalBenchmarkReady()){$("raster-status").textContent="Volte à venda e aguarde a pintura regional antes de preparar.";return;}await prepareH();return;}
 if(style!=="pictorial-g2"){style="pictorial-g2";$("style").value=style;if(!await setStyle()||style!=="pictorial-g2")return;}
 if(fallbackActive()){$("raster-status").textContent="Recursos G2 indisponíveis.";return;}
 cancel();controls.clear();preparing=true;const token=++prepToken,d=density;
 $("prepare-raster").disabled=true;benchmarkButtons(true);$("raster-status").textContent="Preparando solo G2…";
 const state=structuredClone(s);Object.assign(state,start);
 const isPortal=(x,y)=>map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y);
 const walk=planBenchmarkRoute(state,art.zone,(x,y)=>labBlocked(state,x,y)||isPortal(x,y),findPath);
 const chunks=routeChunks(map,[state,...walk]),terrain=(x,y)=>farm.world.terrain(map.id,x,y),base=gArt(),t=performance.now();
 rasters.clear();renderer.invalidate();const temp=createTerrainRasterStore();let manifest=null;
 try{
  try{const r=await fetch(new URL("../assets/terrain/baked/manifest-"+d+".json",import.meta.url));if(r.ok)manifest=await r.json();}catch{}
  for(const c of chunks){
   if(token!==prepToken)return;
   // Yield between chunks: preparation is explicit, not hidden in the measured walk.
   await new Promise(r=>requestAnimationFrame(r));if(token!==prepToken)return;
   if(!await loadOfflineRaster(manifest,temp,map,terrain,c,d))temp.prepare(base,map,terrain,c,d);
  }
  if(token!==prepToken)return;
  rasters.clear(); // Transfer ownership of prepared surfaces without a second raster allocation.
  for(const c of chunks){const store=map.buildings.find(b=>b.id==="store"),r=temp.lookup(terrain,c,store,entry,d);if(r)rasters.add(c,r.key,r.image,r.source);}
  const stats=rasters.stats();$("raster-status").textContent="G2: "+stats.size+"/"+chunks.length+" chunks retidos · "+stats.offline+" offline, "+(stats.size-stats.offline)+" preparados na sessão · "+mib(stats.bytes)+" · "+(performance.now()-t).toFixed(2)+" ms preparação total (inclui espera/rede). "+(stats.size<chunks.length?"Cobertura parcial; haverá fallback.":"Cobertura do percurso planejado.");
 }catch(e){$("raster-status").textContent="Falha na preparação G2: "+e.message;}
 finally{if(token===prepToken){preparing=false;$("prepare-raster").disabled=false;benchmarkButtons(false);renderer.invalidate();render();}}
};
async function prepareH(){
 if(fallbackActive()){$("raster-status").textContent="Assets H ainda indisponíveis.";return;}
 cancel();controls.clear();preparing=true;hPrepared=false;const token=++prepToken;
 $("prepare-raster").disabled=true;benchmarkButtons(true);$("raster-status").textContent="Preparando chunks finais H…";
 const state=structuredClone(s);Object.assign(state,start);
 const isPortal=(x,y)=>map.portals.some(p=>!p.actionOnly&&p.x===x&&p.y===y);
 const walk=planBenchmarkRoute(state,art.zone,(x,y)=>labBlocked(state,x,y)||isPortal(x,y),findPath),chunks=routeChunks(map,[state,...walk]);
 rasters.clear();binaryCache.clear();renderer.invalidate();
 const t=performance.now();let cpu=0,built=0;
 try{
  for(const c of chunks){
   await new Promise(r=>requestAnimationFrame(r));if(token!==prepToken)return;
   const times=renderer.prepareChunks(state,[c]);built+=times.length;cpu+=times.reduce((sum,v)=>sum+v.totalMs,0);
  }
  const stats=renderer.cacheStats();hPrepared=true;binaryCache.clear();
  $("raster-status").textContent=styleLabel()+": "+stats.size+"/"+chunks.length+" chunks finais retidos · "+built+" construídos · "+mib(renderer.rasterStats().cacheBytesUpper)+" cache único · "+(performance.now()-t).toFixed(2)+" ms preparação total / "+cpu.toFixed(2)+" ms CPU de construção · sem segundo raster. "+(stats.size<chunks.length?"Cobertura parcial.":"Cobertura do percurso planejado.");
 }catch(e){$("raster-status").textContent="Falha H: "+e.message;}
 finally{if(token===prepToken){preparing=false;$("prepare-raster").disabled=false;benchmarkButtons(false);render();}}
}
$("benchmark").onclick=()=>startBenchmark(false);
$("benchmark-walk").onclick=()=>startBenchmark(true);
const communityMap=installCommunityMap({canvas:$("community-map"),map,terrain:terrainAt,plan:communityPlan,zone:COMMUNITY_ZONE,onTarget:walkTo});
function updateCommunityPanel(){const panel=$("community-panel");panel.hidden=!isRegional();if(!isRegional())return;
 const r=stream.stats(),a=assets.stats();communityMap.draw(s,r,communityPlan);$("church-controls").hidden=!isChurch();$("regional-status").textContent="Posição "+s.x+","+s.y+" · fontes regionais "+r.resident.length+"/"+regionIndex.regions.length+" · "+mib(r.bytes)+" / "+mib(r.budget)+" · residentes: "+(r.resident.join(", ")||"nenhuma")+" · pico reservado "+mib(r.peak)+" · carga "+r.loads+" · descartes "+r.evictions+" · falhas "+r.errors+" · fila "+(r.pending??"vazia")+" · prefetch chunks "+prefetched+" ("+prefetchMs.toFixed(1)+" ms CPU) · assets gerenciados "+mib(a.decodedBytes)+(r.failed.length?" · fallback: "+r.failed.join(","):"");}
function finishRegionalProbe(reason="Percurso concluído."){if(!regionalProbe)return;const p=regionalProbe;regionalProbe=null;const values=p.samples.sort((a,b)=>a-b),r=stream.stats(),pct=q=>values.length?values[Math.min(values.length-1,Math.ceil(values.length*q)-1)].toFixed(2):"—";$("regional-probe").textContent=reason+" · "+values.length+" chamadas de render/stream/diagnóstico"+(p.truncated?" (primeiras 4096)":"")+" · p50 "+pct(.5)+" ms · p95 "+pct(.95)+" ms · máximo "+pct(1)+" ms · chamadas >25 ms "+values.filter(v=>v>25).length+" · cargas "+(r.loads-p.loads)+" · descartes "+(r.evictions-p.evictions)+" · falhas "+(r.errors-p.errors)+" · prefetch "+(prefetched-p.prefetched)+" ("+(prefetchMs-p.prefetchMs).toFixed(1)+" ms CPU) · pico reservado da sessão "+mib(r.peak)+". Não é medição contínua de FPS."; $("regional-measure").textContent="Iniciar medição regional";}
$("regional-measure").onclick=()=>{if(!isChurch()||loadingStyle||bench||preparing)return;if(regionalProbe){finishRegionalProbe();return;}const r=stream.stats();regionalProbe={samples:[],loads:r.loads,evictions:r.evictions,errors:r.errors,prefetched,prefetchMs};$("regional-measure").textContent="Encerrar medição regional";$("regional-probe").textContent="Medindo navegação e mudanças de residência; percorra o núcleo."};
for(const b of document.querySelectorAll("[data-community-target]"))b.onclick=()=>{if(!isRegional())return;stopBenchmark("Medição cancelada por percurso regional.");const [x,y]=b.dataset.communityTarget.split(",").map(Number);walkTo({x,y});};
installRuralCatalog({assets,onLoaded:id=>{ready.add(id);if(!bench&&!preparing&&!loadingStyle){const marker=/\d+ imagens carregadas na sessão/;loadStatus=loadStatus.replace(marker,assets.stats().loaded+" imagens carregadas na sessão");render();}}});
setStyle();
