# Lab Visual 02.3B.1 — Igreja Nossa Senhora da Guia, adro e cruzeiro

**Estado:** cena-mestra v2 aprovada pelo autor; primeira integração navegável B.1 em revisão técnica e visual.  
**Base:** main `d371448`, merge #52; v0.8.3, save v13.  
**Princípio:** fidelidade territorial, liberdade lúdica. Referência artística: Venda do Seu Zé, Lab 02.2D/E.

## 1. Escopo e referências

O autor solicitou separar igreja e quadra e forneceu seis imagens (quatro da igreja, duas do cruzeiro). A igreja é referência de celebrações, encontro e memória; o cruzeiro, da Festa de Cruz. O conjunto não é um cenário decorativo genérico: deve reconhecer a identidade arquitetônica local sem replicar fotografias. As imagens da conversa não serão adicionadas ao repositório nem usadas como texturas; autoria e licença dos novos recursos serão registradas. As fotos mostram estados distintos de pintura, sem confirmação do estado atual. A escolha creme com molduras ocre é proposta de direção artística baseada nas imagens frontais, não afirmação de cor atual.

| Referência | Preservar na arte |
|---|---|
| Igreja | Torre central alta e estreita, corpo principal de duas águas, coroamento pontudo facetado com cruz, aberturas altas em arco na torre, abertura escura cruciforme na fachada, pequenos pináculos, reboco claro e molduras ocre, entrada em arco recuada, escadaria larga, nave alongada e janelas laterais em arco, telhas cerâmicas envelhecidas |
| Adro | Patamar e degraus de acesso, praça de concreto contínua em todos os quatro lados da igreja, palmeiras e vegetação restritas a canteiros e bordas, espaços livres de circulação e reunião |
| Cruzeiro | Cruz de madeira azul, base branca, recinto de alvenaria branca com mureta e entrada. Pequena escada e demais símbolos da cruz podem ser simplificados, sem perder sua leitura |

Fotografia festiva: fitas amarelas, rosas e azuis sobre o espaço lateral. Reservar pontos de fixação e área de circulação para variantes futuras; não pintar as fitas permanentemente no estado cotidiano. Não incluir fios, placas de interfaces, veículos ou pessoas das fotos.

## 2. Implantação territorial (coordenadas fictícias do jogo)

Fonte: `js/lopes-content.js`, `js/community-art-plan.js`, `js/pictorial-regions.js`. Norte para cima. Retângulos semiabertos, x/y são origem, w/h extensão.

| Elemento | Registro atual | Ação |
|---|---|---|
| Igreja | building church, (54,25,8,5); POI (57,30) | preservar footprint e acesso ao sul; torre é extensão visual, não obstáculo adicional |
| Cruzeiro | POI cross (49,27) | preservar posição; recinto experimental ao redor, entrada orientada à praça (leste como hipótese, validar) |
| Praça comunitária | (48,24,16,15) | representar concreto contínuo, incluindo passagem posterior e lateral da igreja; manter circulação e ligação com quadra |
| Acesso comunitário | eixo (46,31)–(51,31) | preservar ligação com estrada norte–sul |
| Quadra | building court (52,34,10,4); POI (56,38) | manter blockout até 02.3B.2 |
| Venda | pintura (32,31,18,16) | preservar sem sobreposição |
| Estradas principais | cruzamento (46,40); eixos existentes | não deslocar |

O cruzeiro é atualmente POI, não construção sólida no blockout. A mureta terá geometria visual e footprints experimentais validados com o mesmo predicado de navegação, A*, benchmark e diagnóstico do laboratório. Proposta de implantação em torno de (49,27), com área interna caminhável, entrada pelo lado da praça e sem bloquear a estrada (eixo x46), o acesso comunitário, ou a nave. Não fixar ainda dimensões ou orientação real da abertura; as fotos não permitem medi-las. Não criar colisão pela imagem, nem transformar toda a caixa visual da cruz em obstáculo. O acesso existente à igreja/interior no jogo normal não será alterado.

### Partição proposta

| Região | x,y,w,h | Resolução nativa | RGBA estimado a 64 px |
|---|---|---|---|
| Venda existente | 32,31,18,16 | 1152×1024 | 4,50 MiB |
| Igreja e adro (B.1) | 50,23,14,11 | 896×704 | 2,40625 MiB |
| Cruzeiro e acesso oeste (B.1) | 44,23,6,8 | 384×512 | 0,75 MiB |
| Quadra (B.2) | 50,34,14,7 | 896×448 | 1,53125 MiB |

A pintura do cruzeiro e a da igreja podem derivar de uma mesma composição artística, recortada em fontes registradas não sobrepostas; mureta e cruz independentes podem cruzar a fronteira artística. Não duplicar a mureta entre imagens. Entre y31–34 e x48–50, usar base compartilhada ou extensão compatível futura, nunca sobrepor a pintura da venda. O plano executável atual ainda agrupa igreja/quadra e prevê cruzeiro em D; durante B.1 dividir as propostas, ajustar teste de contagem e manter âncoras derivadas dos POIs. Não registrar fontes que ainda não existem.

## 3. Contrato de produção artística

- Cena-mestra única de igreja + praça + cruzeiro em projeção ortográfica elevada, sem rotação no plano horizontal: norte para cima, sul para baixo, fachada voltada ao sul e horizontal na tela, nave recuando verticalmente para o norte. Proibida a implantação diagonal/isométrica em losango. O volume frontal continua visível, como na venda; não se trata de uma planta zenital pura. Deve ser reconhecível pela silhueta e não parecer uma capela colonial genérica. Composição sem horizonte, céu ou perspectiva fotográfica; luz superior esquerda, paleta terrosa e vegetação coerentes com a venda.
- Igreja independente: sprite transparente, largura de referência do footprint 512 px (8×64), profundidade lógica 320 px (5×64). Altura visual da torre poderá exceder a caixa lógica, sem comprimir a nave ou ampliar os sólidos. Âncora no chão, alinhada ao acesso; dimensão final e extensão visual a validar com a cena-mestra. Escadas em camada navegável, sem pintar degraus inacessíveis fora do sólido.
- Chão regional contínuo: concreto claro predominante, cobrindo frente, laterais e fundo da igreja; terra e gramado somente fora da praça, com acessos contínuos. Sem ilha de terreiro, mato espontâneo na praça, igreja, cruz, mureta, palmeiras, NPCs ou sombras fixas desses objetos. Recortes no mesmo sistema de coordenadas, transições graduais e material base comum.
- Cruzeiro: cruz e pedestal independentes; mureta segmentada com abertura, módulos/cantos e âncoras de profundidade. Degraus, se usados, devem ser compatíveis com a circulação.
- Palmeiras, árvores, banco e detalhes: peças independentes, reutilizar atlas pictóricos aprovados quando adequado. Sem voltar à linguagem vetorial da C. Evitar repetir flores em todo o solo.
- Usar WebP com alfa onde necessário, metadados de dimensão/âncora/footprint e origem. Preservar 64 px/tile como referência de autoria e compatibilidade 24/48/64. PNG apenas se necessário ao trabalho de edição; não incorporar fotos de terceiros.

A cena-mestra é referência de qualidade, não fundo estático do jogo. Antes de recortar os recursos, validar a silhueta da igreja, a altura da torre em relação ao ator de 80 px e à fachada da venda de 384 px, a escadaria e o recinto do cruzeiro. A escala final é adaptação lúdica, não medida da arquitetura real.

## 4. Implementação prevista

1. Produzir cena-mestra a partir das referências do autor e do contrato pictórico da venda. Gate de qualidade visual.
2. Produzir sprites independentes e chão sem entidades. Conferir recorte de alfa, proporções e bordas nas três densidades.
3. Dividir o plano de autoria, registrar fontes reais via pictorial-regions e graphic-assets; usar gerenciador regional já existente, sem criar um segundo cache.
4. Integrar arte de igreja, cruz, mureta e vegetação com renderer e ordenação pela base. Separar as camadas necessárias para personagem andar diante/atrás das entidades. Colisões experimentais somente no laboratório.
5. Trabalhar material pictórico compartilhado nos espaços intermediários (grass/pasture/path/plaza), preservando estradas e outros tipos de terreno. Evitar transição brusca por chunk observada em 02.3A; não repintar a venda. Descartar material temporário que não for utilizado.
6. Ampliar smoke/diagnósticos para ida da venda à igreja, percurso de entrada/saída do recinto e retorno, com streaming ativo; registrar tempos de carregamento, descarte, falhas, p95, máximo e intervalos >25 ms. Manter benchmark local da venda separado.

## 5. Orçamento e riscos

Fontes de solo Venda+B.1: 7,65625 MiB a 64 px; a 48 px, nativa + variante = 11,962890625 MiB; a 24 px = 8,73291015625 MiB. São estimativas RGBA conforme regionBytes, sem sprites, imagens compartilhadas, overhead interno ou cache final. Com B.2 o total de solo será 9,1875 MiB a 64 px, mas 14,35546875 MiB a 48 px: haverá necessidade de seleção regional ou revisão da política de variantes; não aumentar teto de 12 MiB automaticamente. Cache de chunks 32 MiB preservado. Incluir ou contabilizar separadamente recursos de construção regionais, pois o streaming atual gerencia apenas pinturas registradas.

Riscos: torre cortada pela câmera ou descarte indevido por footprint; escadas e muretas visualmente sólidas sem bloqueio correto; passagem inacessível; divergência cromática na transição; memória subestimada por retenção de referências do renderer. Prevenir com culling por extensão visual, validação de percurso, fallback, invalidação seletiva de chunks e medidas repetidas. O teste sintético de orçamento não comprova FPS nem memória total do navegador.

## 6. Critérios de aceite

| Gate | Critério |
|---|---|
| Arte | igreja reconhecível nas fotos e coerente com a venda; fachada horizontal, nave alinhada norte–sul; cruz azul e mureta branca com entrada; sem montagem fotográfica |
| Território | igreja ao norte da quadra; cruz a oeste; âncoras, caminhos e portais existentes preservados |
| Navegação | entrada da mureta acessível, paredes bloqueantes; percurso contínuo ao redor dos quatro lados da igreja, inclusive atrás da nave; inspeção de oclusão de torre e cruz |
| Continuidade | sem degrau cromático evidente entre pintura e base; sem sobreposição de fontes nem alteração dos pixels da pintura aprovada |
| Técnica | CI, testes de registro/colisão/recortes e smoke em Chromium; alvo local 60 FPS e p95 até 2 ms como referência, não garantia; medir rota regional real separada |
| Escopo | jogo normal, save v13, versão 0.8.3 e domínio preservados; quadra permanece blockout |

02.3B.2: quadra coberta, relação com o adro, acessos e espaço de convivência/festas; aguardar referências arquitetônicas específicas do autor. Centro Social, campo e integração geral seguem as etapas C/D/E. A cena-mestra não implementa nem certifica os recursos navegáveis descritos acima.

## 7. Histórico — cena-mestra v1 (superada como referência de implantação)

Arquivo: [igreja-scene-master.webp](../assets/concepts/igreja-scene-master.webp). Prévia de autoria: [igreja-scene-master.html](../preview/igreja-scene-master.html), acessível a partir do Lab 02.3A. Ilustração original gerada com assistência de IA a partir das seis referências fornecidas pelo autor e do estilo aprovado da venda; geração 1273e7ac-d5f9-4d4c-ae42-72157e067ab2. Fonte PNG 1512×1040, convertida para WebP qualidade 88, sem redimensionamento, 635276 bytes. SHA-256: ec501d474430dcc4dd6206517784ce6b11e9bfe725f94a96e55dc02d5034aca0. Licença geral do projeto permanece pendente. Nenhum pixel das fotos de referência foi reutilizado como textura.

A ilustração é um estudo de composição, não projeção métrica do mundo: a proporção e o ângulo da nave, as posições das árvores, os degraus e o recinto do cruzeiro exigem ajuste de registro e recortes próprios antes da integração. A entrada aparece no canto sudeste do recinto; a orientação da abertura continua hipótese de adaptação, não fato geográfico confirmado. Palmeiras parcialmente sobrepostas à igreja precisarão ser separadas em sprites próprios. Não contém atores de escala; a proporção dos sprites será validada com o ator de 80 px. Mantém a quadra fora do recorte. A página de referência não usa Canvas, módulos de gameplay nem gerenciador de assets. O laboratório existente recebe somente um link, portanto não carrega a cena-mestra por sua rotina de execução. Nenhuma fonte regional, bloqueio ou porta nova foi registrada. Próximo gate: aceite da identidade arquitetônica e composição, seguido de produção de recursos independentes e integração navegável B.1.

## 8. Revisão v2 — projeção ortogonal e praça concretada

O autor aprovou a qualidade pictórica da v1, mas rejeitou a implantação diagonal para a câmera aérea fixa que acompanha o personagem e o aspecto de terreiro/vegetação espontânea. A v2 passa a ser a referência prioritária, ainda sujeita a aceite. A v1 permanece somente para comparação histórica.

### Contrato corrigido

- Projeção ortográfica elevada sem rotação do mapa: construções e muretas alinhadas aos eixos X/Y; linhas horizontais da fachada paralelas às da venda. Sem losangos isométricos, convergência de perspectiva ou câmera oblíqua lateral. A altura aparente da torre é volumetria, não alteração do footprint.
- Praça de concreto em tom claro, com juntas discretas e sinais suaves de uso, sem aparência de abandono. A superfície deve contornar integralmente a igreja, não apenas o adro frontal. Palmeiras e canteiros organizados sem bloquear a passagem.
- Cruzeiro a oeste, recinto branco com entrada para a praça, cruz azul independente. A abertura a leste é uma proposta lúdica, não orientação geográfica confirmada.
- Preservar footprint (54,25,8,5), POI de acesso (57,30), cruzeiro (49,27), quadra (52,34,10,4) e caminhos originais. No plano lógico da praça existente, a faixa y24 fica ao norte da igreja, x48–53 a oeste e x62–63 a leste; reservar pelo menos uma faixa caminhável de tile inteiro ao redor do sólido. A faixa frontal y30–33 conecta o adro ao conjunto comunitário, descontados os bloqueios efetivos. Estas são propostas de teste de percurso, não garantia de navegação implementada.
- Não confundir os limites da pintura com a borda da praça. Juntas e transições de alfa não devem introduzir uma faixa de terra ou gramado atrás da nave. Prever continuidade com a quadra em B.2, sem pintá-la nesta etapa.

### Arte produzida

[igreja-scene-master-v2.webp](../assets/concepts/igreja-scene-master-v2.webp): cena-mestra gerada com assistência de IA a partir das referências arquitetônicas e da correção do autor; geração `a9a421c7-9c59-49da-bd17-f5d0fefffc7c`. PNG 1512×1040 convertido para WebP qualidade 86, sem redimensionamento; 585360 bytes. SHA-256 `8b1c0e517cc29ac7b67997567cfb1d246fe1b5a9159c34ba226e2e0ae42916b1`. Nenhuma foto original incorporada ao repositório. Licença geral das artes ainda pendente.

A cena mostra fachada frontal horizontal, telhado recuando ao norte, concreto envolvendo a implantação, cruzeiro com abertura à direita e vegetação majoritariamente periférica. A largura do caminho posterior e a escala relativa da torre ainda precisam ser verificadas no Canvas; a torre sobrepõe parte do piso posterior por projeção. O traçado ilustrado das estradas, proporções da praça e dimensões dos canteiros não são um registro métrico e não autorizam mudanças do mapa. A cena não inclui a quadra nem atores de escala.

A página de referência passa a exibir v2 por padrão e oferece a v1 como comparação recolhível. Não se registram fontes pictóricas, sprites ou colisores nesta entrega. Próximo gate: aceite visual v2 e produção dos recursos independentes com a mesma projeção, registro do piso, rota de contorno da igreja, profundidade e entrada do cruzeiro. Sem alteração do renderer, gameplay, saves, resolução padrão ou cartografia.

## 9. Primeira integração navegável B.1

Autor aprovou a v2 e autorizou avanço direto. Modo `pictorial-church` (02.3B.1) padrão do laboratório, preservando A e os modos anteriores. A cena-mestra continua referência separada, sem ser desenhada no Canvas. Não modifica mapa, domínio, saves ou jogo normal.

### Recursos gráficos reais

Recortes derivados exclusivamente da cena-mestra v2 aprovada, geração a9a421c7-9c59-49da-bd17-f5d0fefffc7c. Nenhuma fotografia de terceiros usada como textura. Fonte de trabalho reamostrada para 1488×1024 para recorte manual; máscara poligonal para igreja, escada e pedestal; seleção de cor dentro de máscaras para cruz/escada e folhas da palmeira; muretas recortadas de seções livres da composição. Ajuste de proporção para autoria em tiles; não é reprodução métrica. A torre foi comprimida verticalmente para uma extensão visual de 9 tiles, corpo alinhado ao footprint de 8×5; escada separada e caminhável. O atlas usa WebP lossless; placas usam WebP qualidade 88 e alfa. Licença geral permanece pendente.

| Arquivo | Dimensões | Bytes | SHA-256 |
|---|---:|---:|---|
| assets/tilesets/igreja-b1-objects.webp | 768×704 | 486044 | 104fb07db5ac3bc1d4ed2eda6a0b571c2459807f6cdb65bff59ade7c43b9442a |
| assets/terrain/igreja-ground-b1.webp | 896×704 | 136290 | 69edf629370136023cc617414c355b041c12b64aba2debd0a7bd8020c8d5835f |
| assets/terrain/cruzeiro-ground-b1.webp | 384×512 | 12206 | 3c28a375c9d99c1bc8f82eabd3c6f0b93a24af11004523f98677a3618b650bbe |

O atlas contém oito regiões: igreja 512×576, escada 512×128, cruz 128×192, pedestal 64×64, mureta horizontal 128×48, lateral 18×64, concreto de fallback 64×64 e palmeira 128×256. Renderização nativa e variantes 24/48/64, com o mesmo gerenciador. Atores usam os sprites existentes, inclusive o jogador fora da região da venda no modo B.1; sem novas animações. Recortes e junções das muretas ainda precisam de aceite visual.

As duas placas de concreto são compostas a partir de sete pequenas amostras do piso desocupado da v2, variação tonal determinística e juntas discretas. Alfa zero fora da praça; não possuem construções, atores ou sombras adicionadas. Placas registradas como não totalmente opacas, portanto não se aplica o descarte de amostras de máscara da venda às novas fontes. Recorte alinhado nas coordenadas do mundo; contiguidade em x50, sem sobreposição com venda. O trecho x48–49/y31–33 continua pertencendo à pintura já aprovada da venda: a praça da igreja é contínua ao redor da edificação, mas o acesso oeste inferior ainda precisa de composição de transição. Fallback de concreto no mesmo conjunto de células mesmo sem fonte residente. Base pictórica master compartilhada em todos os chunks do modo B.1, inclusive fora das pinturas; evita mudança abrupta de atlas observada na A, mas pode exigir máscaras calculadas a frio fora da área pré-calculada. Continuidade e custo real ainda dependem do playtest.

### Navegação e profundidade

`js/art-church-b1.js`: igreja existente (54,25,8,5) desenhada uma vez no passe de profundidade, base y30, extensão visual x54/y21/8×9; culling pela extensão visual, não pelo sólido. Escadaria em camada de chão y29,92–31,42, sem colisor novo. Passe ao redor da edificação com waypoints (57,32), (53,27), (53,24), (58,24), (62,24), (62,27), (62,32), retorno à frente. O enquadramento técnico opcional da igreja não substitui a câmera normal que acompanha o personagem.

Recinto experimental do cruzeiro: x48–51/y25–29; muretas norte/sul, oeste e segmento leste, abertura pelo leste nas células (51,27–28), interior visitável (50,28); pedestal/cruz na célula (49,27). Geometria em tile inteiro para bloqueios, desenho fino para mureta. Validação atômica do recinto contra terreno, obstáculos e portais; se não for válido não se desenha um recinto incompleto. Palmeiras candidatas em (52,26) e (63,26) com canteiros sólidos, sujeitas à mesma validação, mantendo x53 e x62 livres. Mesmas células consultadas pela caminhada, A*, overlay e benchmark do laboratório. Não integra obstáculos experimentais às rotinas do jogo normal. A entrada leste é adaptação proposta, não confirmação geográfica. Quadra permanece blockout.

### Memória e diagnóstico

Três fontes do chão (venda, igreja, cruzeiro) totalizam 7,65625 MiB RGBA em 64 px e 11,962890625 MiB nativo+48 px, dentro do teto experimental de 12 MiB. Atlas arquitetônico residente durante B.1: 2,0625 MiB em 64 px, contabilizado separadamente nos assets gerenciados; variantes e recursos compartilhados adicionais. Cache final preservado em 32 MiB, sem duplicação de rasters. O fluxo anterior da A permanece com somente a fonte da venda; ao trocar modo/resolução, reinicia a residência. Não é medição do heap/GPU do processo. O atlas de arquitetura ainda não é descarregado por proximidade.

Mapa e atalhos caminháveis para frente, oeste, fundo, leste, entrada e interior do cruzeiro; enquadramento técnico ortogonal; diagnóstico inclui IDs de fontes residentes. Monitor regional manual registra até 4096 chamadas reais de renderização/stream/diagnóstico, p50/p95/máximo, chamadas acima de 25 ms, variação de cargas/descartes/falhas e prefetch. Não é rAF contínuo nem medição de FPS; custo de prefetch informado separadamente. Benchmark padrão local continua separado. Smoke Chromium percorre os pontos, valida fontes e alfa das placas, registra captura da igreja/cruzeiro e diagnóstico regional. Cinco novos testes Node. Nenhuma alegação de FPS validado por este commit. Próximo gate: aceite do cenário navegável, revisar escala, recortes, passagem, contraste do piso e picos durante exploração; depois B.2 Quadra.

### CI inicial da PR #53

248 testes Node e exportador G2 aprovados; smoke Chromium falhou por timeout na chegada a (57,32). A causa específica não aparece no log inicial. A revisão executa primeiro a rota B.1 a partir de reset explícito, mantendo todos os percursos e checks históricos, registra exceções e posição/diagnóstico no erro, e acrescenta teste de navegação real às 10h com cercas, portais e farm.move. A caminhada não consome o próximo passo antes de confirmar a movimentação e passa a informar falhas de percurso. Não amplia o timeout do percurso nem altera as colisões. Validação pendente da nova execução.

O segundo smoke identificou a causa: `CanvasRenderingContext2D.ellipse` recebia seis argumentos em `art-church-b1.js`, faltando o ângulo inicial. Corrigido para sete argumentos (rotação 0, início 0, fim 2π); a sombra é acionada também pelo ator fora da área da venda. O mock de Canvas passa a validar aridade, valores finitos e raios não negativos, e o teste exerce o ator na praça. O percurso real às 10h passou nos testes Node; a falha era gráfica, não de colisão. Nenhum teste de navegador removido. Nova execução necessária para confirmar o conjunto.

## 10. Revisão corretiva B.1 — integração da praça e cruzeiro

Relato visual do autor após merge #53: piso com recortes, juntas do recinto pouco naturais, marcadores de blockout no adro e área esportiva com cor verde chapada. Benchmark local da venda no equipamento do autor: 60,1 FPS estático / p95 0,60 ms; caminhada 60,0 FPS / p95 0,50 ms, CPU máxima 31,9 ms. Fontes 7,66/12 MiB, cache de chunks 32/32 MiB em exploração; percurso regional ainda não medido. Estes valores são da integração anterior, não desta revisão.

- Piso segue o retângulo lógico da praça até y34; seis células x48–49/y31–33 recebem concreto após a pintura da venda, apenas na apresentação B.1. A pintura original, seu arquivo e registro permanecem intactos. É uma adaptação visual da transição, não uma mudança territorial. Bordas externas norte/leste/oeste recebem acabamento discreto; sul permanece provisório para a quadra.
- Muretas horizontais terminam alinhadas aos lados; extensão visual das juntas norte/sul, preservando a abertura a leste, os footprints e a ordenação por base. A qualidade dos recortes e a escala da igreja ainda precisam de aceite no navegador.
- Terreno sport usa material grass apenas na composição pictórica B.1 enquanto o campo é blockout; o domínio continua sport. Máscaras afetadas podem ser recalculadas a frio. Campo e quadra não recebem arte definitiva.
- Marcador de portal da igreja e sinalização de São João inativo não são pintados neste modo; evento ativo, feira, interação, rotas e jogo normal preservados. Sem nova superfície, atlas, arquivo de imagem, dependência ou alteração dos orçamentos.
- Testes de cobertura, juntas, abertura, material temporário e marcadores. CI e playtest regional pendentes nesta revisão; não declarar aceite visual até comparar o cenário em movimento e o enquadramento conjunto.

Decisão: não alterar a silhueta da igreja ou a escala de suas entidades sem enquadramento e comparação específicos. B.2 permanece bloqueada pelo aceite B.1.

## 11. B.1-R2 — revisão da arquitetura após a PR #54

O autor relatou mureta ainda degradada, igreja achatada e defeitos nos contornos do telhado. A revisão mantém a cena-mestra v2, o arquivo WebP original e a implantação; trata a apresentação na resolução nativa antes de gerar as variantes do atlas.

- Igreja: extensão visual de 9 para 10 tiles, base y30 fixa; o trecho superior de seis tiles da fonte ocupa sete tiles de destino, e os três inferiores mantêm a proporção original. Silhueta externa do telhado/beirais recebe tratamento localizado de alfa (remoção de franja de baixa opacidade, cor interna e suavização de borda), preservando torre central, cruz, fachada inferior e demais recursos. Não se trata de uma nova ilustração da igreja; recortes mais profundos exigirão reautoria a partir da cena-mestra.
- Cruzeiro: materiais de mureta horizontal e lateral reconstruídos pixel a pixel nos slots originais, com reboco claro, coroamento, base e granulação discreta. Não são mais recortes da vegetação/ruína da ilustração. Geometria de juntas e abertura da #54 mantida.
- Atlas preparado uma vez por carregamento: canvas substitui a imagem decodificada no gerenciador e alimenta variantes 24/48/64; dimensão 768×704 e estimativa residente inalteradas (2,0625 MiB nativos). Há custo temporário de preparação (imagem e buffers); não se afirma ausência de pico de memória transitório. Sem cache adicional retido, sem processamento por frame e sem dependência externa.
- Enquadramento fixo opcional mais amplo (.64), centrado no conjunto; câmera normal, mapa, footprints, escadaria, portais, save v13, versão 0.8.3 e limites de fontes/chunks não alterados.
- Testes de proteção da arte, transparência, material, deduplicação, memória, recortes, âncora e culling. CI e aceite visual ainda pendentes na abertura da PR; a qualidade do acabamento e o desempenho no equipamento do autor não foram verificados nesta sessão. B.2 continua condicionada ao aceite B.1.


## 11. Revisão R3 — Reconstrução pictórica fiel à cena-mestra v2

- **Proporção da igreja:** Reextraída da cena-mestra v2 (`igreja-scene-master-v2.webp`) para **384×640 px** (6×10 tiles a 64 px/tile, relação ≈ 0,60), centrada sobre o footprint lógico de 8×5 sem deformação nem fatiamento vertical (`churchSpriteSlices` retorna recorte único `[0,0,384,640]`).
- **Escadaria:** Ajustada para **384×112 px** (6×1,75 tiles), alinhada à largura real da fachada.
- **Cruzeiro e muretas:** Módulos de alvenaria clara (`wall` 128×48, `side` 24×64) extraídos diretamente da cena-mestra v2, substituindo o preenchimento procedural de `church-atlas-r2.js` (`prepareChurchAtlas` desativado em `graphic-assets.js`).
- **Atlas nativo:** `assets/tilesets/igreja-b1-objects.webp` atualizado para **768×768 px** (WebP lossless com alfa), incluindo arbusto ornamental (`shrub` 64×64).
- **Novo gate obrigatório:** Criada a prévia estática [`preview/igreja-reconstruction-r3.html`](../preview/igreja-reconstruction-r3.html) comparando lado a lado a cena-mestra v2 e a reconstrução exclusiva com os sprites independentes.
