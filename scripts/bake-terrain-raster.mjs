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
const mime={".js":"text/javascript",".webp":"image/webp",".png":"image/png",".bin":"application/octet-stream",".html":"text/html; charset=utf-8",".css":"text/css",".svg":"image/svg+xml"};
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
// Start on the lightweight page first, then navigate after CDP is available.
const browser=spawn(chrome,["--headless=new","--disable-gpu","--disable-dev-shm-usage","--no-first-run","--no-default-browser-check","--no-sandbox","--remote-debugging-port=0","--user-data-dir="+profile,url+"/__bake"],{stdio:["ignore","ignore","pipe"]});
let ws,launchError=null,exitInfo=null,stderr="";
browser.stderr.on("data",b=>{stderr=(stderr+b.toString()).slice(-6000);});
browser.on("error",e=>{launchError=e;});
browser.on("exit",(code,signal)=>{exitInfo={code,signal};});
function checkBrowser(){
 if(launchError)throw Error("Falha ao executar Chromium: "+launchError.message+"\n"+stderr);
 if(exitInfo)throw Error("Chromium encerrou: "+JSON.stringify(exitInfo)+"\n"+stderr);
}
async function until(fn,label,timeout=45000){
 const deadline=Date.now()+timeout;
 do{checkBrowser();let value;try{value=await fn();}catch{}if(value)return value;await sleep(150);}while(Date.now()<deadline);
 throw Error(label+" (limite "+timeout+" ms)\n"+stderr);
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 const port=await until(async()=>{const p=(await readFile(resolve(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];return /^\d+$/.test(p)?p:null;},"Chrome não iniciou");
 const endpoint="http://127.0.0.1:"+port;
 const tab=await until(async()=>{const pages=await (await fetch(endpoint+"/json/list",{signal:AbortSignal.timeout(2000)})).json();return pages.find(p=>p.type==="page"&&p.url===url+"/__bake");},"Página de bootstrap não abriu");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((r,j)=>{const timer=setTimeout(()=>j(Error("Timeout WebSocket CDP")),10000);ws.addEventListener("open",()=>{clearTimeout(timer);r();},{once:true});ws.addEventListener("error",e=>{clearTimeout(timer);j(e);},{once:true});});
 // A tab appearing in /json/list does not imply that its execution context is stable.
 // Navigate explicitly in both modes and wait for the matching loader's load event.
 let commandId=10;const loaded=new Set();
 ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.method==="Page.lifecycleEvent"&&m.params?.name==="load")loaded.add(m.params.loaderId);});
 function command(method,params={}){
  const id=++commandId;return new Promise((resolve,reject)=>{
   function finish(error,value){clearTimeout(timer);ws.removeEventListener("message",onMessage);ws.removeEventListener("close",onClose);error?reject(error):resolve(value);}
   function onMessage(e){const m=JSON.parse(e.data);if(m.id!==id)return;finish(m.error?Error(JSON.stringify(m.error)):null,m.result);}
   function onClose(){finish(Error("CDP desconectado durante "+method));}
   const timer=setTimeout(()=>finish(Error("Timeout CDP: "+method)),10000);
   ws.addEventListener("message",onMessage);ws.addEventListener("close",onClose);ws.send(JSON.stringify({id,method,params}));
  });
 }
 await command("Page.enable");await command("Page.setLifecycleEventsEnabled",{enabled:true});
 const nav=await command("Page.navigate",{url:url+page+"?ci=1"});
 if(nav.errorText||!nav.loaderId)throw Error("Navegação CDP inválida: "+JSON.stringify(nav));
 await until(()=>loaded.has(nav.loaderId),"Documento não concluiu carregamento");
 await until(async()=>{const r=await command("Runtime.evaluate",{expression:"document.readyState === 'complete' && location.href === "+JSON.stringify(url+page+"?ci=1"),returnByValue:true});return r.result?.value===true;},"Contexto do documento indisponível");
 console.log("Chromium conectado: "+page);
 const result=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Bake excedeu limite de 180s")),180000);
  ws.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.id!==1)return;clearTimeout(timer);if(m.error||m.result?.exceptionDetails)reject(Error(JSON.stringify(m.error??m.result.exceptionDetails)));else resolve(m.result.result.value);});
  ws.addEventListener("close",()=>{clearTimeout(timer);reject(Error("CDP desconectado\n"+stderr));},{once:true});
  ws.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{expression:masterSmoke?"import("+JSON.stringify(url+"/preview/master-smoke.js")+").then(m=>m.checkMasterLab())":"import("+JSON.stringify(url+"/preview/bake-terrain.js?v=0.8.3")+").then(m=>m.bakeTerrain("+density+"))",awaitPromise:true,returnByValue:true}}));
 });
 if(masterSmoke){const target=resolve(root,"artifacts/lab-master");await mkdir(target,{recursive:true});await writeFile(resolve(target,"venda-inicial.png"),Buffer.from(result.initial,"base64"));await writeFile(resolve(target,"venda-movimento.png"),Buffer.from(result.moved,"base64"));await writeFile(resolve(target,"diagnostico.txt"),result.preparation+"\n"+result.benchmark+"\n"+result.cold+"\n"+[result.regionalInitial,result.regionalAway,result.regionalReturn].join("\n")+"\n");console.log(result.preparation);console.log(result.benchmark);console.log(result.cold);for(const k of ["dawn","dusk","night"])await writeFile(resolve(target,"venda-"+k+".png"),Buffer.from(result[k],"base64"));for(const k of ["regionalInitial","regionalAway","regionalReturn"])console.log(result[k]);for(const k of ["communityAway","communityMap"])await writeFile(resolve(target,k+".png"),Buffer.from(result[k],"base64"));for(const k of ["churchCapture","crossCapture"])await writeFile(resolve(target,k+".png"),Buffer.from(result[k],"base64"));await writeFile(resolve(target,"diagnostico-igreja.txt"),result.regionalChurch+"\n");console.log(result.regionalChurch);console.log("Smoke 02.3B.1 aprovado");}else{
 const target=resolve(root,"assets/terrain/baked");await mkdir(target,{recursive:true});
 let bytes=0;for(const f of result.files){if(!/^\d+-\d+-\d+\.webp$/.test(f.file))throw Error("Arquivo inválido");const data=Buffer.from(f.data,"base64");bytes+=data.length;await writeFile(resolve(target,f.file),data);}
 await writeFile(resolve(target,"manifest-"+density+".json"),JSON.stringify(result.manifest,null,2)+"\n");
 console.log(result.files.length+" chunks · "+density+" px/tile · "+bytes+" bytes WebP");
 }
}finally{
 ws?.close();browser.kill();server.close();await sleep(300);await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});
}
