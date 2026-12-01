import {createNeighborsFarm} from "../js/neighbors-world.js?v=0.8.3";
import {createRenderer} from "../js/renderer.js?lab=1";
import {createControls} from "../js/controls.js?v=0.8.3";
import {directions,findPath} from "../js/navigation.js?v=0.8.3";
import {createVendaArt} from "../js/art-venda.js?v=1";
const $=id=>document.getElementById(id),canvas=$("world"),farm=createNeighborsFarm(),map=farm.map("lopes"),art=createVendaArt(map);
const entry=map.portals.find(p=>p.destination.area==="store"),s=farm.fresh();
const start={area:"lopes",x:entry.x,y:entry.y+1,face:"up"};
Object.assign(s,start);s.clock=farm.clockFor(s,600);
const renderer=createRenderer({canvas,farm,reducedMotion:true,art});
let experimental=true,dusk=false,route=[],timer=null;
const within=(x,y)=>x>=art.zone.x&&y>=art.zone.y&&x<art.zone.x+art.zone.w&&y<art.zone.y+art.zone.h;
const blocked=(x,y)=>!within(x,y)||farm.blocked(s,x,y);
function render(){renderer.draw(s,null,performance.now());}
function notice(t){$("status").textContent=t;}
function cancel(){if(timer!==null)clearInterval(timer);timer=null;route=[];}
function move(face){const d=directions.find(p=>p[0]===face);if(!d)return false;s.face=face;const x=s.x+d[1],y=s.y+d[2];if(blocked(x,y)){render();return false;}if(map.portals.some(p=>!p.actionOnly&&p.x===s.x&&p.y===s.y&&p.face===face)){render();return false;}const ok=farm.move(s,face);render();return ok;}
function toggleArt(){experimental=!experimental;renderer.setArt(experimental?art:null);$("style").textContent=experimental?"Arte experimental":"Arte atual";$("style").setAttribute("aria-pressed",String(experimental));render();}
function toggleLight(){dusk=!dusk;s.clock.minute=dusk?1080:600;$("light").textContent=dusk?"Entardecer · 18:00":"Luz do dia · 10:00";$("light").setAttribute("aria-pressed",String(dusk));render();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await $("lab").requestFullscreen();}catch{notice("Tela cheia indisponível.");}}
const controls=createControls({move:face=>{cancel();move(face);},act:()=>notice("Prévia visual: interações e comércio desativados."),selectTool:()=>{},locked:()=>document.hidden,onFullscreen:fullscreen,onView:toggleArt,stepMs:130});
$("style").onclick=toggleArt;$("light").onclick=toggleLight;$("fullscreen").onclick=fullscreen;
$("reset").onclick=()=>{cancel();controls.clear();Object.assign(s,start);render();notice("De volta à venda.");};
canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect(),t=renderer.tileAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);controls.clear();cancel();if(!t||blocked(t.x,t.y)){notice("Ponto fora da área de teste ou bloqueado.");return;}const path=findPath(s,(x,y)=>x===t.x&&y===t.y,blocked,art.zone.w*art.zone.h);if(!path){notice("Não há percurso livre.");return;}route=path;if(route.length)timer=setInterval(()=>{const next=route.shift();if(!next||!move(next.face)||s.x!==next.x||s.y!==next.y||!route.length)cancel();},130);});
window.addEventListener("blur",cancel);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel();else render();});
render();
