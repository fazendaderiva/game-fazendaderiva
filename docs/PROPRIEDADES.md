# Da porteira para dentro — propriedades v0.7.1

## Decisão e escopo

O playtest identificou cultivos e instalações muito próximos à via pública de Choro/escola. Em vez de aumentar todo o mapa comunitário, o autor aprovou a arquitetura híbrida: Lopes contínuo e propriedades produtivas detalhadas por mapa, ligadas por acessos. Não são mundos econômicos separados.

| Área | Dimensões | Função |
|---|---|---|
| Lopes (lopes) | 112×88 | 27 pontos de referência, núcleo, vizinhos, rios, pontes, 12 pontos naturais e saídas reservadas |
| Fazenda Deriva (farm) | 48×40 | Casa, 40 tiles cultiváveis, galinheiro, cozinha, curral, 11 objetos, áreas livres |
| Interiores | 16×15 | Casa, venda, igreja |

Dimensões e organização interna são decisões de design, não medidas das propriedades reais. A nova casa mantém o modelo visual anterior, sem duplicá-lo na comunidade. O caminho oeste–leste e escola ficam intactos, sem os antigos canteiros/estações ocupando a faixa rural. A porteira fica no antigo acesso a oeste, com dois trechos de cerca; a propriedade tem perímetro cercado e saída sul.

## Contrato

- `property-map.js`: constrói conexão recíproca por ID e perímetro cercado; uma fonte para geometria visual e física. Cada mapa tem ID, dimensão, spawn, camadas, colisões e portais. Entradas são explícitas (E ou clique no portal), não teletransporte ao simplesmente passar pelo tile.
- `property-world.js`: conteúdo composto dos descritores anteriores. Não altera o blockout histórico. O mapa antigo v0.7.0 fica disponível como leitor histórico de saves; modo legado v7 permanece independente.
- `farm.js`: identifica área de convivência pelo descritor de rotinas, área agrícola pelo ID farm. Regras agrícolas, produção, memórias e relógio não são duplicadas. Natureza e moradores pertencem aos Lopes; ticks e descanso operam no estado global mesmo dentro da propriedade.
- Renderer e minimapa consultam a região ativa; cache de chunks continua limitado e invalidado quando necessário. Guia mostra 7 destinos locais da fazenda e 35 dos Lopes; caminhar até a porteira pelo guia não a aciona.
- Áreas livres são reservas para futuro pomar, pastagem, expansão e depósitos; não são novos sistemas. Não há visitas a mapas de vizinhos, simulação regional independente, ou streaming entre áreas sem transição. Antes da v0.8 será necessário criar estado produtivo por propriedade/ID e simulação agregada dos produtores; não copiar estado `plots` da fazenda para todos.

## Migração

Save v9 conserva a chave histórica `fazendaDeriva:lopes:alpha1:v8` para localizar o progresso. A cópia v8 fica em `:before-0.7.1` antes da gravação automática, e falha de backup suspende gravação. Importação v7 segue pela conversão histórica para v8 e depois v9, sem tocar o original. Alpha v8 continua aceito por esse caminho. Não há downgrade automático.

Todos os 40 tiles de cultivo e 11 objetos usam translação injetiva (x+4, y−12). Valores das parcelas, idade, rega, café estabelecido, objetos já removidos, dinheiro, estoque, energia, produção, amizades, memórias e descobertas são preservados. Se o jogador estava na faixa da antiga propriedade (x9–22, y16–37), sua posição é transladada ao mapa farm; se bloqueada, retorna ao spawn seguro. Em outros pontos do antigo exterior, mantém coordenadas nos Lopes quando livres. Interiores mantêm posição. NPCs mantêm posição e relógio, exceto se uma nova cerca bloquear algum deles; nesse caso, reposicionamento seguro na rotina atual com minuto preservado. Nenhum mapa antigo é sobrescrito no repositório para fins de migração.

## Aceite

Testar: perímetro, todos os destinos, ida e volta da porteira e dos interiores, produção e natureza nas áreas corretas, relógio, migração, armazenamento indisponível, renderização e cache. Conferir em navegador real a escala interna, caminho até a escola, visibilidade da porteira, teclado/toque e desempenho. CI Node e Canvas simulado não certificam FPS nem aparência real. Publicação após revisão e merge.

## Revisão 0.7.2 — orientação e acesso

Após playtest da 0.7.1, o autor corrigiu a direção real de saída da propriedade: leste, na porção norte (nordeste), não sul. O mapa próprio conserva 48×40 e todos os cultivos, objetos e edifícios; a porteira passa ao tile (45,11), voltada para a direita, e o perímetro sul fecha. Nos Lopes o acesso passa a (13,22), voltado para a esquerda, no final oeste da estrada secundária, com corredor de três tiles de largura e cerca vertical; o ramal sem destino da antiga entrada é retirado. Coordenadas são ficcionais. A conexão recíproca preserva a orientação de chegada e o POI/guia acompanha a porteira. A arte procedural desenha postes alinhados e folhas abertas sem bloquear visualmente o vão central. `fencedProperty` aceita lado e posição nos quatro eixos; a chamada numérica antiga continua válida. O save permanece v9: se válido na nova geometria, permanece integralmente; se válido apenas na 0.7.1, adapta a posição bloqueada e protege a cópia em `:before-0.7.2`. A migração anterior v8/v7 continua funcionando. As dimensões do acesso e a aparência são escolhas de design a confirmar em playtest; CI não comprova a experiência visual real.

## v0.8 Alpha 1 — primeiros vizinhos

Dois mapas de 32×26 reutilizam perímetro, portais e renderer. O jogador não controla os canteiros ou animais de terceiros: o estado produtivo reside em `producers.farms[id]`. Os galpões externos são marcos visuais; não representam outra cópia produtiva. Consulte [Produtores](PRODUTORES.md). A Fazenda Deriva permanece intacta.
