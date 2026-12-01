// Ferramentas determinísticas de autoria em malha. Não dependem de Canvas ou save.
// Saída: retângulos compactos compatíveis com o registro territorial existente.
export const rect=(x,y,w,h)=>({x,y,w,h});
export const containsTile=(r,x,y)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
export function maskRegions(width,height,predicate){
 const result=[];let previous=new Map();
 for(let y=0;y<height;y++){
  const current=new Map();let start=-1;
  for(let x=0;x<=width;x++){
   const inside=x<width&&predicate(x,y);
   if(inside&&start<0)start=x;
   if(!inside&&start>=0){
    const key=start+":"+(x-start),old=previous.get(key);
    const r=old??rect(start,y,x-start,1);
    if(old)r.h++;else result.push(r);
    current.set(key,r);start=-1;
   }
  }
  previous=current;
 }
 return result;
}
// Polilinha em tiles com conexão ortogonal mesmo nos segmentos diagonais.
// Os pontos de controle são fixos, a largura é ímpar.
export function strokeRegions(width,height,nodes,thickness=3){
 if(!Number.isInteger(thickness)||thickness<1||thickness%2===0)throw Error("Largura deve ser ímpar");
 const mask=new Set(),radius=(thickness-1)/2;
 function stamp(x,y){for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){const a=x+dx,b=y+dy;if(a>=0&&a<width&&b>=0&&b<height)mask.add(b*width+a);}}
 for(let i=1;i<nodes.length;i++){
  let [x,y]=nodes[i-1];const [tx,ty]=nodes[i],dx=Math.abs(tx-x),dy=Math.abs(ty-y),sx=Math.sign(tx-x),sy=Math.sign(ty-y);
  let err=dx-dy;stamp(x,y);
  while(x!==tx||y!==ty){
   const e=2*err;
   if(e>-dy&&x!==tx){err-=dy;x+=sx;stamp(x,y);}
   if(e<dx&&y!==ty){err+=dx;y+=sy;stamp(x,y);}
  }
 }
 return maskRegions(width,height,(x,y)=>mask.has(y*width+x));
}
// Faixa de água de largura constante, com pontos de controle ordenados.
// O eixo longitudinal permanece inteiro; transições conservam continuidade.
export function ribbonRegions(width,height,axis,anchors,thickness=2){
 if(!["x","y"].includes(axis)||anchors.length<2||anchors.some((a,i)=>i&&a[0]<=anchors[i-1][0]))throw Error("Eixo ou pontos inválidos");
 const center=new Map();
 for(let i=1;i<anchors.length;i++){
  const [a,b]=anchors[i-1],[c,d]=anchors[i];
  for(let t=a;t<=c;t++)center.set(t,Math.round(b+(d-b)*(t-a)/(c-a)));
 }
 return maskRegions(width,height,(x,y)=>{const t=axis==="x"?x:y,v=axis==="x"?y:x,k=center.get(t);return k!==undefined&&v>=k&&v<k+thickness;});
}
export const tileNoise=(x,y,seed=0)=>{let n=Math.imul(x+seed*19,374761393)^Math.imul(y+seed*31,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
export function organicPatch(width,height,{x,y,rx,ry,seed=1}){
 return maskRegions(width,height,(a,b)=>{
  const distance=((a-x)/rx)**2+((b-y)/ry)**2;
  const waviness=.13*Math.sin(a*.48+seed)+.1*Math.cos(b*.61+seed*2)+.09*(tileNoise(a,b,seed)-.5);
  return distance<=1+waviness;
 });
}
