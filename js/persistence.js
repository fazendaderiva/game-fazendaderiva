// Backup independente do save principal. Arquivos importados nunca são migrados
// implicitamente para uma fazenda nova quando inválidos.
export const MAX_BACKUP_BYTES=1024*1024;
export const SAVE_FORMAT="fazenda-deriva";
export function exportSave(state){
  return JSON.stringify({format:SAVE_FORMAT,version:1,state},null,2);
}
function safeTree(value,depth=0){
  if(depth>20)return false;
  if(typeof value==="number")return Number.isSafeInteger(value);
  if(value===null||typeof value==="string"||typeof value==="boolean")return true;
  if(typeof value!=="object")return false;
  return Object.keys(value).every(k=>!["__proto__","prototype","constructor"].includes(k)&&safeTree(value[k],depth+1));
}
export function parseSave(text,farm){
  if(typeof text!=="string"||text.length>MAX_BACKUP_BYTES)return {ok:false,error:"Arquivo muito grande ou inválido."};
  try{
    const raw=JSON.parse(text);
    if(!safeTree(raw))return {ok:false,error:"Dados inválidos."};
    const wrapped=raw?.format===SAVE_FORMAT;
    if(wrapped&&raw.version!==1)return {ok:false,error:"Formato de backup não suportado."};
    const state=wrapped?raw.state:raw;
    // Importação explícita só aceita o esquema atual; migrações automáticas do
    // navegador continuam no fluxo existente e não confundem erro com save novo.
    const dictionary=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
    if(!dictionary(state)||!["clock","friends","story","stock","animals","seeds","plots","objects"].every(k=>dictionary(state[k]))||
       !Object.keys(state.plots).every(k=>/^\d+,\d+$/.test(k)&&k===k.split(",").map(Number).join(",")&&farm.field(...k.split(",").map(Number)))||
       state.version!==(farm.saveVersion??farm.fresh().version)||!farm.valid(state))return {ok:false,error:"Save inválido ou de outra versão do esquema."};
    return {ok:true,state};
  }catch{return {ok:false,error:"Não foi possível ler o arquivo de save."};}
}
export function commitImport(storage,key,backupKey,current,next){
  try{storage.setItem(backupKey,exportSave(current));storage.setItem(key,JSON.stringify(next));return true;}catch{return false;}
}
export function readPreference(storage,key,fallback,allowed){
  try{const value=storage.getItem(key);return allowed.includes(value)?value:fallback;}catch{return fallback;}
}
export function writePreference(storage,key,value){try{storage.setItem(key,value);return true;}catch{return false;}}
