// Particionamento por região: coordenadas globais do mapa, não portais.
export const CHUNK_SIZE=16;
export function visibleChunks(map,view,tile,chunkSize=CHUNK_SIZE,margin=1){
  const minX=Math.max(0,Math.floor((-view.offsetX/view.scale/tile-margin)/chunkSize));
  const minY=Math.max(0,Math.floor((-view.offsetY/view.scale/tile-margin)/chunkSize));
  const maxX=Math.min(Math.ceil(map.width/chunkSize)-1,Math.floor(((view.width-view.offsetX)/view.scale/tile+margin)/chunkSize));
  const maxY=Math.min(Math.ceil(map.height/chunkSize)-1,Math.floor(((view.height-view.offsetY)/view.scale/tile+margin)/chunkSize));
  const result=[];
  for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++){
    const x=cx*chunkSize,y=cy*chunkSize;
    result.push({key:cx+","+cy,x,y,w:Math.min(chunkSize,map.width-x),h:Math.min(chunkSize,map.height-y)});
  }
  return result;
}
export function createChunkCache(max=48){
  if(!Number.isInteger(max)||max<1)throw Error("Limite de cache inválido");
  const entries=new Map();let hits=0,misses=0;
  return {
    get(key,build){if(entries.has(key)){const value=entries.get(key);entries.delete(key);entries.set(key,value);hits++;return value;}
      misses++;const value=build();entries.set(key,value);if(entries.size>max)entries.delete(entries.keys().next().value);return value;},
    clear(){entries.clear();},
    has:key=>entries.has(key),delete:key=>entries.delete(key),
    stats:()=>({size:entries.size,max,hits,misses})
  };
}
