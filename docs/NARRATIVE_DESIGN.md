# Narrativa, memória e consequências contextuais

Decisão de design — 01/12/2026. Proposta evolutiva, não funcionalidade entregue na v0.8.1.

## Princípios

Lopes é comunidade de referência. Profundidade antes da expansão; generalização desde a primeira comunidade. Narrativa autoral estabelece identidade e saberes; simulação produz acontecimentos; IA opcional interpreta trajetórias em marcos significativos. Não transformar todos os diálogos em chamadas externas. O jogador pertence ao mundo, não é seu centro. NPCs têm valores, interesses e conhecimentos próprios; não são oniscientes nem juízes morais universais.

## Ciclo

Diálogos regulares e ações determinísticas -> eventos semânticos relevantes -> memória episódica, relacional e comportamental -> evento especial (pedido, mutirão, festa, aprendizagem) e decisão efetiva -> marco elegível -> encontro narrativo em momento oportuno -> diálogo especial e alternativas -> validação e aplicação das consequências da escolha efetiva -> consolidação no save -> retorno aos diálogos regulares.

Distinguir recusa, impossibilidade, promessa e cumprimento; registrar fatos e contexto, sem inferir uma personalidade moral fixa. Escolher memórias limitadas por relevância, recência e conhecimento do interlocutor. Preservar identidades ficcionais; nunca enviar informações privadas de moradores reais. Relatos inventados não são fatos históricos.

## Consequências

A IA propõe; o domínio autoriza e aplica. Catálogo local de efeitos tipados e permitidos: ajuste de vínculo, modificador comercial individual temporário, oferta ou recusa de parceria, ajuda, acesso a conteúdo cadastrado. Nenhum código gerado, acesso direto ao save, alteração arbitrária de inventário, preço global, mapa ou regras. Validar escopo, capacidade do NPC, estoque, limites, duração, combinação, estado atual, elegibilidade e idempotência. Efeitos negativos, neutros e positivos são contextuais; recusar ajuda não implica punição. Preferir efeitos proporcionais, reversíveis e compreensíveis; não bloquear recursos essenciais. Limites quantitativos são hipóteses para balanceamento, não regras já implementadas.

## Geração e custo

Uma requisição por marco quando possível: diálogo, alternativas e propostas condicionais. Só aplicar o ramo selecionado, validado novamente pelo motor; promessas futuras não equivalem a ações realizadas. Conversação livre é opção futura, não requisito. Contexto mínimo, contrato versionado e resposta estruturada. Persistir resultado aceito e ID da execução; evitar regeneração ao carregar, repetição de efeitos e duplicidade de cobrança. Quando serviço falhar, usar equivalente local ou manter marco pendente sem bloquear jogo.

Provedor intercambiável (Groq como candidato experimental), gateway backend com segredo fora do navegador e Git, consentimento/preferência opcional, cotas globais e individuais, timeout, controle de abuso, validação de esquema e sem execução de texto. Não enviar save integral. Sem dependência de IA para jogar, avançar ou expandir comunidades. Cotas e modelos devem ser verificados na integração.

## Roadmap e gates

- 0.8.1: registro de comunidades e extração de conteúdo.
- 0.8.2: contratos de eventos semânticos, persistência e validação; sem chamadas externas.
- 0.8.3: simulação regional e rotinas multiárea.
- 0.9: motor narrativo orientado a dados, aprendizagem, oralidade, calendário e projetos.
- 0.10: memória, marcos narrativos e efeitos locais; testagem sem API.
- 0.11: provedor experimental e consequências propostas; segurança, consistência, custo, latência e fallback.
- 0.12: expansão física de Ermida após gate do motor local e validação sintética multicomunidades; IA pode permanecer desativada.

Testar isolamento entre saves, comunidades e NPCs, conhecimento limitado, decisões e consequências, expiração, duplicidade, falhas, resposta inválida, prompt injection, migração e fallback. Playtest real obrigatório para experiência e latência. Não registrar um plano como implementação.

## Primeiro recorte implementado em 0.8.2 (mergeada — PR #31)

O [contrato de eventos semânticos](EVENTOS_SEMANTICOS.md) estabelece uma janela local de fatos e escolhas com referências estáveis. Não confundir com o motor futuro de memória: não há síntese de longo prazo, inferência de personalidade, marcos, seleção de contexto ou IA. Compromissos e entregas são separados; conclusão de etapa de mutirão tem ator comunitário. A falta de registro não constitui evidência de recusa.

## Autonomia regional (0.8.3)

A transferência autônoma de ajuda entre produtores registra `neighbor.aid`, com ator comunitário, produtor de origem, destinatário e item efetivamente transferido. Não representa mérito nem participação do jogador. O registro continua local e limitado. A simulação regional distingue deslocamento observado e atualização distante; não há geração de texto, memória consolidada ou julgamento por IA.

## Pesquisa e autoria em paralelo

A pesquisa histórica, os personagens e a Bíblia Narrativa podem ser desenvolvidos em paralelo à engenharia da v0.9.0. Este documento permanece referência para o sistema de narrativa, memória e consequências; a história ficcional aprovada será registrada nos documentos autorais indicados em [Organização do projeto](ORGANIZACAO_PROJETO.md). Não converter hipóteses, relatos privados ou exemplos técnicos em cânone sem revisão. Distinguir acervo real, interpretação histórica, adaptação ficcional e conteúdo implementado; preservar consentimento, licenças e a privacidade da comunidade.
