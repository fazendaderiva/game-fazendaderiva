// Registro derivado de descritores imutáveis, sem alterar o save.
export function createCommunityRegistry(world){
 const communities=new Map(),areas=new Map(),people=new Map(),producers=new Map();
 const maps=world.ids().map(id=>world.get(id));
 const idOk=id=>typeof id==="string"&&/^[a-z][a-z0-9-]*$/.test(id);
 for(const m of maps){
  if(m.communityId===undefined){
   if(m.communityCenter===true)throw Error("Centro sem comunidade: "+m.id);
   continue;
  }
  if(m.legacyOnly||!idOk(m.communityId))throw Error("Comunidade inválida: "+m.id);
  if(m.communityCenter===true){
   if(communities.has(m.communityId))throw Error("Centro duplicado: "+m.communityId);
   communities.set(m.communityId,{id:m.communityId,name:m.name,centerArea:m.id,mapIds:[],residentIds:[],producerIds:[]});
  }
 }
 for(const m of maps){
  if(m.communityId===undefined)continue;
  const c=communities.get(m.communityId);
  if(!c)throw Error("Comunidade desconhecida: "+m.communityId);
  areas.set(m.id,c.id);c.mapIds.push(m.id);
  const addPerson=id=>{
   if(!idOk(id)||people.has(id))throw Error("Morador duplicado ou inválido: "+id);
   people.set(id,c.id);c.residentIds.push(id);
  };
  for(const id of Object.keys(m.residents??{}))addPerson(id);
  for(const p of m.neighborRelations??[])addPerson(p.id);
  for(const p of m.producerProfiles??[]){
   const property=world.get(p.area);
   if(!idOk(p.id)||producers.has(p.id)||property?.communityId!==c.id||property?.producerId!==p.id)throw Error("Produtor sem propriedade válida: "+p.id);
   producers.set(p.id,c.id);c.producerIds.push(p.id);
  }
  for(const p of m.communityProjects??[])if(world.get(p.area)?.communityId!==c.id)throw Error("Projeto fora da comunidade: "+p.id);
 }
 for(const m of maps)if(m.communityId!==undefined&&m.producerId!==undefined&&producers.get(m.producerId)!==m.communityId)throw Error("Propriedade sem produtor: "+m.id);
 for(const c of communities.values()){
  for(const k of ["mapIds","residentIds","producerIds"])Object.freeze(c[k]);
  Object.freeze(c);
 }
 return Object.freeze({ids:()=>[...communities.keys()],get:id=>communities.get(id),forArea:id=>communities.get(areas.get(id)),forResident:id=>communities.get(people.get(id)),forProducer:id=>communities.get(producers.get(id))});
}
export function assignCommunity(maps,{id,centerArea,mapIds,residents}){
 if(!Array.isArray(mapIds)||!mapIds.includes(centerArea)||new Set(mapIds).size!==mapIds.length)throw Error("Áreas da comunidade inválidas: "+id);
 const ids=new Set(mapIds);
 for(const area of ids)if(!maps.some(m=>m.id===area&&!m.legacyOnly))throw Error("Área da comunidade inexistente: "+area);
 return maps.map(m=>{
  if(!ids.has(m.id))return m;
  if(m.communityId!==undefined&&m.communityId!==id)throw Error("Área já atribuída: "+m.id);
  return {...m,communityId:id,...(m.id===centerArea?{communityCenter:true,residents}: {})};
 });
}
