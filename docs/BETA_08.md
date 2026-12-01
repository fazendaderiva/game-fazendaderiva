# Entre vizinhos — Beta 1

## Escopo

Consolidar as quatro alphas; preservar mapas, parâmetros econômicos, rotinas, metas e save v13. Não há dependências novas, build, mudança de geografia, simulação física intermapas ou expansão narrativa.

- Economia: impedir que compras, coletas, receitas, presentes e encomendas ultrapassem quantidades inteiras seguras. Não consumir saldo, insumo, energia ou vínculo em falha. Limites de compra da venda e dos produtores refletem a capacidade de armazenamento; compra de produtor também considera caixa do vendedor. Manter preços até avaliação de playtest.
- UX: entrada do mural no guia, progresso por etapa e motivo de ações indisponíveis, orientação sobre excedentes e distinção entre encontro e balcão. Correção de texto da porteira. Barras de progresso adaptáveis a telas estreitas.
- Persistência: mesmo esquema v13 e chave; sem migração adicional. Leitores v7–v12 mantidos. Validação usa versão exposta pelo domínio, sem criar estado novo para comparar quando disponível.
- Desempenho: sem novos timers, busca por frame ou alterações em chunks; manter regressões anteriores. Os testes em Node com Canvas simulado não comprovam FPS, áudio ou ergonomia real.

## Gates automatizados

Suite anterior mais teste integrado de navegação, comércio, prosa, partilha, mutirão e exportação/importação. Quatro anos ficcionais (112 dias decorridos), sem visita, verificam estado válido, produção periódica, caixa/estoque e conclusão coletiva; comparação de preços verifica ausência de ganho imediato por revenda simples. Casos de borda de números seguros, rejeições sem efeitos e projeções de disponibilidade. CI executa npm test, inclusive croqui.

## Roteiro de playtest (pendente)

1. Backup do save atual. Abrir Beta com save v13; verificar dia, posição, despensa, dinheiro, vínculos, estoques e obra.
2. Iniciar também save novo: plantar/colher, criar animais, explorar, visitar os quatro produtores e voltar pela porteira.
3. Negociar, conferir estoque e saldo, tentar quantidade excedente. Verificar conversa na comunidade e balcão quando o representante estiver ausente.
4. Abrir diário, localizar mural no guia, doar materiais, dinheiro ou trabalho; observar estados da fachada e registro dos moradores. Conferir avanço sem jogador.
5. Teclado, mouse, toque, tela cheia, câmera, áudio, texto e diálogos em desktop e celular; testar rotas canceladas e troca de mapa. Verificar foco, rolagem, legibilidade.
6. Medir tempo de carregamento, FPS e travamentos em dispositivo real; registrar cenário, navegador e dispositivo. Avaliar se preços, excedentes e duração do mutirão parecem coerentes.

Não considerar os itens manuais aprovados apenas porque CI está verde. Próximo gate: aceite do autor e eventuais correções Beta antes de v0.8.0. Depois, consolidação v0.8.1 conforme roadmap.


## Encerramento da Beta

PR #28 mergeada pelo autor. CI da main concluído com sucesso ([execução](https://github.com/fazendaderiva/game-fazendaderiva/actions/runs/46737362092)). O autor solicitou a próxima etapa; promoção da v0.8.0 em PR, preservando o código de gameplay. Itens manuais acima não foram confirmados individualmente nem medidos de forma independente. Ver [registro de lançamento](RELEASE_08.md).
