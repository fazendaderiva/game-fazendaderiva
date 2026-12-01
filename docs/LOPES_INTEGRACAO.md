# Pelos caminhos dos Lopes — integração funcional 01

**Estado: v0.7 alpha 1 experimental**, não é release estável. A v0.6.3 e o blockout 04 continuam acessíveis.

## Como experimentar

Sirva a raiz por HTTP (por exemplo `python -m http.server 8000`). Acesse `http://localhost:8000/index.html?territory=lopes` ou o link no rodapé do jogo. O mesmo HTML, controles, inventário, diário, configurações, câmera, diálogos, áudio, efeitos e regras de produção são reaproveitados. O link Voltar à v0.6.3 remove o parâmetro.

- Casa da Fazenda Deriva (17,22): entrada pela porta, descanso e carta.
- Horta inicial: dois blocos de cinco por quatro tiles, com 18 parcelas inicialmente preparadas, sementes e crescimento existentes.
- Galinheiro (12,37), cozinha (17,37), curral (21,37): posições de acesso; interagir voltado ao norte. A compra de animais ocorre nas instalações, como antes.
- Venda local (40,38): entrada, balcão de compra e venda, mesmo catálogo e preços atuais. Não foi adicionada agropecuária aos Lopes.
- Igreja (57,30): entrada e caderno comunitário.
- Todos os 27 POIs anteriores, caminhos e pontes são preservados; as saídas regionais permanecem reservadas, sem portais funcionais.

As coordenadas são tiles ficcionais, não dados geográficos. Os três novos edifícios foram inseridos ao sul da horta, sem mover os 13 footprints aprovados. É uma escolha provisória para avaliar circulação.

## Organização de código

- `lopes-gameplay.js`: descritor funcional derivado de `lopes-content.js`, instalações, portais e tabela de migração.
- `farm.js`: esquema de save consultado no descritor da fazenda; mesmas funções agrícolas e de produção, acesso às instalações usa a altura descrita.
- `terrain-render.js`: arte compartilhada pelo blockout e pelo renderer jogável; nenhuma cópia da lógica de paisagem.
- `renderer.js`: usa terreno e edifícios modulares nos Lopes, reusa sprites agrícolas/animais, luz, clima e chunks.
- `fazenda-deriva.js`: seleciona a variante pelo parâmetro, mantém uma só interface e fluxo de controles. Indica sistemas ainda não disponíveis.

## Save e migração

O save estável continua em `fazendaDeriva:v7`. A prévia grava exclusivamente em `fazendaDeriva:lopes:alpha1:v8` e usa chave de backup própria. Nenhuma conversão automática é feita ao visitar a prévia.

Em Configurações, **Copiar meu save v7 para os Lopes** lê a fazenda estável, valida e converte uma cópia após confirmação. Também aceita backup JSON v7 ou v8. A gravação ocorre após backup da prévia anterior, sem escrever no save original. Se um save experimental for inválido, a gravação automática fica suspensa; antes da substituição explícita, o texto anterior é preservado em chave :invalid. Arquivos inválidos não são importados.

Correspondência injetiva de todas as parcelas: bloco antigo x=3..7, y=7..10 -> x=11..15, y=25..28; bloco antigo x=12..16, y=7..10 -> x=18..22, y=25..28. Os 11 objetos iniciais têm uma tabela de coordenadas explícita; objetos removidos continuam removidos. Todas as chaves válidas são remapeadas, incluindo parcelas preparadas depois do início. Não há perda silenciosa de canteiros.

Dinheiro, energia, dia, estoque, sementes, animais, estado de produção, cultivo (idade, rega, cafeeiro estabelecido), amizades, encomendas e memórias são preservados. Interior mantém posição; antigo exterior da fazenda retorna ao spawn dos Lopes e antiga vila à entrada da venda. Horário e posições legadas de NPCs são preservados para a próxima etapa. A conversão rejeita estado inválido e nunca altera a entrada. Não há migração reversa de v8 para v7.

## Limitações e próximos gates

Moradores ainda não aparecem no exterior novo, e feira, São João e encomendas não são executáveis nesta alpha. O descritor da vila antiga fica inacessível, apenas para o relógio legado. Os respectivos dados sociais e memórias permanecem no save. O calendário é o original de 28 dias. Nenhum sistema novo de economia regional ou ecologia foi acrescentado.

Validar em navegador real: percurso de produção completo, cliques e toque, leitura da arquitetura, câmera, FPS, importação e recarga, tanto na versão estável quanto na experimental. Testes Node e Canvas simulado não provam rasterização nem desempenho real. A próxima integração leva NPCs e comércio comunitário/eventos ao novo território, seguida por exploração natural e estratégia de lançamento/migração definitiva. Não promover alpha 1 a v0.7 estável antes dos gates.

## Alpha 1.1 — desempenho territorial

Relato de pequenos lags durante caminhada. O minimapa recalculava 2.464 amostras por movimento (112×88, stride 2), além de redesenhar o fundo; consultas de terreno e colisão percorriam regiões retangulares. O índice derivado usa arrays compactos de 6 bytes por tile até 1.048.576 tiles por mapa, com fallback geométrico acima do limite. O minimapa reutiliza uma superfície de fundo e redesenha marcadores; invalida quando mapa, tamanho ou conjunto de objetos muda. O renderer evita limpar chunks quando apenas ferramenta, dinheiro, energia ou horário mudam. Mantém o mesmo save v8, gráficos, mapas e regras. Testes verificam equivalência, reaproveitamento, invalidação e benchmark Node. Não mede FPS real. Persistência síncrona, rasterização do primeiro chunk e custos do navegador ainda devem ser perfilados caso os lags persistam.
