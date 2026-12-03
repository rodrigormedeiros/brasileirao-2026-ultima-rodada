# Brasileirão 2026

Aplicação local em React, TypeScript, Vite e Node.js, em português. Os dez confrontos e a classificação dos vinte clubes foram conferidos em 02/12/2026. Não usa IA, tokens, servidor contratado ou chave de API.

## Abrir sem instalar nada

**[Acessar o aplicativo online](https://rodrigormedeiros.github.io/brasileirao-2026-ultima-rodada/)**

Hospedado gratuitamente no GitHub Pages. Basta abrir o link no navegador, inclusive no celular. Não é necessário instalar Node.js nem manter o computador do autor ligado. Cada visitante tem suas próprias simulações e preferências. O site consulta ESPN e 365Scores diretamente pelo navegador; a versão local consulta ESPN e ge.

Para publicar alterações: `npm run build:pages`, manter `docs/.nojekyll`, adicionar a pasta `docs` ao commit e enviar à branch `main`. O GitHub Pages publica o diretório `/docs`.

## Instalar em outro computador (opcional)

Instale o [Node.js 24 LTS](https://nodejs.org/), [baixe o projeto como ZIP](https://github.com/rodrigormedeiros/brasileirao-2026-ultima-rodada/archive/refs/heads/main.zip) e extraia a pasta. Dê dois cliques em `iniciar.bat`: na primeira execução ele instala as dependências com npm e inicia o aplicativo. Acesse **http://127.0.0.1:8786**. Mantenha a janela aberta. Não é necessária uma conta da ESPN ou uma chave de API.

O endereço `127.0.0.1` é do computador de quem executa o programa. A versão pública fica no GitHub Pages; a instalação local abaixo é opcional. A integração automática com a Central de Aplicativos é opcional e específica do ambiente original.

## Abrir no Windows

Na **Central de Aplicativos → Projetos pessoais**, abra **Brasileirão 2026 — Última rodada**. A central inicia o backend sob demanda. O cadastro usa a porta **8786**, sem conflito com o Bolão da Copa.

Também é possível dar dois cliques em **iniciar.bat** nesta pasta. Mantenha a janela aberta; Ctrl+C encerra o processo. No computador original, as dependências já foram instaladas. Em uma cópia nova, o iniciador instala as dependências com npm. O iniciador reconhece o Node do runtime do Codex ou um Node instalado normalmente.

Endereço: **http://127.0.0.1:8786**.

Em outro computador, instale Node.js 24 LTS com npm e execute nesta pasta:

```powershell
npm install
npm run dev
```

Para a versão de produção:

```powershell
npm run build
npm start
```

Os comandos equivalentes sem npm, com dependências instaladas, são `node server/index.mjs`, `node node_modules/typescript/bin/tsc --noEmit`, `node node_modules/vite/bin/vite.js build` e `node node_modules/tsx/dist/cli.mjs --test tests/*.test.ts`.

## Uso

- **Simular** abre o placar editável de uma partida. A simulação é iniciada no placar real mais recente. Somente os botões +/− alteram a classificação; os valores não aceitam digitação e não podem ficar abaixo do placar real atual. O botão − fica desabilitado no limite do placar real; a proteção também vale para novos gols reais recebidos durante a simulação. Várias partidas podem ser simuladas juntas, inclusive antes do início.
- **Restaurar** remove uma alteração individual; **Restaurar todos os placares reais** encerra a simulação e mostra os resultados reais mais recentes.
- Os resultados reais continuam atualizando durante as simulações. Nunca sobrescrevem um placar simulado.
- Clique no nome de um clube para consultar seus onze titulares e os indicadores. Sem escalação oficial aparece **PENDENTE**. Não se presume motivo de ausência.
- A edição de placares está disponível em **Simular**, em cada partida. Não há entrada manual separada nem painel de configurações. A exportação de backup fica no rodapé.
- Palmeiras campeão da Libertadores e Boca Juniors campeão da Sul-Americana são fatos fixos. A ordem dos finalistas Palmeiras e Grêmio na Copa do Brasil produz a mesma distribuição neste contexto, considerando o título continental do Palmeiras; por isso não há seletor dessa final na interface.
- O painel de acontecimentos guarda até 300 registros **reais**, exclusivamente de partidas iniciadas. Simulações, entrada manual e correções em pré-jogo não são registradas. O histórico anterior de testes foi limpo.

## Atualização e destaques

ESPN e ge (local) ou ESPN e 365Scores (GitHub Pages) são consultados em paralelo. Cada resposta válida chega à interface imediatamente, sem esperar pela outra fonte, por um fluxo HTTP local. O primeiro placar atualizado é adotado; a fonte de cada alteração aparece na partida. Uma fonte atrasada não reduz automaticamente o placar. Correção pela fonte que informou o placar é aceita; redução divergente de outra fonte aguarda confirmação e recebe aviso na partida. Sem um timestamp oficial comum, não é possível garantir qual divergência representa um gol anulado, por isso o aviso é preservado até reconciliação.

O cabeçalho mostra uma contagem regressiva até 02/12/2026 às 21h30 de Brasília. Na simulação, o placar real permanece em cima e os campos menores do placar simulado ficam alinhados logo abaixo.

Padrão: 30 segundos. As opções 5, 10 e 15 segundos estão disponíveis, mas as duas fontes têm **mínimo efetivo de 30 segundos** por cautela, pois os endpoints não têm cota contratual pública identificada. A interface explica isso; não promete latência de 5 segundos. Há atualização manual e pausa.

Toda atualização bem-sucedida destaca o cabeçalho por aproximadamente cinco segundos, mesmo sem mudanças. Gols, correções de placar, pontos, vitórias, saldo, gols pró, posição e situação destacam somente os elementos alterados. Linhas mudam de posição com transição. Os efeitos ficam sempre ativos, conforme a preferência posterior do usuário. `prefers-reduced-motion` troca animações por destaque estático. Não há alerta sonoro.

Falhas mantêm o último placar válido e exibem aviso. O horário do cabeçalho corresponde à última obtenção bem-sucedida na fonte, com segundos e fuso de Brasília; cache não inventa uma nova atualização na fonte. Requisições são deduplicadas, com timeout e fila. Não há substituição por zero em caso de falha.

## Base, critérios e vagas

`data/base.json` é a base imutável da 37ª rodada, com pontos, vitórias, gols, posição e cartões da CBF, cruzada com ESPN. A classificação é sempre reconstruída dessa base. Jogos não iniciados não pontuam; jogos iniciados empatados somam um ponto; vitória soma três pontos e uma vitória.

O motor aplica pontos, vitórias, saldo, gols pró, confronto direto entre exatamente dois clubes (pontos e saldo dos dois jogos), vermelhos e amarelos. Empate ainda não resolvido depende de sorteio e é marcado como provisório. Dados faltantes impedem afirmar um desempate definitivo; a posição original apenas estabiliza a apresentação. Não se considera confronto direto entre três ou mais clubes.

As regras ficam em `src/model.ts`, separadas do componente de interface. A distribuição considera quatro vagas diretas e uma preliminar da liga, os títulos continentais, campeão/vice da Copa do Brasil, sobreposições e inelegibilidade dos rebaixados. As seis vagas de Sula são dos melhores ainda não classificados à Libertadores. Não existe G8 fixo.

Com os resultados e títulos configurados, os testes confirmam: Grêmio rebaixado leva Libertadores até o 8º e Sula até o 14º; permanecendo, sua vaga direta fica com ele e a faixa de Sula alcança o 13º. Essas faixas são consequências do cenário, não constantes do motor. As etiquetas recebem asterisco somente quando a situação não está matematicamente garantida. Não há símbolo adicional para posições fixas; ? ao lado do clube indica desempate provisório. Vaga garantida aparece sem asterisco; o asterisco informa que o cálculo conservador ainda não confirmou a garantia. Posição fixa e vaga garantida são calculadas separadamente. A análise considera os jogos ainda não encerrados, todos os resultados possíveis, gols sem limite artificial e a redistribuição de vagas conforme os clubes classificados por outras competições. Limites conservadores podem manter uma situação como não confirmada, mas não transformam uma suposição sobre placares ou cartões em garantia.

Na base da 37ª rodada, Flamengo, Palmeiras, Cruzeiro e Fluminense têm posições 1–4 fixas e vaga direta garantida; Remo e Chapecoense têm posições 19–20 e rebaixamento garantidos. O São Paulo tem Sula garantida apesar de posição variável. Os jogos concluídos reduzem o conjunto de possibilidades. Simulações não transformam projeções em garantias reais.

`data/h2h.json` contém os 370 resultados oficiais anteriores à rodada final. `data/official-fixtures.json` registra referências e confrontos da tabela CBF. O número de referência identifica a rodada, evitando confundir jogos remarcados com outra rodada.

## Escalações

O histórico real das rodadas 33–37 foi obtido pela ESPN, identificado pelos confrontos da CBF e salvo em `data/lineup-history.json`. Os vinte clubes têm cinco rodadas completas, cada uma com onze titulares identificados pelo ID do atleta e `starter === true`. Reservas que entraram durante o jogo são excluídos.

O primeiro indicador mede quantos titulares atuais também iniciaram a 37ª rodada. O segundo mede quantos iniciaram pelo menos três das cinco rodadas históricas. Perfis: 11 força máxima; 7–10 titular; 4–6 misto; 0–3 reserva. É frequência estatística, não avaliação da qualidade.

Consultas automáticas das escalações atuais começam às 20h30 de Brasília. Há consulta a cada dois minutos até o início de cada partida, inclusive depois dos onze confirmados, para captar mudanças tardias. Os dados obtidos são conservados e o botão de detalhes permite consultar novamente.

Para refazer o histórico: `node server/sync-history.mjs`. Esse processo pode levar alguns minutos, pois respeita a fila de requisições. Ele cruza IDs de eventos ESPN com mandante/visitante da tabela oficial, sem inferir rodadas pela ordem cronológica.

## Persistência e integração

Base, preferências, últimos resultados, simulações, histórico e configurações ficam em `localStorage` do navegador. A base e o histórico também são distribuídos em arquivos; o backend salva cache em `data/cache`. Não limpe os dados do navegador se quiser preservar as simulações. A exportação de backup gera JSON; não há importação automática pela interface.

O backend escuta somente `127.0.0.1`. Nenhuma chave privada é enviada ao navegador. `.env.example` documenta a porta; o arquivo não é carregado automaticamente. Para outra porta no PowerShell, defina `$env:PORT=8787` antes de iniciar. Se alterar a porta, atualize também o cadastro da central.

Para trocar a fonte, implemente o contrato do objeto `espnProvider` em `server/provider.mjs`: `name`, `minimumInterval`, `scores()`, `summary()` e `schedule()`, mantendo o formato normalizado ou adaptando o normalizador no backend. O adaptador do ge fica em `server/ge-provider.mjs`. A seleção concorrente e a reconciliação ficam em `server/scores-hub.mjs`; novos provedores de placar podem seguir o contrato `id`, `name`, `scores()` e `updatedAt`. A interface e o motor de classificação não precisam conhecer os endpoints externos. Ajuste os caches e a frequência mínima ao contrato da nova fonte. Chaves devem ficar apenas no ambiente do backend.

## Testes e validação

```powershell
npm test
npm run build
```

66 testes automatizados cobrem classificação, cenários coletivos, Grêmio/Mirassol, redistribuição de vagas, desempates, não acumulação de pontos, gol/anulação, não duplicação de eventos, separação real/simulado, escalações pendentes, IDs, titulares, limiar de três jogos, cache, falha temporária e HTTP 429.

A interface foi verificada em Full HD: dez partidas e vinte clubes simultâneos, simulação individual, atualização real durante simulação, restauração, mudança de posição e situação, destaque de células, detalhes de escalação e temas claro/escuro. Várias simulações abertas  podem exigir rolagem. O cadastro foi validado nos três arquivos da central e em seus dois registros de aplicativos.

## Limitações conhecidas

Os endpoints ESPN e ge são públicos, mas não são APIs contratadas nem têm SLA/cota pública garantida. Pode atrasar, bloquear ou alterar o formato; veja `FONTES.md`. Acesso bem-sucedido não equivale a licença de redistribuição. O aplicativo foi preparado para uso pessoal local.

Cartões e motivos de ausência dependem da cobertura da fonte. Quando cartões da rodada faltam, o motor não presume zero para resolver empate; marca a ordenação como provisória. Em simulações de gols são preservados os cartões acumulados da base e os cartões reais conhecidos da rodada, sem acrescentar cartões hipotéticos; desempates que dependem deles ficam provisórios. A simulação pré-jogo usa a hipótese explícita de nenhum cartão adicional. Grêmio 1 × 0 Mirassol, sem novos cartões, coloca Mirassol à frente: ambos com 10 vermelhos, Mirassol com 95 amarelos e Grêmio com 96. A interface informa quando os cartões estão sendo usados no desempate e mostra os totais no tooltip do clube. Lesão, suspensão ou opção técnica não são deduzidas de uma ausência. Não há feed automático de motivos confirmados nesta versão.

O ge foi validado para placares e status básico em uma chamada com os dez jogos. Esse endpoint não informa minutos detalhados, cartões ou escalações; esses dados continuam vindo da ESPN. Se somente o ge funcionar, eles podem ficar indisponíveis ou conservar a última informação conhecida.

Para alterar um resultado, use Simular. Os placares reais permanecem separados e continuam atualizando.

Não foi possível validar latência durante partidas em andamento, pois os dez jogos estavam não iniciados na execução dos testes. A indisponibilidade foi exercitada com respostas simuladas exclusivamente nos testes, nunca apresentada como dado esportivo real.

A prévia de teste do Corinthians está desativada. Com o app aberto, as escalações são consultadas automaticamente a cada dois minutos desde 20h30 (uma hora antes), inclusive após a primeira confirmação, até o início de cada jogo. Cartões são consultados no resumo da ESPN após o início, a cada 60 segundos, com duas consultas simultâneas; dependem da disponibilidade da fonte e podem chegar depois dos gols. Dados ausentes não são tratados como zero.

Ensaio isolado da rodada validado: início em 0×0, gol, correção pelo VAR, cartões, falha, recuperação e encerramento. Respostas de placar com horário anterior à consulta de cartões não sobrescrevem esses cartões. Nenhum resultado fictício do ensaio é gravado no app ou no histórico real.

Os titulares são exibidos por posição informada pela ESPN: goleiro, lateral direito, zagueiros da direita para a esquerda, lateral esquerdo, volantes, meias e atacantes. Formações diferentes mantêm suas posições reais; posições ausentes ficam ao final, sem atribuição presumida.

Atualização ao vivo: consultas de placar no navegador ignoram o cache HTTP, mantendo somente cache interno de 30 segundos. O agendamento conta desde o início da consulta, sem acrescentar a duração da resposta ao intervalo escolhido. Ao voltar para a aba, o app consulta novamente se a atualização automática estiver ativa. O statusGroup 3 do 365Scores foi validado com resposta real de partidas em andamento. O intervalo de consulta não garante o prazo de publicação do evento pelas fontes.

Aviso de gol: toque em Ativar som para liberar o áudio e ouvir o teste. Testar som repete o aviso. O som vale para aumentos reais de placar de qualquer jogo após a primeira consulta da sessão; não toca em simulações, anulações, respostas repetidas ou carregamento inicial. A preferência de som é lembrada após recarregar. O app tenta retomar o áudio ao voltar à tela; se o navegador exigir interação, mostra Retomar som e também tenta liberar no próximo toque. Com o som solicitado, tenta manter a tela ligada por Screen Wake Lock enquanto o app estiver visível, mostrando se a solicitação foi aceita. Desligar o som libera a tela. O sistema pode negar ou revogar a solicitação. Mantenha o app em primeiro plano e o volume ligado; execução com tela bloqueada depende do navegador e não é garantida.
