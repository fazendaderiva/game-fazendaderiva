// Registro independente de DOM, relógio e regras econômicas.
export const tileKey=(x,y)=>x+","+y;
export const contains=(r,x,y)=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h;
export const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const inside=(m,x,y)=>!!m&&Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.width&&y<m.height;
const faces=["up","right","down","left"];
// Índice derivado de descritores imutáveis. Até 1 milhão de tiles por mapa;
// regiões maiores mantêm a consulta geométrica, sem alocação desproporcional.
export const MAX_INDEX_TILES=1048576;
function compileMap(m){
 const size=m.width*m.height;
 if(size>MAX_INDEX_TILES)return null;
 const types=[...new Set([m.base,...(m.layers??[]).map(l=>l.type)])];
 const ids=new Map(types.map((t,i)=>[t,i]));
 const terrain=new Uint32Array(size),solid=new Uint8Array(size),field=new Uint8Array(size);
 const paint=(buffer,r,v)=>{for(let y=r.y;y<r.y+r.h;y++)buffer.fill(v,y*m.width+r.x,y*m.width+r.x+r.w);};
 if(m.walkable){solid.fill(1);for(const r of m.walkable)paint(solid,r,0);}
 for(const r of m.solids??[])paint(solid,r,1);
 for(const f of m.fixtures??[])solid[f.y*m.width+f.x]=1;
 for(const r of m.fields??[])paint(field,r,1);
 for(const l of m.layers??[])for(const r of l.regions)paint(terrain,r,ids.get(l.type));
 return {types,terrain,solid,field};
}
export function createWorld(descriptors){
  const maps=new Map(),indices=new Map(),portalIds=new Set();
  for(const raw of descriptors){
    const m=JSON.parse(JSON.stringify(raw));
    if(typeof m.id!=="string"||!m.id||maps.has(m.id)||!Number.isSafeInteger(m.width)||!Number.isSafeInteger(m.height)||m.width<1||m.height<1||m.width>4096||m.height>4096)throw Error("Mapa inválido: "+m.id);
    if(typeof m.base!=="string"||typeof m.kind!=="string"||!inside(m,m.spawn?.x,m.spawn?.y))throw Error("Base ou spawn inválido: "+m.id);
    for(const layer of m.layers??[])if(typeof layer.type!=="string"||!Array.isArray(layer.regions))throw Error("Camada inválida: "+m.id);
    for(const r of [...(m.layers??[]).flatMap(l=>l.regions),...(m.solids??[]),...(m.walkable??[]),...(m.fields??[]),...(m.buildings??[])]){
      if(![r.x,r.y,r.w,r.h].every(Number.isSafeInteger)||r.w<1||r.h<1||!inside(m,r.x,r.y)||!inside(m,r.x+r.w-1,r.y+r.h-1))throw Error("Geometria inválida: "+m.id);
    }
    const entityIds=new Set(),fixtureTiles=new Set();
    for(const e of [...(m.buildings??[]),...(m.fixtures??[])]){
      if(e.id){if(entityIds.has(e.id))throw Error("Entidade duplicada: "+e.id);entityIds.add(e.id);}
      if(!inside(m,e.x,e.y))throw Error("Entidade fora do mapa: "+m.id);
    }
    for(const f of m.fixtures??[]){const k=tileKey(f.x,f.y);if(fixtureTiles.has(k))throw Error("Móveis sobrepostos");fixtureTiles.add(k);}
    for(const e of [...(m.objects??[]),...(m.initialPlots??[]),...(m.npcReserved??[])])if(!inside(m,e.x,e.y))throw Error("Ponto fora do mapa: "+m.id);
    for(const p of m.initialPlots??[])if(!(m.fields??[]).some(r=>contains(r,p.x,p.y)))throw Error("Canteiro fora de área cultivável: "+m.id);
    for(const key of ["objects","initialPlots"]){const seen=new Set();for(const p of m[key]??[]){const k=tileKey(p.x,p.y);if(seen.has(k))throw Error("Ponto duplicado: "+m.id);seen.add(k);}}
    maps.set(m.id,m);indices.set(m.id,compileMap(m));
  }
  const get=id=>maps.get(id);
  const staticBlocked=(id,x,y)=>{const m=get(id);if(!inside(m,x,y))return true;const i=indices.get(id);if(i)return !!i.solid[y*m.width+x];return !!(m.walkable&&!m.walkable.some(r=>contains(r,x,y)))||(m.solids??[]).some(r=>contains(r,x,y))||(m.fixtures??[]).some(f=>f.x===x&&f.y===y);};
  const initialBlocked=(id,x,y)=>staticBlocked(id,x,y)||(get(id)?.objects??[]).some(o=>o.x===x&&o.y===y);
  const allPortals=[];
  for(const m of maps.values()){
    if(initialBlocked(m.id,m.spawn.x,m.spawn.y))throw Error("Spawn bloqueado: "+m.id);
    const origins=new Set();
    for(const p of m.portals??[]){
      const k=tileKey(p.x,p.y)+":"+p.face,d=p.destination;
      if(typeof p.id!=="string"||!p.id||portalIds.has(p.id)||origins.has(k)||p.area!==m.id||!faces.includes(p.face)||initialBlocked(m.id,p.x,p.y)||!d||initialBlocked(d.area,d.x,d.y)||(d.face!==undefined&&!faces.includes(d.face)))throw Error("Portal inválido: "+p.id);
      origins.add(k);portalIds.add(p.id);allPortals.push(p);
    }
  }
  for(const p of allPortals)if(!allPortals.some(q=>q.area===p.destination.area&&q.x===p.destination.x&&q.y===p.destination.y&&q.destination.area===p.area&&q.destination.x===p.x&&q.destination.y===p.y))throw Error("Portal sem retorno: "+p.id);
  const freeze=o=>{if(o&&typeof o==="object"&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
  for(const m of maps.values())freeze(m);
  return Object.freeze({
    get,ids:()=>[...maps.keys()],dimensions:id=>{const m=get(id);return m?{width:m.width,height:m.height}:null;},
    inside:(id,x,y)=>inside(get(id),x,y),
    terrain(id,x,y){const m=get(id);if(!inside(m,x,y))return null;const i=indices.get(id);if(i)return i.types[i.terrain[y*m.width+x]];let type=m.base;for(const layer of m.layers??[])if(layer.regions.some(r=>contains(r,x,y)))type=layer.type;return type;},
    staticBlocked,
    portals:Object.freeze(allPortals),
    portalAt:(s,face=s.face)=>(get(s.area)?.portals??[]).find(p=>p.x===s.x&&p.y===s.y&&p.face===face),
    blocked(s,x,y){if(staticBlocked(s.area,x,y))return true;const kind=get(s.area).kind;return kind==="farm"&&!!s.objects[tileKey(x,y)]||(kind==="village"||!!get(s.area).npcSchedules)&&Object.values(s.clock.regions?.[s.area]??s.clock.npcs).some(p=>p.x===x&&p.y===y);},
    canPlant(id,x,y){const m=get(id);if(!inside(m,x,y))return false;const i=indices.get(id);return i?!!i.field[y*m.width+x]:(m.fields??[]).some(r=>contains(r,x,y));}
  });
}
