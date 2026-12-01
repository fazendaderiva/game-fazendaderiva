# Um mundo vivo — relógio e simulação regional

## Contrato

`regional-clock.js` coordena um único minuto e populações por área. No mundo atual, `clock.npcs` continua sendo a população do centro principal (Lopes). Uma composição com outros centros e `npcSchedules` declara também moradores e recebe `clock.regions[area]`; esta extensão é usada apenas no cenário sintético desta entrega. Validar IDs, períodos manhã/tarde/noite, âncoras livres, agendas de evento, posição e exclusividade de tiles por área. Reservar portais. Mapas históricos conservam a política anterior.

- Mapa observado: busca de caminho local, um passo por tick, colisão com jogador e moradores, reutilização de rotas.
- Mapas não observados: atualizar destinos ao mudar período/agenda especial ou ao voltar ao modo distante; escolher posições livres sem calcular rotas. Cache efêmero por relógio. Ao voltar à área, renderização começa na posição consolidada, sem interpolação entre regiões.
- Produção, ajuda e mutirões: ciclos diários existentes independentes da visita. Representantes produtivos preservam seus encontros por horário entre propriedade e comunidade; não há caminhada contínua entre mapas.
- `residentPositions(state,area)` fornece projeção por área; colisão, minimapa e renderer consomem a população local. Morador sintético informa que segue sua rotina, sem abrir o sistema de amizade do centro principal.
- A transferência autônoma de ajuda gera `neighbor.aid` sem alterar inventário ou dinheiro do jogador; ver contrato semântico.

## Compatibilidade e limites

Save v13 dos Lopes não necessita migração; não acrescentar `clock.regions` sem centros adicionais ativos. Preservar relógio, posições, economia, mapa e referências de saves anteriores. A extensão semântica aceita logs antigos; versões anteriores não reconhecem o novo tipo de evento. Caches e métricas não persistem.

O mundo continua evoluindo apenas pelo relógio e viradas de dia do jogo, não pelo tempo de parede enquanto fechado. Atualização agregada não reproduz o tempo exato de caminhada não observada. Segunda comunidade sintética testa infraestrutura, não constitui expansão jogável. Relações sociais, festivais e narrativas de novos centros, viagens físicas entre mapas e economia intercomunidades plena continuam futuras. Sem IA ou backend.

## Testes e medição

Teste com 17 centros (Lopes + 16 sintéticos), 107 ticks em um dia, jogador fora dos centros: 51 atualizações agregadas em dia normal e zero passos locais. Mede tempo de execução no Node, não FPS. Testar mapa ativo, transição de área, feira, colisões, minimapa, persistência, configuração inválida e ajuda autônoma idempotente. A suite remota e o playtest são verificações distintas; medir desempenho real e conferir entrada/saída e conversas no navegador antes de considerar o gate concluído.
