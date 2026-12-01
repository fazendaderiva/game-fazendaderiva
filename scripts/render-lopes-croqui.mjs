// Gera a prancha a partir dos mesmos descritores do blockout (sem dependências).
import { readFileSync,writeFileSync } from "node:fs";
import { lopesContent } from "../js/lopes-content.js";
import { blockoutColors,createBlockout } from "../js/blockout.js";
import { buildingPixels,profileFor } from "../js/buildings.js";
const model=createBlockout(lopesContent);
const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const map=model.map,scale=8,ox=24,oy=110,W=1320,H=880;
const regions=map.layers.flatMap(l=>l.regions.map(r=>`<rect x="${ox+r.x*scale}" y="${oy+r.y*scale}" width="${r.w*scale}" height="${r.h*scale}" fill="${blockoutColors[l.type]}"/>`)).join("");
const colors={place:"#493d30",nature:"#315e42",bridge:"#885f39",exit:"#786023"};
const markers=model.points.map((p,i)=>`<circle cx="${ox+(p.x+.5)*scale}" cy="${oy+(p.y+.5)*scale}" r="8" fill="${colors[p.kind]}" stroke="#fff8e8" stroke-width="1.4"/><text x="${ox+(p.x+.5)*scale}" y="${oy+(p.y+.5)*scale+3}" fill="#fff8e8" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="bold">${i+1}</text>`).join("");
const legend=model.points.map((p,i)=>`<circle cx="950" cy="${124+i*23}" r="8" fill="${colors[p.kind]}"/><text x="950" y="${127+i*23}" fill="#fff8e8" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="bold">${i+1}</text><text x="965" y="${128+i*23}" font-family="sans-serif" font-size="12" fill="#384436">${escape(p.name)}</text>`).join("");
const cg=map.communityGround;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc"><title id="title">Fazenda Deriva — Croqui autoral dos Lopes 04</title><desc id="desc">Mapa ficcional com 27 pontos de interesse e cruzamento central em quatro direções. Não georreferenciado.</desc><rect width="${W}" height="${H}" fill="#f4ecd8"/><text x="24" y="29" fill="#657052" font-family="sans-serif" font-size="12" letter-spacing="2">FAZENDA DERIVA · WORLD DESIGN · BLOCKOUT 04</text><text x="24" y="65" fill="#344b32" font-family="Georgia,serif" font-size="32">Pelos caminhos dos Lopes</text><text x="24" y="88" fill="#657052" font-family="sans-serif" font-size="12">Croqui aprovado · identidade arquitetônica · 112 × 88 tiles · norte para cima</text><g transform="translate(885 26)" fill="#344b32"><path d="M0 42 L0 8 M-7 18 L0 4 L7 18" stroke="#344b32" stroke-width="2" fill="none"/><text x="0" y="0" font-size="12" font-family="sans-serif" text-anchor="middle">N</text></g><rect x="${ox}" y="${oy}" width="${map.width*scale}" height="${map.height*scale}" fill="${blockoutColors.grass}"/>${regions}<rect x="${ox+cg.x*scale}" y="${oy+cg.y*scale}" width="${cg.w*scale}" height="${cg.h*scale}" fill="none" stroke="#746a51" stroke-width="1.5" stroke-dasharray="5 3"/><rect x="${ox}" y="${oy}" width="${map.width*scale}" height="${map.height*scale}" fill="none" stroke="#596651" stroke-width="1.5"/>${markers}${legend}<text x="24" y="837" font-family="sans-serif" font-size="12" fill="#53624a">Verdes: pastagem, bosque, mata ciliar e encosta · bege: caminhos · azul: água · marrom: construções/ponte.</text><text x="24" y="858" font-family="sans-serif" font-size="12" fill="#53624a">Tracejado: terreno da igreja e quadra. Relevo visual ficcional; sem coordenadas geográficas ou limites reais.</text></svg>\n`;
const target=new URL("../docs/lopes-blockout.svg",import.meta.url);
if(process.argv.includes("--check")){if(readFileSync(target,"utf8")!==svg)throw Error("Croqui desatualizado: execute node scripts/render-lopes-croqui.mjs");}
else writeFileSync(target,svg);

// Prancha de arte: comandos idênticos aos do Canvas; todos os estados de
// conservação podem ser revisados sem abrir o jogo.
const galleryItems=[...model.map.buildings.map(b=>({b,state:profileFor(b).condition??"restored"})),...model.map.buildings.filter(b=>profileFor(b).condition).flatMap(b=>["repair","restored"].map(state=>({b,state})))];
const galleryW=1120,cellW=280,cellH=202,galleryH=100+Math.ceil(galleryItems.length/4)*cellH+30;
const labels={house:"Casa rural",church:"Igreja",court:"Quadra coberta",center:"Centro social",shop:"Venda",school:"Escola",shed:"Horta / galpão",stable:"Rancho",dairy:"Leiteria",barn:"Criação"};
const states={closed:"Fechado",repair:"Em obras",restored:"Restaurado / ativo"};
const cards=galleryItems.map(({b,state},i)=>{
 const col=i%4,row=Math.floor(i/4),x=col*cellW+12,y=100+row*cellH;
 const fit=Math.min(1,244/(b.w*24),142/(b.h*24)),ww=b.w*24*fit,hh=b.h*24*fit;
 const px=x+(cellW-24-ww)/2,py=y+9+(142-hh)/2;
 const shapes=buildingPixels({...b,x:0,y:0},{condition:state}).map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.color}"/>`).join("");
 const p=profileFor(b);
 return `<rect x="${x}" y="${y}" width="256" height="188" rx="6" fill="#e1e4ca" stroke="#b9bea2"/><g transform="translate(${px} ${py}) scale(${fit})" shape-rendering="crispEdges">${shapes}</g><text x="${x+12}" y="${y+165}" font-family="sans-serif" font-size="13" font-weight="600" fill="#344b32">${escape(labels[p.style]??p.style)} · ${escape(b.id)}</text><text x="${x+12}" y="${y+181}" font-family="sans-serif" font-size="11" fill="#657052">${p.condition?states[state]:"Modelo ativo"} · ${b.w} × ${b.h} tiles</text>`;
}).join("");
const gallery=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${galleryW} ${galleryH}" role="img" aria-label="Prancha de construções de Lopes"><rect width="${galleryW}" height="${galleryH}" fill="#f4ecd8"/><text x="24" y="28" font-family="sans-serif" font-size="12" fill="#657052" letter-spacing="2">FAZENDA DERIVA · BLOCKOUT 04</text><text x="24" y="62" font-family="Georgia,serif" font-size="30" fill="#344b32">Arquitetura dos Lopes</text><text x="24" y="82" font-family="sans-serif" font-size="12" fill="#657052">Arte procedural original · modelos ficcionais · estados de conservação</text>${cards}</svg>\n`;
const galleryTarget=new URL("../docs/lopes-arquitetura.svg",import.meta.url);
if(process.argv.includes("--check")){if(readFileSync(galleryTarget,"utf8")!==gallery)throw Error("Prancha arquitetônica desatualizada");}
else writeFileSync(galleryTarget,gallery);
