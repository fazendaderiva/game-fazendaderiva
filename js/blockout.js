import { drawBuilding,conservationStates } from "./buildings.js?v=4";
import { tileNoise } from "./terrain-shapes.js?v=3";
// Ferramenta reutilizável de pré-produção. Nenhum vínculo com save/economia.
import { createWorld } from "./world.js?v=0.6.3";
import { findPath,directions,tileAt } from "./navigation.js?v=0.6.3";
import { cameraView,project } from "./camera.js?v=0.6.3";
import { visibleChunks,createChunkCache } from "./chunks.js?v=0.6.3";
import { drawCharacter } from "./sprites.js?v=0.6.3";
export const blockoutColors={grass:"#94ae73",forest:"#527953",riparian:"#668e60",pasture:"#b0bb80",hill:"#82966a",ridge:"#697d57",field:"#b89c63",plaza:"#c5c2ac",sport:"#89a36b",path:"#d9c09a",water:"#659faa",bridge:"#a97c51",building:"#a56c4c"};
export function createBlockout(content){
 const world=createWorld([content]),map=world.get(content.id),points=map.points??[],seen=new Set();
 for(const p of points){if(typeof p.id!=="string"||!p.id||seen.has(p.id)||world.staticBlocked(map.id,p.x,p.y))throw Error("POI inválido: "+p.id);seen.add(p.id);}
 const state={...map.spawn,face:"down"},blocked=(x,y)=>world.staticBlocked(map.id,x,y);
 function pathTo(x,y){if(blocked(x,y))return null;return findPath(state,(a,b)=>a===x&&b===y,blocked,Math.min(map.width*map.height,65536));}
 function move(face){
  const d=directions.find(p=>p[0]===face);if(!d)return false;
  state.face=face;const x=state.x+d[1],y=state.y+d[2];if(blocked(x,y))return false;Object.assign(state,{x,y});return true;
 }
 const nearest=()=>points.map(p=>({p,d:Math.abs(p.x-state.x)+Math.abs(p.y-state.y)})).sort((a,b)=>a.d-b.d)[0]?.p;
 return {world,map,points,state,blocked,pathTo,move,nearest,reset(){Object.assign(state,map.spawn,{face:"down"});}};
}
export function createBlockoutRenderer(canvas,model,{tile=24}={}){
 const {map,world,state}=model,T=tile,cache=createChunkCache(48),screen=canvas.getContext("2d");
 let view,mode="follow",panorama=null,condition="closed";
 canvas.width=576;canvas.height=396;
 const terrain=(x,y)=>world.terrain(map.id,x,y);
 function ground(ctx,x,y,scale=1){
  const type=terrain(x,y),X=x*scale,Y=y*scale,noise=tileNoise(x,y,3);
  const fill=(color,a,b,w,h)=>{ctx.fillStyle=color;ctx.fillRect(X+a*scale/24,Y+b*scale/24,w*scale/24,h*scale/24);};
  ctx.fillStyle=blockoutColors[type]??blockoutColors.grass;ctx.fillRect(X,Y,scale,scale);
  if(scale<6)return;
  const neighbors={n:terrain(x,y-1),s:terrain(x,y+1),w:terrain(x-1,y),e:terrain(x+1,y)};
  const u=2+Math.floor(noise*16),v=3+Math.floor(tileNoise(x,y,7)*14);
  if(type==="grass"||type==="pasture"||type==="hill"||type==="ridge"){
   const shades={grass:["#a0b67b","#88a36c"],pasture:["#bac48b","#9eaf73"],hill:["#91a477","#73875f"],ridge:["#788963","#5e714d"]}[type];
   if(noise>.76)fill(shades[0],0,0,24,24);
   if(noise<.18)fill(shades[1],0,0,24,24);
   fill(shades[1],u,v,2,3);if(noise>.5)fill(shades[0],u+2,v-2,2,2);
   if(type==="ridge"||type==="hill"){
    if(neighbors.s!==type){fill(shades[1],0,21,24,3);fill(shades[0],0,19,24,2);}
    if(noise>.84){fill("#aaa78a",u,v,5,3);fill("#737965",u,v+3,5,2);}
   }
  }
  if(type==="forest"||type==="riparian"){
   const dark=type==="forest"?"#3f6746":"#52794d",light=type==="forest"?"#759463":"#88a875";
   // Textura baixa de vegetação; sem colisões novas nesta fase de paisagem.
   if(noise>.2){fill(dark,4,6,16,12);fill(dark,7,3,10,17);fill(light,6,4,12,7);fill(light,4,8,8,4);}
   else{fill(dark,u,v,3,3);fill(light,u+3,v-2,3,3);}
  }
  if(type==="path"){
   const edge="#bdab80";
   if(neighbors.n!=="path"&&neighbors.n!=="bridge")fill(edge,0,0,24,2);
   if(neighbors.s!=="path"&&neighbors.s!=="bridge")fill(edge,0,22,24,2);
   if(neighbors.w!=="path"&&neighbors.w!=="bridge")fill(edge,0,0,2,24);
   if(neighbors.e!=="path"&&neighbors.e!=="bridge")fill(edge,22,0,2,24);
   fill(noise>.5?"#c8b38f":"#e4cda4",u,v,3,2);
  }
  if(type==="field"){for(let i=3;i<24;i+=8){fill("#96774f",i,0,3,24);fill("#c6aa72",i+3,0,1,24);}}
  if(type==="water"){
   const shore="#9bbfbb",deep="#508994",wet=t=>t==="water"||t==="bridge";
   if(!wet(neighbors.n))fill(shore,0,0,24,3);
   if(!wet(neighbors.s))fill(deep,0,21,24,3);
   if(!wet(neighbors.w))fill(shore,0,0,3,24);
   if(!wet(neighbors.e))fill(deep,21,0,3,24);
   fill("#88bcc0",u,v,Math.min(7,24-u),2);
  }
  if(type==="bridge"){
   const r=(map.layers.find(l=>l.type==="bridge")?.regions??[]).find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
   const vertical=r&&r.w>r.h;
   for(let i=0;i<24;i+=6){if(vertical){fill("#795438",0,i,24,1);fill("#c69a69",0,i+1,24,2);}else{fill("#795438",i,0,1,24);fill("#c69a69",i+1,0,2,24);}}
   // Corrimão apenas no limite transversal da ponte.
   if(vertical){if(neighbors.w!=="bridge")fill("#694b35",0,0,3,24);if(neighbors.e!=="bridge")fill("#694b35",21,0,3,24);}
   else{if(neighbors.n!=="bridge")fill("#694b35",0,0,24,3);if(neighbors.s!=="bridge")fill("#694b35",0,21,24,3);}
  }
  if(type==="building"){fill("#b9b49b",0,0,24,24);}
 }
 function build(chunk){
  const c=document.createElement("canvas");c.width=chunk.w*T;c.height=chunk.h*T;const ctx=c.getContext("2d");
  ctx.translate(-chunk.x*T,-chunk.y*T);
  for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++)ground(ctx,x,y,T);
  // Cada construção é desenhada no seu footprint. O Canvas recorta nos limites
  // do chunk; coordenadas mundiais mantêm telhados contínuos entre chunks.
  for(const b of map.buildings??[])if(b.x<chunk.x+chunk.w&&b.x+b.w>chunk.x&&b.y<chunk.y+chunk.h&&b.y+b.h>chunk.y)drawBuilding(ctx,b,{tile:T,condition});
  return c;
 }
 function overview(){if(!panorama){panorama=document.createElement("canvas");panorama.width=map.width*3;panorama.height=map.height*3;const c=panorama.getContext("2d");for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++)ground(c,x,y,3);}return panorama;}
 function draw(route=[]){
  view=cameraView({worldWidth:map.width*T,worldHeight:map.height*T,width:canvas.width,height:canvas.height,x:(state.x+.5)*T,y:(state.y+.5)*T,mode});
  screen.setTransform(1,0,0,1,0,0);screen.fillStyle="#293a32";screen.fillRect(0,0,canvas.width,canvas.height);screen.imageSmoothingEnabled=false;
  screen.save();screen.translate(view.offsetX,view.offsetY);screen.scale(view.scale,view.scale);
  if(mode==="overview")screen.drawImage(overview(),0,0,map.width*T,map.height*T);
  else for(const c of visibleChunks(map,view,T)){screen.drawImage(cache.get(c.key,()=>build(c)),c.x*T,c.y*T);}
  screen.fillStyle="#fff3bc";for(const p of route)screen.fillRect(p.x*T+T*.4,p.y*T+T*.4,T*.2,T*.2);
  drawCharacter(screen,state.x*T,state.y*T,"player",{face:state.face});
  screen.restore();
  for(const p of model.points){
   const pos=project(view,(p.x+.5)*T,(p.y+.5)*T);if(pos.x<8||pos.x>canvas.width-8||pos.y<8||pos.y>canvas.height-8)continue;
   screen.fillStyle=p.kind==="exit"?"#f0cc78":p.kind==="nature"?"#d5edb3":"#fff3da";screen.fillRect(pos.x-3,pos.y-3,6,6);
   if(mode==="follow"){screen.font="11px system-ui";screen.textAlign="center";const w=screen.measureText(p.name).width;screen.fillStyle="#253b30dc";screen.fillRect(pos.x-w/2-3,pos.y-20,w+6,15);screen.fillStyle="#fff8e7";screen.fillText(p.name,pos.x,pos.y-9);}
  }
  const pos=project(view,(state.x+.5)*T,(state.y+.5)*T);if(mode==="overview"){screen.fillStyle="#fff";screen.fillRect(pos.x-3,pos.y-3,6,6);screen.font="bold 14px system-ui";screen.textAlign="center";screen.fillText("N",canvas.width-16,16);screen.fillRect(canvas.width-17,20,2,16);screen.fillRect(canvas.width-20,23,8,2);}
 }
 return {draw,setMode:v=>{mode=v;},mode:()=>mode,tileAt:(x,y)=>tileAt(view,x,y,T,map.width,map.height),stats:()=>cache.stats(),condition:()=>condition,setCondition(value){if(!conservationStates.includes(value))return false;if(value!==condition){condition=value;cache.clear();}return true;}};
}
