# 🌾 Fazenda Deriva — Do terreiro à cozinha

Um pequeno RPG de fazendinha inspirado no interior de Minas Gerais, criado para brincar de programar e cultivar um mundo próprio.

**Versão 0.4 — Do terreiro à cozinha.** HTML, CSS e JavaScript puro, sem dependências, backend ou build. Arte pixelada original desenhada em Canvas.

## Como jogar

Clone o repositório e inicie um servidor HTTP estático na raiz (módulos JavaScript não são compatíveis com abertura direta via file://):

```sh
python -m http.server 8000
```

Abra http://localhost:8000 no navegador. Também é possível hospedar o jogo no GitHub Pages.

- WASD ou setas: mover e orientar o personagem.
- 1: enxada; 2: sementes; 3: regador; 4: machado; 5: picareta; 6: mãos.
- Espaço: interagir com o quadrado destacado, à frente do personagem.
- No celular, use os botões de direção e Agir.
- Casa: na frente da porta, olhe para cima e interaja para dormir.
- Venda do Seu Zé: na frente da porta, olhe para cima e interaja para comprar sementes, tônico e vender materiais.
- Selecione sementes na mochila. Prepare novos espaços com a enxada, plante, regue diariamente e colha com as mãos. A colheita é vendida automaticamente.
- Árvores e pedras bloqueiam a passagem; remova com a ferramenta apropriada.

## O que mudou na 0.4

- Mapa de 20 × 19; galinheiro, cozinha e curral ao sul. As portas ficam na linha 17 (coordenadas iniciadas em zero), colunas 4, 10 e 16, respectivamente. Olhe para cima e use Espaço.
- Galinhas (R$ 35, até 6) e vacas (R$ 120, até 3), compradas nas respectivas instalações. Alimente (2% de energia) e cuide (3%) de cada animal diariamente. Ao dormir, cada animal alimentado e cuidado produz um ovo ou leite. Sem cuidado, não produz; não morre. Até 3 produtos podem aguardar coleta por animal. Coletar custa 2% de energia.
- Compre ração (R$ 3), capim (R$ 5) e açúcar (R$ 6) na Venda. Galinhas também aceitam milho colhido. Ovos vendem por R$ 8 e leite por R$ 16.
- Marque Guardar colheitas na despensa para armazenar toda a produção vegetal em vez de vendê-la automaticamente (comportamento padrão mantido). Venda produtos individualmente na Venda do Seu Zé.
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
- js/fazenda-deriva.js: Canvas, interface, controles e persistência.
- tests/farm.test.js: testes unitários do núcleo.

## Testes

Node.js 18+ (sem instalar pacotes):

```sh
npm test
```

## Próximas ideias

Feira, personagens, encomendas e histórias da comunidade. Ainda não implementados nesta versão.
