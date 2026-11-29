# 🌾 Fazenda Deriva — Pelos caminhos de Minas

Um pequeno RPG de fazendinha inspirado no interior de Minas Gerais, criado para brincar de programar e cultivar um mundo próprio.

**Versão 0.2 — A roça mineira.** HTML, CSS e JavaScript puro, sem dependências, backend ou build. Arte pixelada original desenhada em Canvas.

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

## O que mudou na 0.2

Mapa de 20 × 14, casa com telhas de barro, venda rural, caminhos, árvores inspiradas em jabuticabeiras, pedras, hortas expansíveis e personagem de chapéu. Sprites desenhados programaticamente, movimentação animada, colisões, ferramentas e recursos. Novas culturas: feijão e mandioca; milho, tomate e abóbora continuam disponíveis. Pragas: 12% de chance por noite com mudas imaturas, até uma perda por evento.

O save v2 tem chave própria no localStorage. Quando não houver save v2, o jogo tenta migrar o dia, dinheiro, energia, sementes e as 18 posições de plantio da versão anterior; a posição é redefinida na nova fazenda. O save antigo não é apagado. O progresso só é compartilhado entre versões servidas na mesma origem do navegador.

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

Calendário de seca e chuva, café, galinhas, produção de queijo, feira, personagens e histórias da comunidade. Ainda não implementados nesta versão.
