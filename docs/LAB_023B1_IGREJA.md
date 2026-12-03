# Lab Visual 02.3B.1 — Igreja Nossa Senhora da Guia, adro e cruzeiro

**Estado:** cena-mestra pictórica v1 produzida e disponível para avaliação; integração navegável ainda não iniciada.  
**Base:** main `8e76eb6`, merge #50; v0.8.3, save v13.  
**Princípio:** fidelidade territorial, liberdade lúdica. Referência artística: Venda do Seu Zé, Lab 02.2D/E.

## 1. Escopo e referências

O autor solicitou separar igreja e quadra e forneceu seis imagens (quatro da igreja, duas do cruzeiro). A igreja é referência de celebrações, encontro e memória; o cruzeiro, da Festa de Cruz. O conjunto não é um cenário decorativo genérico: deve reconhecer a identidade arquitetônica local sem replicar fotografias. As imagens da conversa não serão adicionadas ao repositório nem usadas como texturas; autoria e licença dos novos recursos serão registradas. As fotos mostram estados distintos de pintura, sem confirmação do estado atual. A escolha creme com molduras ocre é proposta de direção artística baseada nas imagens frontais, não afirmação de cor atual.

| Referência | Preservar na arte |
|---|---|
| Igreja | Torre central alta e estreita, corpo principal de duas águas, coroamento pontudo facetado com cruz, aberturas altas em arco na torre, abertura escura cruciforme na fachada, pequenos pináculos, reboco claro e molduras ocre, entrada em arco recuada, escadaria larga, nave alongada e janelas laterais em arco, telhas cerâmicas envelhecidas |
| Adro | Patamar e degraus de acesso, pavimentação clara próxima à igreja, integração com praça e terra, palmeiras e vegetação periférica, espaços de circulação e reunião |
| Cruzeiro | Cruz de madeira azul, base branca, recinto de alvenaria branca com mureta e entrada. Pequena escada e demais símbolos da cruz podem ser simplificados, sem perder sua leitura |

Fotografia festiva: fitas amarelas, rosas e azuis sobre o espaço lateral. Reservar pontos de fixação e área de circulação para variantes futuras; não pintar as fitas permanentemente no estado cotidiano. Não incluir fios, placas de interfaces, veículos ou pessoas das fotos.

## 2. Implantação territorial (coordenadas fictícias do jogo)

Fonte: `js/lopes-content.js`, `js/community-art-plan.js`, `js/pictorial-regions.js`. Norte para cima. Retângulos semiabertos, x/y são origem, w/h extensão.

| Elemento | Registro atual | Ação |
|---|---|---|
| Igreja | building church, (54,25,8,5); POI (57,30) | preservar footprint e acesso ao sul; torre é extensão visual, não obstáculo adicional |
| Cruzeiro | POI cross (49,27) | preservar posição; recinto experimental ao redor, entrada orientada à praça (leste como hipótese, validar) |
| Praça comunitária | (48,24,16,15) | manter circulação e ligação com quadra |
| Acesso comunitário | eixo (46,31)–(51,31) | preservar ligação com estrada norte–sul |
| Quadra | building court (52,34,10,4); POI (56,38) | manter blockout até 02.3B.2 |
| Venda | pintura (32,31,18,16) | preservar sem sobreposição |
| Estradas principais | cruzamento (46,40); eixos existentes | não deslocar |

O cruzeiro é atualmente POI, não construção sólida no blockout. A mureta terá geometria visual e footprints experimentais validados com o mesmo predicado de navegação, A*, benchmark e diagnóstico do laboratório. Proposta de implantação em torno de (49,27), com área interna caminhável, entrada pelo lado da praça e sem bloquear a estrada (eixo x46), o acesso comunitário, ou a nave. Não fixar ainda dimensões ou orientação real da abertura; as fotos não permitem medi-las. Não criar colisão pela imagem, nem transformar toda a caixa visual da cruz em obstáculo. O acesso existente à igreja/interior no jogo normal não será alterado.

### Partição proposta

| Região | x,y,w,h | Resolução nativa | RGBA estimado a 64 px |
|---|---|---|---|
| Venda existente | 32,31,18,16 | 1152×1024 | 4,50 MiB |
| Igreja e adro (B.1) | 50,23,14,11 | 896×704 | 2,40625 MiB |
| Cruzeiro e acesso oeste (B.1) | 44,23,6,8 | 384×512 | 0,75 MiB |
| Quadra (B.2) | 50,34,14,7 | 896×448 | 1,53125 MiB |

A pintura do cruzeiro e a da igreja podem derivar de uma mesma composição artística, recortada em fontes registradas não sobrepostas; mureta e cruz independentes podem cruzar a fronteira artística. Não duplicar a mureta entre imagens. Entre y31–34 e x48–50, usar base compartilhada ou extensão compatível futura, nunca sobrepor a pintura da venda. O plano executável atual ainda agrupa igreja/quadra e prevê cruzeiro em D; durante B.1 dividir as propostas, ajustar teste de contagem e manter âncoras derivadas dos POIs. Não registrar fontes que ainda não existem.

## 3. Contrato de produção artística

- Cena-mestra única de igreja + praça + cruzeiro em vista superior inclinada de três quartos, com fachada voltada ao sul no jogo. Deve ser reconhecível pela silhueta e não parecer uma capela colonial genérica. Composição sem horizonte, céu ou perspectiva fotográfica; luz superior esquerda, paleta terrosa e vegetação coerentes com a venda.
- Igreja independente: sprite transparente, largura de referência do footprint 512 px (8×64), profundidade lógica 320 px (5×64). Altura visual da torre poderá exceder a caixa lógica, sem comprimir a nave ou ampliar os sólidos. Âncora no chão, alinhada ao acesso; dimensão final e extensão visual a validar com a cena-mestra. Escadas em camada navegável, sem pintar degraus inacessíveis fora do sólido.
- Chão regional contínuo: praça/adro, terra, gramado e caminhos, sem igreja, cruz, mureta, palmeiras, NPCs ou sombras fixas desses objetos. Recortes no mesmo sistema de coordenadas, transições graduais e material base comum.
- Cruzeiro: cruz e pedestal independentes; mureta segmentada com abertura, módulos/cantos e âncoras de profundidade. Degraus, se usados, devem ser compatíveis com a circulação.
- Palmeiras, árvores, banco e detalhes: peças independentes, reutilizar atlas pictóricos aprovados quando adequado. Sem voltar à linguagem vetorial da C. Evitar repetir flores em todo o solo.
- Usar WebP com alfa onde necessário, metadados de dimensão/âncora/footprint e origem. Preservar 64 px/tile como referência de autoria e compatibilidade 24/48/64. PNG apenas se necessário ao trabalho de edição; não incorporar fotos de terceiros.

A cena-mestra é referência de qualidade, não fundo estático do jogo. Antes de recortar os recursos, validar a silhueta da igreja, a altura da torre em relação ao ator de 80 px e à fachada da venda de 384 px, a escadaria e o recinto do cruzeiro. A escala final é adaptação lúdica, não medida da arquitetura real.

## 4. Implementação prevista

1. Produzir cena-mestra a partir das referências do autor e do contrato pictórico da venda. Gate de qualidade visual.
2. Produzir sprites independentes e chão sem entidades. Conferir recorte de alfa, proporções e bordas nas três densidades.
3. Dividir o plano de autoria, registrar fontes reais via pictorial-regions e graphic-assets; usar gerenciador regional já existente, sem criar um segundo cache.
4. Integrar arte de igreja, cruz, mureta e vegetação com renderer e ordenação pela base. Separar as camadas necessárias para personagem andar diante/atrás das entidades. Colisões experimentais somente no laboratório.
5. Trabalhar material pictórico compartilhado nos espaços intermediários (grass/pasture/path/plaza), preservando estradas e outros tipos de terreno. Evitar transição brusca por chunk observada em 02.3A; não repintar a venda. Descartar material temporário que não for utilizado.
6. Ampliar smoke/diagnósticos para ida da venda à igreja, percurso de entrada/saída do recinto e retorno, com streaming ativo; registrar tempos de carregamento, descarte, falhas, p95, máximo e intervalos >25 ms. Manter benchmark local da venda separado.

## 5. Orçamento e riscos

Fontes de solo Venda+B.1: 7,65625 MiB a 64 px; a 48 px, nativa + variante = 11,962890625 MiB; a 24 px = 8,73291015625 MiB. São estimativas RGBA conforme regionBytes, sem sprites, imagens compartilhadas, overhead interno ou cache final. Com B.2 o total de solo será 9,1875 MiB a 64 px, mas 14,35546875 MiB a 48 px: haverá necessidade de seleção regional ou revisão da política de variantes; não aumentar teto de 12 MiB automaticamente. Cache de chunks 32 MiB preservado. Incluir ou contabilizar separadamente recursos de construção regionais, pois o streaming atual gerencia apenas pinturas registradas.

Riscos: torre cortada pela câmera ou descarte indevido por footprint; escadas e muretas visualmente sólidas sem bloqueio correto; passagem inacessível; divergência cromática na transição; memória subestimada por retenção de referências do renderer. Prevenir com culling por extensão visual, validação de percurso, fallback, invalidação seletiva de chunks e medidas repetidas. O teste sintético de orçamento não comprova FPS nem memória total do navegador.

## 6. Critérios de aceite

| Gate | Critério |
|---|---|
| Arte | igreja reconhecível nas fotos e coerente com a venda; cruz azul e mureta branca com entrada; sem montagem fotográfica |
| Território | igreja ao norte da quadra; cruz a oeste; âncoras, caminhos e portais existentes preservados |
| Navegação | entrada da mureta acessível, paredes bloqueantes; circulação exterior livre; inspeção de oclusão de torre e cruz |
| Continuidade | sem degrau cromático evidente entre pintura e base; sem sobreposição de fontes nem alteração dos pixels da pintura aprovada |
| Técnica | CI, testes de registro/colisão/recortes e smoke em Chromium; alvo local 60 FPS e p95 até 2 ms como referência, não garantia; medir rota regional real separada |
| Escopo | jogo normal, save v13, versão 0.8.3 e domínio preservados; quadra permanece blockout |

02.3B.2: quadra coberta, relação com o adro, acessos e espaço de convivência/festas; aguardar referências arquitetônicas específicas do autor. Centro Social, campo e integração geral seguem as etapas C/D/E. A cena-mestra não implementa nem certifica os recursos navegáveis descritos acima.

## 7. Entrega da cena-mestra v1

Arquivo: [igreja-scene-master.webp](../assets/concepts/igreja-scene-master.webp). Prévia de autoria: [igreja-scene-master.html](../preview/igreja-scene-master.html), acessível a partir do Lab 02.3A. Ilustração original gerada com assistência de IA a partir das seis referências fornecidas pelo autor e do estilo aprovado da venda; geração 1273e7ac-d5f9-4d4c-ae42-72157e067ab2. Fonte PNG 1512×1040, convertida para WebP qualidade 88, sem redimensionamento, 635276 bytes. SHA-256: ec501d474430dcc4dd6206517784ce6b11e9bfe725f94a96e55dc02d5034aca0. Licença geral do projeto permanece pendente. Nenhum pixel das fotos de referência foi reutilizado como textura.

A ilustração é um estudo de composição, não projeção métrica do mundo: a proporção e o ângulo da nave, as posições das árvores, os degraus e o recinto do cruzeiro exigem ajuste de registro e recortes próprios antes da integração. A entrada aparece no canto sudeste do recinto; a orientação da abertura continua hipótese de adaptação, não fato geográfico confirmado. Palmeiras parcialmente sobrepostas à igreja precisarão ser separadas em sprites próprios. Não contém atores de escala; a proporção dos sprites será validada com o ator de 80 px. Mantém a quadra fora do recorte. A página de referência não usa Canvas, módulos de gameplay nem gerenciador de assets. O laboratório existente recebe somente um link, portanto não carrega a cena-mestra por sua rotina de execução. Nenhuma fonte regional, bloqueio ou porta nova foi registrada. Próximo gate: aceite da identidade arquitetônica e composição, seguido de produção de recursos independentes e integração navegável B.1.
