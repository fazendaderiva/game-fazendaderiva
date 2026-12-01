# Motor territorial — v0.6.3

## Escopo

Refatoração incremental da versão 0.6.2. Não inclui o croqui dos Lopes, novos mapas públicos, conteúdo regional ou mudanças na economia. O mapa sintético pertence somente aos testes. Não há dados cartográficos privados neste repositório.

## Contrato atual

- world-content.js: descritores serializáveis dos cinco mapas legados, camadas retangulares em ordem de prioridade, áreas cultiváveis, edifícios, objetos iniciais, móveis, spawns e portais.
- world.js: registro imutável por ID; dimensões independentes, consulta de terreno, colisões estáticas e ocupação dinâmica, verificação de limites e reciprocidade de portais. ID de região + coordenadas locais é a referência espacial.
- chunks.js: regiões de renderização de 16×16 tiles; recorte da câmera e margem de um tile; cache LRU de até 48 superfícies. Chunks não são mapas nem portais.
- renderer.js: gera só os chunks necessários, reaproveita superfícies, invalida o cache após mudanças relevantes (a invalidação ainda é global); usa panorama compacto em zoom distante. NPCs, jogador, clima e efeitos seguem desenhados separadamente.
- navigation.js e overview.js: dimensões da região ativa; busca em malha contínua, orçamento de até 65.536 nós para clique; minimapa amostrado em mapas grandes. Sem navegação hierárquica ainda.

Exemplo de região de teste (não cadastrada no jogo):

```json
{
  "id": "test-region",
  "name": "Região de teste",
  "kind": "outdoor",
  "width": 128,
  "height": 96,
  "base": "grass",
  "spawn": {"x": 2, "y": 2},
  "layers": [{"type": "path", "regions": [{"x": 2, "y": 2, "w": 80, "h": 1}]}],
  "solids": [],
  "portals": []
}
```

Um portal tem ID, area, x, y, face, label, actionOnly opcional e destination com area/x/y/face opcional. Origens e destinos devem ser livres, e deve existir um caminho de retorno por portal. Coordenadas de regiões são inteiras, zero-based. O registro valida dimensões, limites, spawns, entidades, canteiros e portais; não substitui playtest de acessibilidade global. O conteúdo atual é compacto e pode ser migrado para JSON/Tiled posteriormente; nenhuma ferramenta de autoria externa é exigida.

## Persistência e migração

Os IDs farm, village, home, store e chapel, as posições acessíveis, as chaves dos canteiros x,y, os objetos, o calendário e os IDs sociais continuam iguais. Fazenda e vila: 20×19; interiores: 16×15, removendo apenas margem não caminhável. O enquadramento dos interiores pode mudar. Não incrementar o schema v7 para esta refatoração. O fluxo de versões anteriores e a exportação/importação existente permanecem.

Para a v0.7, antes de redesenhar as parcelas:
1. Definir correspondência de IDs antigos e novos e tabela explícita de conversão das parcelas e objetos, com testes.
2. Preservar dinheiro, itens, animais, dias, amizades e memórias. Se uma parcela não tiver equivalente, manter sua informação em estado de migração recuperável, não descartar silenciosamente.
3. Mapear posição para local seguro e registrar alterações; validar o resultado antes de gravar. Guardar backup anterior e não substituir um save inválido por dados novos durante uma migração explícita.
4. Testar carregamento e ida/volta de todos os destinos, saves reais e versões anteriores. Só então decidir se um novo esquema é necessário.

## Benchmark e critérios

Executar `npm test` (Node 18+; CI Node 22). tests/world.test.js contém um mapa sintético de 256×192 (49.152 tiles), caminho cruzando chunks e uma barreira com passagem, medições de busca e execução, verificação de cache e panorama, equivalência tile a tile dos mapas antigos, portais e round-trip v7. As durações são diagnósticos dependentes do runner, não metas de FPS. Canvas simulado verifica alocação e chamadas; não mede rasterização, GPU, memória efetiva ou toque.

Cache máximo teórico de pixels dos chunks: 48 × (16×24)^2 = 7.077.888 pixels, cerca de 27 MiB de RGBA, sem contar estruturas e buffers do navegador. Regiões atuais são muito menores. A escolha de 16 e 48 é provisória. No modo panorâmico distante evita-se construir todos os chunks; detalhes pequenos podem desaparecer na amostragem.

Antes do blockout público: validar navegador real desktop/móvel, câmera e zoom, interações, bordas de chunks, transições e save; medir FPS e memória com mapa maior. A simulação atual ainda é discreta pelo relógio com quatro moradores na vila; não implementamos streaming de chunks de disco/rede, cache seletivo por tile, novos perfis de NPC, simulação agregada multi-região ou pipeline Tiled. Esses são desdobramentos conforme o conteúdo exigir, não recursos entregues.

Ver [World Design](WORLD_DESIGN.md), [Roadmap](ROADMAP.md) e [Desenvolvimento](DESENVOLVIMENTO.md).

## Alpha 1 dos Lopes

O registro do mapa continua estável. A variante funcional usa o ID farm para o exterior contínuo, com layout lopes-alpha1 e saveVersion 8; a antiga vila fica apenas como descritor legado para validação e preservação do relógio/NPCs. As regras agrícolas continuam em farm.js; o novo módulo terrain-render.js compartilha o desenho do chão com o blockout. A conversão explícita de v7 para v8 está documentada em [LOPES_INTEGRACAO.md](LOPES_INTEGRACAO.md), sem substituição automática do save estável.
