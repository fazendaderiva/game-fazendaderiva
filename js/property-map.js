// Contrato reutilizável: portais recíprocos, perímetro e entrada de propriedade.
export const rect=(x,y,w,h)=>({x,y,w,h});
export function propertyConnection(id,from,to,name){
 return [
  {id:"enter-"+id,area:from.area,x:from.x,y:from.y,face:from.face,actionOnly:true,label:"Entrar · "+name,destination:{area:to.area,x:to.x,y:to.y,face:to.arrive??"up"}},
  {id:"exit-"+id,area:to.area,x:to.x,y:to.y,face:to.face,actionOnly:true,label:"Voltar à comunidade",destination:{area:from.area,x:from.x,y:from.y,face:from.arrive??"down"}}
 ];
}
// Cerca fechada exceto pelo único acesso sul. Geometria visual e física única.
export function fencedProperty(width,height,gateX){
 if(!Number.isInteger(gateX)||gateX<=2||gateX>=width-3)throw Error("Porteira fora do perímetro");
 const south=height-3,east=width-3;
 const fences=[rect(2,2,width-4,1),rect(2,3,1,south-2),rect(east,3,1,south-2),rect(3,south,gateX-3,1),rect(gateX+1,south,east-gateX-1,1)].filter(r=>r.w>0&&r.h>0);
 return {fences,walkable:[rect(3,3,width-6,height-6),rect(gateX,south,1,1)],gate:{x:gateX,y:south}};
}
