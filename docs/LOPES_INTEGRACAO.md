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

O save estável continua em `fazendaDeriva:v7`. A prévia grava exclusivamente em `fazendaDeriva:lopes:alpha1:v8` e usa chave de backup própria. Nenhuma conversão automática do save estável v7 é feita ao visitar a prévia. A partir da alpha 2, saves experimentais v8 anteriores são atualizados automaticamente após backup.

Em Configurações, **Copiar meu save v7 para os Lopes** lê a fazenda estável, valida e converte uma cópia após confirmação. Também aceita backup JSON v7 ou v8. A gravação ocorre após backup da prévia anterior, sem escrever no save original. Se um save experimental for inválido, a gravação automática fica suspensa; antes da substituição explícita, o texto anterior é preservado em chave :invalid. Arquivos inválidos não são importados.

Correspondência injetiva de todas as parcelas: bloco antigo x=3..7, y=7..10 -> x=11..15, y=25..28; bloco antigo x=12..16, y=7..10 -> x=18..22, y=25..28. Os 11 objetos iniciais têm uma tabela de coordenadas explícita; objetos removidos continuam removidos. Todas as chaves válidas são remapeadas, incluindo parcelas preparadas depois do início. Não há perda silenciosa de canteiros.

Dinheiro, energia, dia, estoque, sementes, animais, estado de produção, cultivo (idade, rega, cafeeiro estabelecido), amizades, encomendas e memórias são preservados. Interior mantém posição; antigo exterior da fazenda retorna ao spawn dos Lopes e antiga vila à entrada da venda. Na alpha 1, horário e posições legadas de NPCs eram preservados; a alpha 2 mantém horário e reposiciona os moradores no território novo. A conversão rejeita estado inválido e nunca altera a entrada. Não há migração reversa de v8 para v7.

## Limitações históricas da alpha 1

Na alpha 1, moradores ainda não aparecem no exterior novo, e feira, São João e encomendas não são executáveis nesta alpha. O descritor da vila antiga fica inacessível, apenas para o relógio legado. Os respectivos dados sociais e memórias permanecem no save. O calendário é o original de 28 dias. Nenhum sistema novo de economia regional ou ecologia foi acrescentado.

Validar em navegador real: percurso de produção completo, cliques e toque, leitura da arquitetura, câmera, FPS, importação e recarga, tanto na versão estável quanto na experimental. Testes Node e Canvas simulado não provam rasterização nem desempenho real. A alpha 2 integra NPCs e comércio comunitário/eventos; resta exploração natural e estratégia de lançamento/migração definitiva. Não promover alpha 1 a v0.7 estável antes dos gates.

## Alpha 1.1 — desempenho territorial

Relato de pequenos lags durante caminhada. O minimapa recalculava 2.464 amostras por movimento (112×88, stride 2), além de redesenhar o fundo; consultas de terreno e colisão percorriam regiões retangulares. O índice derivado usa arrays compactos de 6 bytes por tile até 1.048.576 tiles por mapa, com fallback geométrico acima do limite. O minimapa reutiliza uma superfície de fundo e redesenha marcadores; invalida quando mapa, tamanho ou conjunto de objetos muda. O renderer evita limpar chunks quando apenas ferramenta, dinheiro, energia ou horário mudam. Mantém o mesmo save v8, gráficos, mapas e regras. Testes verificam equivalência, reaproveitamento, invalidação e benchmark Node. Não mede FPS real. Persistência síncrona, rasterização do primeiro chunk e custos do navegador ainda devem ser perfilados caso os lags persistam.

## Alpha 2 — comunidade viva

- Os quatro moradores retornam, com destinos próprios de manhã, tarde e noite em `lopesSchedules`. Seu Zé circula perto da venda e cruzamento; Dona Ana entre praça e terreiro; Chico entre horta leste e núcleo; Rosa entre setor leiteiro sul e núcleo. Destinos são escolhas ficcionais, não mapeamento de residências reais. Nos dias de feira os quatro se dirigem ao núcleo a partir de 08:00 do relógio do jogo.
- O relógio mantém ticks de dez minutos a cada cinco segundos reais, com uma célula de movimento por tick. As rotas são efêmeras, reaproveitadas entre ticks e recalculadas quando necessário; NPCs não atravessam obstáculos, jogador ou outros moradores, e os POIs/portais são reservados. Não há simulação produtiva autônoma de propriedades ainda.
- Conversas, presentes, amizades, encomendas e memórias reutilizam o domínio anterior. Feira ao sul da estrada, próxima ao Centro Social (dias 7, 14, 21, 28), São João no terreiro da igreja (dia 21). A feira mantém prêmio de venda de 25% com arredondamento para cima; São João mantém contribuição de milho/broa e memória anual. As zonas de evento são marcadores caminháveis; não há minijogos, calendário cultural anual dos Lopes nem mutirões ainda.
- Minimapa: marcadores de NPCs e eventos dinâmicos sobre o fundo em cache; renderer descarta personagens fora da câmera e usa pontos no zoom distante. Cache de chunks e índice territorial da alpha 1.1 preservados.
- Save v8, mesma chave. O novo campo `clock.layout: "lopes"` identifica as coordenadas novas. A migração valida a variante anterior, preserva todos os campos fora de clock, mantém o minuto e reposiciona os quatro NPCs em pontos seguros da rotina atual; evita o jogador. A leitura automática protege a cópia anterior na chave `fazendaDeriva:lopes:alpha1:v8:before-alpha2` antes da gravação. Importação de v7 continua explícita; JSON v8 anterior e atual aceitos. Descritor da vila antiga é inacessível e serve à validação de migração.
- Testes de ciclo diário, feira, rotas, colisões, presentes, encomendas, memórias, migração v8 e cache do minimapa. A fluidez da alpha 1.1 foi confirmada em playtest pelo autor, mas alpha 2 ainda requer teste real de FPS/toque e carregamento de save.

## Alpha 3 — Entre rios e serras

12 pontos fixos e ficcionais, definidos em `lopes-nature.js` e tratados por `nature.js`: dois galhos caídos (+2 madeira, 4 energia, 3 dias), duas pedras soltas (+2 pedra, 5 energia, 5 dias), dois frutos silvestres (+2 frutos, 4 energia, 3 dias), dois pontos de pesca (+1 peixe, 6 energia, 2 dias), quatro observações (Serra, confluência, nascente e bosque). Pesca suspensa durante temporal; nascente apenas contemplativa. Mãos aciona coleta e a vara simples disponível na fazenda, sem minijogo ou compra de equipamento. Frutos vendem por R$7 e peixe por R$16 na economia ficcional; preços provisórios, não dados reais. Observações sem gasto de energia, registradas uma única vez no caderno de campo do diário, independente das memórias sociais. Não identifica espécies reais nem autoriza coleta/pesca nos locais reais.

Cada ponto guarda apenas o último dia de coleta; disponibilidade é derivada de dia/cooldown e clima, sem timers por recurso. Não adiciona colisões, nem modifica geografia, POIs ou rotinas. Marcadores dinâmicos no minimapa e sprites com recorte da câmera; renovação não invalida chunks ou fundo do minimapa. A fauna é evocada no texto do bosque, não há animais silvestres móveis ou simulação ecológica ainda.

Save v8: adiciona `nature: {taken:{},seen:[]}` e itens `wildFruit`, `riverFish` inicialmente zerados. Validação da versão anterior antes da migração, mesma chave, backup :before-alpha3 antes de gravação automática; preserva posição e relógio da alpha 2. Alpha 1/1.1 também é aceito e passa pela migração de NPCs; v7 só por importação explícita. Estado natural inválido não é descartado silenciosamente. Versão estável não ganha os itens nem sistemas novos.

Testes de acesso, coleta repetida, renovação, tempestade, energia, observação, venda, migração e cache; Canvas/navegador real e balanceamento seguem como gates da beta. Sem mapa novo, ecossistema simulado ou inventário biológico real.

## Beta — refinamento e preparação para lançamento

A beta mantém os 112×88 tiles, 27 POIs, 16 edificações e 12 pontos naturais, o calendário de 28 dias, os quatro moradores e o save v8 da alpha 3, sem migração adicional. A prévia continua separada do save v7 da versão estável.

- Guia dos Lopes: 38 destinos derivados do conteúdo existente (27 POIs, três instalações e oito pontos de coleta/pesca); caminhada automática sem interagir ao chegar. Saídas regionais seguem reservadas, sem transição para outros mapas. O guia mostra a referência mais próxima e passos restantes; em interiores fica indisponível. A rota usa a malha e as colisões existentes; se bloqueada, a caminhada é interrompida e pode ser reiniciada pelo jogador.
- Ritmos de caminhada: tranquilo 180 ms, normal 140 ms (padrão anterior) e ágil 110 ms por passo; configuração independente do save, controles manuais e rota automática compartilham o intervalo. A interpolação respeita a duração. O relógio mantém sua cadência original, portanto um ritmo mais ágil permite cobrir mais distância no mesmo tempo do jogo. Caminhar não gasta energia.
- Ambientação: som sintético de água próximo às margens (até dois tiles), chuva prioritária, silêncio ambiente em interiores. Áudio opcional; loops e buffers reutilizados; pausa ao ocultar a página. Feedback visual/sonoro para coleta bem-sucedida. Minimap distingue recursos disponíveis e pontos conhecidos/em renovação/suspensos. Caderno de campo separado da seção de memórias.
- Desempenho: evita salvar ou redesenhar repetidamente quando o jogador mantém a mesma direção contra um obstáculo; cache territorial, chunks e minimapa preservados. Sem mudança para gravação assíncrona: movimento válido continua salvo imediatamente.
- Balanceamento: milho rende R$12 por unidade e a semente custa R$5 (margem bruta R$7). Cenário de teto natural em 28 dias, sem deslocamentos nem bônus da feira, é calculado nos testes, respeitando renovação e temporais. Não alteramos preços e rendimentos nesta revisão sem dados de playtest, para evitar desequilibrar a progressão existente. O teto não é previsão de renda diária. Comparar tempo efetivo investido, energia, renda e progressão no jogo real antes de ajustar.

### Checklist de aceite para v0.7.0

- [ ] Testar a jornada de cultivo, colheita, comércio, criação e receitas em navegador real.
- [ ] Usar guia, clique, teclado e toque; testar os três ritmos, visão geral, interiores e cancelamento de rota.
- [ ] Jogar uma semana ficcional: amizade, encomenda, feira, pesca, renovação e caderno de campo; verificar se a renda inicial e as distâncias são agradáveis.
- [ ] Conferir áudio opcional, redução de movimento, foco dos controles, legibilidade em tela pequena e suspensão quando a página perde visibilidade.
- [ ] Verificar FPS e travamentos com ferramentas do navegador no computador de referência; o CI não mede experiência real.
- [ ] Exportar e importar v8, recarregar e preservar o save v7 original; definir a mudança do acesso padrão e fallback para a versão antiga antes da publicação.
- [ ] Corrigir regressões, aprovar CI, documentar critérios de lançamento e atualizar versão/cache na release final.

O CI executa testes de domínio e simulados, incluindo acesso aos 38 destinos, preservação de estado, áudio, interpolação, economia e regressão. Validação visual/sonora real e aceitação do autor continuam necessárias; beta não é v0.7.0 estável.

## v0.7.0 — lançamento

Beta aprovada pelo autor. A raiz `index.html` agora abre Lopes por padrão; a URL anterior `?territory=lopes` continua válida. `?territory=legacy` abre o mapa antigo com save v7, usando o código compartilhado atual. A prévia cartográfica fica disponível como histórico, sem save. Nenhum novo mapa, item, regra econômica ou mudança de coordenadas nesta etapa.

Política de abertura em `release-state.js`:

1. Se existir `fazendaDeriva:lopes:alpha1:v8`, validar e manter seu progresso, mesmo se houver save legado. Chave histórica mantida intencionalmente. Alpha 3 e beta não exigem conversão; alpha 1/1.1/2 recebem backup `:before-release` antes da atualização. Se inválido ou se o backup falhar, suspender gravação automática sem recorrer silenciosamente ao legado.
2. Se não existir v8, validar e converter cópia do v7 existente; preservar `fazendaDeriva:v7`. Sem v7 válido, iniciar novo jogo nos Lopes, mantendo o original antigo. Saves de esquemas mais antigos continuam no fluxo legado; abra esse modo antes de copiar para os Lopes.
3. Importação e cópia manual permanecem explícitas, com backup. Em caso de save protegido, oferecer exportação do original e proteger a cópia antes de substituição confirmada. Os modos mantêm progressos independentes e não sincronizam alterações. Sem migração reversa de v8 para v7.

A PR de lançamento atualiza package, HTML, documentação e sufixos de cache dos módulos. Testes de armazenamento simulado cobrem primeira abertura, recarga, prioridade, proteção e falha de backup. O autor aprovou a beta; não há relatório detalhado de todos os testes manuais do checklist, nem medição independente de navegador real nesta entrega. A publicação depende do merge da PR. Próximo ciclo de refinamento 0.7.x e expansão 0.8 — Entre vizinhos.

## v0.7.1 — propriedade separada

O mapa principal agora é composto por Lopes (ID lopes) e Fazenda Deriva (ID farm), conectados por porteira. A geografia comunitária permanece; os canteiros e instalações ficam na propriedade. Save v9 na mesma chave histórica, backup :before-0.7.1 antes de migrar, importação de v8 e v7 por cópia. Veja [Propriedades](PROPRIEDADES.md) para as coordenadas ficcionais, regras e limites.
