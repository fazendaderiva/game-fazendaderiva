// Conversas em grafo: textos e escolhas separados da interface e do save.
export const conversations={
 ze:{ask:"Como era a venda antigamente?",answer:"O balcão era ponto de encontro. Entre um pedido e outro, a gente sabia das novidades de toda a vila.",farewell:"Passe por aqui quando quiser prosear."},
 ana:{ask:"Qual o segredo das quitandas?",answer:"A massa pede paciência, e a mesa pede companhia. Uma broa sozinha não faz a mesma festa.",farewell:"Volte para um café qualquer dia."},
 chico:{ask:"O que a terra ensina?",answer:"Que cada tempo tem seu trabalho. Na seca a gente prepara; quando chove, é hora de cuidar do que brota.",farewell:"Boa lida, e não esqueça de descansar."},
 rosa:{ask:"Como se aprende a fazer queijo?",answer:"Observando e praticando, de mão em mão. Cada família tem seu jeito, e a gente aprende também com as vizinhas.",farewell:"Até a próxima prosa!"}
};
export function createConversation(id,greeting,{onChoice=()=>{}}={}){
 const p=conversations[id];if(!p)throw new Error("Morador desconhecido");
 const nodes={start:{text:greeting,choices:[{label:p.ask,next:"answer",id:"ask-story"},{label:"Como vai a vida na vila?",next:"village",id:"ask-community"},{label:"Até logo!",next:"end"}]},answer:{text:p.answer,choices:[{label:"Que interessante!",next:"end",id:"acknowledge-story"}]},village:{text:"A vida segue no ritmo da roça. É bom ter gente nova para dividir as histórias.",choices:[{label:"Até a próxima!",next:"end"}]},end:{text:p.farewell,choices:[]}};
 let current="start";return {node:()=>nodes[current],choose(index){const choice=nodes[current].choices[index];if(!choice)return false;current=choice.next;if(choice.id)onChoice(choice.id);return true;}};
}
// Cancelável; respeita movimento reduzido e permite leitura imediata.
export function createTypewriter({write,schedule=setInterval,cancel=clearInterval,instant=false}){
 let timer=null,full="",index=0;
 function stop(){if(timer!==null){cancel(timer);timer=null;}}
 function finish(){stop();index=full.length;write(full);}
 function show(value,animate=true){stop();full=String(value);index=0;if(instant||!animate){finish();return;}write("");timer=schedule(()=>{index=Math.min(full.length,index+3);write(full.slice(0,index));if(index>=full.length)stop();},24);}
 return {show,finish,stop};
}
