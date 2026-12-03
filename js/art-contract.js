// Visual authoring contract. Native pixels are not gameplay collision units.
export const ART_SCALE=Object.freeze({tile:64,logicalTile:24,humanHeight:80,grassBladeMax:5,groundPebbleMax:5,tuftHeightMax:45,storeWidth:384});
export const ART_CONTRACT=Object.freeze({
 revision:"02.2B",scale:ART_SCALE,perspective:"three-quarter",palette:Object.freeze(["#758347","#a1a05c","#b16e46","#b79964","#e0bd85"]),
 roadWidth:2.15,roadEdge:.20,lightDirection:Object.freeze([-1,-1]),shadowStrength:1.25,
 reference:Object.freeze({width:1024,height:704,facadeWidthFraction:.32,footX:.48,footY:.39})
});
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function smooth(v){v=clamp(v);return v*v*(3-2*v);}
export function calibrationFrame(store,width=384,height=264){
 const r=ART_CONTRACT.reference,scale=clamp(r.facadeWidthFraction*width/(store.w*ART_SCALE.logicalTile),.65,1);
 return {scale,x:(store.x+store.w/2)*ART_SCALE.logicalTile+(.5-r.footX)*width/scale,y:(store.y+store.h)*ART_SCALE.logicalTile+(.5-r.footY)*height/scale};
}
export function calibrationOptions(width=ART_CONTRACT.roadWidth,shade=ART_CONTRACT.shadowStrength,tone=true){
 const finite=(v,d)=>Number.isFinite(v)?v:d;
 return Object.freeze({roadWidth:clamp(finite(width,ART_CONTRACT.roadWidth),1.8,3),shadowStrength:clamp(finite(shade,ART_CONTRACT.shadowStrength),.5,1.5),tone:!!tone});
}
