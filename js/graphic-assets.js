// Gerenciador de imagens por ID, carregamento deduplicado e fallback pelo consumidor.
import {prepareChurchAtlas} from "./church-atlas-r2.js?v=0.8.3";
export const graphicAssets=Object.freeze({
 "venda-lab":Object.freeze({url:new URL("../assets/buildings/venda-lab-64.png",import.meta.url).href,width:384,height:256,tilesWide:6,tilesHigh:4,nativeDensity:64}),
 "lopes-solo":Object.freeze({url:new URL("../assets/tilesets/lopes-solo-64.png",import.meta.url).href,width:512,height:192,tilesWide:8,tilesHigh:3,nativeDensity:64}),
 "lopes-pictorico":Object.freeze({url:new URL("../assets/tilesets/lopes-pictorico-lab.webp",import.meta.url).href,width:768,height:512,tilesWide:12,tilesHigh:8,nativeDensity:64}),
 "lopes-materials-v2":Object.freeze({url:new URL("../assets/tilesets/lopes-materials-v2.webp",import.meta.url).href,width:1536,height:512,tilesWide:24,tilesHigh:8,nativeDensity:64}),
 "lopes-objects-v2":Object.freeze({url:new URL("../assets/tilesets/lopes-objects-v2.webp",import.meta.url).href,width:768,height:512,tilesWide:12,tilesHigh:8,nativeDensity:64}),
 "lopes-isolated-v3":Object.freeze({url:new URL("../assets/tilesets/lopes-isolated-v3.webp",import.meta.url).href,width:640,height:512,tilesWide:10,tilesHigh:8,nativeDensity:64}),
 "lopes-verges":Object.freeze({url:new URL("../assets/tilesets/lopes-verges-64.webp",import.meta.url).href,width:256,height:128,tilesWide:4,tilesHigh:2,nativeDensity:64}),
 "lopes-materials-h":Object.freeze({url:new URL("../assets/tilesets/lopes-materials-h.webp",import.meta.url).href,width:1536,height:512,tilesWide:24,tilesHigh:8,nativeDensity:64}),
 "lopes-verges-h":Object.freeze({url:new URL("../assets/tilesets/lopes-verges-h.webp",import.meta.url).href,width:384,height:128,tilesWide:6,tilesHigh:2,nativeDensity:64}),
 "lopes-materials-master":Object.freeze({url:new URL("../assets/tilesets/lopes-materials-master.webp",import.meta.url).href,width:1536,height:512,tilesWide:24,tilesHigh:8,nativeDensity:64}),
 "lopes-rural-ground":Object.freeze({url:new URL("../assets/tilesets/lopes-rural-ground.svg",import.meta.url).href,width:320,height:320,tilesWide:5,tilesHigh:5,nativeDensity:64}),
 "lopes-rural-objects":Object.freeze({url:new URL("../assets/tilesets/lopes-rural-objects.svg",import.meta.url).href,width:768,height:384,tilesWide:12,tilesHigh:6,nativeDensity:64}),
 "venda-ground-d":Object.freeze({url:new URL("../assets/terrain/venda-ground-d.webp",import.meta.url).href,width:1152,height:1024,tilesWide:18,tilesHigh:16,nativeDensity:64}),
 "igreja-ground-b1":Object.freeze({url:new URL("../assets/terrain/igreja-ground-b1.webp",import.meta.url).href,width:896,height:704,tilesWide:14,tilesHigh:11,nativeDensity:64}),
 "cruzeiro-ground-b1":Object.freeze({url:new URL("../assets/terrain/cruzeiro-ground-b1.webp",import.meta.url).href,width:384,height:512,tilesWide:6,tilesHigh:8,nativeDensity:64}),
 "igreja-b1-objects":Object.freeze({url:new URL("../assets/tilesets/igreja-b1-objects.webp",import.meta.url).href,width:768,height:704,tilesWide:12,tilesHigh:11,nativeDensity:64,prepare:prepareChurchAtlas}),
 "venda-fence-d":Object.freeze({url:new URL("../assets/terrain/venda-fence-d.webp",import.meta.url).href,width:128,height:64,tilesWide:2,tilesHigh:1,nativeDensity:64})
});
export function createAssetManager({catalog=graphicAssets,makeImage=()=>new Image(),makeCanvas=()=>document.createElement("canvas")}={}){
 const pending=new Map(),images=new Map(),variants=new Map();
 function load(id){
  if(!Object.hasOwn(catalog,id))return Promise.reject(Error("Asset desconhecido: "+id));
  if(images.has(id))return Promise.resolve(images.get(id));
  if(pending.has(id))return pending.get(id);
  const meta=catalog[id];
  const p=Promise.resolve().then(()=>new Promise((resolve,reject)=>{
   const image=makeImage();
   image.onload=()=>{try{
    if(image.naturalWidth!==meta.width||image.naturalHeight!==meta.height)throw Error("Dimensão incorreta: "+id);
    const prepared=meta.prepare?meta.prepare(image,makeCanvas):image;
    images.set(id,prepared);resolve(prepared);
   }catch(e){reject(e);}};
   image.onerror=()=>reject(Error("Não foi possível carregar: "+id));
   image.src=meta.url;
  })).finally(()=>pending.delete(id));
  pending.set(id,p);return p;
 }
 function variant(id,density){
  const image=images.get(id),meta=catalog[id];if(!image||![24,48,64].includes(density))return null;
  if(density===meta.nativeDensity)return image;
  const key=id+":"+density;if(variants.has(key))return variants.get(key);
  const c=makeCanvas();c.width=meta.tilesWide*density;c.height=meta.tilesHigh*density;
  const ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;ctx.drawImage(image,0,0,c.width,c.height);
  variants.set(key,c);return c;
 }
 function release(id){const removed=images.delete(id);for(const key of [...variants.keys()])if(key.startsWith(id+":")){variants.delete(key);}return removed;}
 return {load,variant,release,has:id=>images.has(id),stats(){return {loaded:images.size,variants:variants.size,decodedBytes:[...images.keys()].reduce((n,id)=>n+catalog[id].width*catalog[id].height*4,0)+[...variants.values()].reduce((n,c)=>n+c.width*c.height*4,0)};}};
}
