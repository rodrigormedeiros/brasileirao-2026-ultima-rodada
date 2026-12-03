// Campeonato encerrado: servir arquivos locais, sem consultar provedores.
import base from '../data/base.json';
import h2h from '../data/h2h.json';
import histories from '../data/lineup-history.json';
import final from '../data/final-results.json';
import {historicalBase,originalBase} from './historical-source';
import {history} from './evolution-model';
export const pagesMode=import.meta.env.MODE==='pages';
export async function clientApi(path:string):Promise<any>{
 if(path==='/api/bootstrap'){
  if(historicalBase===originalBase)return {base,h2h,...final,sources:[],minInterval:0};
  return {base:{...base,teams:history[36].map(t=>({...t,rank:t.pos}))},h2h:historicalBase.games.filter(g=>g.round<=37),...final,matches:historicalBase.games.filter(g=>g.round===38).map((g,i)=>({...g,id:g.id||'manual-'+i,state:'post',status:'Encerrado',minute:'',date:g.date||''})),source:historicalBase.source,sources:[],minInterval:0};
 }
 if(path==='/api/histories')return histories;
 if(path.startsWith('/api/history/'))return {history:(histories as Record<string,unknown>)[path.split('/').pop()!]||[]};
 throw Error('Integração ao vivo desativada: campeonato encerrado.');
}
export async function refreshScores(_apply:(data:any)=>void){throw Error('Atualizações ao vivo desativadas.');}
