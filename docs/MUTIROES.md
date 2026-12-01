# De muitas mãos — projetos comunitários (0.8 Alpha 4)

## Experiência

O Centro Social, já presente na cartografia dos Lopes, é o primeiro projeto. O mural fica na fachada (68,37; aproximação pelo acesso 68,38) e pode ser acionado com E/Espaço ou clique/toque no alvo. O Guia dos Lopes mantém o destino existente. O diário apresenta a etapa e o minimapa sinaliza o mural. O projeto inicia espontaneamente no dia de criação/migração do save; não exige missão aceita, amizade ou pagamento.

| Etapa | Madeira | Pedra | Recursos (R$) | Trabalho | Fachada |
| --- | ---: | ---: | ---: | ---: | --- |
| Preparar e organizar | 8 | 6 | 30 | 6 | Fechada |
| Reparar e cuidar | 6 | 4 | 40 | 8 | Em reparo |

Cada fase dura no mínimo dois dias e só avança na virada do dia, quando todos os recursos necessários estiverem reunidos. A fachada restaurada é a condição final. O mural continua disponível como registro de participação; não há novo interior jogável, alteração de colisões ou recompensa financeira. A comunidade poderá discutir outros usos em expansão narrativa posterior.

## Participação e economia

O jogador pode doar uma madeira, uma pedra, R$5 ou uma unidade de trabalho (10% de energia, uma vez por dia por projeto). Só é permitido no local, com recurso suficiente, sem exceder a meta. Nenhuma ação é obrigatória; não há penalidade, dívida ou pagamento por colaborar.

A cada novo dia, Chico oferece uma madeira, Rosa uma pedra, Seu Zé R$5, Dona Ana e famílias dos Lopes uma unidade de trabalho cada, até o limite restante de cada meta. São aportes ficcionais das reservas domésticas ainda não simuladas: não há caixa/estoque pessoal desses moradores no domínio. Não se cria recurso na despensa ou caixa do jogador ou produtores; aportes entram diretamente na obra. A contribuição comunitária garante conclusão sem participação do jogador (dia 17 para um novo save no dia 1, com parâmetros desta alpha). Quantidades, atribuições e durações são provisórias.

## Arquitetura

`community-projects-content.js` declara ID, mapa, construção, ponto de ação, participantes, fases, metas e duração. `community-projects.js` valida descritores, controla contribuições, estágio, histórico por participante e ciclo idempotente. `farm.js` agrega definições dos mapas e executa o ciclo após produção e reciprocidade. A apresentação consome o estado derivado e não recalcula metas. O gerador de arquitetura existente recebe a condição closed/repair/restored; o renderer invalida chunks da área ativa quando a condição visual muda (demais invalidações existentes permanecem). Marcador dinâmico do minimapa não invalida o fundo. Geometria e colisões são estáticas.

O contrato pode receber outras construções e projetos em outros mapas, mas não implementa ainda interior, deliberação narrativa, NPCs trabalhando fisicamente nem economia completa das famílias. O motor multicomunidades completo permanece no roadmap.

## Persistência e testes

Save v13 acrescenta `communityProjects: {lastDay, projects}`, com início, último trabalho do jogador, registros por fase e participante e dia de conclusão. O leitor v12 valida integralmente antes de migrar; leitores anteriores permanecem encadeados. Inicia no dia atual, sem contribuições retroativas; preserva progresso, economia e vínculos. Backup `:before-0.8-alpha4`, sem mudar chave ou reinicializar silenciosamente saves inválidos.

Testes: interação e navegação, contribuições e débito, rejeição de excessos, autonomia, idempotência, conclusão sem jogador, 100 dias posteriores, migrações, estado visual e caches com Canvas simulado. Playtest de interface, visibilidade, fluidez e balanceamento precisam de validação real. Próximo ciclo: Beta de equilíbrio e experiência.


## Beta 1

O Guia dos Lopes inclui o acesso do mural. A interface mostra o saldo disponível e por que ações estão indisponíveis, distingue metas reunidas de mudança de etapa na virada do dia e mantém o histórico. Ações reaproveitam a região de atualização de interface; metas, ritmo e esquema v13 são preservados. [Checklist](BETA_08.md).
