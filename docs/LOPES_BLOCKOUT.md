# Lopes — croqui autoral e blockout 02

**Estado:** prévia experimental da v0.7, independente da versão jogável v0.6.3. Não altera saves, economia, calendário nem os mapas jogáveis da versão estável.

- [Croqui atualizado](lopes-blockout.svg), gerado dos mesmos descritores do protótipo. Regenerar com `node scripts/render-lopes-croqui.mjs`; conferir com `node scripts/render-lopes-croqui.mjs --check`.
- Para explorar: servidor HTTP na raiz; abrir `http://localhost:8000/preview/lopes.html`. WASD/setas, toque, clique no terreno/edifício, escolha de destino, visão geral (M) e reinício da posição.

## Referência e orientação

O croqui autoral enviado pelo responsável em 01/12/2026 substitui as inferências espaciais do blockout 01. Ele representa direções relativas, não escala nem distâncias. A base é um cruzamento central em "+", com norte para cima. Mantivemos 112 × 88 tiles (9.856 tiles, 42 chunks incluindo bordas). A posição exata em tiles, a densidade e as distâncias são hipóteses de design. Não foi publicado o desenho privado, KML, nomes de proprietários ou limites reais.

| Setor | Elementos no blockout |
|---|---|
| Norte | Saída para Cachoeirinha, horta norte, rancho norte, fazenda leiteira norte e via secundária de Ermida acima do eixo principal |
| Leste | Fazenda de criação, horta leste, rancho leste e saída principal de Ermida |
| Sul | Fazenda leiteira sul, travessia do Ribeirão, Serra do Divino e conexão sudoeste a Branquinhos/Córrego Falso |
| Oeste | Fazenda do jogador, escola, venda junto ao cruzamento e saída para Choro |

O campo fica ao sul da estrada principal; igreja, cruzeiro, quadra e centro social ficam ao norte dela, a leste do eixo vertical. Igreja ao norte da quadra dentro de um terreno compartilhado, com quatro tiles de terreiro livre entre os edifícios, e centro social a leste da quadra. Esse intervalo é provisório e deve ser verificado com sprites definitivos para evitar oclusão 2D. Não é medida do terreno real.

Hidrografia: Corregozinho no norte/oeste, Ribeirão no sul, encontro a sudoeste e trilha de acesso pela estrada das comunidades. Três pontes no norte, oeste e sul; água bloqueia o movimento fora delas. A extensão dos rios até as bordas e a posição da nascente são provisórias. A agropecuária segue planejada em Ermida, sem portal funcional nesta prévia.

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

Validar direção, relação entre construções, escala e circulação com o autor. Testar a ida da fazenda à escola, cruzamento, igreja, quadra, saídas leste e sul e travessias. Conferir visual, toque e FPS em navegador real. Só depois integrar agricultura, interiores, NPCs e migração segura de saves. A prévia não tem save, relógio, plantio, comércio ou saídas regionais funcionais. A v0.7 ainda não foi lançada.
