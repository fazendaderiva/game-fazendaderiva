// node scripts/bake-terrain-raster.mjs [24|48|64]
// Requires Node 22+ and installed Chrome/Chromium. No npm or runtime dependencies.
import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {readFile,mkdir,writeFile,mkdtemp,rm} from "node:fs/promises";
import {existsSync} from "node:fs";
import {resolve,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
const root=fileURLToPath(new URL("../",import.meta.url)),masterSmoke=process.argv[2]==="--master-smoke",density=masterSmoke?64:Number(process.argv[2]??64);
if(![24,48,64].includes(density))throw Error("Densidade inválida");
const chrome=process.env.CHROME_BIN??["/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(existsSync);
if(!chrome)throw Error("Defina CHROME_BIN com o executável Chromium/Chrome");
const profile=await mkdtemp(resolve(tmpdir(),"deriva-bake-"));
const mime={".js":"text/javascript",".webp":"image/webp",".png":"image/png",".bin":"application/octet-stream",".html":"text/html; charset=utf-8",".css":"text/css"};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,"http://localhost").pathname;
  if(path==="/__bake"){res.writeHead(200,{"Content-Type":"text/html"});res.end("<!doctype html><title>Fazenda Deriva bake</title>");return;}
  const file=resolve(root,"."+decodeURIComponent(path));
  if(!file.startsWith(resolve(root)+sep)){res.writeHead(403);res.end();return;}
  const bytes=await readFile(file);res.writeHead(200,{"Content-Type":mime[extname(file)]??"application/octet-stream"});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const url="http://127.0.0.1:"+server.address().port;
const page=masterSmoke?"/preview/lab-visual-01.html":"/__bake";
const browser=spawn(chrome,["--headless=new","--disable-gpu","--no-sandbox","--remote-debugging-port=0","--user-data-dir="+profile,url+page],{stdio:"ignore"});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let port;for(let i=0;i<100&&!port;i++){try{port=(await readFile(resolve(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];}catch{await sleep(100);}}
 if(!port)throw Error("Chrome não iniciou");
 let tab;for(let i=0;i<100&&!tab;i++){try{const pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();tab=pages.find(p=>p.type==="page"&&p.url===url+page);}catch{}if(!tab)await sleep(100);}
 if(!tab)throw Error("Página de bake não abriu");
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
 const result=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Bake excedeu limite de 120s")),120000);
  ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id!==1)return;clearTimeout(timer);if(m.error||m.result?.exceptionDetails)reject(Error(JSON.stringify(m.error??m.result.exceptionDetails)));else resolve(m.result.result.value);});
  ws.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{expression:masterSmoke?"import("+JSON.stringify(url+"/preview/master-smoke.js")+").then(m=>m.checkMasterLab())":"import("+JSON.stringify(url+"/preview/bake-terrain.js?v=0.8.3")+").then(m=>m.bakeTerrain("+density+"))",awaitPromise:true,returnByValue:true}}));
 });
 if(masterSmoke){const target=resolve(root,"artifacts/lab-master");await mkdir(target,{recursive:true});await writeFile(resolve(target,"venda-inicial.png"),Buffer.from(result.initial,"base64"));await writeFile(resolve(target,"venda-movimento.png"),Buffer.from(result.moved,"base64"));await writeFile(resolve(target,"diagnostico.txt"),result.preparation+"\n"+result.benchmark+"\n");console.log(result.preparation);console.log(result.benchmark);console.log("Smoke 02.2A aprovado");}else{
 const target=resolve(root,"assets/terrain/baked");await mkdir(target,{recursive:true});
 let bytes=0;for(const f of result.files){if(!/^\d+-\d+-\d+\.webp$/.test(f.file))throw Error("Arquivo inválido");const data=Buffer.from(f.data,"base64");bytes+=data.length;await writeFile(resolve(target,f.file),data);}
 await writeFile(resolve(target,"manifest-"+density+".json"),JSON.stringify(result.manifest,null,2)+"\n");
 console.log(result.files.length+" chunks · "+density+" px/tile · "+bytes+" bytes WebP");
 }
}finally{
 ws?.close();browser.kill();server.close();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});
}
