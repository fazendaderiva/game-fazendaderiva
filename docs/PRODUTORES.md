# Entre vizinhos — produtores independentes (0.8 Alpha 1)

## Recorte jogável

| Perfil | Mapa | Produção | Oferta ao jogador | Compra do jogador |
|---|---|---|---|---|
| Horta norte | neighbor-horta, 32×26 | tomate e capim | tomate R$38, capim R$5 | nenhuma nesta alpha |
| Fazenda leiteira sul | neighbor-dairy, 32×26 | leite, a partir de capim | leite R$20 | capim R$4 |

Os nomes são ficcionais, as posições seguem os pontos aprovados nos setores norte/sul. As duas propriedades têm porteira, mapa cercado, zona produtiva e balcão de comércio. E ou clique aciona a entrada/saída; o Guia dos Lopes chega aos portais sem dispará-los. O comércio exige proximidade do balcão. Não há colheita pelo visitante nem NPC proprietário móvel ainda; os quatro moradores existentes mantêm rotinas na comunidade. O desenho e a escala interna são escolhas provisórias, não reprodução de imóveis reais.

## Simulação diária e transações

A fonte de verdade é `producers.farms[id]`: caixa, estoques limitados, resumo do último ciclo e `lastDay` global. Inicialização no dia atual; sem produção retroativa na migração. O descanso do jogador executa uma única etapa do próximo dia, inclusive se estiver longe da propriedade. Não há timers por produtor nem simulação de cada planta/animal.

Ordem diária:
1. Horta colhe até a capacidade: chuvas 4 capins e 3 tomates; seca 2 capins e 2 tomates.
2. Fazenda leiteira compra até 3 capins da horta por R$4, para atingir estoque-alvo de 6, limitada pelo caixa e estoque.
3. Se houver 2 capins e espaço para 3 leites, processa o lote.
4. Demanda regional compra até 1 tomate a R$24 e 1 leite a R$14. Esta é uma fronteira explícita do modelo econômico: dinheiro entra e produtos saem do circuito simulado. Não representa inventário ou caixa real da venda do Seu Zé. O catálogo anterior continua funcionando.

Transações jogador-produtor transferem estoque e dinheiro nos dois sentidos, com quantidade inteira positiva e verificação de saldo, estoque, capacidade e segurança numérica. O domínio rejeita compra remota e não altera estado em falhas. Tomate e leite comprados custam pelo menos o preço da feira, evitando revenda direta lucrativa sem transformação. Os valores, produção e capacidades são provisórios para playtest.

## Arquitetura e persistência

`producers.js` contém regras sem DOM/Canvas. `neighbors-content.js` declara perfis e mapas por ID, reaproveitando cercas e conexões. `neighbors-world.js` compõe mapas da 0.7.2 e migra saves por leitores anteriores. `farm.js` chama o avanço na virada do dia e expõe a interação; a UI reutiliza tradeRow e o inventário. Chunks e fundo do minimapa não são invalidados por mudança de estoque de terceiros; mapas vizinhos carregam a geometria local.

Save v10 mantém a chave histórica e preserva todo progresso v9. Adiciona apenas estado dos produtores e atualiza a versão; se necessário, reposiciona moradores que ocupavam o novo acesso reservado. Backup :before-0.8-alpha1 antes de gravar. Importações v7/v8 também passam pelos leitores anteriores; v10 inválido não pode ser reinicializado silenciosamente. Sem downgrade automático.

## Gates e próximos ciclos

Testes: visita e retorno, guia, produção à distância, estoque/caixa, falhas sem mutação, idempotência, 100 dias, migração, cache e renderer simulado. Validar em navegador real o diálogo, porteiras, escala, legibilidade e fluidez. Não há balanceamento empírico nem simulação autônoma completa de comércio regional. Próximos recortes: relações entre produtores, mais perfis, NPCs multiárea, reciprocidade e mutirão coletivo do Centro Social. Só promover a v0.8.0 após beta aprovada.
