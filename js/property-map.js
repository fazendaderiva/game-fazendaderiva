// Contrato reutilizável: portais recíprocos, perímetro e entrada de propriedade.
export const rect=(x,y,w,h)=>({x,y,w,h});
export function propertyConnection(id,from,to,name){
 return [
  {id:"enter-"+id,area:from.area,x:from.x,y:from.y,face:from.face,actionOnly:true,label:"Entrar · "+name,destination:{area:to.area,x:to.x,y:to.y,face:to.arrive??"up"}},
  {id:"exit-"+id,area:to.area,x:to.x,y:to.y,face:to.face,actionOnly:true,label:"Voltar à comunidade",destination:{area:from.area,x:from.x,y:from.y,face:from.arrive??"down"}}
 ];
}
// Abertura orientada no perímetro, com o mesmo contrato de colisão em qualquer lado.
// O terceiro argumento numérico permanece compatível com a antiga abertura sul.
export function fencedProperty(width,height,options){
 const {side,offset}=typeof options==="number"?{side:"south",offset:options}:options??{};
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<7||height<7||!["north","south","east","west"].includes(side))throw Error("Perímetro inválido");
 const east=width-3,south=height-3,horizontal=side==="north"||side==="south";
 if(!Number.isInteger(offset)||offset<=2||offset>=(horizontal?east:south))throw Error("Porteira fora do perímetro");
 const gate=horizontal?{x:offset,y:side==="north"?2:south}:{x:side==="west"?2:east,y:offset};
 const fences=[];
 // Inclui cada canto uma única vez.
 for(const [name,x,y,length,isHorizontal] of [["north",2,2,width-4,true],["south",2,south,width-4,true],["west",2,3,height-6,false],["east",east,3,height-6,false]]){
  const part=(start,count)=>{if(count>0)fences.push(isHorizontal?rect(x+start,y,count,1):rect(x,y+start,1,count));};
  if(name!==side)part(0,length);else{const k=offset-(isHorizontal?x:y);part(0,k);part(k+1,length-k-1);}
 }
 return {fences,walkable:[rect(3,3,width-6,height-6),rect(gate.x,gate.y,1,1)],gate,face:{north:"up",south:"down",west:"left",east:"right"}[side]};
}
// Arte modular de uma abertura livre: postes nas extremidades, folhas abertas
// acompanhando a direção de passagem. Coordenadas lógicas de 24 pixels.
export function gatePixels(face){
 const horizontal=face==="left"||face==="right";
 const commands=[[0,0,24,24,"#d9c09a"],[0,0,24,2,"#bdab80"],[0,22,24,2,"#bdab80"],[0,1,5,5,"#725139"],[19,1,5,5,"#725139"],[1,1,3,2,"#c2a270"],[20,1,3,2,"#c2a270"],[0,6,3,11,"#8a6843"],[21,6,3,11,"#8a6843"],[3,7,2,8,"#b08a58"],[19,7,2,8,"#b08a58"]];
 // Base canônica: passagem vertical; para leste/oeste girar 90 graus.
 return commands.map(([x,y,w,h,color],i)=>{
   // Os postes ficam nos dois lados do vão e as folhas não fecham o centro.
   if(i===1||i===2)return horizontal?{x,y,w,h,color}:{x:y,y:x,w:h,h:w,color};
   return horizontal?{x:24-y-h,y:x,w:h,h:w,color}:{x,y,w,h,color};
 });
}
