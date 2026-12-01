import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLopesFarm,lopesGameplayContent } from "../js/lopes-gameplay.js";
import { createNeighborsFarm } from "../js/neighbors-world.js";
import { createFarm } from "../js/farm.js";
import { LEGACY_SAVE,LOPES_SAVE,territoryFromQuery,loadLopesRelease,loadLegacyRelease } from "../js/release-state.js";
const farm=createLopesFarm(),legacy=createFarm();
function storage(initial={},fail=false){const data=new Map(Object.entries(initial));return {data,getItem:k=>data.get(k)??null,setItem(k,v){if(fail)throw Error("quota");data.set(k,v);}};}
test("entrada padrão dos Lopes e URLs antigas continuam válidas",()=>{
 for(const q of ["","?territory=lopes","?foo=bar","?territory=unknown"])assert.equal(territoryFromQuery(q),"lopes");
 assert.equal(territoryFromQuery("?territory=legacy"),"legacy");
});
test("beta v8 tem prioridade sobre v7; posição e progresso idênticos",()=>{
 const s=farm.fresh();s.money=345;s.nature.seen.push("birds");s.stock.riverFish=2;
 const old=JSON.stringify(legacy.fresh()),raw=JSON.stringify(s),db=storage({[LEGACY_SAVE]:old,[LOPES_SAVE]:raw});
 const r=loadLopesRelease(db,farm);assert.equal(r.blocked,false);assert.deepEqual(r.state,s);
 assert.equal(db.getItem(LOPES_SAVE),raw);assert.equal(db.getItem(LEGACY_SAVE),old);
});
test("primeira abertura converte v7 por cópia e recarga não reconverte",()=>{
 const old=legacy.fresh();old.money=321;old.friends.ze.points=4;old.stock.queijo=2;
 const raw=JSON.stringify(old),db=storage({[LEGACY_SAVE]:raw});
 const r=loadLopesRelease(db,farm);assert.equal(r.blocked,false);assert.ok(farm.valid(r.state));assert.equal(r.state.version,8);assert.equal(r.state.money,321);
 assert.equal(r.state.stock.queijo,2);assert.equal(r.state.friends.ze.points,4);assert.match(r.notice,/copiado/);
 assert.equal(db.getItem(LOPES_SAVE),null);assert.equal(db.getItem(LEGACY_SAVE),raw);
 r.state.money+=10;db.setItem(LOPES_SAVE,JSON.stringify(r.state));assert.deepEqual(loadLopesRelease(db,farm).state,r.state);
 assert.deepEqual(loadLegacyRelease(db,legacy).state,old);
});
test("alpha 2 v8 recebe backup antes de ser atualizado; quota impede sobrescrita",()=>{
 const previous=createFarm(lopesGameplayContent.map(m=>{const {natureNodes,...rest}=m;return rest;}));
 const old=previous.fresh(),raw=JSON.stringify(old),db=storage({[LOPES_SAVE]:raw});
 const r=loadLopesRelease(db,farm);assert.equal(r.blocked,false);assert.ok(farm.valid(r.state));assert.equal(db.getItem(LOPES_SAVE+":before-release"),raw);assert.equal(db.getItem(LOPES_SAVE),raw);
 const denied=storage({[LOPES_SAVE]:raw},true);assert.equal(loadLopesRelease(denied,farm).blocked,true);assert.equal(denied.getItem(LOPES_SAVE),raw);
});
test("save inválido dos Lopes nunca cai silenciosamente no legado",()=>{
 const db=storage({[LOPES_SAVE]:"{", [LEGACY_SAVE]:JSON.stringify(legacy.fresh())});
 assert.equal(loadLopesRelease(db,farm).blocked,true);assert.equal(db.getItem(LOPES_SAVE),"{");assert.equal(db.getItem(LOPES_SAVE+":before-release"),null);
 const corrupt=storage({[LEGACY_SAVE]:"bad"});assert.equal(loadLegacyRelease(corrupt,legacy).blocked,true);assert.equal(corrupt.getItem(LEGACY_SAVE),"bad");
 assert.ok(farm.valid(loadLopesRelease(storage(),farm).state));
});
test("armazenamento indisponível suspende gravação nos dois modos",()=>{
 const denied={getItem(){throw Error("storage");}};assert.equal(loadLopesRelease(denied,farm).blocked,true);assert.equal(loadLegacyRelease(denied,legacy).blocked,true);
});
test("release: versão, entradas HTML e cache dos módulos coerentes",()=>{
 const pkg=JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8"));
 assert.equal(pkg.version,"0.8.3");
 const visited=new Set();
 function check(url){
  if(visited.has(url.href))return;visited.add(url.href);const content=readFileSync(url,"utf8");
  for(const m of content.matchAll(/["']([^"'\s]+\.(?:js|css))\?v=([^"']+)["']/g)){
   assert.equal(m[2],pkg.version,url.pathname+" "+m[1]);check(new URL(m[1],url));
  }
 }
 for(const p of ["../index.html","../preview/lopes.html","../preview/lab-visual-01.html"])check(new URL(p,import.meta.url));
 const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
 assert.match(html,/id="game-version"> \/ 0\.8\.3(?=<)/);assert.ok(html.includes("?territory=legacy"));
 assert.ok(visited.size>20);
});

test("release 0.8: save v13 da Beta tem prioridade e não sofre nova migração",()=>{
 const current=createNeighborsFarm(),s=current.fresh();current.sleep(s,()=>1);
 s.money=456;s.neighbors.people["horta-north"].points=3;s.neighbors.people["horta-north"].lastTalk=s.day;
 const raw=JSON.stringify(s),old=JSON.stringify(legacy.fresh()),db=storage({[LOPES_SAVE]:raw,[LEGACY_SAVE]:old});
 const loaded=loadLopesRelease(db,current);assert.equal(loaded.blocked,false);assert.equal(loaded.notice,"");assert.deepEqual(loaded.state,s);
 assert.equal(db.getItem(LOPES_SAVE),raw);assert.equal(db.getItem(LEGACY_SAVE),old);assert.equal(db.data.size,2);
});
