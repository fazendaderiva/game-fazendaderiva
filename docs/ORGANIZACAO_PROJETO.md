# Organização do projeto — frentes paralelas

Proposta para aprovação do autor — 01/12/2026. Ponto de partida: main v0.8.3, save v13 nos Lopes, PR #32 mergeada. A referência de versão é histórica; verificar a main ao retomar qualquer trabalho.

## 1. Propósito e limites

Fazenda Deriva — mais que cultivar a terra, cultivar o pertencimento. Terra, Comunidade, Memória, Território e Pertencimento orientam todas as frentes. Lopes é a comunidade fundadora e de referência: profundidade antes da expansão, generalização desde a primeira comunidade. O jogador integra uma comunidade com vida própria. A arte, o código e a narrativa precisam preservar a identidade rural mineira, sem caricaturas e sem copiar outro jogo.

A organização permite trabalhar simultaneamente em conversas do mesmo projeto GamePlay ou em outros ambientes de desenvolvimento. Não cria agentes autônomos, automação entre chats, permissões especiais no GitHub nem novas dependências do jogo. A direção criativa e a aprovação final cabem ao autor.

## 2. Fonte da verdade e estados

- A main do [repositório oficial](https://github.com/fazendaderiva/game-fazendaderiva) é a referência técnica versionada: código, testes, conteúdo e documentos aprovados. Consultar os contratos específicos, não apenas o README. Em divergência entre código e documentação, identificar e registrar a inconsistência; o código vigente define o comportamento real, não necessariamente o comportamento desejado.
- Documentos de design aprovados orientam decisões futuras, mas não comprovam implementação. O roadmap define horizontes e gates, não prazos garantidos.
- Branch e PR descrevem propostas ou implementações ainda em revisão. Uma decisão aprovada em conversa deve ser registrada antes de virar referência compartilhada. O estado só muda para mergeado após confirmação no GitHub.
- Memória de chats e arquivos do projeto auxiliam o contexto, mas não garantem leitura integral, sincronização imediata, exclusão mútua ou conhecimento das alterações de outras sessões. Não depender de uma conversa particular para uma decisão indispensável.
- Acervo privado de pesquisa fica separado do repositório e não é fonte pública para o jogo. Apenas sínteses e adaptações autorizadas podem ser versionadas.

Estados de trabalho recomendados: **proposta**, **aprovado para desenvolvimento**, **em execução**, **em revisão (PR)**, **mergeado** e **validado em jogo**. Um estado não implica o seguinte: CI, inspeção técnica e playtest são evidências distintas. Itens bloqueados devem indicar a dependência; decisões rejeitadas ou substituídas mantêm referência à justificativa quando relevante.

## 3. Frentes e responsabilidades

São seis funções permanentes, não seis chats obrigatórios. A divisão abaixo é responsabilidade de referência, não restrição de acesso ou propriedade exclusiva de arquivos.

| Frente | Responsabilidade | Documentos/áreas de referência | Entregáveis |
| --- | --- | --- | --- |
| Engenharia e Desenvolvimento | Arquitetura, domínio, renderização, persistência, integração, testes técnicos | `js/`, `tests/`, `scripts/`, contratos de sistemas, `DESENVOLVIMENTO.md` | PRs de código, testes, contratos, migrações e métricas |
| Game Design e Mecânicas | Experiência central, regras, economia, progressão, equilíbrio | `GAME_DESIGN.md`, `SYSTEMS_DESIGN.md`, documentos de mecânicas | Especificação, exemplos, critérios de aceite e hipóteses de balanceamento |
| Pesquisa, História e Narrativa | Pesquisa territorial, história oral, cânone ficcional, personagens, cultura e arcos | `WORLD_DESIGN.md`, `NARRATIVE_DESIGN.md`, futura Bíblia Narrativa | Sínteses autorizadas, fichas, diálogos, eventos e conteúdo autoral |
| Direção Artística | Identidade visual, escala, paleta, sprites, tilesets, animações, consistência | Futuro `ART_DIRECTION.md`, biblioteca gráfica e contratos de renderização | Guia de estilo, protótipos, assets e documentação de autoria/licença |
| Experiência, Áudio e Qualidade | UX, acessibilidade, controles, áudio, playtests, regressões, desempenho percebido | Critérios de aceite, testes e relatórios versionados quando úteis | Relatos reproduzíveis, medições, prioridades de correção e evidências |
| Coordenação e Roadmap | Direção estratégica, dependências, integração, escopo e prioridades | `ROADMAP.md`, este guia, referências de decisões e PRs | Planejamento, registro de decisões, resolução de conflitos e recomendação de merge |

Começar com quatro sessões: Engenharia, Pesquisa e Narrativa, Direção Artística e Coordenação. Game Design pode ser tratado inicialmente com Coordenação e Engenharia; Qualidade acompanha todas as entregas e pode se tornar sessão própria. Se surgir divergência entre narrativa e mecânica, não resolver silenciosamente em uma das frentes: encaminhar à coordenação e ao autor.

## 4. Plano inicial por frente

### Engenharia

Próximo ciclo: v0.9.0 — Saberes e memórias. Especificar recortes alpha/beta antes da implementação, com um primeiro fluxo narrativo local orientado a dados, condições, escolhas e efeitos autorizados, reutilizando os diálogos e eventos semânticos existentes. Exemplos técnicos provisórios são suficientes para testar o contrato; não devem ser publicados como cânone definitivo. Não introduzir API de IA, nova engine ou expansão física nesta etapa.

### Pesquisa e narrativa

Começar imediatamente, em paralelo à engenharia. Investigar história territorial, saberes produtivos, calendário cultural, memória oral, natureza e relações comunitárias. Definir premissa, temporalidade e personagens aos poucos, distinguindo pesquisa e adaptação ficcional. Priorizar um pequeno conjunto de personagens e arcos que sustente os primeiros recortes jogáveis (por exemplo, escola, Centro Social, venda e produtores), sem presumir suas biografias definitivas.

Fluxo de história oral: preparar roteiro, explicar finalidade e destino do material, obter consentimento específico para coleta e eventual publicação, preservar possibilidade de não participar, registrar fonte e contexto em acervo privado e revisar o que pode ser publicado. Não publicar gravações, transcrições integrais, nomes, imagens, coordenadas ou informações identificáveis sem autorização adequada. Ficção inspirada em pessoas reais exige descaracterização e avaliação de riscos de identificação, inclusive por combinação de detalhes; pseudônimo sozinho não basta. Não enviar acervo privado a provedores de IA. Separar fatos documentados, lembranças divergentes, hipóteses e invenção autoral.

### Direção artística

Iniciar agora estudos de referências, escala, perspectiva, cores, silhuetas, legibilidade, estados de conservação e modularidade. Primeiro entregável: guia de estilo e uma pequena amostra visual representativa (por exemplo, uma fachada e seu entorno ou um morador em contexto). Conferir com tile, câmera, colisão e dimensões reais do motor; registrar as decisões. Evitar refazer o mapa inteiro, todos os personagens ou animações antes da aprovação do protótipo e dos contratos correspondentes. Depois, produzir assets em lotes integráveis, com autoria, licença, atribuição e origem registradas. Não assumir licença aberta do projeto ou dos materiais de referência; a decisão de licença segue pendente conforme o Roadmap.

### Game Design, qualidade e coordenação

Game Design define escolhas, regras e consequências locais com engenharia e narrativa; não usar um karma universal. Qualidade estabelece baseline de experiência e valida recortes em navegador real, desktop e toque quando aplicável; manter bugs e medições separados de hipóteses. Coordenação acompanha prioridades, contratos e dependências, evitando tanto expansão precoce quanto espera pela perfeição. A arte e a narrativa podem avançar sem tocar o código; o código pode avançar sem congelar cânone ou identidade visual definitivos.

## 5. Mapa documental

Documentos existentes continuam com suas responsabilidades:

- [GDD](GAME_DESIGN.md): visão, pilares, experiência e regras de alto nível.
- [World Design](WORLD_DESIGN.md): território, cartografia ficcional, geografia e expansão.
- [Systems Design](SYSTEMS_DESIGN.md): sistemas e integração.
- [Narrative Design](NARRATIVE_DESIGN.md): arquitetura narrativa, memória e IA opcional; não é uma biografia completa do elenco.
- [Roadmap](ROADMAP.md): prioridades, horizontes e gates.
- [Desenvolvimento](DESENVOLVIMENTO.md): regras técnicas, releases e qualidade.

Documentos previstos, a serem criados pela frente responsável quando houver conteúdo efetivo (ainda não existem por força desta proposta):

| Documento | Finalidade | Frente |
| --- | --- | --- |
| `docs/STORY_BIBLE.md` | Premissa, temporalidade, cânone e tom narrativo | Narrativa |
| `docs/LORE_LOPES.md` | História e memória do território ficcional | Narrativa |
| `docs/CHARACTER_BIBLE.md` | IDs estáveis, personagens, relações e limites de conhecimento | Narrativa |
| `docs/CULTURAL_CALENDAR.md` | Tradições, atividades e sazonalidade ficcionais | Narrativa + Game Design |
| `docs/KNOWLEDGE_DESIGN.md` | Saberes, transmissão, oralidade e aprendizagem | Narrativa + Game Design |
| `docs/NARRATIVE_ARCS.md` | Arcos, condições, escolhas e referências a personagens | Narrativa + Game Design |
| `docs/ART_DIRECTION.md` | Guia de estilo, escala, componentes, autoria e pipeline | Arte |

Não duplicar especificações técnicas ou fatos de cânone em documentos diferentes: referenciar o documento responsável. Os nomes futuros são convencionados para facilitar consulta, mas podem ser consolidados se o volume não justificar a separação. Não criar arquivos vazios apenas para marcar progresso.

## 6. Protocolo de trabalho simultâneo

1. Ao iniciar ou retomar, ler este guia e o [Guia de sessões](GUIA_SESSOES.md). Consultar a main, commit atual, PRs abertas, versão e contratos pertinentes. Engenharia confere também esquema de save e código afetado.
2. Declarar objetivo, frente, escopo, arquivos previstos, dependências e o que não será modificado. Para tarefas de risco baixo, basta uma síntese breve; evitar planejamento repetido quando o autor já aprovou a execução.
3. Se houver outra PR alterando o mesmo contrato ou arquivo, coordenar a ordem de integração, dividir recortes ou adiar a edição compartilhada. Não presumir que não há concorrência só porque outra conversa não aparece na memória.
4. Partir de uma referência atualizada. Uma branch por recorte, com nome descritivo (ex.: `feat/v0.9.0-alpha1-motor-narrativo`, `docs/narrativa-premissa`, `docs/arte-guia-estilo`, `test/playtest-lopes`). Não alterar diretamente a main, não fazer merge sem aprovação e não forçar atualização de branch de outro trabalho.
5. Antes de abrir ou atualizar a PR, revisar alterações da main e das PRs correlatas. Se a base mudou, reconciliar diferenças com o responsável; não apagar conteúdo alheio nem reescrever decisões silenciosamente. Limitar a PR ao escopo, registrar dependências de merge e atualizar referências afetadas.
6. Entregar resumo, links, decisões, evidências, limitações e próximo passo. A PR deve informar testes executados e não executados; em docs-only, verificar links, coerência e ausência de mudanças em código, versão e save.
7. Após aprovação e merge pelo autor, a próxima sessão confere novamente a main. Atualizar estados no próximo recorte documental pertinente. A conversa não é um sistema automático de notificação.

Coordenação revisa mudanças no Roadmap. Mudanças narrativas ou artísticas que impliquem novos contratos, geometria, calendário, armazenamento ou desempenho exigem alinhamento com Engenharia. Engenharia não altera cânone aprovado por conveniência técnica. Qualidade pode recomendar bloquear merge com falha reproduzível; a aprovação final continua do autor.

## 7. Gates e integração

| Gate | Evidência mínima |
| --- | --- |
| Narrativa utilizável | Cânone aprovado para o recorte, IDs estáveis, conteúdo autorizado, sem contradição territorial; escolhas e consequências especificadas quando necessárias |
| Arte pronta para produção em lote | Guia e amostra aprovados, dimensões/perspectiva conferidas com motor, fonte/licença conhecida, legibilidade e custo de renderização avaliados |
| Integração técnica | Contratos reutilizáveis, regressões e compatibilidade de saves conforme escopo, documentação sincronizada, CI verificado e playtest quando pertinente |
| IA futura | Motor local funcional, contexto mínimo autorizado, limites de consumo, validação de propostas, persistência idempotente e fallback; IA nunca obrigatória |
| Expansão física | Gates anteriores conforme [Roadmap](ROADMAP.md), teste sintético de isolamento e evidência real do motor nos Lopes; não exige todos os conteúdos ou IA ativada |

Nenhuma frente precisa concluir tudo para a outra começar. A aprovação de um pequeno recorte permite integrá-lo enquanto a pesquisa, a arte e a arquitetura continuam. Revisar prioridades em mudanças relevantes de fase, não impor reuniões ou datas fixas.

## 8. Registro de decisões

Para decisões relevantes, usar uma seção no documento canônico e referenciá-la na PR; não criar um segundo roadmap. Campos mínimos: assunto, estado, data, decisão e justificativa, alternativas relevantes, impacto em outras frentes, referência da aprovação/PR e pendências. Se houver alteração posterior, registrar o que foi substituído. Não publicar informações privadas usadas na discussão.

O [Guia de sessões](GUIA_SESSOES.md) inclui modelos de abertura e passagem de contexto. Esta organização não muda a política de versões nem o plano de expansão: alterações documentais mantêm versão e esquema do save.
