# 🌾 Fazenda Deriva — Pelos caminhos dos Lopes

Um pequeno RPG de fazendinha inspirado no interior de Minas Gerais, criado para brincar de programar e cultivar um mundo próprio.

**Versão 0.8.3 — Um mundo vivo.** HTML, CSS e JavaScript puro, sem dependências, backend ou build. Arte pixelada original desenhada em Canvas.

## Visão e pré-produção

Fazenda Deriva — *Entre terras, caminhos e memórias* (subtítulo de trabalho). A primeira expansão territorial passa a ser o mapa principal na v0.7.0. O modo legado conserva a geografia e o save v7 da 0.6.3.

- [Game Design Document](docs/GAME_DESIGN.md) — identidade, pilares, narrativa e diferenciais.
- [World Design](docs/WORLD_DESIGN.md) — Lopes, Ermida, Divinópolis e arquitetura territorial.
- [Systems Design](docs/SYSTEMS_DESIGN.md) — economia, comunidade, eventos, natureza, mobilidade e integração.
- [Simulação regional](docs/SIMULACAO_REGIONAL.md) — relógio único, rotinas locais e distantes.
- [Eventos semânticos](docs/EVENTOS_SEMANTICOS.md) — contrato factual, validação e persistência.
- [Narrativa e memória](docs/NARRATIVE_DESIGN.md) — marcos, consequências e IA opcional.
- [Roadmap](docs/ROADMAP.md) — prioridades, dependências e critérios de aceitação.
- [Desenvolvimento](docs/DESENVOLVIMENTO.md) — política de releases, arquitetura e qualidade.
- [Organização do projeto](docs/ORGANIZACAO_PROJETO.md) — frentes paralelas, responsabilidades, decisões e integração.
- [Guia de sessões](docs/GUIA_SESSOES.md) — ponto de entrada para novas conversas e protocolo de passagem de contexto.

Os documentos de pré-produção são vivos: propostas não equivalem a funcionalidades implementadas. A cartografia privada não integra o repositório.

## Prévia territorial dos Lopes

Explore o [blockout 04](preview/lopes.html) servido pelo mesmo servidor HTTP do jogo. É um estudo cartográfico isolado, sem save, preservado como histórico de autoria. Consulte o [croqui](docs/lopes-blockout.svg), a [prancha arquitetônica](docs/lopes-arquitetura.svg) e o [plano de validação](docs/LOPES_BLOCKOUT.md).

## O que mudou na 0.8.3 — Um mundo vivo

Relógio regional compartilhado, movimento local com rotas e atualização agregada em centros não observados. Populações por área, validação de agendas, colisões e minimapa; comunidade sintética com rotinas reais e teste de 17 centros. Ajuda autônoma entre produtores agora gera evento semântico comunitário. Save dos Lopes v13 preservado; nenhuma região jogável nova nem IA. [Contrato](docs/SIMULACAO_REGIONAL.md).

## O que mudou na 0.8.2 — Fundamentos técnicos

Primeiro registro semântico local de escolhas significativas, compromissos e entregas de encomendas, partilhas, contribuições e conclusão de etapas de mutirão. Eventos tipados por JSDoc, referências validadas e janela limitada a 128 registros. Extensão opcional e versionada do save v13, sem reconstrução retroativa. Nenhuma IA externa, pontuação comportamental ou consequência nova. [Contrato](docs/EVENTOS_SEMANTICOS.md).

## O que mudou na 0.8.1 — Raízes do mundo

Registro explícito de comunidades, mapas, moradores e produtores; conteúdo dos moradores separado do domínio; seleção do núcleo principal pela propriedade inicial. Comunidade sintética em testes verifica coexistência estrutural, não simulação social multicomunidades. Save v13, geografia, preços e regras preservados. Nenhuma API externa. [Contrato](docs/COMUNIDADES.md).

## O que mudou na 0.8.0 — Entre vizinhos

A versão reúne as quatro alphas e o refinamento da Beta: quatro propriedades de produtores independentes, oito moradores/representantes com rotinas, comércio e cadeias de produção, partilha voluntária, ajuda autônoma entre vizinhos e primeiro mutirão do Centro Social. O diário e o guia territorial acompanham a vida comunitária. Save v13 permanece compatível com a Beta; os leitores v7–v12 e a chave histórica são mantidos.

Esta PR promove a versão no código, sem alterar regras, preços, geografia ou esquema. Publicação após revisão e merge. CI da Beta na main aprovado; playtest em navegador, FPS, áudio, acessibilidade e balanço real não foram verificados independentemente. Ver [registro de lançamento](docs/RELEASE_08.md).

Próximo ciclo: v0.8.1 — Raízes do mundo, separação progressiva de motor e conteúdo.

## O que mudou na 0.8 Beta 1 (histórico)

Integração das quatro alphas, sem mudança territorial, novos sistemas ou migração de esquema: save v13 permanece. Limites de compra e transação respeitam saldo e capacidade numérica; coleta, receitas, presentes e encomendas não consomem recursos se o resultado não puder ser armazenado. O Guia dos Lopes inclui o mural; o painel de mutirão informa saldo, materiais, metas atendidas e espera pela virada do dia. Conversas indicam quando um excedente pode ser compartilhado; negociação permanece no balcão. Testes de integração, preços, simulação de quatro anos ficcionais e continuidade de save. [Checklist Beta](docs/BETA_08.md). Playtest e medições reais continuam necessários antes do release.

## O que mudou na 0.8 Alpha 4 (histórico)

O primeiro mutirão coletivo recupera o Centro Social dos Lopes. Aproxime-se da fachada pelo acesso ao sul e use E, ou clique junto ao mural (68,37 no mapa ficcional). Acompanhe as duas etapas, ajude com madeira, pedra, R$5 ou trabalho (10% de energia), e veja a participação dos moradores. A comunidade contribui diariamente sem depender do jogador; a fachada passa de fechada a em reparo e restaurada, sem alterar a geografia. O diário acompanha o progresso. Save v13 com backup :before-0.8-alpha4 e leitores históricos. [Contrato de mutirões](docs/MUTIROES.md). O interior e novos usos narrativos ficam para ciclos posteriores; próximo recorte Beta de equilíbrio e experiência.

## O que mudou na 0.8 Alpha 3 (histórico)

Conheça Lúcia, Bento, Célia e Vicente, representantes ficcionais dos quatro produtores. Pela manhã e noite estão na propriedade; em tardes alternadas encontram-se no núcleo dos Lopes. Proseie, compartilhe um produto que caiba no estoque ou aceite um excedente quando houver vínculo e disponibilidade. Hortas podem doar capim às leiteiras no fim do ciclo semanal, mesmo sem participação do jogador. Diário e minimapa mostram encontros e ajuda. Save v12 preserva os estados anteriores, com backup :before-0.8-alpha3. Deslocamento entre mapas é agregado por horário, não caminhada contínua; comércio no balcão permanece disponível. [Reciprocidade](docs/RECIPROCIDADE.md).

## O que mudou na 0.8 Alpha 2 (histórico)

Quatro propriedades produtivas visitáveis: às duas iniciais somam-se a Horta leste (milho e capim) e a Fazenda leiteira norte (leite e queijo). A nova cadeia compra insumos entre vizinhos e transforma leite em queijo, mesmo quando o jogador está longe. Os mapas reutilizam descritores de implantação, cercas e portais; a rede agrega perfis registrados nos mapas, e o processamento aceita etapas sequenciais. Save v11 preserva o estado dos dois produtores antigos e inicia os novos no dia atual, com backup :before-0.8-alpha2. [Economia dos vizinhos](docs/PRODUTORES.md). Alpha: rotinas multiárea, reciprocidade não monetária e mutirão ainda pendentes.

## O que mudou na 0.8 Alpha 1 (histórico)

Visite a Horta norte e a Fazenda leiteira sul pelas entradas correspondentes nos Lopes. Ambas possuem mapa próprio, balcão de comércio, caixa e estoque. A horta colhe tomate e capim; a fazenda compra capim da horta e produz leite. A cada manhã os produtores vendem pequenas quantidades a uma demanda regional agregada, independentemente de visitas. Use E ou clique no balcão para negociar; consulte o Diário de atividades para acompanhar a rede. O save v10 migra o v9 com backup; as versões anteriores também são aceitas. [Economia dos vizinhos](docs/PRODUTORES.md). Alpha, não lançamento final; mutirão e outros produtores ficam para os próximos recortes.

## O que mudou na 0.7.2

A porteira fica na lateral leste da Fazenda Deriva, próxima ao norte. Nos Lopes, o acesso abre para oeste no final da via secundária, com caminho de chegada, cercas alinhadas e vão livre. A saída antiga ao sul foi fechada. Cultivos, instalações e save v9 permanecem; posições antigas agora bloqueadas são adaptadas após validação e backup. [Detalhes](docs/PROPRIEDADES.md).

## O que mudou na 0.7.1 (histórico)

A Fazenda Deriva possui um mapa próprio de 48×40 tiles, cercado, com porteira ao sul. Os Lopes continuam com 112×88 tiles, cruzamento, caminhos, pontes, vizinhos e natureza; as instalações e os canteiros da propriedade não ocupam mais a faixa próxima à estrada da escola/Choro. Use E diante da porteira ou clique nela para mudar de mapa. O guia orienta dentro da área ativa. A casa, a venda e a igreja mantêm seus interiores.

O save v9 preserva a chave histórica dos Lopes e remapeia os 40 canteiros e os 11 objetos. Backups v8/v7 também são aceitos; a versão anterior é protegida antes da atualização automática. As áreas livres não possuem ainda mecânicas de pomar ou expansão. [Detalhes da arquitetura e da migração](docs/PROPRIEDADES.md).

## O que mudou na 0.7.0

Abra [Jogar nos Lopes](index.html) pelo servidor HTTP; o território contínuo de 112×88 tiles é o padrão, com 27 POIs, 16 construções, 40 tiles cultiváveis, casa, galinheiro, curral, cozinha, venda e igreja. O save v8 conserva a chave das alphas/beta e tem prioridade sobre v7. Na primeira abertura sem v8, um v7 válido é convertido por cópia; o original permanece intacto. [Modo legado](index.html?territory=legacy) usa o mapa e save v7 antigos, com a interface compartilhada atual (não é um snapshot exato da versão 0.6.3).

Os quatro moradores têm rotinas no território, amizades, presentes, encomendas e memórias; a feira abre a cada sete dias e São João acontece no dia 21 do ciclo ficcional. A exploração natural oferece 12 pontos: galhos, pedras, frutos, pesca e observação. Use Mãos e consulte o caderno de campo no diário. Use o Guia dos Lopes para caminhar até os lugares sem disparar ações, ajuste o ritmo em Configurações e acompanhe a disponibilidade dos recursos no minimapa. O som ambiente é opcional. Saves alpha 1/1.1/2 v8 são atualizados com backup, sem perder a posição do jogador; alpha 3 e beta v8 continuam diretamente compatíveis. Saves inválidos não são sobrescritos automaticamente. Consulte [Integração dos Lopes](docs/LOPES_INTEGRACAO.md) para escopo, correspondência de parcelas e limites.

## Como jogar

Clone o repositório e inicie um servidor HTTP estático na raiz (módulos JavaScript não são compatíveis com abertura direta via file://):

```sh
python -m http.server 8000
```

Abra http://localhost:8000 no navegador. Também é possível hospedar o jogo no GitHub Pages.

- WASD ou setas: mover e orientar o personagem.
- 1: enxada; 2: sementes; 3: regador; 4: machado; 5: picareta; 6: mãos.
- E ou Espaço: interagir com o quadrado destacado à frente do personagem. F: tela cheia; M: visão geral.
- No celular, use os botões de direção e Agir. Clique/toque no mapa para caminhar ou interagir; use a ferramenta correta. Cancele pelo botão ou por movimento manual.
- Casa: diante da porta, olhe para cima e interaja para entrar. Use a cama para dormir e a saída ao sul para retornar ao sítio.
- Venda do Seu Zé: no núcleo comunitário, entre pela porta e interaja com o balcão para comprar e vender.
- Selecione sementes na mochila. Prepare novos espaços com a enxada, plante, regue diariamente e colha com as mãos. A colheita é armazenada na despensa para venda, processamento, presentes ou encomendas.
- Árvores e pedras bloqueiam a passagem; remova com a ferramenta apropriada.

## O que mudou na 0.6.3

- Registro de mapas com IDs, dimensões, camadas de terreno, geometria de colisões, spawns, entidades e portais validados. Conteúdo legado separado em world-content.js. Fazenda/vila 20×19, interiores 16×15 (mesmas posições jogáveis).
- Renderização por chunks de 16×16 tiles sob demanda, cache LRU de até 48 superfícies estáticas; visão geral distante usa uma imagem panorâmica simplificada e limitada ao viewport. Minimap e navegação consultam as dimensões da região ativa.
- Testes de equivalência da malha antiga, portais recíprocos, save v7 e mapa sintético 256×192, incluindo renderer com Canvas simulado. Sem mudança de calendário, economia, NPCs ou geografia jogável.
- Documentação técnica: [motor territorial](docs/MOTOR_TERRITORIAL.md). Save v7 permanece válido sem migração; geometria dos canteiros e coordenadas acessíveis não foram alteradas. A futura migração de Lopes exigirá plano próprio e testes.
- Limites: não há streaming de arquivos/chunks externos nem simulação regional agregada ainda. Visão geral distante e minimapa são amostrados. Desempenho real de rasterização e dispositivos móveis depende de teste em navegador.

## O que mudou na 0.6.2

- Inventário visual com slots, ícones e quantidades, seleção de sementes; barra de ferramentas existente preservada. Diário reúne encomendas, eventos e memórias sem duplicar estado.
- Clique/toque para andar ou interagir; busca de caminhos reutilizada pelos moradores; não troca ferramenta automaticamente. Alvo revalidado ao chegar; caminhada interrompida por controles manuais, menus, troca de área, aba oculta ou obstáculo. Minimapa por terreno/colisão e marcadores de jogador, moradores e saídas.
- Configurações de áudio, texto instantâneo e câmera persistentes; backup JSON e importação explícita validada no esquema v7. Backup anterior à importação pode ser exportado. Save v7 e migrações automáticas anteriores preservados.
- Novos módulos navigation.js, overview.js e persistence.js; cache busting 0.6.2. Sem alterações de território, calendário ou economia.

## O que mudou na 0.6.1

- Relógio começa às 06:00; 10 minutos de jogo a cada 5 segundos com aba visível e sem menus. Para às 23:50; não há desmaio, perda de energia ou avanço automático do dia. Dormir reinicia às 06:00. Iluminação gradual ao amanhecer, entardecer e noite; interiores iluminados.
- Moradores têm três destinos (manhã, tarde e noite), caminham em passos com busca de caminhos e evitam paredes, outros moradores, jogador e entradas. Permanecem na vila, sem horários de fechamento da venda.
- Conversas em grafo com escolhas, respostas, despedidas e digitação opcional. Escolhas não concedem pontos adicionais; amizade diária, presentes, encomendas e memórias seguem as regras anteriores.
- Interiores com janelas, tapetes e detalhes de móveis; decoração não altera a colisão. Novos módulos clock.js, dialogue.js e production.js (catálogo, economia, animais e receitas); farm.js continua responsável por agricultura, mapa e composição do domínio.
- Save v7 migra v6 e anteriores, preservando progresso, memórias e posição, inicializa horário às 06:00 e rotinas. Cache busting 0.6.1.

## O que mudou na 0.6.0

- Três interiores exploráveis: casa do sítio, Venda do Seu Zé e igreja. Olhe para cima e interaja com a porta; saia na borda sul do cômodo. Dormir agora acontece na cama da casa e o comércio no balcão da venda. Cozinha, curral e galinheiro continuam com os menus existentes.
- Caderno de sete memórias colecionáveis: carta da casa, caderno da comunidade, quatro histórias de moradores e São João. As histórias de amizade são liberadas com 3 pontos. Os textos são ficcionais, inspirados no cotidiano rural mineiro.
- Presentes: um produto comercializável por morador por dia; +2 amizade se preferido, +1 nos demais casos. A entrega consome uma unidade da despensa.
- São João no dia 21 de cada ano fictício (durante a seca), com decoração da praça. Interaja com a fonte e compartilhe um milho ou uma broa; uma contribuição por ano concede +1 amizade a todos e registra uma memória. A feira semanal continua disponível.
- story.js concentra descritores de interiores, memórias, presentes e festival. Portais, câmera, interface e efeitos existentes são reutilizados. Save v6 preserva o estado v5 e acrescenta dados narrativos; chaves antigas não são apagadas. Cache busting 0.6.0.

## O que mudou na 0.5.2

- Sprites originais em pixel art, com roupas, cabelo, tons de pele e acessórios próprios para o jogador e moradores; retratos derivados do mesmo desenho.
- Animações de enxada, sementes, regador, machado, picareta e colheita, com partículas. Só ocorrem após ações de trabalho bem-sucedidas; não alteram a lógica nem o save.
- Chuva animada, detalhes de fonte e borboletas, transição por fade ao chegar ao outro mapa. Camada estática preservada; quadros ociosos limitados a aproximadamente 15 FPS. A renderização é interrompida quando a página fica oculta; respeita a preferência de movimento reduzido na inicialização.
- Sons procedurais de passos, ferramentas, colheita, conversa, confirmação, transição e descanso, além de ambiência de chuva. Áudio começa desligado por padrão; use Som na barra. Preferência separada do save, sem arquivos externos, com Web Audio e ativação por gesto.
- Módulos sprites.js, effects.js e audio.js; cache busting 0.5.2 em todas as importações. Save v5 permanece compatível.
- [Estratégia de evolução e arquitetura](docs/DESENVOLVIMENTO.md): ciclos de expansão e refinamento, princípios reutilizáveis e checklist de entrega.

## O que mudou na 0.5.1

- Câmera com viewport de 384 × 264 pixels lógicos, acompanha a interpolação do personagem e respeita as bordas; M alterna entre seguir e visão geral. F alterna tela cheia (ou modo imersivo quando a API não está disponível). O botão de tela cheia e o de visão geral também funcionam por toque. O layout permanece rolável em telas pequenas.
- Teclado e botões direcionais de toque usam o mesmo ciclo de movimento contínuo; E ou Espaço interagem. Soltar, perder foco ou abrir diálogo encerra o movimento. As setas do mapa também podem ser acionadas com E.
- Descritor de interação compartilhado por HUD, destaque e regras; balões contextuais e marcadores de conversa/encomenda. Diálogos do NPC em formato de balão e painel inferior.
- Compra e venda por quantidade, cálculo de total e botão Máx.; regras validam transações integralmente, sem execução parcial. A feira e a venda compartilham o mesmo componente de transação. Tônico permanece unitário.
- Modais nativos reutilizáveis, foco devolvido ao fechar, ESC, cabeçalho e feedback fixos. Componentes reutilizados entre lojas e feira, com preservação de foco/rolagem nas listas de comércio.
- A renderização do mundo foi separada em renderer.js, com buffer da camada estática; câmera em camera.js, controles em controls.js, componentes em ui.js. Regras continuam em farm.js. O módulo principal orquestra o estado. Sem frameworks.
- Cache busting 0.5.1 em todas as importações e folhas de estilo. Save v5 mantido sem migração de esquema, pois não houve mudança na estrutura persistida.

## O que mudou na 0.5

- Dois mapas de 20 × 19: sítio e Vila Deriva (praça, igreja, casario, fonte, venda e feira). Caminhe para a direita na saída leste do sítio (19,4); na vila, atravesse a saída oeste (0,8) para voltar. Viajar não consome energia nem avança o dia.
- A Venda do Seu Zé foi transferida para a vila (porta em 15,4, olhando para cima). A antiga loja na fazenda foi removida. Toda colheita agora fica na despensa; venda na vila, na feira ou entregue encomendas. A venda não tem horário de fechamento.
- Quatro moradores com diálogos rotativos e amizade: Seu Zé, Dona Ana, Chico e Rosa. Interaja de um quadrado adjacente. Primeira conversa do dia concede +1 amizade; entrega concede +2.
- Encomendas recorrentes por morador: 2 milho por R$ 32, 2 ovos por R$ 24, 1 café por R$ 50 e 1 queijo por R$ 65. Aceite e entregue em qualquer dia; uma conclusão por semana, sem prazo de expiração.
- Feira nos dias 7, 14, 21 e 28 do ano; interaja olhando para as bancas ao sul da praça. Vende produtos da despensa com 25% de acréscimo (arredondado para cima).
- Save v5 migra v4/v3/v2/v1 na mesma origem, preservando recursos, animais, produção e posição anterior na fazenda. CSS, módulo principal e importação do núcleo recebem versão na URL; atualizar os três sufixos em cada release.
- Personagens têm posições fixas nesta versão; não há interiores exploráveis, horários ou eventos de amizade ainda.

## O que mudou na 0.4

- Mapa de 20 × 19; galinheiro, cozinha e curral ao sul. As portas ficam na linha 17 (coordenadas iniciadas em zero), colunas 4, 10 e 16, respectivamente. Olhe para cima e use Espaço.
- Galinhas (R$ 35, até 6) e vacas (R$ 120, até 3), compradas nas respectivas instalações. Alimente (2% de energia) e cuide (3%) de cada animal diariamente. Ao dormir, cada animal alimentado e cuidado produz um ovo ou leite. Sem cuidado, não produz; não morre. Até 3 produtos podem aguardar coleta por animal. Coletar custa 2% de energia.
- Compre ração (R$ 3), capim (R$ 5) e açúcar (R$ 6) na Venda. Galinhas também aceitam milho colhido. Ovos vendem por R$ 8 e leite por R$ 16.
- Na v0.4, havia a opção de guardar colheitas; a v0.5 guarda automaticamente. Venda produtos individualmente na Venda do Seu Zé.
- Na cozinha, prepare fubá (2 milho, 5% energia, R$ 30), queijo minas (2 leite, 8%, R$ 48), doce de leite (2 leite + 1 açúcar, 8%, R$ 60) e broa de fubá (1 fubá + 1 ovo + 1 leite, 10%, R$ 62). Receitas instantâneas e preços de jogo, não receitas reais.
- Save v4: migração dos saves v3, v2 ou v1 da mesma origem, sem apagar os antigos. Mantém o progresso e acrescenta despensa e animais vazios.

## O que mudou na 0.3

- Calendário rural ficcional: cada ano tem 28 dias, divididos em 14 dias de chuvas e 14 dias de seca. Não é uma simulação agronômica real.
- Sol, céu nublado, chuva e temporal, com previsão de amanhã. O clima é determinístico por dia, não muda ao recarregar e varia de acordo com a estação.
- Chuva e temporal regam automaticamente as culturas, inclusive mudas plantadas no dia; elas crescem ao dormir. Na seca com sol, a rega manual custa 7% de energia em vez de 5%. Culturas não regadas ficam paradas, mas não morrem de seca.
- Paleta e terreno mudam com a estação, e o mapa exibe efeitos de chuva e luminosidade.
- Muda de café: R$ 30, primeira colheita após 5 dias regados, venda por R$ 38 e novas colheitas a cada 3 dias regados sem comprar outra muda. Cafeeiros já colhidos resistem à praga; use o machado para remover um pé.
- O save usa a chave fazendaDeriva:v3 e migra o save da v0.2 (ou v0.1 se não houver v0.2), sem apagar os antigos. Mantém posição, inventário, recursos, dia, plantações e dinheiro da v0.2.

## O que mudou na 0.2

Mapa de 20 × 14, casa com telhas de barro, venda rural, caminhos, árvores inspiradas em jabuticabeiras, pedras, hortas expansíveis e personagem de chapéu. Sprites desenhados programaticamente, movimentação animada, colisões, ferramentas e recursos. Novas culturas: feijão e mandioca; milho, tomate e abóbora continuam disponíveis. Pragas: 12% de chance por noite com mudas imaturas, até uma perda por evento.

Na v0.2, o save tinha chave própria no localStorage. Quando não houver save v2, o jogo tenta migrar o dia, dinheiro, energia, sementes e as 18 posições de plantio da versão anterior; a posição é redefinida na nova fazenda. O save antigo não é apagado. O progresso só é compartilhado entre versões servidas na mesma origem do navegador.

## Estrutura

- index.html: interface e controles.
- css/styles.css: identidade visual e layout responsivo.
- js/farm.js: regras puras do jogo, mapa, economia, migração e validação.
- js/fazenda-deriva.js: orquestração, interface e persistência.
- js/renderer.js: renderização e camada estática em Canvas.
- js/camera.js: projeção e interpolação puras.
- js/controls.js: entradas de teclado/toque.
- js/ui.js: componentes de comércio, diálogos e tela cheia.
- js/sprites.js: desenho e configuração visual de personagens/retratos.
- js/effects.js: descritores e cálculo puro de efeitos.
- js/audio.js: síntese, ambiência e controle de áudio.
- docs/DESENVOLVIMENTO.md: política de releases e arquitetura.
- tests/farm.test.js: testes unitários do núcleo.

## Testes

Node.js 18+ (sem instalar pacotes):

```sh
npm test
```

## Próximas ideias

Refinar interiores, diálogo, eventos e acessibilidade na série 0.6.x; futuras expansões a definir.
