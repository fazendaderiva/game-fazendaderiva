# v0.8.0 — Entre vizinhos

## Entrega consolidada

| Recorte | Conteúdo |
| --- | --- |
| Alpha 1 (#24) | Horta norte, leiteira sul, produção e comércio autônomos |
| Alpha 2 (#25) | Horta leste, leiteira norte e cadeia de milho, capim, leite e queijo |
| Alpha 3 (#26) | Quatro representantes ficcionais, encontros por horário, partilha e ajuda |
| Alpha 4 (#27) | Mutirão do Centro Social, contribuições voluntárias, fachada e diário |
| Beta 1 (#28) | Integração, limites de transações, UX e testes de quatro anos |

A versão final não amplia o escopo da Beta. Mantém JavaScript modular, Canvas 2D, hospedagem estática, geografia aprovada, regras e preços. Save v13 na chave histórica dos Lopes; leitores de v7–v12, backups e modo legado v7 permanecem. A promoção não exige nova migração.

## Evidência e limites

A PR #28 foi mergeada na main, commit baaed01164cd8ff723480fa6626110c1c51cd823. CI da main concluído com sucesso em [46737362092](https://github.com/fazendaderiva/game-fazendaderiva/actions/runs/46737362092). O autor confirmou o merge e pediu a próxima etapa. A PR de promoção atualiza versão/cache e acrescenta regressão para carregamento do v13 sem conversão ou sobrescrita.

A confirmação do merge não equivale a confirmação individual do [roteiro de playtest](BETA_08.md). FPS, áudio, desktop/mobile, ergonomia, balanço real e carregamento no navegador não foram medidos independentemente. Publicação do código na main depende da revisão e merge da PR de promoção; não se afirma que tag, GitHub Release ou implantação pública foram realizadas.

Limitações conhecidas: presença agregada de representantes, sem caminhada física intermapas; Centro Social sem interior explorável; contribuições comunitárias de reservas ainda não modeladas; parâmetros provisórios; narrativa e economia regional completas ainda futuras.

## Próximo ciclo

v0.8.1 — Raízes do mundo: generalização de comunidades, personagens, propriedades e registro territorial; teste de comunidade sintética; separar conteúdo de motor sem reescrever tecnologias nem alterar a experiência. v0.8.2 e v0.8.3 consolidarão contratos e simulação. Licença e política de contribuições dependem de decisão explícita do autor.
