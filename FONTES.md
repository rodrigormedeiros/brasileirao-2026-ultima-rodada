# Arquivo final e evolução — 03/12/2026

- Resultados 1–37: `data/official-fixtures.json`, extraídos da tabela detalhada CBF já citada abaixo.
- Resultados 38: [ESPN](https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/scoreboard?dates=20261202&limit=100), dez partidas com status encerrado, consulta única durante a implementação.
- Conferência dos dez resultados: [ge](https://api.globoesporte.globo.com/tabela/d1a37fa4-e948-43a6-ba53-ab24ab3a45b1/fase/fase-unica-campeonato-brasileiro-2026/rodada/38/jogos/), sem divergências com ESPN. Bahia 2 × 1 Atlético-MG e Corinthians 12º (47 pontos): notícias encontradas com 2 × 2 e 13º foram descartadas por divergirem dos dois placares estruturados e da tabela ESPN.
- Ordem final e totais: [classificação ESPN](https://site.web.api.espn.com/apis/v2/sports/soccer/bra.1/standings?season=2026), arquivada em `data/final-standings.json`. Os 20 totais de pontos, jogos, vitórias e gols conferem com a soma dos 380 resultados.
- Marcos: links de evidência registrados individualmente em `src/evolution-model.ts` e disponíveis na interface, incluindo contratação/estreia de Cuca, saída de Vojvoda e início efetivo de Seedorf na rodada 32. Rodadas 30 e 31 do Corinthians continuam na série, sem marcos dos interinos.
- Santos: [ge de 11/09](https://ge.globo.com/sp/santos-e-regiao/futebol/times/santos/noticia/2026/09/11/everton-cebolinha-treina-para-reforcar-santos-contra-cruzeiro-coutinho-chega-para-exames.ghtml) confirma Arthur, Lima e Rodinei já estreados e Cebolinha regularizado desde 10/09; Coutinho ainda faria exames. A referência analítica 27–38 foi mantida com a ressalva. Datas de registro/estreia de todos os reforços e eventual financiamento de Neymar não foram integralmente confirmados.

O aplicativo não consulta essas APIs durante seu uso. Escudos continuam usando URLs de imagem existentes. Rodadas históricas são retrospectivas por número oficial; cartões por rodada e presenças individuais de treinadores não foram integralmente auditados. Posições dependentes desses desempates são provisórias, e as estatísticas são por gestão, não certificação de presença à beira do campo.

# Fontes da versão ao vivo (histórico)

# Fontes e validação — 02/12/2026

## ESPN — integração de placares e detalhes

Testes programáticos reais retornaram HTTP 200, JSON válido, temporada 2026 e dez partidas esperadas. Não é necessário cadastro ou chave.

- Placares em uma requisição: https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/scoreboard?dates=20261202&limit=100
- Classificação usada para cruzamento: https://site.web.api.espn.com/apis/v2/sports/soccer/bra.1/standings?season=2026
- Escalação por evento: https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/summary?event=401841347
- Calendário por clube: https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/teams/6273/schedule?season=2026

O repositório contém um snapshot reduzido e real do pré-jogo em `data/scoreboard-snapshot.json`, necessário ao funcionamento inicial e aos testes. Respostas brutas e documentos de pesquisa não são publicados. A escalação atual de Grêmio/Mirassol ainda não tinha os onze atletas; esse retorno é corretamente tratado como pendente. Resumos históricos retornaram `rosters[].roster[].starter` e IDs dos atletas. Foram conferidos cinco históricos para os vinte clubes.

Não foi encontrada uma cota pública contratual para esses endpoints. Não se promete acesso irrestrito, licença de redistribuição ou disponibilidade. Não há cobrança/chave no acesso testado. Cache de placares: 30 s; resumo: 60 s; calendário: 24 h; fila por host com pelo menos 1 s entre inícios de chamadas e uma chamada ativa por host. ESPN e ge executam em paralelo. O padrão exige até 120 consultas de placar/hora. Escalações acrescentam no máximo dez consultas por ciclo de dois minutos enquanto ainda faltarem confirmações. Em erro, a tentativa seguinte aguarda o intervalo do painel.

## CBF — base e regras oficiais

- [Classificação oficial](https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-a/2026?documento=Documentos+Gerais): vinte clubes com 37 jogos; pontos, vitórias, gols e cartões.
- [Regulamento Série A 2026](https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/REC_Brasileiro_Serie_A_2026_c984f8cf05.pdf): artigos 6–8 (vagas e descenso), artigo 15 (desempates).
- [Tabela detalhada atualizada em 30/11](https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/Tabela_Detalhada_BSA_2026_30_11_7c33cba441.pdf): confrontos, referências, resultados anteriores e rodada final. Os confrontos normalizados ficam em `data/official-fixtures.json`.
- [Regulamento Copa do Brasil](https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/REC_Copa_do_Brasil_2026_66989a5426.pdf): transferência de vagas de campeão/vice, sobreposição e impedimento por rebaixamento.
- [Palmeiras campeão da Libertadores](https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-a/a/palmeiras-e-campeao-da-conmebol-libertadores-pela-quarta-vez).
- [Final Palmeiras × Grêmio em 06/12](https://www.cbf.com.br/futebol-brasileiro/noticias/copa-brasil/copa-brasil-masculino/gremio-e-palmeiras-decidem-copa-do-brasil-2026-no-dia-6-de-dezembro-as-16-h).

Boca Juniors campeão da Sul-Americana foi confirmado pelo usuário. Por ser clube argentino, não acrescenta uma vaga de campeão continental brasileiro ao motor. Esse título e o do Palmeiras não são controles de simulação na interface.

## Alternativas avaliadas

| Fonte | Resultado / adequação |
|---|---|
| Sofascore | Endpoint de eventos da data testado: `https://www.sofascore.com/api/v1/sport/football/scheduled-events/2026-12-02`. Retornou HTTP 403. Não foram tentados contornos do bloqueio. |
| CBF | Site e PDFs acessíveis programaticamente; usados para validação. Não foi localizada API pública contratada de placares/minutos/escalações que substituísse a ESPN. |
| ge | Segunda fonte integrada e consultada em paralelo; endpoint e campos descritos abaixo. |
| Flashscore | Não foi validada API pública gratuita utilizável para esta aplicação. Não é fallback automático. |
| API-Football | [Plano gratuito divulgado](https://www.api-football.com/pricing/): 100 requisições/dia, com cadastro/chave. Não houve teste autenticado nem contratação. A 30 s, uma requisição por ciclo esgotaria 100 chamadas em 50 minutos, antes das consultas adicionais. Cobertura e acesso da temporada devem ser conferidos antes de migrar. |

Não foi medida latência real de gol. Todos os placares consultados estavam em pré-jogo. O aplicativo conserva entrada manual como contingência e nunca mostra dados fictícios como resultados reais.

## ge — segunda fonte online integrada

Endpoint validado programaticamente com HTTP 200 e os dez confrontos corretos:

https://api.globoesporte.globo.com/tabela/d1a37fa4-e948-43a6-ba53-ab24ab3a45b1/fase/fase-unica-campeonato-brasileiro-2026/rodada/38/jogos/

A identificação da tabela e da fase foi conferida no HTML de https://ge.globo.com/futebol/brasileirao-serie-a/. Foram validados IDs dos vinte clubes, data, mandante/visitante, `placar_oficial_mandante`, `placar_oficial_visitante`, `jogo_ja_comecou` e o identificador `ENCERRADA` da transmissão em uma rodada anterior. `data/ge-team-map.json` mapeia IDs por fonte; a interface mantém IDs canônicos. O snapshot real de validação está em `data/ge-scoreboard-snapshot.json`.

O endpoint não fornece minuto detalhado, escalações ou cartões. Campos ausentes não sobrescrevem detalhes válidos da ESPN. Não se infere cartão zero de um campo ausente. Placares nulos do pré-jogo não são gols fictícios e não fazem placar válido regredir.

Acesso testado sem chave ou custo. Não foi identificada cota pública contratual nem SLA. Cache preventivo de 30 s: até 120 chamadas/hora ao ge, além das até 120 chamadas/hora à ESPN. A frequência de 5–15 s continua limitada ao mínimo efetivo de 30 s para ambas as fontes. Não houve medição de latência durante partida ao vivo.

O backend entrega cada resposta por `/api/scores/stream`, em NDJSON, assim que ela chega. Fontes em falha não interrompem a outra; o cabeçalho informa disponibilidade individual no tooltip. Divergências ficam identificadas no jogo. Uma redução conflitante de outra fonte aguarda confirmação posterior ao placar aceito; a própria fonte que informou o placar pode corrigi-lo. Esse procedimento reduz regressões por atraso, mas não substitui um timestamp oficial compartilhado, que os endpoints não oferecem.

## GitHub Pages — ESPN + 365Scores, sem backend

A versão pública usa duas fontes que responderam HTTP 200 com `Access-Control-Allow-Origin: *`: ESPN e 365Scores. O ge não envia esse cabeçalho para o domínio GitHub Pages, portanto continua disponível no backend local e é substituído por 365Scores na versão pública. Não há proxy público de terceiros, chave privada ou dependência de computador pessoal ligado.

Endpoint 365Scores validado para os dez confrontos:

https://webws.365scores.com/web/games/?appTypeId=5&langId=10&timezoneName=America%2FSao_Paulo&userCountryId=21&competitions=113&startDate=02%2F12%2F2026&endDate=02%2F12%2F2026&showOdds=false&withTop=false

Identificação da competição conferida no site oficial: https://www.365scores.com/pt-br/football/league/brasileirao-serie-a-113

O normalizador confere competição 113, rodada 38, horário ISO e IDs dos confrontos. Placar `-1` de jogo programado significa pendente, nunca gol negativo. StatusGroup 2 corresponde ao pré-jogo; 4 ao encerramento (validado em resultados da rodada anterior). Há snapshot real reduzido em `data/365-scoreboard-snapshot.json` e testes de mapeamento, início e encerramento.

A consulta é feita a cada 30 segundos por navegador ativo, com timeout e cache próprios. Não foi identificada cota contratual nem garantia de disponibilidade para o endpoint público. O cabeçalho HTTP de cache observado foi `public, max-age=12`. Mais visitantes representam mais consultas aos provedores. A base da 37ª rodada e o histórico 33–37 são distribuídos como dados estáticos junto com o site. As escalações oficiais são consultadas via ESPN; escalações prováveis do 365Scores não são utilizadas como oficiais.
