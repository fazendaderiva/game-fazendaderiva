# Lopes — croqui autoral e blockout 01

**Estado:** prévia experimental da v0.7, independente da versão jogável v0.6.3. Não altera o save, a economia, o calendário ou os mapas publicados. Escala, arte e nomes provisórios.

- [Croqui do território](lopes-blockout.svg), derivado dos mesmos descritores usados na prévia.
- Para explorar: iniciar `python -m http.server 8000` na raiz e abrir `http://localhost:8000/preview/lopes.html`. WASD/setas, botões de toque, clique no terreno/edifícios, seleção de destino, visão geral (M) e reinício da posição. A listagem de destinos usa as mesmas coordenadas do modelo.

## Decisões espaciais

Mapa contínuo de 112 × 88 (9.856 tiles; 56 chunks de 16×16, contando bordas parciais). A escala é provisória, escolhida para ensaiar densidade e circulação, não para medir distâncias reais. A quinta versão privada do levantamento foi consultada para entender as relações funcionais: escola e propriedade inicial no setor oriental do núcleo; serra e travessia do ribeirão a noroeste; ramificações produtivas para oeste, sul e sudeste; duas ligações com Ermida. A geometria foi criada do zero com segmentos ortogonais e regiões retangulares. Não é digitalização nem transformação métrica do KML. Nenhuma coordenada geográfica, limite privado, imagem aérea ou nome de proprietário foi publicado. As coordenadas de jogo, os deslocamentos e a forma da hidrografia são invenções; revisar com o autor.

- Núcleo: igreja, cruzeiro, venda, centro social, quadra, campo e antiga escola. Escola/centro são pontos de interesse, não projetos funcionais nesta prévia.
- Produção: sete pontos produtivos ficcionalizados além da propriedade inicial; dois ranchos, duas hortas, duas fazendas leiteiras, uma fazenda de criação.
- Natureza: Serra do Divino, Ribeirão dos Lopes, Corregozinho, confluência, nascente e mata ciliar. Água bloqueia o movimento salvo nos três trechos de ponte.
- Saídas reservadas: Branquinhos/Córrego Falso, Choro, Cachoeirinha, Ermida pela via principal e Ermida pela via rural. Não são portais funcionais; não há destino jogável além do recorte.
- A agropecuária permanece planejada em Ermida; não está no blockout de Lopes.

## Medidas iniciais de circulação

Percursos mínimos por tiles caminháveis a partir do ponto inicial, incluindo atalhos pela grama. Tempo estimado pelo intervalo de 110 ms do protótipo, excluindo latência de renderização; não é duração medida em navegador ou tempo do jogo final.

| Destino | Passos | Tempo nominal |
|---|---:|---:|
| Venda local | 23 | 2.5 s |
| Antiga escola | 13 | 1.4 s |
| Igreja Nossa Senhora da Guia | 15 | 1.6 s |
| Centro Social | 29 | 3.2 s |
| Ponte do Ribeirão | 50 | 5.5 s |
| Serra do Divino | 75 | 8.3 s |
| Encontro das águas | 70 | 7.7 s |
| Ponte do Corregozinho — norte | 20 | 2.2 s |
| Ponte do Corregozinho — sul | 32 | 3.5 s |
| Saída: Ermida | 110 | 12.1 s |
| Saída: Ermida (via rural) | 69 | 7.6 s |

Todos os 26 pontos têm rota através da rede de estradas, pontes, praças e espaço esportivo; o teste verifica acesso por essa rede separadamente da rota livre. O modelo reutiliza registro do mundo, câmera, busca de caminhos, cache de chunks, sprite e controles existentes. O visual do blockout é uma camada de depuração deliberadamente simples, não o renderer artístico definitivo do jogo.

## Playtest e gate para integração

1. Conferir se os agrupamentos e as relações de vizinhança fazem sentido, especialmente núcleo, escola, Serra e caminhos produtivos.
2. Percorrer fazenda → venda → escola → ponte → Serra; avaliar densidade, orientação, travessias, atalhos e deslocamentos. Percorrer as duas saídas de Ermida.
3. Conferir a visão geral, clique/toque, controles manuais e tela cheia em navegadores reais; medir fluidez.
4. Ajustar croqui e dimensões antes de migrar o jogo. Preservar posições/plantio por tabela de migração explícita, manter backup e testar saves. Integrar produção, interiores, NPCs, comércio e primeiro recorte natural somente após aprovação da geografia.

O protótipo não tem save, relógio, plantio, interação econômica, minijogos ou interiores. Não representa a versão v0.7 lançada. Nenhuma verificação visual real ou medição de FPS é inferida dos testes Node/Canvas simulado.
