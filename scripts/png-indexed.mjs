// Codificador PNG indexado compartilhado pelas ferramentas offline.
export function pngIndexed({W,H,px,palette}){
 const be=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(s,d)=>{const type=Array.from(s,c=>c.charCodeAt(0)),a=[...type,...d];return [...be(d.length),...a,...be(crc(a))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const q=raw.slice(i,i+65535),n=q.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...q);}z.push(...be((b<<16)|a));
 return Uint8Array.from([137,80,78,71,13,10,26,10,...chunk("IHDR",[...be(W),...be(H),8,3,0,0,0]),...chunk("PLTE",palette.flatMap(c=>c.slice(0,3))),...chunk("tRNS",palette.map(c=>c[3])),...chunk("IDAT",z),...chunk("IEND",[])]);
}
