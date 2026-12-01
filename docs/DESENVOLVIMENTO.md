# Desenvolvimento da Fazenda Deriva

Decisão registrada na v0.5.2 — 30/11/2026.

## Filosofia

A Fazenda Deriva é um RPG rural recreativo inspirado no interior de Minas Gerais, feito em HTML, CSS e JavaScript puro. Priorizar prazer de jogar, identidade regional e aprendizado, sem complexidade tecnológica desnecessária.

## Política de versões

Adotamos dois ciclos complementares (numeração MAJOR.MINOR.PATCH enquanto estamos na série 0.x):

| Ciclo | Exemplos | Finalidade |
| --- | --- | --- |
| Expansão de conteúdo | 0.6.0, 0.7.0, 0.8.0 | Novas mecânicas, mapas, personagens, narrativa e cadeias produtivas. |
| Refinamento | 0.5.1, 0.5.2, 0.6.1, 0.7.1 | UX, fluidez, acessibilidade, identidade visual/sonora, correções, estabilidade e arquitetura. |

As versões de refinamento devem consolidar o que já existe antes de ampliar o escopo; podemos publicar quantas forem necessárias. A política é uma convenção do projeto, não uma garantia formal de compatibilidade SemVer. O esquema do save possui versionamento independente da versão de release. Não incrementar o esquema sem necessidade.

## Princípios técnicos

- **Fonte única da verdade:** regras, preços, receitas, portas, interações e configurações ficam centralizadas; interfaces consomem essas definições em vez de recriá-las.
- **Separação de responsabilidades:** domínio em farm.js, story.js, clock.js e production.js; diálogo em dialogue.js, orquestração em fazenda-deriva.js, renderer e câmera separados, entrada em controls.js, componentes UI em ui.js, sprites, efeitos e áudio em módulos próprios.
- **Reutilização e escala:** preferir descritores, funções pequenas e componentes parametrizados a cópias de código. Novos mapas e instalações devem reutilizar sistemas existentes. Extrair módulos de domínio quando a complexidade justificar.
- **Estado e efeitos:** regras não dependem de DOM, Canvas ou áudio; animações e sons observam resultados, sem decidir regras ou alterar a economia. Estado transitório visual não pertence ao save.
- **Fluidez:** respeitar limites de mapa, evitar refazer camadas estáticas a cada quadro, interromper trabalho desnecessário em abas ocultas e considerar movimento reduzido. Som opcional, sem bloquear o jogo.
- **Persistência:** manter saves anteriores sempre que possível, validar migrações e preservar a chave antiga ao mudar o esquema. Preferências de interface são independentes do progresso.
- **Simplicidade:** JavaScript modular nativo, sem dependências ou backend sem necessidade demonstrada. Arte e sons procedurais originais ou recursos com licença compatível documentada.

## Fluxo de entrega

1. Partir da main atualizada e criar branch específica; manter main intacta até revisão.
2. Definir escopo da release e identificar módulos reutilizáveis; evitar regressões nas mecânicas existentes.
3. Atualizar testes de regras, câmera, entradas e integração conforme o escopo. Executar npm test (Node 18+) e, idealmente, smoke tests em navegador real.
4. Conferir desktop e celular, controles por toque/teclado, foco dos diálogos, tela cheia, acessibilidade, save e migrações. Documentar explicitamente o que não foi validado.
5. Quando houver release de código, atualizar package.json, versão exibida no HTML, README/changelog e TODOS os sufixos de cache de CSS e importações JS. O versionamento de URLs não substitui a entrega do HTML atualizado. PRs exclusivamente documentais mantêm versão, cache e esquema de save.
6. Abrir PR descrevendo mudanças, testes, riscos e limitações. Revisar, testar jogando e fazer merge quando aprovado.

## Histórico e próximos ciclos

- 0.5.0 — Prosa na vila: vila, NPCs, feira, encomendas.
- 0.5.1 — Fluidez: câmera, tela cheia, controles, comércio em lote, componentes.
- 0.5.2 — Identidade visual e experiência sensorial: sprites, efeitos, sons e ambiente.
- 0.6.0 — Memórias da roça: interiores, presentes, caderno de memórias, histórias e São João.
- 0.6.1 — Ritmos da vila: relógio, rotinas, diálogo em grafo, interiores e extração do domínio de produção.

## Pré-produção territorial (01/12/2026)

A partir da v0.6.1, decisões de identidade e conteúdo passam a ser registradas no [GDD](GAME_DESIGN.md), [World Design](WORLD_DESIGN.md), [Systems Design](SYSTEMS_DESIGN.md) e [Roadmap](ROADMAP.md). Este documento permanece como referência de normas técnicas; os documentos de design não substituem testes, revisão de arquitetura ou validação de saves.

Próximos ciclos planejados: 0.6.2 (UX, navegação e CI), 0.6.3 (motor territorial) e 0.7.0 (primeiro recorte jogável dos Lopes). Escopos e critérios de aceitação no Roadmap. Mudanças exclusivamente documentais não incrementam a release nem o esquema do save. Dados cartográficos privados não devem ser versionados.

- 0.6.2 — Preparando o terreno: inventário, diário, configuração, backup v7, navegação compartilhada e minimapa. Save independente e sem mudança de esquema. Novos módulos navigation.js, overview.js e persistence.js. Próximo ciclo: motor territorial (0.6.3).

- 0.6.3 — Fundamentos do território: [motor territorial](MOTOR_TERRITORIAL.md), registro de conteúdo, chunks de renderização e cache limitado. Coordenadas jogáveis preservadas, save v7 mantido. Antes de integrar Lopes, validar em navegador real e documentar migração do layout.

- 0.7.0 — Pelos caminhos dos Lopes: quatro blockouts, alphas funcionais, otimizações, moradores, natureza e beta aprovada. Território principal contínuo de 112×88; guia de 38 destinos, ritmos e áudio. Save v8 mantido na chave histórica, prioridade sobre v7; conversão por cópia apenas na ausência de v8, modo legado separado e proteção de saves inválidos. Versão e cache 0.7.0. [Integração e critérios](LOPES_INTEGRACAO.md). Publicação após PR e merge; não confundir aprovação do autor com medição independente de FPS ou acessibilidade em navegador.

- 0.7.1 — Da porteira para dentro: revisão de escala e circulação, mapa próprio da Fazenda Deriva, portais recíprocos, domínio e renderer por área, save v9 com migração testável. Versão anterior preservada como leitor histórico; modo legado v7 permanece. [Propriedades](PROPRIEDADES.md). Sem nova economia ou progressão nesta revisão.

- 0.7.2 — Corrige saída da propriedade para leste/nordeste, redesenha entrada comunitária, generaliza perímetro orientável e arte de porteira. Save v9 preservado; adaptação localizada com backup para posições antigas bloqueadas. Testes de orientação, caminho e migração. Sem expansão de conteúdo.

- 0.8.0-alpha.1 — Entre vizinhos: primeira rede produtiva, dois mapas visitáveis, `producers.js` (domínio), `neighbors-content.js` (dados), `neighbors-world.js` (composição/migração); UI reaproveita componentes de comércio; save v10. Atualização diária agregada, sem loops por frame. [Contrato](PRODUTORES.md). Alpha em PR para validação.


## Preparação para múltiplas comunidades

Motor e conteúdo devem evoluir separadamente, com registros e IDs estáveis. Novas comunidades devem reutilizar os mesmos contratos de território, produção, narrativa, calendário e persistência. A Alpha 2 inicia esse caminho no domínio produtivo: implantação parametrizada e registro agregado de perfis dos mapas. Não representa uma migração completa do motor nem altera as regras narrativas.

Consolidação incremental após v0.8.0 conforme Roadmap: contratos, tipagem gradual, validação, estado territorial e simulação distante. Preservar execução nativa no navegador, sem exigir build nesta etapa; avaliar mudanças com testes e medidas. A licença open source e diretrizes de contribuição precisam de decisão explícita do autor.


- v0.8 Alpha 3: domínio de reciprocidade separado de conteúdo de encontros, rede econômica e apresentação. Presença multiarea agregada pelo calendário existente; sem timers próprios, busca de caminhos distante ou novo cache estático. Save v12 com migração histórica. Ver [Reciprocidade](RECIPROCIDADE.md).


- v0.8 Alpha 4: motor de projetos comunitários e conteúdo de mutirão separados, estado compartilhado, progressão diária idempotente e condição visual derivada. Save v13; renderer usa condição em assinatura estática apenas na área ativa. Não duplicar metas na interface. [Contrato](MUTIROES.md).


- v0.8 Beta 1: guarda compartilhada de quantidades inteiras seguras, validação antes de consumir recursos, projeções do domínio para explicar indisponibilidade, manutenção do esquema v13. Regressão sintética de quatro anos não equivale a benchmark de navegador. [Checklist Beta](BETA_08.md).


- v0.8.0 — Entre vizinhos: promoção da Beta mergeada, sem alteração de regras ou schema v13. Atualização de todos os sufixos de cache, entrada HTML, pacote, docs e teste de abertura sem migração. [Registro de lançamento](RELEASE_08.md). Próxima etapa: v0.8.1, separação de motor e conteúdo. Licença open source segue pendente de decisão explícita.

- 0.8.1 — Raízes do mundo: registro de comunidades, conteúdo de moradores extraído, testes estruturais de segunda comunidade; save v13 preservado. [Contrato](COMUNIDADES.md). A partir daqui, preparar memória narrativa e consequências locais antes de provedores externos. Sem engine adicional, build ou backend obrigatório.

- 0.8.2 — Fundamentos técnicos: JSDoc no contrato de eventos, validação em runtime, registro após sucesso e save v13 com campo opcional versionado. Sem novas dependências. [Eventos semânticos](EVENTOS_SEMANTICOS.md). Verificação estática ampla permanece etapa incremental; testes automatizados e playtest são gates distintos.

- 0.8.3 — Um mundo vivo: relógio regional, agendas validadas, atualização distante sem rotas, populações isoladas por área, ajuda autônoma registrada. Save v13 mantido nos Lopes. [Simulação regional](SIMULACAO_REGIONAL.md). Testes sintéticos de carga e isolamento; medições reais e playtest separados.

## Trabalho paralelo por frentes

A partir do fechamento da v0.8.3, Engenharia, Game Design, Pesquisa e Narrativa, Direção Artística, Experiência e Qualidade e Coordenação podem atuar em sessões independentes. O [modelo de organização](ORGANIZACAO_PROJETO.md) estabelece responsabilidades, fonte canônica, aprovação, branches, integração e critérios de entrega. O [Guia de sessões](GUIA_SESSOES.md) contém instruções de abertura e retomada para cada frente.

Antes de editar, conferir a main, SHA de base, PRs abertas e arquivos em disputa. Cada recorte tem branch própria, escopo explícito e revisão; não fazer merge por conta própria nem sobrescrever trabalho concorrente. Alterações transversais devem declarar dependências e responsável pela integração. Não presumir sincronização automática entre sessões. Decisão discutida não é código implementado, PR aberta não é merge e CI verde não é playtest. Segredos, acervos privados e referências não licenciadas não entram no repositório.
