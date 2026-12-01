# World Design — Terras, caminhos e comunidades

Revisão 0.1 — 01/12/2026. Planejamento; não descreve mapas já implementados.

## 1. Fidelidade territorial, liberdade lúdica

Preservar a lógica do território real: hierarquia dos núcleos, relações de vizinhança, caminhos, travessias, produção, paisagem e cultura. Adaptar escala, densidade, posição de elementos particulares, tempo de viagem e personagens para diversão, privacidade e legibilidade.

A referência é Lopes, comunidade rural de Divinópolis/MG, ligada comercial e socialmente a Ermida (distrito do município). Divinópolis é o núcleo municipal. A base de conhecimento é o levantamento comunitário do autor, incluindo a quinta revisão privada do KML; não foi validada por pesquisa histórica ou geográfica independente.

Não incorporar o KML, fotos aéreas proprietárias, limites reais de propriedades particulares, coordenadas residenciais ou nomes de proprietários ao Git. Utilizar croquis autorais baseados em conhecimento próprio e, quando necessário, dados com licença verificada; registrar fonte, autoria, licença, atribuição e transformação de cada recurso público. Não digitalizar a cartografia do Google para distribuição sem permissão adequada. Nomes de locais públicos e nomes ficcionais são distintos; marcas e pessoas reais exigem decisão própria.

## 2. Hierarquia de regiões

| Núcleo | Identidade | Funções futuras |
| --- | --- | --- |
| Lopes | Cotidiano rural | Fazenda inicial, vizinhos, comércio básico, patrimônio e produção |
| Serra e corredores naturais | Paisagem de cerrado mineiro | Trilhas, pesca, fauna, água, conservação e contemplação |
| Ermida | Centro regional | Agropecuária, comércio especializado, serviços, festival e logística |
| Divinópolis | Centro urbano municipal | Exposição, formação, serviços especializados e mercado maior |
| Comunidades próximas | Conexões futuras | Visitas, campeonatos, trocas e diversidade territorial |

Lopes é o primeiro território jogável da v0.7. Ermida e Divinópolis são referências futuras, não obrigações de implementação simultânea.

## 3. Lopes: inventário funcional

O mapa público utilizará identificadores neutros e nomes ficcionais para propriedades e negócios particulares.

| ID conceitual | Elemento de referência | Papel |
| --- | --- | --- |
| player_farm | Pequena propriedade ficcional inicial | Casa, produção e escolhas de especialização |
| chapel | Igreja Nossa Senhora da Guia | Celebrações, encontro e memória |
| cross | Cruzeiro junto à igreja | Festa de Cruz |
| old_school | Escola antiga | Patrimônio e projeto futuro de memória/educação |
| social_center | Centro Social | Mutirões, reuniões, projetos coletivos |
| sports_court | Quadra coberta | Eventos e convivência |
| football_field | Campo de futebol | Campeonato rural e atividades ao ar livre |
| local_store | Venda de mantimentos | Itens essenciais, encomendas, reciprocidade |
| horticulture_a / horticulture_b | Duas hortas familiares | Policultura, aprendizagem, comércio |
| dairy_a / dairy_b | Propriedades leiteiras | Leite, derivados, manejo e saberes |
| ranch_a / ranch_b | Dois ranchos de cavalos | Cuidado, equitação e mobilidade futura |
| livestock_farm | Propriedade pecuária maior | Atividade a definir no design |
| serra | Serra do Divino | Vegetação densa, trilhas, mirante e fauna |
| river / creek | Ribeirão dos Lopes e Corregozinho | Pesca, travessias e ambiente |
| confluence / spring | Encontro das águas e nascente | Exploração e conservação |
| riparian_corridors | Matas ciliares | Corredores ecológicos e paisagem |

O levantamento registra três pontes, acessos compartilhados para propriedades, conexões para Ermida, Choro, Cachoeirinha, Branquinhos e Córrego Falso. Preservar ramificações, travessias e caminhos alternativos, sem copiar geometria ou posicionar residências reais. O núcleo social tem escola e centro social fechados segundo o relato local; datas e origens relatadas são pistas, não fatos documentados.

## 4. Ermida

**Decisão de design:** manter a agropecuária em Ermida. Lopes terá comércio essencial e poderá receber encomendas regionais; não transplantar a loja especializada para a comunidade apenas por conveniência.

Setores do distrito:
- Religioso/cultural: Matriz de Santo Antônio, praça, espaço do parque temporário e leilão.
- Comercial: eixos de comércio cotidiano, agropecuária, alimentação e serviços.
- Serviços públicos: escolas de diferentes níveis, creche e posto de saúde.
- Ferroviário: estação e ferrovia como memória e possibilidades ficcionais de logística.
- Memorial: cemitério e patrimônio, com tratamento respeitoso.

O levantamento identifica dois acessos entre Lopes e Ermida, um principal e um rural alternativo. Preservar a conectividade como escolha de percurso, sem atribuir condições de tráfego reais não verificadas. A eventual viagem de trem de passageiros é uma proposta ficcional, não uma afirmação de serviço atual.

A Festa de Santo Antônio ocupa praça e rua, com parque de diversões, barraquinhas e leilão beneficente. Modelar eventos como camadas temporárias no mesmo território, em vez de duplicar todo o mapa.

## 5. Divinópolis

Três referências estratégicas bastam inicialmente: Parque de Exposições (exposição agropecuária), UEMG (formação, pesquisa e extensão como inspiração de aprendizagem) e hospital (serviços e narrativa, sem punição recorrente por doença). Não mapear a cidade inteira. Serviços especializados poderão ser apresentados primeiro por encomendas ou menus; exploração física é escopo futuro.

## 6. Arquitetura espacial proposta

Modelo híbrido: exterior de Lopes contínuo, incluindo propriedade inicial, caminhos e áreas naturais; interiores independentes; Ermida e Divinópolis como regiões externas conectadas por rotas. O jogador deve sentir continuidade sem exigir que todo o mundo esteja carregado ao mesmo tempo.

- Cada mapa/região possui ID estável, tamanho próprio, origem local, camadas, entidades, pontos de entrada e conexões.
- Chunks são partições técnicas internas, não fronteiras narrativas. A camada de colisão e o caminho devem funcionar ao cruzar seus limites.
- Portais ligam interiores e regiões distantes; não criam falsos obstáculos nas transições de chunks.
- O save guarda ID da região e posição local; referências a entidades e parcelas usam IDs estáveis, não índices voláteis.
- Terreno, água, vias, objetos, colisão, interações e sobreposições de evento são camadas distintas.
- Renderizar a janela visível e margem; cache limitado de chunks estáticos; simular longe do jogador em agregados por eventos/dia. Não alocar um canvas de todo o território.

### Contrato inicial de conteúdo (proposta, não API implementada)

```json
{
  "id": "lopes",
  "size": { "width": 128, "height": 96 },
  "chunkSize": 32,
  "layers": ["terrain", "water", "roads", "objects", "collision"],
  "entities": [],
  "connections": [],
  "spawnPoints": []
}
```

Dimensões são apenas hipóteses de blockout: fazenda 64x64, Lopes 128x96, Serra 96x96, Ermida 96x96; ajustar a densidade e escala antes de fixar. A fazenda e a Serra podem ocupar setores internos do exterior contínuo; não somar essas dimensões como mapas já definidos. Chunks de 32 são ponto de partida para medição, não requisito. Avaliar importação de Tiled/JSON quando ajudar a autoria, sem dependência de runtime desnecessária.

## 7. Processo cartográfico e blockout

1. Inventário privado: pontos, linhas e polígonos; distinguir relatos locais de propostas ficcionais.
2. Diagrama topológico: núcleo, acessos compartilhados, bifurcações, travessias, destinos e conexões futuras.
3. Croqui autoral: compressão diferenciada de distâncias, deslocamento de propriedades privadas, composição de áreas naturais.
4. Blockout em tiles neutros: circulação e escala, antes da arte definitiva.
5. Playtest: fazenda -> venda -> escola -> ponte -> área natural; caminhos alternativos; ida e volta dos interiores; medir duração dos trajetos, legibilidade e desempenho.
6. Arte original, pontos interativos e validação de navegação. Registrar atribuições de assets/dados.

Critérios: toda área obrigatória acessível; travessias coerentes com colisões; saídas recíprocas; spawn seguro; mapa e minimapa usam a mesma fonte; deslocamento não esgota desnecessariamente o dia. Revisar densidade antes de adicionar conteúdo. Não publicar croqui georreferenciado de residência ou propriedades privadas.

## 8. Pendências

Trilhas e mirantes da Serra, escala definitiva, posição ficcional inicial, estilo de terreno, rotas regionais, nomenclatura ficcional e licenças. O próximo croqui será conceitual e autoral; nenhum mapa foi redesenhado nesta revisão.

Ver [GDD](GAME_DESIGN.md), [Systems Design](SYSTEMS_DESIGN.md) e [Roadmap](ROADMAP.md).

## 9. Implementação inicial na v0.6.3

O contrato evoluiu para descritores JavaScript serializáveis com `width`, `height`, `base`, `layers`, `solids`, `spawn` e `portals`, registrados por ID. Os mapas antigos são o primeiro consumidor. A partição inicial de renderização usa chunks de 16×16; a escolha é provisória e deverá ser revisada com o blockout e desempenho real. O registro não exige que todos os mapas tenham as mesmas dimensões. Ainda não há streaming de conteúdo externo ou simulação territorial completa. Consulte [Motor territorial](MOTOR_TERRITORIAL.md) para o contrato efetivo, testes e limites.

## Revisão 0.7.1 — Propriedades com escala própria

Decisão do autor: manter a comunidade dos Lopes contínua, mas separar propriedades produtivas em mapas detalhados quando houver justificativa de gameplay. A Fazenda Deriva é o primeiro caso (48×40); a comunidade mantém 112×88, direções, pontos de referência e travessias. A porteira liga os mapas por portais recíprocos e as áreas livres permanecem disponíveis para evoluções futuras. O calendário, inventário, produção, relações e descobertas continuam em estado global. Não é streaming sem transição nem simulação produtiva autônoma das propriedades vizinhas. [Contrato e migração](PROPRIEDADES.md).

A revisão 0.7.2 corrige a orientação da entrada da Fazenda Deriva para leste/nordeste e o acesso comunitário voltado para oeste. A propriedade continua no setor oeste dos Lopes. Portais e cercas suportam orientações cardinais, sem mudar a lógica econômica global.


### Centro Social — Alpha 4

Primeira restauração coletiva no footprint aprovado, com mural na fachada e acesso existente. Estados fechado, reparo e restaurado reutilizam a arte modular. Sem alteração de geografia, colisões ou interior jogável; usos futuros permanecem em aberto. [Mutirões](MUTIROES.md).


### Baseline v0.8.0 — rede territorial

Além da propriedade do jogador, quatro mapas produtivos independentes conectam-se ao exterior dos Lopes por portais recíprocos. Economia, relações e projetos permanecem globais. Representantes aparecem por horário em suas propriedades ou na comunidade; não há viagem física contínua. A fachada do Centro Social muda de conservação sem alterar colisões ou habilitar interior. [Registro de lançamento](RELEASE_08.md).

## Comunidade de referência

Lopes é o primeiro recorte de todos os sistemas compartilhados; novas comunidades devem reutilizar contratos e acrescentar conteúdo próprio. Validar uma comunidade sintética antes de construir outras regiões. A expansão física de Ermida passa ao horizonte v0.12, condicionada à maturidade do motor, não à disponibilidade de uma API externa. [Roadmap](ROADMAP.md).
