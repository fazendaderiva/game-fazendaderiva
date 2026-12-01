// Fonte de produção offline: motivos e paletas desenhados para o Lab 02.1.
import {writeFileSync} from "node:fs";
import {pngIndexed} from "./png-indexed.mjs";
function makeGroundAtlas(){
 const W=512,H=192,px=new Uint8Array(W*H),palette=[],colors=new Map();
 function color(s){if(!colors.has(s)){colors.set(s,palette.length);palette.push([parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16),255]);}return colors.get(s);}
 function hash(x,y,z){let n=Math.imul(x+151,374761393)^Math.imul(y+101,668265263)^Math.imul(z+1,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
 const palettes=[
  {base:"#839b5c",low:"#718b50",deep:"#58743e",mid:"#79934f",high:"#98ac69",light:"#b0be78",sub:"#899f60",earth:"#a67d53"},
  {base:"#99a66a",low:"#87985e",deep:"#71824b",mid:"#92a063",high:"#b0b77b",light:"#c2c68a",sub:"#a0ad70",earth:"#b59763"},
  {base:"#bd9b73",low:"#aa865f",deep:"#926b4b",mid:"#b28f67",high:"#c9ad85",light:"#dcc39a",sub:"#c3a37a",earth:"#a77d59"}
 ];
 const placements=[
  [[12,20],[43,14],[32,43],[53,49],[17,51]],[[25,14],[11,39],[47,37],[36,52]],[[13,14],[35,22],[50,43],[23,52]],[[18,25],[47,13],[51,47],[12,49],[31,37]],
  [[13,31],[37,13],[42,44]],[[25,21],[48,18],[12,49],[39,54]],[[12,13],[48,27],[29,48]],[[15,42],[32,15],[53,41],[38,54],[16,17]]
 ];
 for(let row=0;row<3;row++)for(let col=0;col<8;col++){
  const p=palettes[row],ox=col*64,oy=row*64;
  const rect=(x,y,w,h,c)=>{const id=color(c);for(let j=Math.max(0,y);j<Math.min(64,y+h);j++){const l=Math.max(0,x),r=Math.min(64,x+w);if(r>l)px.fill(id,(oy+j)*W+ox+l,(oy+j)*W+ox+r);}};
  const dot=(x,y,c)=>rect(x,y,1,1,c);
  rect(0,0,64,64,p.base);
  // A subdued common edge and small, irregular tonal islands; no whole-tile shade changes.
  for(let i=0;i<17;i++){const x=5+Math.floor(hash(i,col,row+9)*53),y=5+Math.floor(hash(i,row,col+21)*53),w=3+Math.floor(hash(i,col,33)*7),h=2+Math.floor(hash(i,row,41)*4);rect(x,y,Math.min(w,59-x),Math.min(h,59-y),i%3===0?p.sub:p.mid);if(x+1<59&&y+1<59)rect(x+1,y+1,Math.max(1,Math.min(w-2,58-x)),1,p.base);}
  // Tiny shared boundary marks are deliberately absent: each tile has the same base on its outermost pixel.
  // Leaf groups are drawn as connected stepped pixel clusters, not independent speckle.
  function blade(x,y,dx,ht,c,shine){for(let j=0;j<ht;j++){const a=x+Math.round(dx*j/ht),v=y-j;dot(a,v,c);if(j<ht-2)dot(a+1,v,c);if(j>1&&j%2===0)dot(a,v,shine);}}
  function tuft(x,y,scale){rect(x-5,y-1,10,2,p.low);rect(x-3,y+1,6,1,p.mid);
   blade(x-1,y,-4,Math.round(5*scale),p.deep,p.mid);blade(x,y,-1,Math.round(8*scale),p.deep,p.high);blade(x+1,y,4,Math.round(6*scale),p.low,p.light);blade(x+2,y,6,Math.round(4*scale),p.mid,p.high);blade(x-3,y,-4,Math.round(3*scale),p.mid,p.high);rect(x-2,y-1,5,1,p.high);}
  if(row<2){
   for(const [i,[x,y]] of placements[col].entries()){const sc=row===0?(i%3===0?1.2:.85):.65;tuft(x,y,sc);if((i+col)%3===0)tuft(x-5,y+4,.5);}
   // A few broad leaf clusters; occasional off-white flowers, never on every tile.
   if(row===0&&[2,6].includes(col)){const x=43,y=28;rect(x,y,1,5,p.deep);rect(x-3,y+2,3,2,p.low);rect(x+1,y+1,4,2,p.high);rect(x-1,y-2,3,3,"#e6dfb8");dot(x,y-1,"#c6a85c");}
   if(row===1&&[3,7].includes(col)){const x=26,y=32;rect(x-5,y,11,4,p.earth);rect(x-3,y-2,7,2,p.earth);rect(x-2,y+1,5,1,p.high);}
  }else{
   // Compact terreiro: low-relief chips, traces of clay, a handful of stone fragments.
   for(const [i,[x,y]] of placements[col].entries()){rect(x-4,y,9,2,p.low);rect(x-3,y-2,7,2,p.high);rect(x-2,y-2,3,1,p.light);rect(x+2,y+1,3,1,p.deep);if(i%2===0){rect(x-7,y+5,4,1,p.earth);dot(x-5,y+6,p.deep);}}
   if([1,5].includes(col)){rect(27,27,7,3,"#8d8870");rect(29,25,4,2,"#c7bea0");rect(28,27,5,1,"#c9c1a4");}
  }
  // Consistent one-pixel edge, prevents seams and cropping of shapes between atlas cells.
  rect(0,0,64,1,p.base);rect(0,63,64,1,p.base);rect(0,0,1,64,p.base);rect(63,0,1,64,p.base);
 }
 return {W,H,px,palette};
}
export {makeGroundAtlas};
writeFileSync(new URL("../assets/tilesets/lopes-solo-64.png",import.meta.url),pngIndexed(makeGroundAtlas()));
