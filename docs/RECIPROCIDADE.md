# Entre vizinhos — reciprocidade e encontros (0.8 Alpha 3)

## Experiência

| Pessoa (ficcional) | Propriedade | Visitas ao núcleo dos Lopes, 12h–18h | Excedente possível |
| --- | --- | --- | --- |
| Lúcia | Horta norte | dias 1, 3, 5, 7 do ciclo semanal | tomate |
| Bento | Leiteira sul | dias 2, 4, 6, 7 | leite |
| Célia | Horta leste | dias 2, 4, 6, 7 | milho |
| Vicente | Leiteira norte | dias 1, 3, 5, 7 | queijo |

Os demais horários são na propriedade. E ou clique no balcão ou no representante no núcleo da comunidade abre o diálogo existente com seção Prosa e partilha. O comércio é independente da presença do representante e restrito ao balcão. O diário mostra a localização atual, dias de encontro, vínculo e registros da ajuda entre propriedades. O minimapa mostra os encontros em camada dinâmica.

Prosear soma um ponto por dia. Compartilhar uma unidade de produto que caiba no estoque do produtor soma dois pontos, no máximo uma vez por dia por vizinho. Não há pagamento, dívida ou promessa de retorno. A partir de três pontos, o jogador pode aceitar uma unidade de excedente oferecido, se o estoque superar a reserva, no máximo uma vez a cada sete dias. Estoques são transferidos de fato; não se cria dinheiro ou mercadoria. Vínculos, estoques e registros são persistidos; o horário e o dia já existentes determinam a localização.

## Autonomia e contrato

Após a produção diária, no sétimo dia do ciclo, cada horta pode ajudar a leiteira associada com uma unidade de capim. A horta precisa ter mais de oito unidades; a leiteira sul precisa ter menos de seis, a norte menos de oito. A transferência não depende de visita, vínculo com jogador ou pagamento. Registro acumulado e último dia permitem rastrear a ajuda; execução idempotente por dia. Reservas, pontos, limites e horários são provisórios para playtest.

`neighbor-relations-content.js` declara pessoas, encontros, excedentes e ajudas por IDs. `neighbor-relations.js` valida descritores, controla relações e executa transferências sem dependência de DOM/Canvas. `farm.js` integra o ciclo diário após produção. Renderização, minimapa e diálogo projetam estado existente. Os encontros são presenças agregadas por horário (sem simular viagem física); marcadores de encontro não bloqueiam caminhada, para não aprisionar o jogador em transição de horário. Não alteram as rotinas dos quatro moradores antigos. Não há roteamento contínuo intermapas nem motor narrativo completo.

## Persistência e validação

Save v12 acrescenta `neighbors: {lastDay, people, aid}`, sem alterar estado dos produtores v11. Inicializa relações no dia atual, sem ajuda retroativa. Leitor v11 valida antes de migrar; v7–v10 continuam aceitos através dos leitores históricos. Backup `:before-0.8-alpha3`, chave histórica preservada, v12 inválido não recebe reinicialização silenciosa.

Testes automatizados: localização por horário, clique, minimapa, proximidade, partilha e repetição, conservação de recursos, 100 dias, idempotência, migração e corrupção. Playtest real, balanço e arte dos representantes precisam de validação. Próximo recorte: primeiro mutirão do Centro Social, coletivo e independente de pagamento exclusivo pelo jogador.


## Beta 1

O diálogo informa o motivo de indisponibilidade do excedente (vínculo, intervalo, reserva ou limite da despensa) e distingue encontro social de negociação no balcão. Regras e save permanecem os mesmos; sem novo deslocamento físico. [Checklist](BETA_08.md).
