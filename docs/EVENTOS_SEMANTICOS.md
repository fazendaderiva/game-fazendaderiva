# Fundamentos técnicos — eventos semânticos

## Objetivo

Registrar fatos relevantes da partida sem interpretar moralmente o jogador. Esta base alimentará o motor narrativo e de memória em versões posteriores. Não substitui o estado de domínio, o diário atual nem o sistema de amizade.

## Contrato v1

`semanticLog` é campo opcional do save v13: `{version:1,nextSeq,events}`. Cada evento contém `seq,day,minute,communityId,area,actor,kind,subjectId,detail`. IDs são estáveis; ator distingue jogador de comunidade. Tipos descritos via JSDoc em `semantic-events.js`; validação em runtime verifica estrutura exata, tipos escalares, ordem temporal, sequência, pertencimento territorial, referências aos catálogos e detalhes permitidos.

| Tipo | Quando é registrado |
| --- | --- |
| dialogue.choice | Pergunta sobre história, comunidade ou reconhecimento do relato; escolha efetivamente feita, não saudação/despedida |
| order.accepted | Compromisso de encomenda aceito |
| order.delivered | Entrega de encomenda efetivamente concluída |
| neighbor.shared | Partilha efetivamente transferida ao vizinho |
| neighbor.received | Excedente efetivamente recebido pelo jogador |
| project.contributed | Trabalho, materiais ou dinheiro de fato aportados |
| project.phase-completed | Etapa concluída pela comunidade, mesmo sem presença do jogador |

Grafo de diálogo chama callback de domínio, com persistência imediata pela UI. Operações de mutirão e vizinhança emitem somente após sucesso; não interpretar mensagens de interface. Escolhas repetidas no mesmo dia e ainda na janela não geram outro evento idêntico; operações materiais distintas mantêm seus registros.

## Persistência e limites

Janela dos 128 últimos eventos, sequência crescente e cópia de leitura. Não é arquivo histórico completo; futuras memórias terão compactação e seleção por relevância. Saves v13 sem log continuam válidos e começam a registrar a partir da primeira ocorrência nova, sem inferência retroativa. Leitores históricos e modo legado não produzem log. Importação rejeita log inválido no esquema atual. Campo opcional evita migração obrigatória nesta etapa; versão do contrato é independente. O save é local e não tem garantia criptográfica de autenticidade.

Nenhuma chamada externa, dados pessoais, texto livre ou IA. Não há alteração de preço, amizade, progressão ou calendário em razão do registro. A ausência de uma escolha registrada não significa recusa. Não há deduplicação histórica ilimitada.

## Aceite

Testar escolhas válidas e inválidas, duplicação diária, compromisso versus entrega, partilha, mutirão e conclusão independente, round-trip, log limitado, corrupção de dados e save anterior sem registro. Suíte geral no CI. JSDoc documenta o contrato inicial, mas ainda não há verificação estática de todo o projeto. Playtest de interface e desempenho real são gates separados.

## Extensão na 0.8.3

`neighbor.aid` é emitido após a transferência autônoma bem-sucedida entre produtores: sujeito é o doador, `actor: community`, área da propriedade de origem, detalhe `recipientId,item,quantity`. O destinatário e o item devem corresponder à relação de ajuda cadastrada. Repetir o ciclo do mesmo dia não duplica o evento. Contrato v1 aditivo, sem reescrever ocorrências anteriores; leitor 0.8.2 não conhece o novo tipo. Não atribuir esses fatos ao jogador.
