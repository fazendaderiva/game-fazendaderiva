// Ferramenta reutilizável de pré-produção. Nenhum vínculo com save/economia.
import { createWorld } from "./world.js?v=0.6.3";
import { findPath,directions,tileAt } from "./navigation.js?v=0.6.3";
import { cameraView,project } from "./camera.js?v=0.6.3";
import { visibleChunks,createChunkCache } from "./chunks.js?v=0.6.3";
import { drawCharacter } from "./sprites.js?v=0.6.3";
export const blockoutColors={grass:"#92aa72",forest:"#4f7956",pasture:"#b3bd83",field:"#b89c63",plaza:"#c5c2ac",sport:"#89a36b",path:"#d9c09a",water:"#659faa",bridge:"#a97c51",building:"#a56c4c"};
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
 let view,mode="follow",panorama=null;
 canvas.width=576;canvas.height=396;
 const terrain=(x,y)=>world.terrain(map.id,x,y);
 function ground(ctx,x,y,scale=1){
  const type=terrain(x,y),X=x*scale,Y=y*scale;
  ctx.fillStyle=blockoutColors[type]??blockoutColors.grass;ctx.fillRect(X,Y,scale,scale);
  if(scale<6)return;
  const hash=(x*31+y*17)%13;
  if(type==="forest"){ctx.fillStyle="#396447";ctx.fillRect(X+5,Y+3,scale-10,scale-7);ctx.fillStyle="#669064";ctx.fillRect(X+4,Y+2,scale-12,scale-11);}
  if(type==="field"){ctx.fillStyle="#96774f";ctx.fillRect(X+3,Y,3,scale);ctx.fillRect(X+12,Y,3,scale);}
  if(type==="water"){ctx.fillStyle="#88bcc0";ctx.fillRect(X+hash,Y+8,8,2);}
  if(type==="bridge"){ctx.fillStyle="#795438";ctx.fillRect(X,Y,scale,2);ctx.fillRect(X,Y+scale-2,scale,2);ctx.fillStyle="#d2ab78";ctx.fillRect(X+3,Y+5,scale-6,2);}
  if(type==="building"){ctx.fillStyle="#d8a178";ctx.fillRect(X+1,Y+1,scale-2,3);ctx.fillStyle="#885239";ctx.fillRect(X+1,Y+scale-4,scale-2,3);}
  if(type==="grass"||type==="pasture"){ctx.fillStyle="#7a955e";ctx.fillRect(X+hash,Y+7,2,3);}
 }
 function build(chunk){const c=document.createElement("canvas");c.width=chunk.w*T;c.height=chunk.h*T;const ctx=c.getContext("2d");ctx.translate(-chunk.x*T,-chunk.y*T);for(let y=chunk.y;y<chunk.y+chunk.h;y++)for(let x=chunk.x;x<chunk.x+chunk.w;x++)ground(ctx,x,y,T);return c;}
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
 return {draw,setMode:v=>{mode=v;},mode:()=>mode,tileAt:(x,y)=>tileAt(view,x,y,T,map.width,map.height),stats:()=>cache.stats()};
}
