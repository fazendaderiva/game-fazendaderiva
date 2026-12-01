// Paisagem compartilhada entre a prévia cartográfica e o jogo funcional.
import { tileNoise } from "./terrain-shapes.js?v=0.8.0-alpha.3";
export const blockoutColors={grass:"#94ae73",forest:"#527953",riparian:"#668e60",pasture:"#b0bb80",hill:"#82966a",ridge:"#697d57",field:"#b89c63",plaza:"#c5c2ac",sport:"#89a36b",path:"#d9c09a",water:"#659faa",bridge:"#a97c51",building:"#a56c4c",fence:"#9aa77b"};
export function drawTerrainTile(ctx,map,terrain,x,y,scale=24){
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
  if(type==="fence"){
   const horizontal=neighbors.w==="fence"||neighbors.e==="fence";
   if(horizontal){fill("#745639",0,7,24,3);fill("#a68a5e",0,15,24,3);fill("#715239",10,3,4,18);fill("#b29a70",10,3,3,3);}
   else{fill("#745639",8,0,3,24);fill("#a68a5e",15,0,3,24);fill("#715239",5,10,16,4);}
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
