# Direção artística — Fazenda Deriva

Revisão 0.1 — 01/12/2026. Frente: Direção Artística. Base técnica: main v0.8.3, commit 64bd93f. Conceito B + C aprovado pelo autor em conversa; especificações abaixo são propostas de trabalho até validação. Não constitui mudança de motor, release ou cânone narrativo.

## 1. Identidade e promessa

Fazenda Deriva — mais que cultivar a terra, cultivar o pertencimento.

**Realismo afetivo e poética do cotidiano** (nome de trabalho): pixel art autoral, orgânica e pictórica, inspirada na ruralidade mineira. O realismo afetivo ancora a representação em materiais, trabalho, paisagem e relações; a poética do cotidiano expressa luz, memória, tempo e convivência. A estética não promete reconstituir um RPG clássico nem impõe seu modelo de progressão. A memória afetiva remete à experiência de viver, não necessariamente à de jogar.

Nostalgia retrô (alternativa A) não será a direção dominante: seus códigos podem criar expectativas de mecânicas clássicas incompatíveis com a proposta. Pixel art permanece linguagem expressiva, não simulação de limitações de consoles antigos. Referências a outros jogos servem à análise crítica, não à reprodução de sprites, composição, identidade ou mecânicas.

| Pilar | Tradução visual |
| --- | --- |
| Terra | Solo, trabalho, ciclos de cultivo, diversidade produtiva |
| Comunidade | Lugares de encontro e moradores com diferenças e agência |
| Memória | Marcas de uso, objetos, registros e transformações dos lugares |
| Território | Caminhos legíveis, águas, relevo e materialidade regional |
| Pertencimento | Familiaridade construída pela convivência, não conquista individual |

## 2. Gramática visual preliminar

- Perspectiva superior em três quartos como hipótese a testar na câmera atual; evitar composição isométrica incompatível com a malha ortogonal.
- Silhuetas legíveis, grupos de pixels intencionais, contraste local, contornos seletivos, luz ambiente coerente. Evitar ruído, excesso de dithering, filtro sépia universal e saturação indiscriminada.
- Hierarquia: percurso e interação em primeiro plano perceptivo; detalhes ambientais subordinados. Não comunicar estado interativo apenas pela cor.
- Paisagem orgânica: estradas de terra, pastagens, mata ciliar, águas, colinas e variação entre seca e águas. Preservar geografia aprovada em [World Design](WORLD_DESIGN.md).
- Arquitetura: telhas de barro e metal, paredes caiadas, madeira, varandas e sinais de uso; reconhecer também materiais e construções contemporâneos. Não transformar pobreza ou abandono em decoração pitoresca.
- Moradores: diferenças de idade, corpo, pele, cabelo, vestuário, ocupação e gestos sem caricaturas. A aparência não determina moralidade, afeto ou classe. Biografias e temporalidade dependem da frente narrativa.
- Iluminação: testar manhã, tarde e noite preservando leitura de caminhos e personagens; efeitos discretos, movimento reduzido respeitado.

## 3. Paleta exploratória

Famílias de referência, não tokens finais nem obrigação de paleta indexada. Testar rampas, contraste, daltonismo, iluminação e sazonalidade no motor antes de consolidar.

| Família | Referência |
| --- | --- |
| Terra vermelha | #A65A40 |
| Barro queimado | #C17B56 |
| Palha | #D7BB7D |
| Verde cerrado | #879B60 |
| Mata ciliar | #4B694E |
| Verde profundo | #293F35 |
| Água do ribeirão | #64949C |
| Azul colonial | #57788B |
| Cal e memória | #F1E6D0 |
| Madeira antiga | #73513D |
| Café | #49352C |
| Luz do entardecer | #E8B66C |

## 4. Contratos vigentes e limites

- Tile lógico 24 × 24; sprites de personagem de 24 × 24; retratos atuais de 72 × 72; câmera de acompanhamento 384 × 264 pixels lógicos (16 × 11 tiles), escala 1; visão geral separada.
- Arte atual desenhada em Canvas por `js/sprites.js`, `js/buildings.js`, `js/terrain-render.js`, `js/renderer.js`, `js/effects.js`; interface em `css/styles.css`. Reutilizar antes de substituir.
- Chunks de 16 × 16 tiles, cache limitado a 48 superfícies; renderização dinâmica separada. Construções atuais desenhadas dentro do footprint. O domínio governa colisões, interações, estados de conservação e save v13.
- Preservar posições, portais e áreas caminháveis. Mudanças de escala, ancoragem, oclusão, camadas ou carregamento de texturas dependem de contrato acordado com Engenharia. Não assumir que PNG melhora desempenho.
- Sem migração ou alteração de código neste recorte. A futura adoção de atlas, imagens ou ferramentas de autoria depende de protótipo comparativo e avaliação de custo.

Ver [Motor territorial](MOTOR_TERRITORIAL.md), [Blockout dos Lopes](LOPES_BLOCKOUT.md), [Desenvolvimento](DESENVOLVIMENTO.md) e [Mutirões](MUTIROES.md).

## 5. Marca e interface

Duas dimensões complementares: marca do jogo (logotipo, símbolo, tipografia, ícones e comunicação) e arte jogável (sprites, terreno, arquitetura, efeitos e UI). O logotipo não precisa ser pixelado.

Hipótese de interface: caderno de campo e memória comunitária para diário, saberes, registros e guia territorial. Texturas e ornamentos não devem prejudicar texto, foco, navegação por teclado, toque ou contraste. HUD operacional pode permanecer mais simples. Não criar regras de negócio ou estados paralelos para sustentar a metáfora gráfica.

## 6. Primeiro experimento

**Venda do Seu Zé e entorno imediato**, proposta de cena ficcional, não réplica de imóvel real. Mesmo enquadramento em estudos de luz diurna e fim de tarde; fachada, estrada, vegetação, um morador, objetos cotidianos e passagem livre. Evitar personagem ou placa que antecipe cânone não aprovado.

Entregáveis incrementais:
1. Estudo conceitual de composição e atmosfera B + C; pode ter resolução livre, explicitamente não é screenshot nem asset final.
2. Recorte em grade 24 × 24, vista de câmera 384 × 264, com escala e footprint conferidos no mapa vigente; comparar com desenho atual.
3. Amostra isolada no ambiente de prévia, sem alteração de save ou do mapa jogável, com teste de legibilidade, colisão, oclusão, iluminação, toque e desempenho real quando disponível.

Gate para produção em lote: aprovação do autor, coerência territorial, silhuetas e caminhos legíveis no tamanho real, contratos técnicos acordados, custo avaliado e autoria/licença registrada. A primeira amostra não valida a biblioteca inteira.

## 7. Evolução e autoria

Após aprovação da amostra: biblioteca modular de terreno/água, vegetação, arquitetura, personagens/objetos; retratos e interface; clima, conservação, eventos e variações regionais. Sequência revisável conforme necessidades de jogo e [Roadmap](ROADMAP.md). Não redesenhar todos os Lopes nem antecipar Ermida.

Estrutura de assets e formatos ainda pendentes. Cada recurso incorporado deve ter ID estável, dimensões, ancoragem, versão, origem, autoria/licença e atribuição quando necessária. Registrar uso de ferramentas generativas, referências e edição humana quando pertinente. Estudos gerados não garantem sprites consistentes, direitos exclusivos, ausência de semelhança ou adequação à grade. Revisar antes de publicar. Não incorporar imagens privadas, coordenadas, materiais proprietários ou retratos de moradores reais sem autorização. Licença global do projeto permanece pendente.

## 8. Registro de decisões

| Assunto | Estado | Decisão / justificativa |
| --- | --- | --- |
| Conceito artístico, 01/12/2026 | Aprovado pelo autor em conversa | B + C: materialidade rural e atmosfera poética; A não dominante para evitar expectativas de gameplay retrô |
| Nome de trabalho, paleta e gramática | Proposta | Realismo afetivo e poética do cotidiano; experimentar e revisar com o autor |
| Cena piloto | Proposta | Venda do Seu Zé; recorte representativo antes da produção em lote |
| Grade e motor | Contrato vigente | Preservar 24 × 24 e câmera atual até avaliação conjunta; sem alteração de geometria ou save |
| Guia | Em revisão | Documento preliminar desta branch; aprovação do conceito não equivale a merge ou validação jogável |

Responsabilidades e passagem de contexto: [Organização do projeto](ORGANIZACAO_PROJETO.md), [Guia de sessões](GUIA_SESSOES.md). Cânone e escolhas narrativas: [Game Design](GAME_DESIGN.md), [Narrative Design](NARRATIVE_DESIGN.md).

## 9. Lab Visual 01 — recorte navegável (proposta em PR)

A prancha de conceito B + C (duas atmosferas, gerada com IA e aprovada em conversa pelo autor) serviu de referência visual, não foi incorporada como textura. O protótipo [Lab Visual 01](../preview/lab-visual-01.html) usa o renderer e o mapa jogável dos Lopes com estado novo, apenas em memória. Entrada pelo sul, footprint de 6 × 4 tiles, câmera de 384 × 264, grade 24. Fachada procedural nova em js/art-venda.js: telhas, reboco, esquadrias, varanda, banco e caixotes dentro do footprint; textura de terra e vegetação baixa local. A interface alterna arte atual/experimental e horário 10:00/18:00 sem avançar simulação; moradores ficam nas posições de referência da manhã. Caminhada por teclado, toque e clique usando navegação e colisão do motor; perímetro do laboratório não altera o mundo. Nenhuma transação, portal ou persistência. Hook opcional do renderer, inativo no jogo normal, com invalidação de cache ao alternar. Link no rodapé do jogo. Versão 0.8.3 e save v13 preservados.

A amostra é interpretação gráfica preliminar na resolução lógica vigente, não reprodução fiel da prancha. Árvores altas, motocicleta, sprites redesenhados, sombras projetadas específicas, transição gradual entre regiões artísticas e assets definitivos ainda pendentes. Sem nova dependência. Origem: conceito gerado em conversa, implementação procedural escrita para este projeto; sem material externo ou licença de terceiros incorporada. Validar em navegador real (legibilidade, composição, toque, cache e desempenho) antes de ampliar ou ativar no jogo normal.

## 10. Lab Visual 01.2 — resolução gráfica e assets (proposta)

O experimento separa tile lógico (24 px) e densidade gráfica (24/48/64) mantendo a câmera lógica de 384 × 264 e a área visível de 16 × 11 tiles. O renderer aplica escala física ao viewport e chunks, e converte cliques/âncoras de volta conforme a densidade; o padrão do jogo normal permanece 24. Cache LRU até 32 MiB de superfícies RGBA estimadas (48/14/8 chunks completos, respectivamente), sem incluir viewport, panorama, assets, buffers do navegador ou GPU. A contagem de chunks pode subestimar memória efetivamente retida pelo navegador. A alteração de densidade invalida cache; nenhum mapa, regra ou save é modificado.

| Densidade | Viewport físico | Cache máximo estimado |
| --- | --- | --- |
| 24 | 384 × 264 | 27 MiB |
| 48 | 768 × 528 | 31,5 MiB |
| 64 | 1024 × 704 | 32 MiB |

Asset piloto: `venda-lab`, `assets/buildings/venda-lab-64.png`, PNG indexado transparente de 384 × 256 (6 × 4 tiles), ancoragem no canto superior esquerdo do footprint, versão experimental 1. Fonte reproduzível: `scripts/generate-venda-sprite.mjs`. Arte procedural autoral pré-rasterizada para este experimento, inspirada na prancha de IA aprovada; não é recorte da prancha nem asset externo. Licença global segue pendente. O gerenciador valida dimensões, deduplica carregamento e guarda variantes rasterizadas por densidade; fallback procedural em caso de erro. Solo e demais sprites ainda usam arte de 24 px escalada, portanto a diferença de detalhe concentra-se na venda. Não há atlas, streaming ou pipeline de animação nesta etapa.

O [laboratório](../preview/lab-visual-01.html) mantém o endereço anterior e alterna 3 estilos e 3 densidades. Medição voluntária em navegador por 5 s: cadência rAF, p50/p95 do tempo de chamada de draw (CPU), draw frio e latência observada de carga da imagem, mais estimativas de memória. Cena estática, não equivale a FPS de gameplay ou GPU; não mede memória real. Cancelamento ao sair de foco, alterar configuração ou mover. Testes automatizados para perfis, PNG, carregador e equivalência de câmera/clique; Canvas simulado não substitui inspeção visual ou teste em desktop/celular. Nenhuma decisão final de densidade, liberação de arte no jogo normal ou mudança de versão.

## 11. Lab Visual 02.1 — solo e gramíneas (em revisão)

**Referência artística aprovada para os próximos estudos: 64 px/tile**, sem alterar a grade lógica de 24 px ou ativar esta densidade no jogo normal. Em teste informado pelo autor, cena parada, 302 frames por configuração: 48 px = 60,1 FPS, CPU p50/p95 0,40/1,00 ms, draw frio 10,50 ms; 64 px = 60,1 FPS, CPU p50/p95 0,90/1,50 ms, draw frio 11,90 ms. Autor percebeu melhora visual em 64 px; equipamento/navegador não informados. Dados não representam playtest, GPU ou dispositivos móveis.

Primeiro atlas `lopes-solo`: `assets/tilesets/lopes-solo-64.png`, 512 × 192, 24 células de 64 × 64, oito variações por linha (gramado, pastagem, terra compactada de terreiro). Motivos pixelados desenhados em código offline com paletas e composição autorais, sombras baixas, gramíneas, flores discretas, pedras e terra exposta; não é ilustração manual nem recorte da prancha gerada por IA. Bordas comuns por família e seleção determinística por coordenada. Sem garantia de ausência de padrões repetitivos; inspeção visual necessária. Fonte reproduzível: `scripts/generate-ground-atlas.mjs`; encoder compartilhado com o sprite anterior. Licença global pendente. Sem material externo incorporado.

`js/art-ground.js` compõe o atlas com a venda anterior via gerenciador existente. Uma chamada drawImage por tile apoiado, dentro da zona da venda; mapas e colisões permanecem os mesmos. Cache e densidades do Lab 01.2 preservados. Outros terrenos, estradas e água continuam com as regras anteriores. Fallback independente em caso de falha de carga. O [laboratório](../preview/lab-visual-01.html) abre em 64 px e modo Solo e gramíneas, preserva os três estilos anteriores e oferece prancha e benchmark. Nenhum save, nova dependência ou versão do jogo.

Próximas etapas: 02.2 estradas/transições orgânicas; 02.3 vegetação volumétrica; 02.4 arquitetura pictórica; 02.5 objetos; 02.6 profundidade/oclusão; 02.7 composição e playtest. A ordem pode ser revisada após inspeção. Testar desktop/celular e movimento antes de decidir padrão do jogo.

## 12. Lab Visual 02.1B — prova artística (em revisão)

Feedback do autor: Lab 02.1 tecnicamente fluido, mas graficamente aquém de RPG 2D; superfícies chapadas e grade evidente. Cena estática informada: 64 px 59,7 FPS, CPU p50/p95 0,90/1,70 ms, frio 13,90 ms; 48 px 60,1 FPS, 0,70/1,20 ms, 11,40 ms; 24 px 59,9 FPS, 0,50/1,10 ms, 6,70 ms. Não são medições desta PR nem playtest móvel. A prioridade passa a ser qualidade dos assets, não aumento de resolução.

Prova: `assets/tilesets/lopes-pictorico-lab.webp` (768 × 512, grade de atlas 12 × 8, 115.644 bytes, WebP com transparência, SHA-256 eab2b0d4a8f6bf26a419cdd5fa19f6955a3b1666dbd0d02b07c88d361589b2ab). Origem: imagem conceitual gerada no ChatGPT em 01/12/2026, gen_id e886faf4-8898-411b-8d1e-056f2d561895, ficcional. Tratamento offline: recortes da fachada e personagens, máscaras poligonais de transparência, inpainting das marcas de interface na soleira, reamostragem e espelhamento de amostras de terreno em 2 × 2, compressão WebP. Não é screenshot como fundo. Recortes têm imperfeições, inclusive vegetação residual e iluminação incorporada; licença global pendente. Nenhum recurso gráfico de terceiros incorporado.

Atlas tem fachada (6 × 4), gramado, terra de estrada e terreiro (2 × 2), duas copas, arbusto, gramínea alta, moto, poses de Seu Zé e jogador. Metadados e renderização em `js/art-pictorial.js`. A casa mantém footprint e o portal do domínio; vegetação alta desenhada atrás dela, moto dentro do footprint, vegetação baixa não bloqueante, margens de terra com máscara visual local. Atores são renderizados separadamente, pés ancorados ao tile; apenas poses estáticas, sem novas animações ou vistas laterais. As transições são experimentais, não um autotile final. Demais moradores/terrenos permanecem anteriores; ausência de recorte ou falha de carga usa fallback. O renderer recebe hooks opcionais de cenário e atores; inativos no jogo normal. Sem mudança de geografia, domínio, versão ou save. 

No [laboratório](../preview/lab-visual-01.html), novo modo pictórico em 64 px por padrão, quatro estilos anteriores preservados, benchmark estático e comparação. Aceite artístico e playtest em navegador pendentes. Esta prova não define o estilo final nem substitui produção de spritesheets direcionais, tilesets sem padrões, tratamento de bordas e oclusão real em etapa posterior.

## 13. Lab Visual 02.1C — composição, materialidade e profundidade (em revisão)

O autor aprovou avançar após a auditoria da captura do Lab 02.1B: fachada pictórica valorizada, mas sombras incorporadas repetidas na estrada, espelhamento do gramado, borda retangular do experimento, recortes de árvores e pouca profundidade prejudicam a cena. Benchmark estático informado a 64 px/tile, estilo pictorial: 60,1 FPS, CPU p50/p95 0,80/1,60 ms, draw frio 6,20 ms, 302 frames. São dados da 02.1B, não medições desta PR; ambiente não especificado, sem inferir desempenho em movimento ou GPU.

- Materiais: `assets/tilesets/lopes-materials-v2.webp`, 1536 × 512, 367.078 bytes; três superfícies periódicas de 512 × 512 (8 × 8 tiles por família), gramado, terra vermelha e terreiro. Tratamento offline de amostras da arte gerada da 02.1B, normalização de iluminação de baixa frequência e montagem por sobreposição periódica, sem espelhamento dos quadrantes. Evita as sombras repetidas mais evidentes; não é garantia de material perfeitamente neutro ou sem repetição. SHA-256 47b6ce762b3c0ab06394e511269c4b277bd38ad72e5ff107a78486405b2aaccf.
- Objetos: `assets/tilesets/lopes-objects-v2.webp`, 768 × 512, 48.218 bytes, transparência. Copas e troncos remascarados a partir da arte de origem; arbusto e gramínea preservados. Âncoras medidas no atlas, árvores decorativas com pés dentro do footprint já sólido. SHA-256 dac540c8f413193aff6a243f36810967ff6db85754fe56ee4e68a7ab46ccf566. Fonte de tratamento: `scripts/prepare-materials.py` (Pillow/NumPy/OpenCV apenas offline, entrada da prancha gerada e atlas anterior; sem dependência de runtime). Origem e licença global seguem o registro da 02.1B; máscaras aproximadas, arte ainda experimental.
- `js/art-pictorial-v2.js` reutiliza fachada, moto e poses da 02.1B. Materiais comuns em todo o mapa dos Lopes no modo experimental para retirar a borda abrupta da zona; terreno lógico continua a fonte da verdade. Transições por vizinhança de quatro lados e diagonais, contornos por coordenada global, detalhes baixos esparsos. Terrenos não cobertos e demais edifícios continuam na arte anterior. Sombras elípticas separadas, estáticas nos chunks; não são iluminação física nem sombras orientadas pelo relógio. Troncos na camada estática, copas visíveis após atores, nomes/indicadores desenhados depois; isso não é ordenação geral por profundidade. Recortes ainda têm resíduos de fundo e poses direcionais continuam pendentes.
- O [laboratório](../preview/lab-visual-01.html) abre em modo 02.1C a 64 px/tile, mantém todos os modos anteriores, 24/48/64 px, iluminação e navegação. Benchmark parado de 5 s preservado; novo benchmark de caminhada de 10 s parte da venda em estado clonado, escolhe ida e volta por navegação do domínio dentro da zona, prefere cruzar limites de chunks e evita portais. Reporta cadência rAF, p50/p95 de CPU do draw, draw frio, novas alocações de chunks após o frio, passos e limites cruzados. Respeita preferência de movimento reduzido, cancela em interferência e restaura a cena original. Não é playtest completo ou medição de GPU.

Sem mudança de regras, geografia, save v13, versão v0.8.3, cache de chunks ou configuração do jogo normal. Custo adicional nativo estimado dos dois atlases decodificados: 4,5 MiB, variantes reduzidas adicionais sob demanda; memória real do navegador não medida. Aceite artístico, inspeção em desktop/celular e benchmark real da caminhada permanecem necessários. Próximo gate: aprovar a composição e materiais; então direção/pose dos atores, oclusão completa, sinalização de interações e integração de outros edifícios. Não expandir a produção em lote só porque o CI passou.

## 14. Lab Visual 02.1D — acabamento artístico (em revisão)

Feedback da 02.1C: melhora dos materiais, mas contornos e resíduos ainda remetem a colagens. Medições do autor (parada / caminhada): 64 px 59,5/59,3 FPS, CPU p95 1,90/1,80 ms, draw frio 8,20/20,90 ms; 48 px 59,7/59,5 FPS, p95 1,60/1,70 ms, frio 13,40/15,80 ms; 24 px 59,3/59,6 FPS, p95 1,30/1,30 ms, frio 9,30/13,60 ms. Caminhadas 74/75/75 passos, quatro travessias e duas alocações de chunks em cada densidade. São observações do laboratório anterior, não garantias de desempenho da 02.1D.

Contrato preliminar: 64 px artísticos / 24 lógicos, vista superior em três quartos, luz base superior esquerda, contorno orgânico e alfa inspecionável, âncora no pé/base, sombras projetadas separadas. Escala humana comum, sem distorcer aspecto da fonte. Aprovação visual ainda necessária.

Asset novo: `assets/tilesets/lopes-isolated-v3.webp`, 640 × 512, WebP lossless RGBA, 275.896 bytes, SHA-256 ce1f7d4779857e20945d8c08e8a9e1de44d3a40477c541dc604a0de2a73c42d5. Fonte: prancha de três objetos isolados com transparência gerada no ChatGPT em 01/12/2026 (gen_id ec1dd704-91b3-4415-ab76-2936c826181a); não é recorte de cenário completo. Tratamento offline `scripts/prepare-isolated-assets.py`: normalização de alfa, remoção de resíduos quase transparentes, enquadramento sem deformar proporção, redução e padding. Fonte original disponível na conversa, não versionada nesta PR; script requer Pillow/NumPy apenas offline. Prancha no laboratório permite inspeção sobre fundos claros e escuros. Licença global pendente.

`js/art-pictorial-v3.js` conserva materiais da C com três faixas graduais nas bordas e cantos. Fachada e ipês completos são entidades visuais ordenadas pela base com atores (renderer opt-in + `render-depth.js`), sombras de contato separadas e ancoragem dentro do colisor existente. A moto anterior, desproporcional, foi removida deste modo até ter sprite próprio; atores anteriores ajustados a 14 × 30 px lógicos, ainda poses estáticas. Indicadores discretos de alvo e NPC, sem o quadrado permanente do portal da venda, preservando o descritor de interação. Não é Y-sort global de todos os edifícios, nem animações direcionais. Outras áreas, construções e os estilos anteriores mantidos. Não se altera a malha nem as regras. Fallback por asset; jogo normal sem hooks ativos.

Lab abre em 64 px/tile, modo pictorial-v3. Mantém benchmark estático e em movimento, alternativas de resolução e comparação direta com 02.1C. Custo nativo adicional do atlas decodificado estimado em 1,25 MiB, sem medir memória do processo. Versão 0.8.3 e save v13 preservados. CI não substitui verificação dos contornos na escala real, coesão, sombras, legibilidade e teste desktop/celular. Gate: aceite da composição antes de produzir demais assets.

## 15. Lab Visual 02.1E — paisagismo e composição ambiental (em revisão)

A 02.1D foi mergeada; feedback: contornos melhores, mas gramado/terreiro uniformes, vias ainda retas e composição simétrica. Benchmarks informados pelo autor em 64 px (parado / caminhada): 57,3/57,9 FPS, CPU p50 0,90/0,90 ms, p95 1,60/1,50 ms, draw frio 78,50/25,40 ms; 288/581 frames, 0/2 novas alocações e caminhada com 73 passos/4 travessias. Câmera da captura diferente; o pico frio isolado não identifica causa. Não são dados de desempenho desta PR.

A 02.1E reaproveita os assets isolados da D e materiais/vegetação da C. `js/landscape-field.js` cria um campo visual contínuo derivado da malha aprovada, com amostras globais, deformação limitada, halo de uma amostra, clareira irregular na venda, desgaste do acesso existente, solo exposto e variações de luminosidade. Marcas discretas de pneus derivam dos eixos existentes em `lopesRoads`; não são novos caminhos nem colisões. A mistura pode invadir visualmente uma fração do tile vizinho, mas não muda o seu tipo. Materiais fora do conjunto suportado (água, ponte, cultivos etc.) conservam o renderer anterior. Não altera posição de objetos, entradas ou geografia.

`js/art-pictorial-v4.js` compõe por chunk: blocos do atlas, duas máscaras de materiais e uma de tonalidade a 8 amostras/tile; reutiliza um buffer físico de chunk e um de máscara, sem guardar novos caches por mapa. A vegetação baixa é agrupada ao redor da venda, apenas em grass/pasture, afastada do acesso; reaproveita recortes anteriores. Sombras dos ipês usam projeção de sua silhueta alfa, com luz fixa superior esquerda, e contato da construção no chão. Não são sombras solares dinâmicas. Vaso, banco e mobiliário já existentes da fachada permanecem; não foram incluídas cercas ou móveis independentes novos nesta etapa, para evitar barreiras visuais sem colisão e preservar a qualidade dos assets. Atores ainda estáticos. A infraestrutura continua opt-in e a ordenação pela base da D permanece.

O [laboratório](../preview/lab-visual-01.html) abre no modo pictorial-v4 a 64 px. Os dois benchmarks agora começam na mesma posição da venda com estado temporário, e restauram a posição original; comparação dos draws frios anteriores requer repetir a D no novo laboratório. Instrumentação opcional do renderer registra por draw apenas chunks construídos, total CPU e fase do solo; o relatório separa tempo frio, total/máximo de construção, solo, maior custo durante caminhada, CPU máximo e intervalos rAF acima de 25 ms. Não mede GPU nem memória real. A alocação extra estimada no modo 64 inclui um scratch de até 4 MiB, máscara de até 130×130 RGBA e duas silhuetas de árvore de 256×256 RGBA (até 0,5 MiB); não inclui arrays temporários, buffers internos ou variantes. Cache de chunks continua 32 MiB estimados; sem pré-aquecimento automático para não esconder a causa dos picos. Testes de continuidade, materiais, buffers e instrumentação; não substituem playtest, aprovação visual e medições desktop/celular. Versão 0.8.3 e save v13 preservados. Próximo gate: composição e custo frio em posições iguais, depois direção/animações dos atores e novos objetos isolados conforme necessidade.

## 16. Lab Visual 02.1F — contornos orgânicos e otimização territorial (em revisão)

Feedback da E: margens excessivamente difusas; não há silhueta definida da grama. Medições do autor em 64 px: parado 60,1 FPS, CPU p50/p95 1,00/1,80 ms, frio 126,70 ms (3 chunks, 124,70 ms construção / 121,90 ms solo); caminhada 59,7 FPS, p50/p95 0,90/1,30 ms, frio 145,70 ms (3 chunks, 130,10 / 128,10 ms), 75 passos, 4 travessias, 2 alocações, 52,30 ms construção durante, maior chunk 28,60 ms, CPU máximo 54 ms, 2 intervalos >25 ms. Solo representa 98,5% da construção fria da caminhada, sem separar ainda cálculo e Canvas. Não são medições da F.

Asset `lopes-verges-64.webp` (256 × 128, 8 células de 64, 21.684 bytes, WebP lossless com alfa, SHA-256 f9a200acf9e76f6247d1bce191b0aadacf2b29db40e51228defb513b456b6bac): gramíneas baixa/alta, flores, brotos, capim seco, folhas, pedras e raízes, gerados isoladamente no ChatGPT (gen_id 3b21e4d6-8f62-4474-99af-4bbc05c94834). Tratamento offline de alfa, recorte, redução sem deformação e padding em `scripts/prepare-verges.py` (Pillow/NumPy apenas offline). Fonte original na conversa; licença global pendente. A inspeção offline conferiu silhuetas sobre terra, não aparência final no jogo.

`landscape-verges.js` estreita a transição de grama a partir do campo E, adiciona irregularidade determinística e mantém halo de 8 amostras/tile. Pequenos detalhes são selecionados pela presença de borda real, variações de gramíneas, folhas e pedras; sprites permanecem no tile dono e afastados do acesso, sem colisor novo. Aproveita clareiras, manchas e desgaste da E; não redesenha o material base nem todos os contornos do mapa. `art-pictorial-v5.js` injeta preparação e detalhes na composição compartilhada com V4; sombra, profundidade e geometria intactas. O modo E permanece disponível.

`scripts/bake-landscape.mjs` prepara 9 chunks de 16 × 16 tiles na região da venda e entorno (x/y 16–48), usando o mapa real; `landscape-baked.js` registra três canais compactos por amostra e assinatura de terreno, footprint, entrada e eixos. Fallback determinístico ao mudar a assinatura ou fora da cobertura. Cache LRU de 12 máscaras expandidas, independente da densidade e do cache gráfico, até 2,33 MiB de arrays RGBA, mais metadados/strings temporárias; arquivo gerado tem cerca de 599 KiB de JS antes de compressão de transporte. Não pré-rasteriza chunks nem aquece a GPU. O benchmark F limpa cache decodificado no início, mede leitura/cálculo e expansão/detalhes separadamente do custo total do solo; dados pré-calculados já estão carregados antes do benchmark. Leitura inicial do módulo e transferência de rede não incluídas. Sem prefetch de chunks nesta etapa: primeiro medir efeito do bake e cache. Metas experimentais, não garantias: frio de caminhada <30 ms, CPU p95 até 2 ms, máximo <16,67 ms, zero intervalos >25 ms, próximo de 60 FPS em 64 px/tile.

Modo F padrão do laboratório, comparações anteriores preservadas. Versão 0.8.3, save v13, malha, jogo normal e dependências de runtime preservados. Testes de reprodução dos dados pelo mapa real, halo, cache, fallback e sprites; inspeção visual e benchmark em navegador ainda necessários. Atores estáticos, sombras fixas e outros edifícios não redesenhados.

## 17. Lab Visual 02.1G — arquitetura híbrida (em revisão)

Feedback F em 64 px: parado 56,5 FPS, p50/p95 1,00/2,50 ms, frio 66,40 ms; caminhada 54,9 FPS, p50/p95 0,50/1,90 ms, frio 156,00 ms, máximo CPU 41,10 ms, quatro intervalos >25 ms. Preparação de máscaras no frio: 55,70 ms parado e 52,70 ms caminhada; duas máscaras novas durante caminhada custaram 33,20 ms. Todas pré-calculadas, nenhuma recalculada. Variação entre execuções e custo de composição Canvas permanecem relevantes. Não são dados da G.

G1 usa arquivo binário bruto de 456.300 bytes, nove registros de 50.700 bytes com offsets e assinaturas gerados por `scripts/bake-landscape-binary.mjs`. Sem Base64/PackBits no caminho crítico do G. Memoização local da consulta territorial; cache LRU de 12 máscaras expandidas; fallback determinístico por assinatura. Contorno da grama estreitado e sprites de vegetação de borda ampliados, com silhueta independente. Reutiliza os materiais e atlas F; não há novo desenho de estrada ou novos sprites nesta etapa. O solo continua parcialmente modificável pelo renderer. 

G2 usa exatamente a composição G1 como camada estática: preparação explícita das superfícies do percurso e limite de 24 MiB adicional (6 chunks completos a 64 px), sem pré-renderizar construções, sombras de objetos, personagens ou UI. A assinatura inclui densidade, terreno e schema G; ao mudar assets/algoritmo, incrementar schema e regerar. Ausência/incompatibilidade de raster usa G1. `scripts/bake-terrain-raster.mjs 64` executa offline com Node 22 e Chrome/Chromium, gera nove WebP (qualidade .95, compressão com perdas) e manifesto em assets/terrain/baked. A mesma pasta é distribuída como artefato da workflow de bake, se executada com sucesso; não é automaticamente publicada ou commitada. Sem arquivos offline instalados, G2 prepara superfícies na sessão (sem compressão), com tempo e memória informados à parte. Não confundir draw frio do G2 com custo total de entrada: cache de chunks do renderer é limpo, superfícies preparadas são mantidas. O teste mede hits/fallback, custo de preparação, memória estimada e métricas usuais. Não há prefetch automático. 

O laboratório abre G1 e preserva todos os modos anteriores; G2 é preparado por botão. Nenhuma alteração na versão 0.8.3, save v13, cartografia, domínio, dependências de runtime ou modo normal. Metas mantidas: frio <30 ms, máximo em caminhada <16,67 ms, zero intervalos >25 ms, p95 até 2 ms. Validar no mesmo equipamento; estimativas não incluem GPU, parsing, rede ou toda a memória. Testes Node com Canvas simulado não substituem inspeção visual. Gate: comparar G1/G2, repetir medições e escolher arquitetura antes de ampliar os Lopes.

## 18. Lab Visual 02.1H — direção artística do terreno e cache único (em revisão)

Medições G2 do autor a 64 px: parado 53,7 FPS, p50/p95 0,30/0,50 ms, frio 3,80 ms; caminhada 55,6 FPS, p50/p95 0,40/0,90 ms, frio 8,50 ms, máximo 4,10 ms, zero intervalos >25 ms, 69 passos/4 travessias, 2 chunks construídos em 3,20 ms. Cinco superfícies preparadas na sessão (20 MiB, 241,70 ms de preparação), zero arquivos offline, zero fallback durante percurso. Captura reportou 20 MiB cache final + 20 MiB terreno + 8,13 MiB assets + 2,75 MiB viewport = 50,88 MiB estimados, sem buffers internos. G1 e exportação offline ainda não medidos pelo autor. G2 candidato, não decisão definitiva.

Arte H: nova prancha gerada especificamente para materiais e elementos isolados (ChatGPT, gen_id e446e24b-efcd-488c-afb3-0b710f7d8950). Três materiais de 512×512, atlas 1536×512 WebP qualidade 92 (276.478 bytes), bordas tratadas por sobreposição periódica, sem espelhamento; três sprites de 128×128, atlas 384×128 WebP lossless com alfa (52.830 bytes), gramíneas com raízes, capim alto/flores e pedras/folhas/raízes. Transparência tratada por limiar e remoção de franja clara. Origem na conversa, licença global pendente. Silhuetas e texturas inspecionadas offline, ainda sem aceite visual no jogo. Não são garantia de ausência de periodicidade. `art-pictorial-h.js` reutiliza composição V4, binário G e contorno estreito, posiciona sprites maiores na faixa da máscara e solo apropriado, longe da entrada; detalhes não bloqueantes. Estradas e acesso mantêm eixos, desgaste e máscaras G; não há nova cartografia nem sombras solares. Venda, ipês, poses e regras anteriores preservados.

H prepara os chunks finais diretamente no cache LRU existente (até 32 MiB estimados, 8 completos em 64 px), sem manter o segundo cache de superfícies G2. Preparação explícita por botão, um chunk por rAF, tempo total e construção reportados; não é carregamento automático nem bake offline H. O renderer H permite reutilização entre cópias de estado com a mesma assinatura estática, mantendo invalidadores de área, estação, projetos, resolução, arte e invalidação explícita; uso limitado ao laboratório, não ao jogo normal. Ausências são construídas sob demanda; fora do percurso pode haver picos. Não há garantia de cobertura após exploração ou evicção. O cache de máscaras é limpo após preparação e no início do benchmark; superfícies finais permanecem no teste preparado. Opção H reconstrução fria invalida cache antes de medir. Não comparar draw inicial preparado com draw frio G2 sem considerar diferença de escopo: G2 mantém solo pronto e reconstrói chunk final; H mantém chunk final pronto. Medir ambos os modos H, G1/G2 e preparação, FPS, p95 e misses. O cache de assets mantém também as pranchas históricas; memória de processo/GPU não medida. Sem alteração de versão 0.8.3, save v13, domínio, cartografia, dependências de runtime ou modo normal. Gate: inspeção visual, benchmarks e exploração real antes de expansão; prefetch e exportação offline específicos de H pendentes.

## 19. Lab Visual 02.2A — cena-mestra da Venda do Seu Zé (em revisão)

O autor rejeitou artisticamente o solo H: capim e pedras fora da escala humana, padrões repetidos. Em 64 px, H reteve 5 chunks finais (20 MiB, sem raster G2) em 238,30 ms total / 206,70 ms CPU. Assets 11,31 MiB; viewport 2,75 MiB. H frio parado: 54,9 FPS, p95 1,90 ms, draw 108,20 ms, 4 intervalos >25 ms. H frio caminhada: 55,6 FPS, p95 1,10 ms, draw 31,80 ms, máximo CPU 59,20 ms, 2 alocações, 1 intervalo >25 ms. Não foi enviado benchmark H preparado. Estes resultados são da H, não da 02.2A.

**Referência aprovada:** `assets/concepts/venda-scene-master.webp` (1024×704, 357.522 bytes, SHA-256 f52de9d6604f1e416810f08b237868edc9387fb56780bbc4c149dd5849a09087), derivada da imagem gerada na conversa `encruzilhada_da_venda_do_seu_zé.png` (1512×1040). Realismo afetivo e poética do cotidiano: casa mineira como foco, ipês, chão discreto, vegetação agrupada, estrada de terra vermelha. A imagem completa é exclusivamente referência comparativa no HTML, carregada fora do renderer. Não é fundo jogável. Fonte original permanece na conversa; licença global pendente. A composição tem diferenças de perspectiva, cercas, enquadramento e posições dos personagens em relação ao mapa aprovado; não introduzir obstáculos sem domínio.

**Primeira reconstrução navegável:** `art-pictorial-master.js` reutiliza V4/G/H, preserva a venda, ipês, atores e ordenação por base. Atlas `lopes-materials-master.webp` (1536×512, 319.996 bytes, SHA-256 98e5411e6183a4fe23311a1b128772a55999b4d8dd4740a6b936b97706f63356) sintetizado offline por sobreposição periódica de pequenas amostras de solo da referência, sem objetos recortados nem espelhamento; amostras redimensionadas a 80% para aproximar a escala da fachada. Texturas finas e pedras discretas; pequenas flores ainda pertencem à textura, mas capim alto e volumes são sprites independentes dos atlas F/H. A clareira local arredondada é definida relativamente ao footprint da venda e à entrada, com halo de amostragem mantido. O eixo principal da estrada permanece, salvo tratamento visual do acesso curto; nenhum tipo de terreno, colisão ou portal muda. Grupos de plantas determinísticos, sem cercas novas e sem bloquear passagem. Camadas estáticas usam cache único H; preparo explícito e benchmark frio preservados, sem bake offline específico. A referência é excluída da contagem de assets do renderer. O atlas é repetível, não garantia de ausência de repetição.

**Contrato preliminar, ainda sujeito ao gate 02.2B:** tile lógico 24, raster nativo 64, ator de referência 80 px de altura, fachada de 384 px de largura, gramíneas base e seixos pequenos alvo de até 5 px, tufos de volume alvo até 45 px, perspectiva três quartos, cores terrosas, detalhes subordinados à arquitetura. Esses valores são metas de autoria, não validação pixel a pixel. H e modos históricos permanecem disponíveis. A comparação visual abre ao lado do Canvas no desktop e abaixo no celular. Save v13, versão 0.8.3 e jogo normal preservados. Sem novas dependências de runtime. Gate: aprovar a primeira aproximação no jogo, fechar o contrato artístico em 02.2B, modularizar biblioteca em C, ampliar integração em D e validar em E. Atores ainda com poses estáticas; não é reprodução pixel a pixel da ilustração, nem conclusão da biblioteca.

Reprodução dos materiais: `scripts/prepare-master-materials.py` (Pillow/NumPy apenas offline, fonte original 1512×1040 na conversa). Smoke Chromium: `node scripts/bake-terrain-raster.mjs --master-smoke`; abre página real, testa comparação, movimento, preparação e caminhada, exporta capturas do Canvas e relatório em `artifacts/lab-master/`. Workflow `Smoke visual Cena-mestra` publica o artefato de CI. Não equivale a playtest humano ou benchmark de GPU.

Correção do CI 02.2A: primeira execução do smoke falhou antes de conectar ao Chromium (10 s para DevToolsActivePort); Node e bake G2 aprovados. Runner passa a iniciar na página leve, conectar CDP antes de navegar para o laboratório, aguardar até 45 s por etapa de inicialização e registrar stderr/encerramento do processo. O teste de movimento, comparação e benchmark permanece obrigatório; sem tolerar falhas ou desativar checks.

## 20. Lab Visual 02.2B — contrato artístico e calibração (em revisão)

A 02.2A está integrada. Feedback: escala do solo melhor, geometria e hierarquia visual ainda distantes da cena-mestra. Medições informadas pelo autor, 64 px, reconstrução fria: parado 59,9 FPS, p50/p95 1,00/1,90 ms, draw 26,80 ms, máximo CPU 2,50 ms, 0 intervalos >25 ms; caminhada 59,9 FPS, p50/p95 1,00/1,70 ms, draw 46,50 ms, máximo CPU 24,60 ms, 75 passos, 4 travessias, 2 chunks em 23,40 ms e 1 intervalo >25 ms. Preparação 5/5 chunks, 146,10 ms total / 132,10 ms CPU; 20 MiB cache único, assets 14,31 MiB, carga 1479,6 ms. Não são benchmarks da B; carga depende de rede/cache e não há teste preparado da A.

Contrato central em `js/art-contract.js`: tile lógico 24, nativo 64, ator alvo 80 px, fachada 384 px, gramíneas e seixos baixos até 5 px, tufos até 45 px; três quartos, luz superior esquerda, paleta oliva/terra quente. São metas de autoria, não certificação de todos os pixels dos assets atuais. Assimetria e maior detalhe nos pontos de interesse; arquitetura mineira; objetos volumétricos independentes com âncora de base. A cena-mestra continua referência, não mapa de colisão. Valores de largura (2,15 tiles; faixa 1,8–3) e sombras (125%; faixa 50–150%) são defaults experimentais para aceite do autor.

`art-calibration.js` deriva contorno visual dos eixos norte-sul e oeste-leste existentes, estreita apenas ombros do material path no entorno da venda, protege acesso e conserva pesos; não cria caminho novo, barreira ou alteração lógica. A margem pode ficar verde e continuar caminhável (grama baixa), explicitada pela sobreposição de bloqueios. Variação tonal suave em coordenadas globais, sombra de contato/projeção com intensidade ajustável, mesmas silhuetas, iluminação dinâmica existente intacta. Máscaras em halo e cache de chunks único preservados; novos cálculos só na construção. Modo A continua disponível sem calibração. Nenhum novo atlas ou alteração na venda/ipês/atores.

Bancada: ajuste largura, sombras e variação tonal, restaure valores; câmera fixa aproxima largura/posição da fachada usando proporções medidas visualmente na ilustração (~32% da largura, base em x=.48/y=.39). Não promete correspondência exata das demais perspectivas. Grade, bloqueios reais do domínio e âncoras são sobrepostos ao Canvas após render normal, fora do benchmark; PNG exporta o quadro atual e diagnósticos visíveis. Comparação tem áreas úteis de mesma largura no desktop e empilha no celular. Benchmark e preparação exigem câmera normal, registram parâmetros B; mesma origem e percurso. Ajustes invalidam chunks. Sem alteração de persistência ou parâmetros do jogo normal.

Carregamento seletivo de imagens por estilo, respeitando cadeia de fallback, deduplicado e protegido contra trocas concorrentes. B não carrega atlas de materiais H até visita a H; atlas antigos necessários como fallback continuam; imagens já visitadas permanecem no gerenciador, sem descarte automático. Binário G sob demanda; módulo histórico F continua importado. Pranchas HTML com lazy loading (rede pode antecipar imagens próximas, fora da contagem do gerenciador). Tempo de carga por estilo não representa toda a memória ou tempo de abertura da página. Sem prefetch automático, novos sprites ou cercas; biblioteca C e validação visual/performance em equipamento real pendentes. Smoke Chromium testa modo B, alteração de largura, grade, comparação, carga H sob demanda, movimento e benchmark preparado. Versão 0.8.3, save v13, HTML/CSS/JS sem dependências e geografia preservados.

CI inicial da B: 219 testes Node e smoke Chromium aprovados. Bake G2 falhou com `Execution context was destroyed` antes da exportação. Correção no runner compartilhado: navegação explícita e espera pelo evento load do loader CDP correspondente, com verificação do documento, em ambos os modos; sem relaxar testes.

## 21. Lab Visual 02.2C — biblioteca modular de recursos rurais (em revisão)

A B está integrada. Feedback visual: faixa de grama interrompe terreiro/estrada, cruzamento ainda geométrico, gramado com flores uniformes, falta volume e objetos rurais. Medições do autor (64 px; reconstrução fria; estrada 2,15 tiles, sombras 110%, tom ativo): parado 59,9 FPS, p50/p95 0,40/0,90 ms, draw 40,30 ms, 1 intervalo >25 ms; caminhada 60 FPS, p50/p95 0,20/0,30 ms, draw 54,70 ms, CPU máximo 24,40 ms, 75 passos/4 travessias, 2 chunks em 23,80 ms, 0 intervalos >25 ms. Preparação de 5 chunks: 95,60 ms total/89,70 ms CPU, cache 20 MiB. Assets 11,31 MiB, carga 1638,9 ms. Não são benchmarks da C; teste preparado do autor ainda pendente.

Biblioteca em `js/rural-art-library.js`: 54 IDs estáveis (16 vegetação, 8 cercas, 12 detalhes, 10 objetos, 8 marcas), 11 recursos reaproveitados dos atlas F/H e 43 novos desenhos SVG autorais editáveis, elaborados por formas vetoriais e paleta quente. Novos atlas com fundo transparente e células recortadas isoladamente: `lopes-rural-ground.svg` (320×320, 25 células 64 px), `lopes-rural-objects.svg` (768×384, 18 células 128 px). Não são novas pinturas pictóricas, e a compatibilidade estética com a venda precisa de avaliação. Metadados: região em tiles nativos, tamanho da caixa de desenho em px (não mede área opaca), âncora, camada, sombra, família, sazonalidade all (sem variantes sazonais implementadas) e requisito de vínculo de colisão. `canPlaceRural` rejeita sólidos sem ID e footprint validados pelo domínio; não cria colisores nem altera o domínio. O painter usa o gerenciador de imagens existente em 24/48/64 px.

`art-pictorial-rural.js`: modo C usa materiais A/B, parâmetros iniciais 2,15 tiles/110%/tom ativo conforme benchmark (não aprovação artística final). Grupos assimétricos definidos em coordenadas de jogo relativas à venda, vegetação não bloqueante em grass/pasture, pétalas perto dos ipês, detalhes e marcas estáticas sobre solo suportado, sem obstruir o acesso; recorte natural por chunk e profundidade pela base para tufos. Desenhos com colisão requerida (8 cercas + 10 objetos) ficam no catálogo, não no território caminhável; associação a footprints existentes ou novos aprovados é gate D. Não reconstrói ainda toda a clareira nem arredonda todo o cruzamento: essas intervenções de composição são gate D. Não há novos materiais de base ou atores. Sem alterações de geografia, navegação, portais, domínio, save v13, versão 0.8.3 ou modo normal.

Catálogo filtrável por cinco famílias, fundos terra/gramado/claro/escuro, linha de base e caixas em escala nativa, metadados de camada/colisão. Usa o gerenciador compartilhado; atlas estrutural só é carregado ao abrir a família correspondente ou Todos, previews descartados ao fechar (imagens já visitadas continuam retidas). Atlas de solo acrescenta 0,39 MiB estimados em RGBA a 64 px; atlas de objetos, se carregado, 1,125 MiB. Sem promessa de memória real/GPU; catálogo deve ficar fechado nas medições. Cache único e benchmarks frio/preparado preservados; parâmetros registráveis, C separada da B. Smoke Chromium verifica catálogo 54, filtro de cercas 8, fechamento, carga sob demanda, comparação, caminhada e captura. Testes Node cobrem metadados, recortes, autorização de sólidos, determinismo, escalas e passes. Gate: aceite da linguagem dos novos desenhos, inspeção da composição e desempenho real; depois integração D com cercas/objetos vinculados ao domínio e refinamento de caminhos e terreiro.
