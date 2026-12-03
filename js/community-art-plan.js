// Art authoring plan, derived from the current fictional map. No new territorial solids.
import {VENDA_REGION,CHURCH_REGION,CROSS_REGION,intersection} from "./pictorial-regions.js?v=0.8.3";
export const COMMUNITY_ZONE=Object.freeze({x:30,y:20,w:48,h:38});
const proposals=[
 {id:"venda",label:"Venda e cruzamento",bounds:VENDA_REGION,points:["store","crossroads"],stage:"ready",assetId:VENDA_REGION.id},
 {id:"igreja-quadra",label:"Igreja e quadra",bounds:{x:50,y:23,w:14,h:18},points:["church","court"],stage:"02.3B"},
 {id:"centro-social",label:"Centro Social",bounds:{x:64,y:31,w:12,h:12},points:["social-center"],stage:"02.3C"},
 {id:"campo",label:"Campo de futebol",bounds:{x:50,y:43,w:16,h:12},points:["football"],stage:"02.3D"},
 {id:"adro-oeste",label:"Acesso e cruzeiro",bounds:{x:44,y:23,w:6,h:8},points:["cross"],stage:"02.3D"}
];
const b1Proposals=proposals.flatMap(p=>p.id==="igreja-quadra"?[
 {id:"igreja",label:"Igreja e adro",bounds:CHURCH_REGION,points:["church"],stage:"ready",assetId:CHURCH_REGION.id},
 {id:"quadra",label:"Quadra",bounds:{x:50,y:34,w:14,h:7},points:["court"],stage:"02.3B.2"}
]:p.id==="adro-oeste"?[{...p,bounds:CROSS_REGION,stage:"ready",assetId:CROSS_REGION.id}]:[p]);
export function communityArtPlan(map,points,{church=false}={}){
 const used=new Set(),result=[];
 for(const p of church?b1Proposals:proposals){
  const b=p.bounds;
  if(b.x<0||b.y<0||b.x+b.w>map.width||b.y+b.h>map.height||result.some(q=>intersection(q.bounds,b)))throw Error("Plano regional inválido: "+p.id);
  const anchors=p.points.map(id=>{const a=points.find(q=>q.id===id);if(!a||used.has(id)||a.x<b.x||a.y<b.y||a.x>=b.x+b.w||a.y>=b.y+b.h)throw Error("Âncora fora da região: "+id);used.add(id);return Object.freeze({id,x:a.x,y:a.y});});
  result.push(Object.freeze({...p,bounds:Object.freeze({...b}),points:Object.freeze([...p.points]),anchors:Object.freeze(anchors)}));
 }
 return Object.freeze(result);
}
