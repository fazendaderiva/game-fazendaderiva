// Stable art IDs, native pixel units; collision remains exclusively in the domain.
export const RURAL_FAMILIES=Object.freeze({vegetation:"Vegetação rasteira",fence:"Cercas rurais",detail:"Detalhes naturais",prop:"Objetos do cotidiano",mark:"Marcas territoriais"});
const rows=[];
function add(id,label,family,atlas,region,size,anchor,layer,collision=null){
 rows.push(Object.freeze({id,label,family,atlas,region:Object.freeze(region),size:Object.freeze(size),anchor:Object.freeze(anchor),layer,shadow:layer==="depth"?.18:0,collision,season:"all"}));
}
const reuse=(id,label,family,atlas,region,size,layer)=>add(id,label,family,atlas,region,[size,size],[.5,.92],layer);
const fv="lopes-verges",hv="lopes-verges-h";
for(const [id,label,i,size] of [["grama-baixa","Gramínea baixa",0,25],["grama-alta","Gramínea alta",1,44],["flores-campo","Flores do campo",2,34],["brotos","Brotos",3,29],["capim-palha","Capim palha",4,35],["capim-raiz","Capim com raiz",7,38]])reuse(id,label,"vegetation",fv,[i%4,Math.floor(i/4),1,1],size,"depth");
reuse("touceira-raiz","Touceira com raízes","vegetation",hv,[0,0,2,2],44,"depth");
reuse("touceira-flor","Touceira florida","vegetation",hv,[2,0,2,2],45,"depth");
reuse("folhas-caidas","Folhas caídas","detail",fv,[1,1,1,1],25,"ground");
reuse("pedrinhas","Pedrinhas","detail",fv,[2,1,1,1],22,"ground");
reuse("solo-raizes","Solo com raízes","detail",hv,[4,0,2,2],35,"ground");
const ground=["capim-leque","capim-arqueado","capim-seco-miudo","mato-de-beira","folhagem-baixa","flores-amarelas","flores-roxas","capim-misto","petalas-rosa","petalas-amarelas","folhas-cobre","folhas-secas-miudas","raiz-fina","seixos-claros","seixos-escuros","cascalho","gravetos","desgaste-claro","desgaste-escuro","rodado-duplo","rodado-suave","trilha-pedestre","terra-exposta","borda-seca","grama-rala"];
const groundLabels=["Capim leque","Capim arqueado","Capim seco miúdo","Mato de beira","Folhagem baixa","Flores amarelas","Flores roxas","Capim misto","Pétalas rosas","Pétalas amarelas","Folhas de cobre","Folhas secas miúdas","Raiz fina","Seixos claros","Seixos escuros","Cascalho","Gravetos","Desgaste claro","Desgaste escuro","Rodado duplo","Rodado suave","Trilha pedestre","Terra exposta","Borda seca","Grama rala"];
ground.forEach((id,i)=>{
 const family=i<8?"vegetation":i<17?"detail":"mark",layer=i<8?"depth":"ground",size=i<8?[40,43,34,40,34,36,36,42][i]:i<17?28:64;
 add(id,groundLabels[i],family,"lopes-rural-ground",[i%5,Math.floor(i/5),1,1],[size,size],[.5,i<8?.9:.7],layer);
});
const solids=["mourao","cerca-horizontal","cerca-vertical","cerca-canto","cerca-final","porteira-fechada","porteira-aberta","cerca-reparada","caixote","caixote-frutas","lata-leite","saco","banco","vaso-barro","barril","balde","enxada","cesto"],solidLabels=["Mourão","Cerca horizontal","Cerca vertical","Cerca de canto","Final de cerca","Porteira fechada","Porteira aberta","Cerca reparada","Caixote","Caixote de frutas","Latão de leite","Saco de mantimentos","Banco de madeira","Vaso de barro","Barril","Balde","Enxada","Cesto"];
solids.forEach((id,i)=>{const size=i<8?128:[64,64,58,60,112,64,70,55,64,64][i-8];add(id,solidLabels[i],i<8?"fence":"prop","lopes-rural-objects",[i%6*2,Math.floor(i/6)*2,2,2],[size,size],[.5,.84],"depth","domain-required");});
export const RURAL_ASSETS=Object.freeze(rows);
const byId=new Map(rows.map(a=>[a.id,a]));
export const ruralAsset=id=>byId.get(id)??null;
export const ruralFamily=family=>rows.filter(a=>a.family===family);
// No solid sprite can be placed unless an explicit domain binding validates its footprint.
export function canPlaceRural(asset,placement,{terrain,solidAt=()=>false}){
 if(!asset||!Number.isFinite(placement.x)||!Number.isFinite(placement.y))return false;
 const x=Math.floor(placement.x),y=Math.floor(placement.y),t=terrain(x,y);
 if(asset.collision)return !!placement.domainId&&Array.isArray(placement.footprint)&&placement.footprint.length>0&&placement.footprint.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&solidAt(placement.domainId,p.x,p.y))&&placement.footprint.some(p=>p.x===x&&p.y===y);
 if(asset.family==="vegetation")return t==="grass"||t==="pasture";
 return ["grass","pasture","path","plaza"].includes(t);
}
export function createRuralPainter(assets,density,{atlasIds=[...new Set(rows.map(a=>a.atlas))]}={}){
 const atlases=new Map(atlasIds.map(id=>[id,assets.variant(id,density)]));
 function bounds(a,x,y,tile){const w=a.size[0]*tile/64,h=a.size[1]*tile/64;return {x:x*tile-w*a.anchor[0],y:y*tile-h*a.anchor[1],w,h};}
 function draw(ctx,a,x,y,tile,{shadow=false}={}){
  const image=atlases.get(a.atlas);if(!image)return false;
  const r=bounds(a,x,y,tile),[sx,sy,sw,sh]=a.region;
  if(shadow&&a.shadow){ctx.save();ctx.fillStyle="rgba(51,43,27,"+a.shadow+")";ctx.beginPath();ctx.ellipse(x*tile,y*tile,r.w*.24,r.h*.07,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.drawImage(image,sx*density,sy*density,sw*density,sh*density,r.x,r.y,r.w,r.h);return true;
 }
 return {bounds,draw};
}
