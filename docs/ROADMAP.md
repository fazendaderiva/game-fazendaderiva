# Roadmap — Da fazenda ao território

Revisão 0.1 — 01/12/2026. Baseline v0.6.1. Ordem de trabalho proposta, sem datas ou compromisso rígido de escopo. Mudanças maiores exigem revisão dos documentos afetados.

A política de ciclos permanece em [Desenvolvimento](DESENVOLVIMENTO.md): minor para expansão; patch para refinamento, estabilidade e arquitetura. Esquema do save independente. Não crescer conteúdo antes da base necessária.

## 1. Sequência de releases

| Versão | Nome de trabalho | Objetivo | Estado |
| --- | --- | --- | --- |
| 0.6.1 | Ritmos da vila | Relógio, rotinas, diálogo, produção modular | Baseline entregue |
| 0.6.2 | Preparando o terreno | UX, navegação e qualidade | Entregue; CI aprovado |
| 0.6.3 | Fundamentos do território | Motor de mapas orientados a dados, dimensões e chunks | Entregue; CI aprovado |
| 0.7.0 | Pelos caminhos dos Lopes | Primeira expansão territorial jogável | 0.7.0 — candidata de lançamento (Beta aprovada pelo autor) |
| 0.8.0 | Entre vizinhos | Economia regional, reciprocidade, produtores e mutirões | Mergeada (#29) |
| 0.8.1 | Raízes do mundo | Registro de comunidades e separação do conteúdo residente | Mergeada (#30) |
| 0.8.2 | Fundamentos técnicos | Contratos, validação, persistência e eventos semânticos | Mergeada (#31) |
| 0.8.3 | Um mundo vivo | Rotinas multiárea e simulação regional | Mergeada (#32) |
| 0.9.0 | Saberes e memórias | Acervo, aprendizagem, escola e calendário cultural | Horizonte |
| 0.10.0 | Marcas do caminho | Memória episódica, comportamental e relacional; marcos e consequências locais | Horizonte |
| 0.11.0 | Entre escolhas e consequências | IA opcional e propostas de consequências validadas | Horizonte |
| 0.12.0 | Além dos Lopes | Ermida física, mobilidade regional, festa e conexões | Horizonte |
| 1.0.0 | Um lugar para chamar de lar | Experiência inicial coesa e estável | Horizonte |

Divinópolis explorável e ferrovia completa não têm release definida. Referências e serviços remotos podem entrar antes de seus mapas físicos. Festas, cavalos e campeonato podem ser fatiados após seus pré-requisitos; não prometer tudo em uma release. A cada expansão, quantos patches forem necessários.

## 2. Pré-produção (baseline histórico)

- Consolidar GDD, World Design, Systems Design e Roadmap.
- Manter cartografia original privada; preparar inventário funcional e topologia anonimizados.
- Definir croqui autoral, nomenclatura ficcional, escopo de cada recorte, questões de licença e privacidade.
- Validar a proposta com o autor antes de congelar decisões de escala, calendário ou arte.

Saída: visão e prioridades revisadas, sem alteração de gameplay, e documentação vinculada ao README.

## 3. v0.6.2 — Preparando o terreno

Escopo-alvo, priorizado; dividir em mais patches se necessário:
1. CI: executar suite real Node em PR, sem disparos duplicados; baseline desktop/móvel, save e acessibilidade.
2. Inventário visual e diário de atividades, reaproveitando catálogo, despensa, memórias e encomendas.
3. Configurações: preferências atuais, texto, câmera, backup/exportação e importação validada.
4. Interação inteligente por clique/toque compartilhando busca de caminhos dos NPCs; manter controles atuais.
5. Minimapa dos mapas existentes, preparado para consumir descritores.

Fora do escopo: novos territórios, grandes eventos e refazer economia. Aceite: regras existentes passam, jogo navegável por teclado/toque, clique cancelável, dados inválidos não sobrescrevem save, minimapa consistente; testar navegação real.

## 4. v0.6.3 — Fundamentos do território

- Extrair registro de mapas, descritores de terreno, dimensões próprias, camadas, colisões, entidades e portais.
- Migrar fazenda/vila/interiores atuais sem regressão antes de expandir.
- Introduzir chunks técnicos, renderização da área visível, cache com limites e navegação entre chunks; simulação distante discreta. Medir desempenho em mapa sintético antes de fixar tamanho de chunk.
- Validar conteúdo, spawns, IDs, destinos de portais, dimensões e geometrias.
- Especificar estratégia de migração de saves e parcelas; preservar backup e testar versões anteriores.
- Estudar pipeline autoral/JSON e eventual Tiled sem obrigar dependências.

Aceite: mapas existentes funcionam na nova abstração; mapa sintético maior não quebra câmera/colisões/pathfinding; ida e volta de portais; migração testada; benchmark documentado; sem perda de estado. Não ampliar mapa real antes de cumprir esse gate.

Entrega 0.6.3: registro validado, conteúdo legado, dimensões independentes, chunks de renderização e panorama compacto, navegação e minimapa integrados; benchmark sintético em Node com Canvas simulado. Simulação distante continua na rotina discreta existente dos quatro NPCs, sem simulação regional agregada adicional. Streaming de arquivos, editor visual, entidades multi-região e migração de parcelas redesenhadas ficam para o recorte territorial seguinte. Ver [motor territorial](MOTOR_TERRITORIAL.md) para limites e gate do blockout.

## 5. Prévia territorial e v0.7.0 — Pelos caminhos dos Lopes

Dependências: motor territorial validado, croqui autoral, regras de privacidade/licença, estratégia de migração.

Prévia 04: [croqui autoral e blockout](LOPES_BLOCKOUT.md) em cenário independente de 112×88, 27 POIs, três travessias, cinco conexões reservadas. Orientação do blockout 02 aprovada pelo autor; blockout 03 preserva os pontos e acrescenta curvas, vegetação ciliar e relevo visual; blockout 04 adiciona arquitetura modular, prancha e estados visuais de conservação. Validar geografia e experiência antes da integração ao save e ao jogo.

Primeira entrega vertical: propriedade inicial -> caminho -> núcleo comunitário -> travessia -> área natural. Venda local, igreja, antiga escola, centro social e esporte como pontos reconhecíveis, com funções existentes preservadas. Representar acesso e atividades produtivas sem simular todas as fazendas ainda. Introduzir um recurso natural coletável com reposição; pesca somente se caber com qualidade. Reservar saídas para Ermida e outras comunidades sem prometer destinos já jogáveis.

Lopes exterior contínuo, interiores independentes, Serra e água como elementos estruturantes. Encomendas regionais simples podem sustentar itens essenciais antes da agropecuária física, sem deslocamentos obrigatórios. Adiar restauração completa, economia de agentes, transporte avançado e festivais grandes.

Aceite: percursos reais de gameplay medidos, objetivos acessíveis, caminhos legíveis, travessias/retorno seguros, renderização fluida, progressão anterior preservada, assets autorais ou licenciados. Teste manual de uma jornada completa de produção/comércio/exploração. Publicar como expansão só após verificar regressões.

### Integração incremental — alpha 1 a beta

[Recorte funcional e migração experimental](LOPES_INTEGRACAO.md): agricultura, produção, casa, venda, igreja e save v8 isolado. Os 27 pontos e 13 construções anteriores permanecem; três instalações foram adicionadas na propriedade inicial. Na v0.7.0, Lopes passa a ser o território padrão; o modo legado permanece acessível. Alpha 1.1: desempenho territorial, fluidez confirmada pelo autor em playtest. Alpha 2: quatro moradores, rotinas com rotas reaproveitadas, feira, São João, relações sociais e migração das posições dos NPCs. Alpha 3: exploração, coleta renovável, pesca e caderno de campo. Beta: guia territorial, ritmos de caminhada, áudio de margem, feedback de coleta e revisão econômica com cenários automatizados. Beta aprovada pelo autor; PR de lançamento promove o mapa e protege a migração. A publicação ocorre após revisão e merge. Não foram adicionados novos sistemas de progressão. Testes de navegador específicos, FPS e áudio não foram medidos independentemente nesta revisão; registrar regressões no ciclo de refinamento.

## 6. Horizontes de expansão

- 0.8: primeiro produtor independente e rede comercial pequena; primeiro projeto de mutirão no centro social; depois ampliar perfis e reciprocidade. Depende de transações e simulação agregada.
- 0.9: escola como arco de memória, acervo com perspectivas, saberes e motor de eventos; decidir calendário de 84 dias após protótipo e migração. Introduzir eventos locais em recortes.
- 0.10: memória e marcos narrativos locais, catálogo de consequências e persistência.
- 0.11: provedor generativo opcional, gateway seguro, limites e fallback; uma requisição por marco quando possível.
- 0.12: Ermida com agropecuária, duas rotas e núcleo central; primeiro festival regional em recorte (Santo Antônio), mobilidade gradual; leilão depende de economia e inventário, parque depende de motor de eventos. Campeonato e ferrovia podem vir em ciclos próprios.
- 1.0: consolidar narrativa, balanceamento, acessibilidade, testes, desempenho, arte e documentação. Não exige implementar todas as ideias do horizonte.

## 7. Registro de decisões e riscos

| Assunto | Diretriz atual | Pendência |
| --- | --- | --- |
| Cartografia | Fidelidade territorial, liberdade lúdica; sem KML privado no Git | Croqui autoral, atribuição/licença, ficcionalização |
| Agropecuária | Manter em Ermida | Catálogo, encomendas e preços |
| Mundo | Arquitetura híbrida | Escala, chunks, métricas e ferramentas |
| Calendário | Manter 28 dias no baseline | Protótipo 84 dias, balanceamento/migração |
| Comunidade | Mutirão e NPCs com agência | Regras e primeira entrega vertical |
| Transporte | Caminhada primeiro | Prioridade e custo dos demais meios |
| Memórias | Relatos e perspectivas | Arcos, verificação histórica e cuidado com pessoas reais |

Riscos: escopo excessivo, mapa vazio, tempo de deslocamento, performance, regressão de save, dados/nomes privados, duplicação de regras. Mitigar com recortes verticais, testes, conteúdo orientado a dados, feedback do autor, e revisão antes de cada expansão.

## 8. Gate permanente de entrega

Revisar escopo e dependências; executar npm test em Node e registrar resultado real; validar em navegador, foco, teclado/toque, performance e save; atualizar documentação, versão e cache quando houver release de código; PR revisada antes de merge. Mudanças só de documentação não incrementam versão nem esquema do save. Explicitar testes não executados. Revisar documentos vivos quando uma hipótese for confirmada, alterada ou descartada.

Ver [GDD](GAME_DESIGN.md), [World Design](WORLD_DESIGN.md), [Systems Design](SYSTEMS_DESIGN.md) e [Desenvolvimento](DESENVOLVIMENTO.md).

### 0.7.1 — Da porteira para dentro

Revisão de layout após aceite da v0.7.0: propriedade inicial em mapa próprio, porteira e limites físicos, faixa pública junto à escola/Choro desocupada, guia local e migração v9. A v0.8 deverá aproveitar o contrato de acesso e evoluir o estado por propriedade, em vez de duplicar a lógica da fazenda. [Critérios](PROPRIEDADES.md). PR de revisão antes de merge; playtest real ainda necessário.

### 0.7.2 — Acesso nordeste

Correção de playtest da 0.7.1: porteira a leste na metade norte, acesso comunitário alinhado à estrada secundária, sem ramal antigo; perímetro reutilizável nos quatro lados. Preserve cultivos, instalações, saves e geografia restante. Conferir aparência e circulação antes da v0.8.

### v0.8 Alpha 1 — Rede produtiva inicial

Primeiro recorte de Entre vizinhos: horta norte e fazenda leiteira sul, portais, visitas, estoque/caixa independentes, colheita sazonal, insumos entre produtores, processamento de leite, demanda regional agregada e comércio direto. Save v10, backup e transações validadas. Próximos recortes: ampliar perfis e relações, integrar rotinas multiárea e reciprocidade, primeiro mutirão no Centro Social com contribuição autônoma. Beta de equilíbrio e experiência antes de publicar 0.8.0. [Contrato](PRODUTORES.md).


### v0.8 Alpha 2 — rede ampliada

Horta leste e leiteira norte visitáveis, segunda cadeia de abastecimento e processamento em etapas. Perfis parametrizam implantação territorial; registro produtivo agrega descritores de mapas. Save v11 com migração validada do v10, sem retroatividade. Validar em navegador e CI antes de merge.

### Consolidação arquitetônica proposta após v0.8.0

Preservar HTML, CSS, JavaScript modular, Canvas 2D e hospedagem estática. Não adotar engine externa, WebGL ou WebAssembly sem evidência de necessidade.

- 0.8.1 — Raízes do mundo: separar conteúdo e motor, generalizar comunidades, propriedades e personagens; validar com comunidade sintética.
- 0.8.2 — Fundamentos técnicos: tipagem gradual via JSDoc/verificação estática, contratos, validação de conteúdo, persistência e testes. Avaliar TypeScript incremental sem exigir build para jogar até decisão fundamentada.
- 0.8.3 — Um mundo vivo: simulação regional e rotinas multiárea, testes sintéticos e medições reais.
- 0.9.0 — Saberes e memórias: motor narrativo orientado a dados, condições, escolhas e consequências, oralidade e projetos coletivos.
- 0.10.0 — Marcas do caminho: memória comportamental, episódica e relacional, marcos narrativos e consequências locais.
- 0.11.0 — Entre escolhas e consequências: provedor de IA opcional, validação e persistência de efeitos, orçamento e fallback.
- 0.12.0 — Além dos Lopes: expansão física para Ermida após os gates, validação multicomunidades.

A ordem é proposta, revisável conforme dependências e playtests. Antes de declarar o projeto open source, decidir licença explícita, contribuições e política de recursos de terceiros com o autor. O objetivo é que adicionar comunidade seja predominantemente trabalho de conteúdo e design, sem reimplementar sistemas.


### v0.8 Alpha 3 — Prosa e partilha

Representantes dos quatro produtores, encontros agregados por horário nas propriedades e núcleo dos Lopes, vínculo, partilha voluntária, excedentes limitados e ajuda semanal autônoma entre produtores. Save v12 com backup e leitores históricos; contrato de [reciprocidade](RECIPROCIDADE.md). Caminhada física intermapas e generalização integral da comunidade ficam para consolidação. Próximo recorte: primeiro mutirão coletivo do Centro Social, seguido de beta de equilíbrio e experiência.


### v0.8 Alpha 4 — De muitas mãos

Primeiro mutirão do Centro Social: etapas e metas orientadas a dados, contribuições materiais/financeiras/trabalho, autonomia diária comunitária, registro individual e fachada com estados de conservação. Save v13 com migrações e backup. O interior e usos narrativos futuros não fazem parte deste recorte. [Mutirões](MUTIROES.md). Próximo: Beta de integração, equilíbrio, UX, estabilidade e revisão de desempenho; release final somente após aceite.


### v0.8 Beta 1 — integração e refinamento

Guia e mural integrados, explicações de disponibilidade e progresso, limites de transações e incrementos numéricos, testes de ciclo completo e quatro anos de simulação. Save v13 mantido. Não alterar preços sem evidência de desequilíbrio; verificar fluxo com e sem jogador. [Checklist de aceite](BETA_08.md). Release final depende de CI e playtest pelo autor.


### v0.8.0 — Entre vizinhos: promoção de release

Beta 1 mergeada e CI na main aprovado. A promoção mantém o save v13, mapas e mecânicas, atualiza a identidade da release e registra teste de abertura do save atual sem migração. Publicação após revisão e merge; o aceite técnico automatizado não comprova FPS ou experiência real. [Registro](RELEASE_08.md).

Próximo recorte aprovado no planejamento: v0.8.1 — Raízes do mundo. Inventariar dependências territoriais implícitas, extrair registro de comunidades e conteúdo residente, definir contratos e validar uma segunda comunidade sintética sem duplicar o motor. Preservar save e geografia sempre que possível; separar essa refatoração da release 0.8.0.

## Diretriz: profundidade antes da expansão

Lopes é a comunidade de referência. Amadurecer infraestrutura comum antes de abrir Ermida; uma comunidade sintética valida contratos sem virar conteúdo jogável. Não exigir acabamento de todos os conteúdos nem disponibilidade de IA para expandir. O gate é motor narrativo local funcional, save seguro, regras de consequência determinísticas, integração generativa opcional validada ou desativável, testes de isolamento e medição real. Ver [Narrative Design](NARRATIVE_DESIGN.md) e [Comunidades](COMUNIDADES.md).

### 0.8.1 — primeiro recorte

Registro estático, identidade territorial explícita, conteúdo residente extraído, compatibilidade com a API de domínio e save v13. A segunda comunidade testa estrutura e isolamento do registro; rotinas, economia, natureza e diálogos verdadeiramente multiárea ainda dependem dos próximos ciclos. Não há nova região jogável nem chamadas de IA.

### 0.8.2 — registro semântico

Primeiro contrato de fatos narrativos com JSDoc, validação de esquema e referências, log local limitado e persistência opcional no v13. Captura escolhas significativas, encomendas, partilha e mutirão após confirmação pelo domínio; não pontua comportamento nem chama IA. Ver [Eventos semânticos](EVENTOS_SEMANTICOS.md). A verificação estática ampla e validação de todos os catálogos continuam incrementais; não introduzir compilador ou dependência sem decisão. Próximo recorte: 0.8.3, generalizar rotinas e simulação multiárea sem ampliar território jogável prematuramente.

### 0.8.3 — simulação regional

Relógio único, agendas por centro, rotas locais reutilizadas, atualização agregada de centros distantes em mudanças de turno e agenda especial, validação de colisões e referências. Segunda comunidade sintética com população própria e cenário de 17 centros; ajuda autônoma de produtores ganha evento factual comunitário. Save v13 dos Lopes sem migração. Ver [Simulação regional](SIMULACAO_REGIONAL.md). Próximo: 0.9.0 Saberes e memórias, motor narrativo orientado a dados; não abrir Ermida antes dos gates da expansão. Playtest e medição real continuam necessários; não confundir teste sintético com FPS de navegador.

## Frentes paralelas — a partir da v0.9.0

A v0.8.3 está mergeada na main. A v0.9.0 continua sendo a próxima expansão, sem antecipar IA ou a abertura física de Ermida. O trabalho criativo não precisa esperar pela conclusão da engenharia. A organização das frentes e os critérios de integração estão em [Organização do projeto](ORGANIZACAO_PROJETO.md); o [Guia de sessões](GUIA_SESSOES.md) permite iniciar trabalhos independentes.

| Frente | Agora / v0.9.x | v0.10.x–v0.11.x | v0.12.x em diante |
| --- | --- | --- | --- |
| Engenharia | Motor narrativo local em recortes, contratos e testes | Memória, consequências, IA opcional com fallback | Reutilização da infraestrutura e expansão |
| Game Design | Regras de diálogo, aprendizagem, eventos e progressão comunitária | Marcos, equilíbrio e consequências | Adaptação regional e integração |
| Pesquisa e narrativa | História oral, cânone inicial, personagens e arcos dos Lopes | Desenvolvimento dos arcos e revisão do contexto generativo | Pesquisa e narrativas de outras comunidades |
| Direção artística | Pesquisa visual, guia de estilo, escala e pequeno protótipo | Produção modular conforme contratos estabilizados | Ampliação da biblioteca e polimento |
| Experiência e qualidade | Playtests, legibilidade, acessibilidade, áudio e baseline de desempenho | Testes de persistência, equilíbrio, segurança e latência | Regressões regionais e consolidação |
| Coordenação | Ordenar dependências, registrar decisões e integrar PRs | Avaliar gates e evitar duplicação | Autorizar expansão conforme maturidade |

A sequência das alphas da v0.9.0 será definida na sua especificação técnica, não nesta PR documental. O primeiro recorte de engenharia pode usar exemplos ficcionais provisórios para validar contratos; não exige a Bíblia Narrativa completa. A produção artística em massa depende de um guia e uma amostra jogável aprovados, não da finalização de todas as mecânicas. Melhorias de legibilidade, UX e correções de arte podem entrar antes. A expansão física continua condicionada ao gate de profundidade antes da expansão. As colunas representam horizontes revisáveis, não prazos.

A frente artística mantém experimentos isolados dos releases de gameplay: Lab 01–02.2E integrados; direção artística E aceita pelo autor para expansão controlada. Lab 02.3A (cartografia artística e residência regional) mergeado (#50). Próximos gates: [02.3B.1 igreja, adro e cruzeiro](LAB_023B1_IGREJA.md) (cena-mestra v2 aprovada; integração navegável #53, correção de piso #54 mergeada, R2 de proporção, contorno e mureta em validação, três fontes regionais reais); 02.3B.2 quadra comunitária; 02.3C Centro Social; 02.3D integração e campo; 02.3E comunidade viva. Playtest completo e benchmark preparado no equipamento do autor continuam pendentes. 64 px/tile é referência de arte, não resolução padrão definitiva. Critérios e medições em [Direção artística](ART_DIRECTION.md); expansão de assets condicionada ao aceite visual e ao playtest em movimento.
