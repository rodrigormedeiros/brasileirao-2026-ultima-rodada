export const SCORES365_URL='https://webws.365scores.com/web/games/?appTypeId=5&langId=10&timezoneName=America%2FSao_Paulo&userCountryId=21&competitions=113&startDate=02%2F12%2F2026&endDate=02%2F12%2F2026&showOdds=false&withTop=false';
export function normalize365(data,expected,teamIds){
  const games=data.games?.filter(g=>g.competitionId===113&&g.roundNum===38);
  if(!games||games.length!==10)throw Error('365Scores: esperados dez jogos da rodada 38');
  const matches=games.map(g=>{
    const home=teamIds[g.homeCompetitor?.id],away=teamIds[g.awayCompetitor?.id];
    const canonical=expected.find(m=>m.home===home&&m.away===away);
    if(!canonical||Date.parse(g.startTime)!==Date.parse(canonical.date))throw Error('365Scores: confronto ou data divergente');
    const state=g.statusGroup===2?'pre':g.statusGroup===4?'post':[1,3].includes(g.statusGroup)?'in':null;
    if(!state)throw Error('365Scores: status não reconhecido');
    const score=value=>{
      if(state==='pre'&&(value===-1||value==null))return null;
      if(!Number.isInteger(value)||value<0||value>99)throw Error('365Scores: placar inválido');
      return value;
    };
    const minute=state==='in'?(g.gameTimeDisplay||`${Math.floor(g.gameTime)}'`):'';
    const status=state==='pre'?'Não iniciado':state==='post'?'Encerrado':/half.?time|interval/i.test(g.statusText)?'Intervalo':g.gameTime>90?'Acréscimos':g.gameTime<=45?'Primeiro tempo':'Segundo tempo';
    return {...canonical,hg:score(g.homeCompetitor.score),ag:score(g.awayCompetitor.score),state,status,minute};
  });
  if(new Set(matches.map(m=>m.id)).size!==10)throw Error('365Scores: jogos duplicados');
  return matches;
}

// Rotate the URL with the polling window: the provider CDN otherwise caches games for an hour.
export const live365URL=(now=Date.now())=>SCORES365_URL+'&_live='+Math.floor(now/30000);
