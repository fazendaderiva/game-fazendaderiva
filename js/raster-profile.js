// Dimensões físicas independentes da câmera, malha e coordenadas de gameplay.
export const LOGICAL_WIDTH=384,LOGICAL_HEIGHT=264,CHUNK_MEMORY_BUDGET=32*1024*1024;
export const LAB_DENSITIES=Object.freeze([24,48,64]);
export function rasterProfile(logicalTile=24,graphicTile=logicalTile){
 if(!Number.isInteger(logicalTile)||logicalTile<1||!Number.isInteger(graphicTile)||!(graphicTile===logicalTile||logicalTile===24&&LAB_DENSITIES.includes(graphicTile)))throw RangeError("Densidade gráfica inválida");
 const ratio=graphicTile/logicalTile,width=Math.round(LOGICAL_WIDTH*ratio),height=Math.round(LOGICAL_HEIGHT*ratio),chunkBytes=(16*graphicTile)**2*4;
 return Object.freeze({logicalTile,graphicTile,ratio,width,height,chunkBytes,maxChunks:Math.max(1,Math.min(48,Math.floor(CHUNK_MEMORY_BUDGET/chunkBytes))),screenBytes:width*height*4});
}
