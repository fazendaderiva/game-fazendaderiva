# Systems Design — Sistemas interligados

Revisão 0.1 — 01/12/2026. Propostas de design e contratos de evolução, não funcionalidades implementadas.

## 1. Baseline e regras de integração

v0.6.1 já oferece plantio, clima, estações, café, animais, processamento, comércio, feira, encomendas, presentes, amizade, memórias, São João, interiores, relógio e rotinas locais, diálogos em grafo. O ano atual tem 28 dias; relógio 06:00–23:50 com avanço de 10 minutos a cada 5 segundos, pausa em menus/aba oculta e dia seguinte por descanso. Save v7, independente da versão do jogo.

A fonte da verdade é o domínio. UI, áudio, animação e mapas consultam regras compartilhadas. Ações retornam resultados explícitos; falhas não consomem recursos. Entidades referenciadas por IDs estáveis. Simulação distante usa eventos agregados; visual só representa estado. Testes determinísticos com sementes/relógio controláveis; não incluir estado visual no save.

## 2. Economia territorial e reciprocidade

Lopes: venda local oferece insumos essenciais, alimentos e compra de produção; encomendas regionais permitem acesso a itens ausentes enquanto Ermida não é explorável. Ermida: agropecuária e comércio especializado. Divinópolis: oportunidades de maior escala, serviços, exposição e formação.

Primeira entrega futura: catálogo por estabelecimento e encomenda simples com custo, prazo, estoque e estado de entrega. Preços são balanceados por utilidade, conveniência e logística, sem presumir os valores reais de lojas. Nenhuma necessidade básica depende de longas viagens repetitivas.

Reciprocidade: ofertas espontâneas, trocas, empréstimos, caderneta e compras coletivas; obrigações compreensíveis, opcionais e sem punição desproporcional. Distinguir presente, troca, venda, crédito, encomenda e doação; todas as movimentações usam operações de inventário e dinheiro validadas. Evitar dupla entrega, saldo negativo e duplicação de itens.

Produtores independentes: definir perfis de produção, insumos, capacidade, agenda e relações comerciais; evoluir primeiro em agregados diários. Eles podem negociar e contribuir entre si sem a ação do jogador. Não simular cada planta ou animal distante.

## 3. Projetos coletivos e progressão

Mutirão é o diferencial central: proposta -> discussão -> compromissos -> execução -> uso e manutenção. Projetos descrevem recursos, tarefas, etapas, participantes, condições e efeitos no cenário. O jogador pode contribuir trabalho, itens ou dinheiro; NPCs também assumem tarefas e fazem contribuições. Sem obrigar o jogador a financiar tudo, sem abandono irreversível caso não participe num dia.

Centro social: primeiro candidato a projeto comunitário; restauração e agenda de atividades. Escola antiga: projeto de memória/educação, com múltiplos usos possíveis. Não acoplar regras a edifícios específicos; o estado de um projeto pode alterar camadas do mapa, diálogos e rotinas.

Saberes: aprendizado por convivência, prática e formação opcional; habilidades podem habilitar receitas, técnicas ou formas de interação. Não eliminar as capacidades já existentes por uma migração. Acervo: evidências, relatos e perspectivas, condições de descoberta e registro; não confundir relatos orais com certezas históricas.

## 4. Calendário, eventos e NPCs

Hipótese futura: 12 meses x 7 dias = 84 dias por ano, uma semana por mês, com períodos chuvoso/seco e datas internas adaptadas. Não aprovada como mudança imediata: testar ritmo de cultivos, regeneração, feira, encomendas, amizade e migração de festivalYear/semana antes de substituir o calendário de 28 dias. Preservar o tempo total e progresso de saves ou definir migração explícita.

| Evento | Época de referência | Escala | Espaço |
| --- | --- | --- | --- |
| Folia de Reis | Janeiro | Local | Caminhos e propriedades |
| Festa de Cruz | Maio | Local | Cruzeiro |
| Santo Antônio | Junho | Regional | Ermida, praça e ruas |
| São João | Junho (proposta futura) | Local | Lopes |
| Nossa Senhora da Guia | Agosto | Local | Igreja e núcleo comunitário |
| Campeonato rural | A definir | Regional | Campo de futebol |
| Exposição agropecuária | A definir | Municipal | Parque de Exposições |

Datas e duração no jogo são hipóteses; São João implementado atualmente ocorre no dia 21 do ano de 28 dias. Não alterar a recorrência antes da migração.

Motor genérico de eventos: ID, regra de calendário, fases (preparação, ativo, encerramento), locais, sobreposições, programação, NPCs visitantes, comércio, interações, efeitos e regras de participação. A ativação/desativação deve ser idempotente; garantir caminhos e spawns seguros quando a decoração muda. Restaurar rotinas e remover entidades temporárias ao término.

Santo Antônio é candidato a festival regional emblemático: celebração opcional, alimentação, parque de diversões, leilão beneficente e encontro entre comunidades. Minijogos recreativos sem apostas. Leilão de bens e produtos: lotes, lance mínimo, incremento, saldo reservado/validado, concorrentes NPC, fechamento e entrega única; eventual compra de animal exige capacidade. Doações e receita comunitária distinguem-se do leilão comercial da exposição. Implementar depois do motor de economia e eventos.

NPCs: agenda com destino, atividade e prioridade; viagem entre regiões como estado, não teletransporte observado. No mapa ativo usar pathfinding e evitar bloqueios; longe, atualizar agenda e transações discretamente. Rotina de festival sobrepõe rotina comum e volta ao normal. Conversas, presentes e encomendas devem localizar o mesmo personagem por ID, independentemente do mapa.

## 5. Natureza e produção

Evoluir o ciclo chuva/seca para água, fertilidade, vegetação, fauna e disponibilidade de recursos. Começar com poucas variáveis por região e feedback visível; não simular cada organismo. Pesca e coleta sustentável são experiências de exploração, não obrigação diária. Nascentes e mata ciliar podem inspirar projetos coletivos de conservação. Evitar associar a comunidade real a dano ambiental não documentado.

Primeiro recorte de exploração: recurso natural coletável com regra de reposição e inventário; testar pesca em uma travessia acessível apenas se o núcleo territorial estiver estável. Expandir espécies, técnicas, qualidade e sazonalidade após balanceamento.

## 6. Mobilidade

Meios futuros: caminhar, bicicleta, cavalo, motocicleta, caminhonete e ferrovia ficcional. Um contrato comum de deslocamento deve conter velocidade, tipo de terreno, custo, carga, acesso e efeito no tempo. Não introduzir todos os meios simultaneamente; validar caminhada, clique e rotas primeiro. Evitar exigir manutenção ou viagens longas para tarefas básicas. A ferrovia poderá representar história e logística sem presumir transporte real de passageiros.

## 7. UX, saves e arquitetura

- Inventário visual e barra de ferramentas consomem catálogo e estoque existentes; quantidade real visível, sem replicar estado.
- Interação por clique/toque usa busca de caminhos compartilhada; cancelar com input manual, mudança de mapa ou obstáculo; revalidar alvo ao chegar. Teclado e toque continuam disponíveis.
- Minimapa representa as mesmas geometrias e entidades da região; evitar revelar informações particulares ou segredos sem intenção.
- Diário reúne memórias, encomendas e eventos existentes, não cria um segundo estado paralelo.
- Preferências de som, texto, câmera e movimento independentes do progresso. Exportação de save e importação com validação antes de substituir; backup e erro recuperável; tratar dados importados como não confiáveis.
- Mapa e UI devem operar por descritores e interfaces estáveis. Separar domínio, motor, conteúdo, mundo e apresentação incrementalmente, preservando módulos existentes.
- Ao migrar os mapas antigos: preservar dia, dinheiro, amizade, animais, itens e memórias; mapear coordenadas/parcelas quando possível, registrar transformação e usar spawn seguro se posição não existir. Definir tratamento explícito para plantações e objetos antes de alterar geometrias; nunca apagar silenciosamente progresso.

## 8. Critérios de aceitação transversais

Cada nova mecânica precisa de testes de sucesso, falha, repetição, limites e persistência; validar fluxo real em navegador desktop e móvel; verificar consumo de recursos, bloqueios de entrada, ausência de duplicação, pausa do relógio, compatibilidade de save. Medir desempenho com mapas grandes e NPCs ativos, registrar baseline antes de otimizar. Nenhum sistema futuro é considerado entregue por constar aqui.

Ver [GDD](GAME_DESIGN.md), [World Design](WORLD_DESIGN.md), [Roadmap](ROADMAP.md) e [Desenvolvimento](DESENVOLVIMENTO.md).

## Recorte implementado na v0.8 Alpha 1

A rede inicial de dois produtores evolui ao descanso (um ciclo por dia, idempotente), com estoque e caixa próprios, troca de insumo entre vizinhos e demanda regional agregada explícita. As transações com o jogador são locais, limitadas por estoque, capacidade e saldo; não vendem sementes. A venda do Seu Zé continua com o catálogo anterior, sem simulação integral de cadeia regional. Reciprocidade ampliada e mutirão continuam propostas para próximos recortes. [Contrato de produtores](PRODUTORES.md).


### Recorte entregue em Alpha 3 (proposta em PR)

Reciprocidade inicial: partilha voluntária, transferência finita de excedentes, vínculo diário e ajuda semanal autônoma. Representantes de produtores têm encontros em áreas distintas, determinados por horário; sem deslocamento físico contínuo. Separação entre economia, relações e conteúdo. [Contrato implementado](RECIPROCIDADE.md). Mutirão e motor narrativo abrangente continuam em recortes futuros.


### Recorte Alpha 4 — mutirão coletivo

Primeiro projeto no Centro Social: dois estágios, aportes autônomos de famílias, contribuição voluntária de materiais, dinheiro ou trabalho, progresso individual/coletivo e condição visual da construção. Conclusão independe do jogador. Aportes externos às reservas domésticas não alteram caixas/estoques dos produtores. [Contrato](MUTIROES.md). Deliberação narrativa e interior independente são expansões futuras.


### Beta 1 — integração de Entre vizinhos

Limites numéricos e disponibilidade são derivados do domínio; transações recusadas não alteram o estado. O guia, a partilha e o mural recebem refinamentos, sem mudar a geografia, parâmetros de produção e o esquema v13. [Checklist Beta](BETA_08.md).


### Baseline v0.8.0

Rede de quatro produtores, reciprocidade e projeto comunitário integrados ao calendário diário e save v13. As alphas descritas acima são histórico de implementação. O motor narrativo amplo, viagens contínuas de NPCs e a economia doméstica integral permanecem futuros. [Registro de lançamento](RELEASE_08.md).

## Contratos de evolução narrativa e comunitária

O registro de comunidades v0.8.1 indexa áreas e identidades sem alterar o save. As próximas versões introduzem eventos semânticos, memórias e marcos; efeitos são propostas tipadas, aplicadas pelo domínio de modo idempotente e limitado. Não enviar save integral nem dados pessoais a provedores. A simulação social multiárea permanece futura. Ver [Comunidades](COMUNIDADES.md) e [Narrative Design](NARRATIVE_DESIGN.md).

## Registro semântico inicial (0.8.2)

O domínio registra fatos confirmados em um log local de janela limitada, com tipo, sujeito, ator, área/comunidade, dia, minuto e sequência. A UI registra escolhas pelo grafo de diálogo através da API de domínio e salva imediatamente; não interpreta textos de sucesso. Ver [contrato](EVENTOS_SEMANTICOS.md). Não há memória comportamental consolidada, efeitos generativos nem API externa.

## Simulação regional (0.8.3)

Relógio global avança uma vez; cada centro com agenda possui população local. Apenas a área observada calcula rotas; centros distantes atualizam destinos em mudanças de período/agenda, com posições seguras e sem pathfinding. Produção, reciprocidade e projetos continuam ciclos diários agregados. A ajuda entre produtores registra fato com ator comunitário. Colisão, renderização e minimapa consultam a população da área; vínculos narrativos completos de novos centros ainda não foram generalizados. [Contrato](SIMULACAO_REGIONAL.md).
