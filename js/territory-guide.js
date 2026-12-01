// Orientação territorial: projeções do mesmo registro usado pelo motor.
import { findPath } from "./navigation.js?v=0.8.0-beta.1";
export const walkPaces=Object.freeze({relaxed:180,normal:140,quick:110});
export function paceMs(pace){return Object.hasOwn(walkPaces,pace)?walkPaces[pace]:walkPaces.normal;}
export function destinations(farm,s){
 if(!farm.map(s.area).layout||farm.isRoom(s.area))return [];
 const map=farm.map(s.area);
 return [...(farm.projects?.definitions??[]).filter(d=>d.area===s.area).map(d=>({id:"project:"+d.id,name:"Mural · "+d.name,...d.meeting,group:"Projetos comunitários"})),
 ...(map.points??[]).map(p=>({...p,group:p.kind==="gate"?"Acessos":p.kind==="exit"?"Saídas futuras":p.kind==="nature"||p.kind==="bridge"?"Paisagem e travessias":"Comunidade e propriedades"})),
 ...Object.entries(map.stations??{}).map(([id,b])=>({id:"station:"+id,name:b.name,x:b.door,y:b.y+b.h,group:"Instalações da fazenda"})),
 ...(farm.nature?.area===s.area?farm.nature.nodes:[]).filter(n=>n.kind!=="observe").map(n=>({...n,id:"nature:"+n.id,name:(n.kind==="fish"?"Pesca · ":"Coleta · ")+n.name,group:"Recursos naturais"}))];
}
export function planDestination(farm,s,id){
 const target=destinations(farm,s).find(p=>p.id===id);if(!target)return null;
 const {width,height}=farm.dimensions(s.area),limit=Math.min(width*height,65536),blocked=(x,y)=>farm.blocked(s,x,y);
 // Caminhar apenas: nunca vender, pescar, entrar, colher ou acionar evento.
 const goal=target.kind==="fish"||blocked(target.x,target.y)
  ?(x,y)=>Math.abs(x-target.x)+Math.abs(y-target.y)===1
  :(x,y)=>x===target.x&&y===target.y;
 const path=findPath(s,goal,blocked,limit);return path===null?null:{area:s.area,path,pose:null,interaction:null,destination:target.name,total:path.length};
}
export function nearbyPlace(farm,s){
 if(!farm.map(s.area).layout||farm.isRoom(s.area))return null;
 let best=null,distance=Infinity;
 for(const p of farm.map(s.area).points??[]){const d=Math.abs(p.x-s.x)+Math.abs(p.y-s.y);if(d<distance){best=p;distance=d;}}
 return distance<=8?best:null;
}
export function ambientAt(farm,s){
 if(farm.isRoom(s.area))return "quiet";
 if(farm.rainy(farm.weatherFor(s.day)))return "rain";
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)+Math.abs(dy)<=2&&farm.world.terrain(s.area,s.x+dx,s.y+dy)==="water")return "water";
 return "quiet";
}
