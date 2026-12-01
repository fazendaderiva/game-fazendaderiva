import { parseNeighborsImport } from "./neighbors-world.js?v=0.8.0-alpha.4";
import { parsePropertyImport } from "./property-world.js?v=0.8.0-alpha.4";
// Política de entrada da v0.7.0. Independente do DOM, com armazenamento injetável.
import { parseSave } from "./persistence.js?v=0.8.0-alpha.4";
import { parseLopesImport } from "./lopes-gameplay.js?v=0.8.0-alpha.4";
export const LEGACY_SAVE="fazendaDeriva:v7";
// Preservar a chave histórica de alpha evita perder saves de quem fez playtest.
export const LOPES_SAVE="fazendaDeriva:lopes:alpha1:v8";
export const territoryFromQuery=search=>new URLSearchParams(search).get("territory")==="legacy"?"legacy":"lopes";
export function loadLopesRelease(storage,farm){
 const fresh=(notice="",blocked=false)=>({state:farm.fresh(),notice,blocked});
 try{
  const raw=storage.getItem(LOPES_SAVE);
  if(raw!==null){
   const result=(farm.saveVersion>=10?parseNeighborsImport:farm.saveVersion===9?parsePropertyImport:parseLopesImport)(raw,farm);
   if(!result.ok)return fresh("Save dos Lopes inválido. Original protegido; exporte ou importe um save válido nas configurações.",true);
   if(result.upgraded){
    storage.setItem(LOPES_SAVE+(result.backupSuffix??(farm.saveVersion===9?":before-0.7.1":":before-release")),raw);
    return {state:result.state,notice:result.backupSuffix===":before-0.8-alpha4"?"O mutirão do Centro Social começou. Seu progresso foi preservado.":result.backupSuffix===":before-0.8-alpha3"?"Os vizinhos têm novos encontros e gestos de partilha. Seu progresso foi preservado.":result.backupSuffix===":before-0.8-alpha2"?"A rede de vizinhos cresceu. Seu progresso foi preservado.":result.backupSuffix===":before-0.8-alpha1"?"Os vizinhos começaram a produzir. Seu progresso foi preservado.":result.backupSuffix===":before-0.7.2"?"A entrada da fazenda foi corrigida. Seu progresso foi preservado.":farm.saveVersion===9?"Sua fazenda ganhou um mapa próprio. Seu progresso anterior foi preservado.":"Seu progresso de uma alpha anterior foi atualizado para os Lopes.",blocked:false};
   }
   return {state:result.state,notice:"",blocked:false};
  }
  const legacy=storage.getItem(LEGACY_SAVE);
  if(legacy===null)return fresh();
  const result=(farm.saveVersion>=10?parseNeighborsImport:farm.saveVersion===9?parsePropertyImport:parseLopesImport)(legacy,farm);
  if(!result.ok)return fresh("O save antigo não pôde ser convertido. Ele permanece intacto no modo legado; você pode importar um backup válido.");
  return {state:result.state,notice:"Seu progresso anterior foi copiado para os Lopes. A fazenda antiga permanece intacta.",blocked:false};
 }catch{return fresh("Não foi possível acessar ou proteger seu save. Gravação automática suspensa.",true);}
}
export function loadLegacyRelease(storage,farm){
 const fresh=(notice="",blocked=false)=>({state:farm.fresh(),notice,blocked});
 try{
  const raw=storage.getItem(LEGACY_SAVE);
  if(raw!==null){
   const result=parseSave(raw,farm);
   return result.ok?{state:result.state,notice:"",blocked:false}:fresh("Save legado inválido. Original protegido; importe um backup válido.",true);
  }
  const older=["fazendaDeriva:v6","fazendaDeriva:v5","fazendaDeriva:v4","fazendaDeriva:v3","fazendaDeriva:v2","meuStardewSaveV2"].map(key=>storage.getItem(key)).find(value=>value!==null);
  if(older!==undefined){const migrated=farm.migrate(JSON.parse(older));if(farm.valid(migrated))return {state:migrated,notice:"Seu progresso anterior foi trazido para a fazenda legada.",blocked:false};}
  return fresh();
 }catch{return fresh("Não foi possível ler o save legado. Gravação automática suspensa.",true);}
}
