// LAB 01: estudo procedural autoral baseado na prancha conceitual gerada.
// Somente apresentação; nada aqui define colisões, inventário ou estado.
const T=24;
const noise=(x,y,k=0)=>{let n=Math.imul(x+101,374761393)+Math.imul(y+101,668265263)+Math.imul(k+1,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const pick=(a,n)=>a[Math.floor(n*a.length)];
function painter(ctx,ox,oy,w,h){
 return (x,y,a,b,c)=>{const x0=Math.max(0,Math.round(x)),y0=Math.max(0,Math.round(y)),x1=Math.min(w,Math.round(x+a)),y1=Math.min(h,Math.round(y+b));if(x1>x0&&y1>y0){ctx.fillStyle=c;ctx.fillRect(ox+x0,oy+y0,x1-x0,y1-y0);}};
}
export function drawVenda(ctx,b){
 if(b.w!==6||b.h!==4)return false;
 const r=painter(ctx,b.x*T,b.y*T,144,96);
 // Base, beiral e reboco. A frente e a soleira ficam no próprio lote.
 r(4,9,138,86,"#46503966");r(8,43,128,43,"#927052");r(10,44,123,40,"#ddc28e");r(12,48,118,31,"#e6cd9c");
 r(10,78,123,6,"#ac8966");r(130,46,3,38,"#a08160");
 for(let i=0;i<44;i++){const x=12+Math.floor(noise(i,7)*116),y=48+Math.floor(noise(i,8)*29);r(x,y,2+Math.floor(noise(i,9)*4),1+Math.floor(noise(i,10)*3),pick(["#c1a174","#d1b481","#b88c68","#eed7aa"],noise(i,11)));}
 // Telhado com duas águas: fileiras deslocadas e luz por grupos de pixels.
 r(3,7,138,43,"#704332");
 for(let y=4;y<48;y++){const inset=y<12?Math.ceil((12-y)*.55):0;r(4+inset,y,136-2*inset,1,y<24?"#b96d49":"#a45b3d");}
 for(let row=0;row<7;row++)for(let col=0;col<23;col++){
   const x=5+col*6+(row%2)*2,y=5+row*6;
   if(x+5>140)continue;
   const shade=pick(row<3?["#c67a50","#cf8658","#b66b48"]:["#a75a40","#b56746","#b9734d"],noise(col,row,21));
   r(x,y,5,5,shade);r(x+1,y,2,3,row<3?"#df9561":"#c77a50");r(x+4,y+1,1,4,"#814532");r(x,y+5,5,1,"#824632");
 }
 r(5,23,134,2,"#e1a16c");r(5,25,134,2,"#8b4b36");r(3,47,138,3,"#6c4434");
 // Janelas com folhas azuis abertas e porta de comércio visível.
 const window=(x)=>{r(x,53,22,21,"#8e7154");r(x+1,54,20,18,"#4f5040");r(x+6,56,10,12,"#526b6a");r(x+7,57,8,2,"#93aaa0");r(x,54,5,18,"#57788b");r(x+17,54,5,18,"#57788b");for(let y=56;y<71;y+=4){r(x+1,y,3,1,"#78939b");r(x+18,y,3,1,"#78939b");}r(x+4,73,15,2,"#c2a279");};
 window(19);window(101);
 r(59,51,26,34,"#71513e");r(62,53,20,31,"#38392f");
 for(let y=56;y<70;y+=5){r(64,y,16,1,"#95754e");for(let x=65;x<79;x+=4)r(x,y-3,2,3,pick(["#ac8458","#76835a","#c5a272"],noise(x,y)));}
 r(65,70,14,12,"#6a4d36");r(66,70,12,2,"#b59063");r(59,83,26,2,"#c6a882");
 // Varanda: telhado estreito, pilares e pedra. Mobiliário dentro da colisão existente.
 r(11,46,122,3,"#d39560");r(11,49,122,6,"#ab6244");
 for(let x=12;x<131;x+=6){r(x,50,4,3,"#c17b56");r(x+4,50,1,4,"#794934");}
 r(11,55,122,2,"#694734");
 r(10,85,124,8,"#bca181");r(10,85,124,2,"#e2c59b");
 for(let x=14;x<132;x+=9){r(x,87,1,5,"#90765d");r(x+2,91,6,1,"#d7ba91");}
 for(const x of [14,49,90,128]){r(x,56,3,30,"#76513a");r(x,56,1,28,"#b28b60");}
 r(20,77,22,3,"#664c36");r(20,76,22,2,"#bd9467");r(22,80,2,5,"#6e5037");r(38,80,2,5,"#6e5037");
 const crate=(x,y)=>{r(x,y,12,8,"#73513d");r(x+1,y+1,10,6,"#aa794b");r(x+1,y+3,10,1,"#785238");for(let a=2;a<11;a+=4)r(x+a,y-3,3,3,pick(["#788750","#9ba35e","#b4a453"],noise(x+a,y)));};
 crate(100,77);crate(113,79);
 r(94,75,4,10,"#8b9e98");r(95,73,2,2,"#c2d0c6");r(94,76,1,7,"#d3d7c8");
 return true;
}
export function createVendaArt(map){
 const b=map.buildings?.find(b=>b.id==="store");
 if(!b||map.id!=="lopes"||b.w!==6||b.h!==4)throw Error("LAB 01: footprint da venda mudou.");
 // Derivado do edifício, não uma geometria nova. Margens são visuais.
 const zone={x:b.x-4,y:b.y-2,w:b.w+12,h:b.h+9};
 const contains=(x,y)=>x>=zone.x&&y>=zone.y&&x<zone.x+zone.w&&y<zone.y+zone.h;
 return Object.freeze({
  zone:Object.freeze(zone),
  drawBuilding(ctx,m,building,tile){return m.id===map.id&&building.id===b.id&&tile===T&&drawVenda(ctx,building);},
  drawGround(ctx,m,terrain,x,y,tile){
   if(m.id!==map.id||tile!==T||!contains(x,y))return false;
   const type=terrain(x,y);if(!["grass","pasture","plaza","path","building"].includes(type))return false;
   const r=painter(ctx,x*T,y*T,T,T),road=type==="path",yard=type==="plaza"||type==="building";
   const base=road?"#b97b54":yard?"#b7aa7e":"#899f60";
   r(0,0,24,24,base);
   const colors=road?["#b0714e","#c58c62","#d09a70"]:yard?["#a89b71","#c5b88b","#a8a574"]:["#789151","#91a767","#a0ad70","#6f8b50"];
   for(let i=0;i<16;i++){const a=Math.floor(noise(x*31+i,y,1)*24),v=Math.floor(noise(x,y*31+i,2)*24);r(a,v,2+Math.floor(noise(x+i,y,3)*4),1+Math.floor(noise(x,y+i,4)*2),pick(colors,noise(x+i,y+i,5)));}
   if(road){
     // Vegetação baixa apenas no lado da estrada; nunca uma nova barreira.
     const ns=[[0,-1],[1,0],[0,1],[-1,0]];
     ns.forEach(([dx,dy],j)=>{if(!["grass","pasture"].includes(terrain(x+dx,y+dy)))return;for(let i=0;i<6;i++){const p=i*4+Math.floor(noise(x+i,y,j)*2),n=1+Math.floor(noise(x,y+i,j+7)*3);const a=j===0||j===2?p:j===1?24-n:0,v=j===0?0:j===2?24-n:p;r(a,v,j%2?n:3,j%2?3:n,"#89955b");}});
   }else if(!yard){
     for(let i=0;i<5;i++){const a=2+Math.floor(noise(x+i,y,8)*19),v=3+Math.floor(noise(x,y+i,9)*17);r(a,v,1,3,"#5e7e47");r(a-1,v+1,3,1,"#779454");if(noise(x+i,y+i,10)>.93)r(a,v-1,2,1,"#e4d6a4");}
   }else if(type==="plaza"){for(let i=0;i<3;i++){const a=Math.floor(noise(x+i,y,13)*21),v=Math.floor(noise(x,y+i,14)*21);r(a,v,3,2,"#9b8a69");r(a,v,2,1,"#d7c59b");}}
   return true;
  }
 });
}
