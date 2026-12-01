# Lopes — croqui autoral e blockout 04

**Estado:** prévia experimental da v0.7, independente da versão jogável v0.6.3. Não altera saves, economia, calendário nem os mapas jogáveis da versão estável.

- [Croqui atualizado](lopes-blockout.svg), gerado dos mesmos descritores do protótipo. Regenerar com `node scripts/render-lopes-croqui.mjs`; conferir com `node scripts/render-lopes-croqui.mjs --check`.
- Para explorar: servidor HTTP na raiz; abrir `http://localhost:8000/preview/lopes.html`. WASD/setas, toque, clique no terreno/edifício, escolha de destino, visão geral (M) e reinício da posição.

## Referência e orientação

O croqui autoral enviado pelo responsável em 01/12/2026 substituiu as inferências espaciais do blockout 01 e foi aprovado no blockout 02. Os blockouts 03 e 04 mantêm todas as coordenadas de POIs, construções, cruzamento, terreno comunitário e travessias. Ele representa direções relativas, não escala nem distâncias. A base é um cruzamento central em "+", com norte para cima. Mantivemos 112 × 88 tiles (9.856 tiles, 42 chunks incluindo bordas). A posição exata em tiles, a densidade e as distâncias são hipóteses de design. Não foi publicado o desenho privado, KML, nomes de proprietários ou limites reais.

| Setor | Elementos no blockout |
|---|---|
| Norte | Saída para Cachoeirinha, horta norte, rancho norte, fazenda leiteira norte e via secundária de Ermida acima do eixo principal |
| Leste | Fazenda de criação, horta leste, rancho leste e saída principal de Ermida |
| Sul | Fazenda leiteira sul, travessia do Ribeirão, Serra do Divino e conexão sudoeste a Branquinhos/Córrego Falso |
| Oeste | Fazenda do jogador, escola, venda junto ao cruzamento e saída para Choro |

O campo fica ao sul da estrada principal; igreja, cruzeiro, quadra e centro social ficam ao norte dela, a leste do eixo vertical. Igreja ao norte da quadra dentro de um terreno compartilhado, com quatro tiles de terreiro livre entre os edifícios, e centro social a leste da quadra. Esse intervalo é provisório e deve ser verificado com sprites definitivos para evitar oclusão 2D. Não é medida do terreno real.

Hidrografia: Corregozinho no norte/oeste, Ribeirão no sul, encontro a sudoeste e trilha de acesso pela estrada das comunidades. Três pontes no norte, oeste e sul; água bloqueia o movimento fora delas. A extensão dos rios até as bordas e a posição da nascente são provisórias. A agropecuária segue planejada em Ermida, sem portal funcional nesta prévia.

## Paisagem orgânica (revisão 03)

- `terrain-shapes.js`: polilinhas conectadas em quatro direções, faixas de água interpoladas, manchas orgânicas determinísticas e compactação de máscaras em retângulos; sem alteração no contrato do motor territorial.
- Eixos principais recebem curvas suaves em tiles, preservando o cruzamento em +, entradas, ramais e pontes. Corregozinho e Ribeirão ganham pequenas variações no traçado; colisão da água continua derivada da geometria visual.
- Pastagens, bosques e mata ciliar ganham limites menos retangulares; a mata ciliar acompanha as margens em uma faixa de aproximadamente dois tiles. Cultivos e construções preservam a posição aprovada.
- Serra: faixas visuais de encosta/cume, texturas de vegetação e pedras decorativas. Não há altura física, inclinação que afete movimento, penhascos, nova colisão por árvores ou modelo altimétrico real. A paisagem continua caminhável como antes, salvo a água e edifícios.
- Texturas por coordenada e semente, estáveis entre frames/chunks; margens de estradas e água dependem dos vizinhos, pranchas e corrimãos seguem a orientação das pontes. A visão geral e o SVG usam a mesma paleta e camadas. Nenhuma dependência externa adicionada.

A forma exata dos meandros, os limites de mata e as faixas de relevo são escolhas artísticas ficcionais, não novos dados cartográficos. A posição da nascente segue provisória. A identidade visual permanece sujeita à revisão; a simulação da fazenda ainda não foi integrada.

## Identidade arquitetônica (revisão 04)

- `buildings.js` oferece perfis, paletas e componentes de pixel art procedural: telhados de barro/metal, paredes, portas, janelas, varandas, pilares, sombras e detalhes.
- Os 13 edifícios receberam 10 arquétipos visuais: casa rural, igreja, quadra coberta, centro social, venda, escola, galpão de horta, rancho, leiteria e galpão pecuário. Perfis podem ser reutilizados em outros territórios. São interpretações ficcionais, não réplicas dos imóveis.
- Cada comando visual fica dentro do footprint existente. O renderer desenha edifícios que interceptam o chunk usando coordenadas mundiais, recortados pelo Canvas; a navegação e colisão continuam no registro territorial. Igreja e quadra mantêm os quatro tiles livres de terreiro.
- Escola e centro social começam fechados; seletor da prévia permite comparar fechado, em obras e restaurado. Os outros edifícios mantêm sua aparência. A troca invalida o cache visual, não o mapa nem o save. Nenhum mutirão, acesso interno ou recuperação efetiva foi implementado.
- A [prancha arquitetônica](lopes-arquitetura.svg) apresenta as 13 construções e quatro variações adicionais de conservação, geradas pelos mesmos comandos usados em Canvas. `npm run croqui` regenera croqui e prancha; a verificação `--check` do CI compara ambos com os arquivos versionados.
- A visão geral permanece um mapa esquemático; os sprites aparecem no modo de acompanhamento. Validação visual em navegador real ainda necessária.

## Medidas de circulação

Percurso mínimo partindo da Fazenda Deriva, podendo usar atalhos por campo aberto. Tempo nominal a 110 ms por passo, não medição de navegador. As proporções do croqui de referência não foram usadas como distâncias reais.

| Destino | Passos | Tempo nominal |
|---|---:|---:|
| Cruzamento central | 47 | 5.2 s |
| Venda local | 39 | 4.3 s |
| Antiga escola | 26 | 2.9 s |
| Igreja Nossa Senhora da Guia | 48 | 5.3 s |
| Quadra de esportes | 55 | 6.0 s |
| Centro Social | 67 | 7.4 s |
| Ponte do Corregozinho — norte | 39 | 4.3 s |
| Ponte do Corregozinho — oeste | 31 | 3.4 s |
| Ponte do Ribeirão | 72 | 7.9 s |
| Serra do Divino | 104 | 11.4 s |
| Encontro das águas | 63 | 6.9 s |
| Saída: Ermida | 111 | 12.2 s |
| Saída: Ermida (via rural) | 93 | 10.2 s |

Os 27 POIs têm acesso tanto pela malha livre quanto pela rede de estradas, praças e pontes. O cruzamento central é um POI explícito para facilitar playtests. A geografia continua em uma única fonte de dados; câmera, navegação, cache e controles são reaproveitados.

## Gate de integração

Orientação e núcleo comunitário aprovados pelo autor após o blockout 02. Validar a identidade arquitetônica, paisagem orgânica e escala em jogo sem reposicionar os POIs. Testar a ida da fazenda à escola, cruzamento, igreja, quadra, saídas leste e sul e travessias. Conferir visual, toque e FPS em navegador real. Só depois integrar agricultura, interiores, NPCs e migração segura de saves. A prévia não tem save, relógio, plantio, comércio ou saídas regionais funcionais. A v0.7 ainda não foi lançada.

## Recorte funcional separado

O [alpha 1](LOPES_INTEGRACAO.md) usa a mesma paisagem e arquitetura, adiciona três instalações da propriedade e reutiliza a interface e o domínio existentes. A prévia cartográfica continua disponível sem save, e o croqui permanece referência do blockout 04, não uma prancha dos novos canteiros e instalações.
