import { lopesContent } from "../js/lopes-content.js?v=0.8.0-alpha.1";
import { createBlockout,createBlockoutRenderer,blockoutColors } from "../js/blockout.js?v=0.8.0-alpha.1";
import { conditionFor } from "../js/buildings.js?v=0.8.0-alpha.1";
import { createControls } from "../js/controls.js?v=0.8.0-alpha.1";
const $=id=>document.getElementById(id),canvas=$("world"),model=createBlockout(lopesContent),renderer=createBlockoutRenderer(canvas,model);
let route=[],timer=null,goal=null,steps=0;
function notice(text){$("status").textContent=text;}
function render(){
 renderer.draw(route);
 const p=model.nearest(),d=Math.abs(model.state.x-p.x)+Math.abs(model.state.y-p.y);
 $("place").textContent=(d===0?"Você chegou: ":"Próximo: ")+p.name+" — "+p.description;
 const building=model.map.buildings.find(b=>b.id===p.id);
 if(building&&["school","social-center"].includes(building.id))$("place").textContent+=" · Estado visual: "+({closed:"fechado",repair:"em obras",restored:"restaurado"}[conditionFor(building,renderer.condition())]);
 $("distance").textContent="Posição: "+model.state.x+", "+model.state.y+" · "+steps+" passos percorridos"+(route.length?" · "+route.length+" restantes":"");
}
function cancel(){if(timer!==null)clearInterval(timer);timer=null;route=[];goal=null;$("cancel").disabled=true;}
function step(){if(!route.length){const name=goal;cancel();if(name)notice("Você chegou: "+name+".");render();return;}
 const next=route.shift();if(!model.move(next.face)||model.state.x!==next.x||model.state.y!==next.y){cancel();notice("Percurso interrompido.");render();return;}steps++;render();if(!route.length)step();}
function travel(x,y,name="destino selecionado"){
 controls.clear();cancel();const p=model.pathTo(x,y);if(!p){notice("Não há caminho para esse ponto. Experimente um caminho ou uma ponte.");render();return;}
 route=p;goal=name;notice("Percurso: "+p.length+" passos até "+name+".");$("cancel").disabled=false;if(route.length){timer=setInterval(step,110);render();}else step();
}
function manual(face){cancel();if(model.move(face))steps++;render();}
function toggleView(){renderer.setMode(renderer.mode()==="follow"?"overview":"follow");$("view").textContent=renderer.mode()==="follow"?"Visão geral":"Seguir jogador";render();}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if($("preview").requestFullscreen)await $("preview").requestFullscreen();else notice("Tela cheia indisponível neste navegador.");}catch{notice("Tela cheia indisponível neste navegador.");}}
const controls=createControls({move:manual,act:()=>{notice(model.nearest().description);},selectTool:()=>{},locked:()=>document.hidden,onFullscreen:fullscreen,onView:toggleView,stepMs:110});
canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect(),t=renderer.tileAt((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);if(!t)return;const b=model.map.buildings.find(b=>t.x>=b.x&&t.x<b.x+b.w&&t.y>=b.y&&t.y<b.y+b.h);const p=model.points.find(p=>p.x===t.x&&p.y===t.y||b&&(p.id===b.id||b.id==="farm-house"&&p.id==="player-farm"));travel(p?.x??t.x,p?.y??t.y,p?.name);});
$("conservation").addEventListener("change",()=>{if(renderer.setCondition($("conservation").value)){notice("Estudo visual da escola e do centro social atualizado. Não altera o progresso.");render();}});
$("view").addEventListener("click",toggleView);$("fullscreen").addEventListener("click",fullscreen);
$("cancel").addEventListener("click",()=>{cancel();notice("Caminhada cancelada.");render();});
$("reset").addEventListener("click",()=>{cancel();controls.clear();model.reset();steps=0;notice("Você voltou à Fazenda Deriva.");render();});
window.addEventListener("blur",()=>{cancel();render();});document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel();else render();});
for(const p of model.points){const b=document.createElement("button");b.type="button";b.textContent=p.name;b.addEventListener("click",()=>travel(p.x,p.y,p.name));$("destinations").append(b);}
for(const [type,name] of Object.entries({grass:"Campo",forest:"Bosque",riparian:"Mata ciliar",pasture:"Pastagem",hill:"Encosta",ridge:"Cume",field:"Cultivo",plaza:"Núcleo",sport:"Esporte",path:"Estrada",water:"Água",bridge:"Ponte",building:"Edifício"})){const s=document.createElement("span"),i=document.createElement("i");i.style.background=blockoutColors[type];s.append(i,document.createTextNode(name));$("legend").append(s);}
render();
