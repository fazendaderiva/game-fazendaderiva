// Fonte autoral do sprite experimental. node scripts/generate-venda-sprite.mjs
import {writeFileSync} from "node:fs";
function makeSprite(){
 const W=384,H=256,px=new Uint8Array(W*H),palette=[[0,0,0,0]],index=new Map([["#00000000",0]]);
 function color(s){if(!index.has(s)){const a=s.slice(1);index.set(s,palette.length);palette.push([parseInt(a.slice(0,2),16),parseInt(a.slice(2,4),16),parseInt(a.slice(4,6),16),a.length===8?parseInt(a.slice(6,8),16):255]);}return index.get(s);}
 function r(x,y,w,h,c){const v=color(c);for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)px.fill(v,j*W+Math.max(0,x),j*W+Math.min(W,x+w));}
 function rnd(x,y,z=0){let n=Math.imul(x+151,374761393)^Math.imul(y+101,668265263)^Math.imul(z+1,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
 const pick=(a,x,y,z)=>a[Math.floor(rnd(x,y,z)*a.length)];
 // Shadow contained inside physical footprint. Stepped edges, no anti-alias.
 for(let y=24;y<251;y++){const e=y<31?31-y:y>244?y-244:0;r(13+e,y,359-2*e,1,"#3d483751");}
 // Lime plaster, exposed brick and shaded stone foundation.
 r(24,107,335,115,"#967556");r(28,106,326,107,"#d8b985");r(31,110,316,100,"#e6cda0");r(31,188,316,22,"#d2b28a");r(25,211,334,12,"#a48b70");r(29,211,325,3,"#c3ab89");
 for(let i=0;i<300;i++){let x=32+Math.floor(rnd(i,4)*309),y=111+Math.floor(rnd(i,5)*97),w=2+Math.floor(rnd(i,6)*7),h=1+Math.floor(rnd(i,7)*3);r(x,y,Math.min(w,345-x),h,pick(["#ddc394","#d3b485","#edd5ac","#c5a477"],i,8));}
 for(const [x,y] of [[34,181],[45,193],[126,187],[252,197],[316,190],[333,172]]){r(x,y,12,6,"#ba8a67");r(x+4,y-4,12,5,"#c49b76");r(x+7,y+3,10,3,"#c29e7a");r(x,y+5,11,2,"#a77c59");}
 // Hip roof: raster shape with sloped edges, rows of distinct ceramic tiles.
 for(let y=11;y<124;y++){const left=y<67?Math.floor(65-(y-11)*.79):Math.max(8,21-Math.floor((y-67)*.25));r(left,y,W-2*left,1,y<66?"#b97350":"#9c543b");}
 for(let row=0;row<14;row++){const y=13+row*8;const l=y<67?Math.floor(65-(y-11)*.79):Math.max(8,21-Math.floor((y-67)*.25));for(let x=l+3+(row%2)*3;x<W-l-11;x+=11){const rear=row<7,base=pick(rear?["#bf744d","#d08a5d","#c37a51","#b66a46"]:["#a85b40","#b56a47","#bc704a","#a96243"],x,row,3);r(x,y,9,7,base);r(x+2,y,4,2,rear?"#e39d6b":"#cc8859");r(x+1,y+2,2,4,rear?"#d38b5b":"#c0784f");r(x+7,y+1,2,6,"#864632");r(x,y+7,9,1,"#774333");}}
 r(32,65,320,2,"#e5a474");r(31,67,322,3,"#8f5038");r(9,123,366,4,"#694333");r(15,127,354,3,"#8b593f");
 // Window and blue shutters, with joinery visible.
 function window(x,y){r(x-3,y-3,54,52,"#a78863");r(x,y,48,45,"#51473c");r(x+10,y+3,28,35,"#35494b");r(x+13,y+5,11,14,"#6d8e91");r(x+26,y+5,9,14,"#8ba4a3");r(x+13,y+22,22,12,"#567577");r(x+23,y+3,3,35,"#c4b395");r(x+10,y+19,28,3,"#b8a78b");for(const a of [x,x+38]){r(a,y,10,42,"#507082");r(a+1,y+1,2,39,"#819da5");for(let j=4;j<40;j+=6){r(a+2,y+j,7,2,"#6f8b97");r(a+2,y+j+2,7,1,"#3e5968");}}r(x-4,y+44,56,4,"#b29772");r(x-2,y+44,52,2,"#ead2a6");}
 window(53,146);window(284,146);
 // Center door and shelves. Deep entrance with goods and countertop.
 r(155,133,74,88,"#79533d");r(160,138,64,80,"#393d32");r(165,141,54,66,"#4b4936");for(let y=147;y<187;y+=12){r(169,y+8,46,3,"#a07a50");for(let x=170;x<212;x+=7){const c=pick(["#a65e40","#b8ab6a","#6f8757","#c8b68c","#74918d"],x,y,4);r(x,y,5,8,c);r(x,y+2,5,2,"#e0cba0");r(x+1,y-1,3,2,"#9e875e");}}
 r(168,190,47,22,"#79553b");r(168,190,47,4,"#bc9564");for(let x=172;x<214;x+=10){r(x,196,1,14,"#503e2e");}r(159,216,66,5,"#bca380");
 // Porch roof separate plane, posts, raised stone apron.
 r(22,125,340,4,"#d49a65");for(let y=129;y<144;y++){r(20,y,344,1,"#aa6546");for(let x=22;x<362;x+=10){r(x,y,2,1,"#7e4836");if(y%5===0)r(x+3,y,5,1,"#d18b57");}}
 r(20,144,344,4,"#654535");
 r(24,223,336,21,"#a58e75");r(24,222,336,3,"#e5c8a0");for(let y=226;y<242;y+=6)for(let x=27+(y%4)*3;x<356;x+=15){r(x,y,12,4,pick(["#c4ab8a","#cdb493","#bca180"],x,y));r(x,y+4,13,1,"#92765f");}
 for(const x of [31,132,242,345]){r(x,146,8,80,"#73513d");r(x+1,147,2,75,"#b68c61");r(x+5,149,1,73,"#523e30");r(x-2,223,12,4,"#9f805d");}
 // Bench, milk can, wooden crates, bananas and little potted greenery.
 r(53,204,64,7,"#654632");r(52,201,66,5,"#b18456");r(55,207,4,17,"#73513d");r(110,207,4,17,"#73513d");r(57,187,59,5,"#946b46");r(57,192,3,13,"#6e5037");r(112,192,3,13,"#6e5037");
 function crate(x,y){r(x,y,32,23,"#694b34");r(x+2,y+2,28,18,"#ad7d4d");for(let j=4;j<20;j+=5){r(x+2,y+j,28,1,"#775235");r(x+3,y+j+1,26,1,"#be945e");}for(let i=0;i<5;i++){const a=x+2+i*6,v=y-4-Math.floor(rnd(a,y)*4);r(a,v,6,5,pick(["#607a46","#819650","#a6a05c"],a,y));r(a+1,v,3,2,"#b6b16d");}r(x+2,y+2,2,19,"#d0a46c");r(x+28,y+2,2,19,"#765333");}
 crate(276,200);crate(310,203);r(254,196,12,26,"#637f7d");r(255,198,3,22,"#c6d0c2");r(263,198,3,22,"#899e98");r(256,191,8,5,"#9cafaa");r(254,190,12,2,"#d4d9cb");
 for(let i=0;i<6;i++){const x=257+i*3,y=160+Math.floor(i/2);r(x,y,3,13,"#bc963e");r(x+1,y+3,2,8,"#e3c566");}r(262,157,3,4,"#607146");
 for(const [x,y] of [[38,222],[343,222]]){r(x,y,11,10,"#a66a4d");r(x-1,y,13,2,"#d08c5e");for(let i=0;i<7;i++){const a=x-5+Math.floor(rnd(x+i,y)*20),v=y-3-Math.floor(rnd(x,y+i)*14);r(a,v,4,5,pick(["#4b694e","#6b8754","#879b60"],a,v));if(i%3===0)r(a+1,v-1,3,2,"#b96659");}}
 return {W,H,px,palette};
}
function pngIndexed({W,H,px,palette}){
 const be=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(s,d)=>{const type=Array.from(s,c=>c.charCodeAt(0)),a=[...type,...d];return [...be(d.length),...a,...be(crc(a))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const q=raw.slice(i,i+65535),n=q.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...q);}z.push(...be((b<<16)|a));
 return Uint8Array.from([137,80,78,71,13,10,26,10,...chunk("IHDR",[...be(W),...be(H),8,3,0,0,0]),...chunk("PLTE",palette.flatMap(c=>c.slice(0,3))),...chunk("tRNS",palette.map(c=>c[3])),...chunk("IDAT",z),...chunk("IEND",[])]);
}
writeFileSync(new URL("../assets/buildings/venda-lab-64.png",import.meta.url),pngIndexed(makeSprite()));
