import fs from 'node:fs/promises';
import {getJSON,fetchedAt} from './provider.mjs';

export const GE_URL='https://api.globoesporte.globo.com/tabela/d1a37fa4-e948-43a6-ba53-ab24ab3a45b1/fase/fase-unica-campeonato-brasileiro-2026/rodada/38/jogos/';
const teamIds=JSON.parse(await fs.readFile('data/ge-team-map.json','utf8'));

export function normalizeGE(data,expected){
  if(!Array.isArray(data)||data.length!==10)throw Error('ge: esperados dez jogos');
  const matches=data.map(game=>{
    const home=teamIds[game.equipes?.mandante?.id],away=teamIds[game.equipes?.visitante?.id];
    const canonical=expected.find(m=>m.home===home&&m.away===away);
    if(!canonical||!game.data_realizacao?.startsWith('2026-12-02'))throw Error('ge: confronto ou data divergente');
    const score=value=>{
      if(value===null||value===undefined)return null;
      if(!Number.isInteger(value)||value<0||value>99)throw Error('ge: placar inválido');
      return value;
    };
    const hg=score(game.placar_oficial_mandante),ag=score(game.placar_oficial_visitante);
    const ended=game.transmissao?.broadcast?.id==='ENCERRADA';
    const state=ended?'post':game.jogo_ja_comecou?'in':'pre';
    if(state!=='pre'&&(hg===null||ag===null))throw Error('ge: jogo iniciado sem placar válido');
    return {id:canonical.id,home,away,hg,ag,state,status:ended?'Encerrado':state==='in'?'Em andamento':'Não iniciado',minute:'',date:canonical.date};
  });
  if(new Set(matches.map(m=>m.id)).size!==10)throw Error('ge: jogos duplicados');
  return matches;
}

export function createGEProvider(expected){
  return {id:'ge',name:'ge',minimumInterval:30000,async scores(){
    const matches=normalizeGE(await getJSON(GE_URL,30000),expected);
    this.updatedAt=fetchedAt(GE_URL);
    return matches;
  }};
}
