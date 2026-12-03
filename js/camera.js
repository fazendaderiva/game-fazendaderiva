// Câmera independente do DOM. Todas as posições do mundo são pixels lógicos.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function cameraView({worldWidth,worldHeight,width,height,x,y,mode="follow",zoom=1}){
  if([worldWidth,worldHeight,width,height].some(n=>!Number.isFinite(n)||n<=0))throw new RangeError("Dimensão inválida");
  const scale=mode==="overview"?Math.min(width/worldWidth,height/worldHeight):zoom;
  if(!Number.isFinite(scale)||scale<=0)throw new RangeError("Escala inválida");
  const axis=(world,screen,center)=>world*scale<=screen?(screen-world*scale)/2:(-clamp(center*scale-screen/2,0,world*scale-screen)||0);
  const offsetX=axis(worldWidth,width,x),offsetY=axis(worldHeight,height,y);
  return {scale,offsetX,offsetY,width,height};
}
export function project(view,x,y){return {x:x*view.scale+view.offsetX,y:y*view.scale+view.offsetY};}
export function motionPosition(state,motion,now,duration=130){
  if(!motion)return {x:state.x,y:state.y,walking:false};
  const p=clamp((now-motion.start)/(motion.duration??duration),0,1);
  return {x:motion.x+(state.x-motion.x)*p,y:motion.y+(state.y-motion.y)*p,walking:p<1};
}
