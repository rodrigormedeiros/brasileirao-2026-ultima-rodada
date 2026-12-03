// @ts-expect-error Shared cards adapter is unit tested.
import {extractCards} from '../shared/cards.mjs';
import base from '../data/base.json';
import h2h from '../data/h2h.json';
import histories from '../data/lineup-history.json';
import seed from '../data/scoreboard-snapshot.json';
import teamIds from '../data/365-team-map.json';
// @ts-expect-error Shared JavaScript contracts have unit tests.
import {normalize,rosters} from '../shared/espn.mjs';
// @ts-expect-error Shared JavaScript source merger.
import {createScoresHub} from '../server/scores-hub.mjs';
// @ts-expect-error Shared JavaScript 365Scores normalizer.
import {normalize365,live365URL} from '../shared/365scores.mjs';

export const pagesMode=import.meta.env.MODE==='pages';
const espnRoot='https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1';
const cache=new Map<string,{data:any;at:number}>(),pending=new Map<string,Promise<any>>();
async function onlineJSON(url:string,ttl=30000){
  const cached=cache.get(url);if(cached&&Date.now()-cached.at<ttl)return cached.data;
  if(pending.has(url))return pending.get(url);
  const request=(async()=>{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(`HTTP ${r.status}`);const data=await r.json();cache.set(url,{data,at:Date.now()});for(const [key,value] of cache)if(Date.now()-value.at>300000)cache.delete(key);return data})();
  pending.set(url,request);try{return await request}finally{pending.delete(url)}
}
const expected=normalize(seed);
const browserProviders=[
  {id:'espn',name:'ESPN',updatedAt:null as string|null,async scores(){const url=espnRoot+'/scoreboard?dates=20261202&limit=100';const data=await onlineJSON(url);const result=normalize(data);this.updatedAt=new Date(cache.get(url)!.at).toISOString();return result}},
  {id:'365',name:'365Scores',updatedAt:null as string|null,async scores(){const url=live365URL(),data=await onlineJSON(url);const result=normalize365(data,expected,teamIds);this.updatedAt=new Date(cache.get(url)!.at).toISOString();return result}}
];
let persisted;try{persisted=JSON.parse(localStorage.getItem('br26-online-latest')||'null')}catch{}
const hub=pagesMode?createScoresHub({providers:browserProviders,expected,initial:persisted?.matches?.length===10?persisted:{matches:expected,updatedAt:null},persist:async(data:any)=>{localStorage.setItem('br26-online-latest',JSON.stringify(data))}}):null;

export async function clientApi(path:string):Promise<any>{
  if(!pagesMode){const r=await fetch(path,{signal:AbortSignal.timeout(25000)});const d=await r.json();if(!r.ok)throw Error(d.error||'Falha de conexão');return d}
  if(path==='/api/bootstrap')return {base,h2h,...hub.snapshot(),minInterval:30000};
  if(path==='/api/histories')return histories;
  if(path.startsWith('/api/history/'))return {history:(histories as Record<string,unknown>)[path.split('/').pop()!]||[],note:'Rodadas 33–37 conferidas com a CBF.'};
  if(path.startsWith('/api/cards/')){
    const id=path.split('/').pop();const match=hub.snapshot().matches.find((m:any)=>m.id===id);if(!match)throw Error('Partida inválida');
    if(!['in','post','interrupted'].includes(match.state))return {skipped:true};
    const url=espnRoot+'/summary?event='+id,data=await onlineJSON(url,30000);
    return hub.updateCards(id,extractCards(data),new Date(cache.get(url)!.at).toISOString());
  }
  if(path.startsWith('/api/lineups/')){
    const id=path.split('/').pop();if(!expected.some((m:any)=>m.id===id))throw Error('Partida inválida');
    return {lineups:rosters(await onlineJSON(espnRoot+'/summary?event='+id,60000))};
  }
  throw Error('Recurso indisponível');
}

export async function refreshScores(apply:(data:any)=>void){
  if(pagesMode){const result=await hub.refresh(apply);if(result.sources.every((s:any)=>s.status==='error'))throw Error('ESPN e 365Scores indisponíveis');return}
  const response=await fetch('/api/scores/stream',{signal:AbortSignal.timeout(45000)});
  if(!response.ok||!response.body)throw Error('Falha na conexão com as fontes');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',completed=false;
  const consume=(line:string)=>{if(!line.trim())return;const d=JSON.parse(line);if(d.type==='error')throw Error(d.error);if(d.type==='snapshot'||d.type==='done')apply(d);if(d.type==='done'){completed=true;if(d.sources.every((s:any)=>s.status==='error'))throw Error('ESPN e ge indisponíveis')}};
  while(true){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);consume(line)}}
  if(buffer.trim())consume(buffer);if(!completed)throw Error('Consulta interrompida antes de concluir');
}
