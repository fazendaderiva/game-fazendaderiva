# Raízes do mundo — contrato de comunidades

## Entrega v0.8.1

- Cada mapa pode declarar `communityId`; exatamente um centro por comunidade declara `communityCenter: true`. O centro pode declarar conteúdo de moradores, produtores, relações e projetos. `assignCommunity` atribui áreas explicitamente, sem alterar IDs ou portais.
- `createCommunityRegistry(world)` indexa comunidades, mapas, residentes e produtores a partir dos descritores congelados por `createWorld`. Rejeita centros ausentes ou duplicados, identidades duplicadas e vínculos produtivos inconsistentes.
- `farm.communities` e `farm.primaryCommunity` são projeções derivadas, não campos de save. O núcleo principal deriva da comunidade da propriedade inicial. Leitores históricos sem metadados mantêm o fallback anterior.
- `residents-content.js` retira as definições autorais dos quatro moradores principais do domínio. Representantes produtivos mantêm seu conteúdo próprio e os IDs históricos. As APIs anteriores de amizade, encomendas e diálogo continuam.
- Save v13, chaves de armazenamento, portais, geometria, regras econômicas e cadências preservados. Não há API externa nem novo conteúdo jogável.

## Limites e evolução

O registro não torna a simulação multiárea automaticamente funcional: relógio, amizades dos moradores principais, histórias, natureza, feira e rotas ainda possuem contratos de núcleo único. A comunidade sintética testa coexistência estrutural e ausência de contaminação do estado inicial, não deslocamentos, diálogos ou produção em uma segunda região jogável. Não ativar mapas adicionais em produção antes dos gates de 0.8.2/0.8.3. Próximos recortes devem generalizar esses contratos sem duplicar o estado ou alterar IDs de saves.

## Aceite

Executar npm test, incluindo registro, rejeição de configuração inválida, segunda comunidade sintética, regressões de economia e round-trip do save v13. Playtest em navegador: percorrer fazenda, Lopes, interiores e produtores; conferir diálogo, mutirão, save e fluidez. CI e testes reais não devem ser inferidos da existência dos testes.

## Evolução na 0.8.3

O relógio regional passou a aceitar centros adicionais com agendas e moradores declarados; `clock.regions` existe somente em composições com centros adicionais ativos. A comunidade sintética agora tem rotina, colisão, projeção no minimapa e persistência. Ainda não possui diálogos, amizades, economia e calendário próprios completos. A produção dos Lopes mantém formato v13 e IDs históricos. [Simulação regional](SIMULACAO_REGIONAL.md).
