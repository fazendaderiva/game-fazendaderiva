import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js?v=0.8.3";
import {createControls} from "../js/controls.js?v=0.8.3";
import {directions,findPath} from "../js/navigation.js?v=0.8.3";
import {createVendaArt} from "../js/art-venda.js?v=0.8.3";
import {createAssetManager} from "../js/graphic-assets.js?v=0.8.3";
import {createAssetVendaArt} from "../js/art-venda-assets.js?v=0.8.3";
import {createGroundArt} from "../js/art-ground.js?v=0.8.3";
import {createPictorialArt} from "../js/art-pictorial.js?v=0.8.3";
const $=id=>document.getElementById(id),canvas=$("world"),farm=createNeighborsFarm(),map=farm.map("lopes"),art=createVendaArt(map);
const entry=map.portals.find(p=>p.destination.area==="store"),s=farm.fresh();
const start={area:"lopes",x:entry.x,y:entry.y+1,face:"up"};
Object.assign(s,start);s.clock=farm.clockFor(s,600);
const assets=createAssetManager();let density=64,loaded=false,groundLoaded=false,pictorialLoaded=false,loadStatus="Carregando imagens",style="pictorial",bench=null;
const renderer=createRenderer({canvas,farm,reducedMotion:true,art,graphicTile:density});
let dusk=false,route=[],timer=null;
const within=(x,y)=>x>=art.zone.x&&y>=art.zone.y&&x<art.zone.x+art.zone.w&&y<art.zone.y+art.zone.h;
const blocked=(x,y)=>!within(x,y)||farm.blocked(s,x,y);
const mib=n=>(n/1048576).toFixed(2)+" MiB";
function render(){renderer.draw(s,null,performance.now());const p=renderer.rasterStats(),c=renderer.cacheStats();$("metrics").textContent=p.width+" × "+p.height+" pixels · cache "+c.size+"/"+c.max+" (até "+mib(p.cacheBytesUpper)+" usados; teto "+mib(p.maxChunks*p.chunkBytes)+") · viewport "+mib(p.screenBytes)+" · assets "+mib(assets.stats().decodedBytes)+" · "+loadStatus;}
function stopBenchmark(reason){if(!bench)return;cancelAnimationFrame(bench.raf);bench=null;$("benchmark").disabled=false;$("benchmark-result").textContent=reason;}
function setStyle(){renderer.setArt(style==="base"?null:style==="pictorial"?createPictorialArt(map,assets,density):style==="ground"?createGroundArt(map,assets,density):style==="asset"?createAssetVendaArt(map,assets,density):art);render();}
const loadStart=performance.now();Promise.allSettled([assets.load("venda-lab"),assets.load("lopes-solo"),assets.load("lopes-pictorico")]).then(([building,ground,pictorial])=>{stopBenchmark("Medição cancelada: carregamento concluído.");loaded=building.status==="fulfilled";groundLoaded=ground.status==="fulfilled";pictorialLoaded=pictorial.status==="fulfilled";loadStatus="Arte pictórica: "+(pictorialLoaded?"WebP":"fallback")+" · "+"Venda: "+(loaded?"PNG":"fallback")+" · solo: "+(groundLoaded?"atlas":"fallback")+" · "+(performance.now()-loadStart).toFixed(1)+" ms de carga (inclui rede/decodificação/cache)";setStyle();});
function notice(t){$("status").textContent=t;}
function cancel(){if(timer!==null)clearInterval(timer);timer=null;route=[];}
function move(face){stopBenchmark("Medição cancelada por movimento.");const d=directions.find(p=>p[0]===face);if(!d)return false;s.face=face;const x=s.x+d[1],y=s.y+d[2];if(blocked(x,y)){render();return false;}if(map.portals.some(p=>!p.actionOnly&&p.x===s.x&&p.y===s.y&&p.face===face)){render();return false;}const ok=farm.move(s,face);render();return ok;}
function toggleArt(){stopBenchmark("Medição cancelada por mudança de estilo.");const styles=["base","procedural","asset","ground","pictorial"];style=styles[(styles.indexOf(style)+1)%styles.length];$("style").value=style;setStyle();}
$("style").onchange=()=>{stopBenchmark("Medição cancelada por mudança de estilo.");style=$("style").value;setStyle();};
$("density").onchange=()=>{stopBenchmark("Medição cancelada por mudança de resolução.");density=Number($("density").value);renderer.setGraphicTile(density);setStyle();};
function toggleLight(){stopBenchmark("Medição cancelada por mudança de luz.");dusk=!dusk;s.clock.minute=dusk?1080:600;$("light").textContent=dusk?"Entardecer · 18:00":"Luz do dia · 10:00";$("light").setAttribute("aria-pressed",String(dusk));render();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await $("lab").requestFullscreen();}catch{notice("Tela cheia indisponível.");}}
const controls=createControls({move:face=>{cancel();move(face);},act:()=>notice("Prévia visual: interações e comércio desativados."),selectTool:()=>{},locked:()=>document.hidden,onFullscreen:fullscreen,onView:toggleArt,stepMs:130});
$("light").onclick=toggleLight;$("fullscreen").onclick=fullscreen;
$("reset").onclick=()=>{stopBenchmark("Medição cancelada por reinício.");cancel();controls.clear();Object.assign(s,start);render();notice("De volta à venda.");};
canvas.addEventListener("click",e=>{stopBenchmark("Medição cancelada por navegação.");const r=canvas.getBoundingClientRect(),t=renderer.tileAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);controls.clear();cancel();if(!t||blocked(t.x,t.y)){notice("Ponto fora da área de teste ou bloqueado.");return;}const path=findPath(s,(x,y)=>x===t.x&&y===t.y,blocked,art.zone.w*art.zone.h);if(!path){notice("Não há percurso livre.");return;}route=path;if(route.length)timer=setInterval(()=>{const next=route.shift();if(!next||!move(next.face)||s.x!==next.x||s.y!==next.y||!route.length)cancel();},130);});
window.addEventListener("blur",()=>{cancel();stopBenchmark("Medição cancelada: janela sem foco.");});document.addEventListener("visibilitychange",()=>{if(document.hidden){cancel();stopBenchmark("Medição cancelada: aba oculta.");}else render();});
$("benchmark").onclick=()=>{
 cancel();controls.clear();if(bench||document.hidden)return;$("benchmark").disabled=true;$("benchmark-result").textContent="Medindo…";
 renderer.invalidate();const t=performance.now();renderer.draw(s,null,t);const cold=performance.now()-t;
 const sample={start:null,last:null,durations:[],raf:null};bench=sample;
 function frame(timestamp){if(bench!==sample)return;if(sample.start===null)sample.start=timestamp;const t0=performance.now();renderer.draw(s,null,timestamp);sample.durations.push(performance.now()-t0);sample.last=timestamp;
  const elapsed=timestamp-sample.start;if(elapsed>=5000){const n=sample.durations.length,sorted=sample.durations.slice().sort((a,b)=>a-b),p=q=>sorted[Math.floor((n-1)*q)].toFixed(2);bench=null;$("benchmark").disabled=false;$("benchmark-result").textContent=density+" px/tile · "+style+(style==="asset"&&!loaded||style==="ground"&&(!loaded||!groundLoaded)||style==="pictorial"&&!pictorialLoaded?" (fallback parcial ou total)":"")+" · "+((n-1)*1000/elapsed).toFixed(1)+" FPS · CPU p50 "+p(.5)+" ms / p95 "+p(.95)+" ms · draw frio "+cold.toFixed(2)+" ms · "+n+" frames. Cena parada, não playtest.";render();return;}sample.raf=requestAnimationFrame(frame);
 }sample.raf=requestAnimationFrame(frame);
};
render();
