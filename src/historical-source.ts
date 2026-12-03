import originalFixtures from '../data/official-fixtures.json';
import originalFinal from '../data/final-results.json';
import originalOrder from '../data/final-standings.json';
import base from '../data/base.json';
export type Game={round:number;home:string;away:string;hg:number;ag:number;date?:string;id?:string};
export type HistoricalBase={source:string;sourceUrl:string;games:Game[];finalOrder:string[]};
export const originalBase:HistoricalBase={source:'CBF (rodadas 1–37); ESPN e ge (rodada 38), conferidos em 03/12/2026',sourceUrl:originalFinal.sourceUrl,games:[...originalFixtures,...originalFinal.matches.map(m=>({...m,round:38}))],finalOrder:[...originalOrder].sort((a,b)=>a.rank-b.rank).map(t=>t.id)};
export function validateHistoricalBase(input:unknown):asserts input is HistoricalBase{
 const d=input as HistoricalBase,ids=new Set(base.teams.map(t=>t.id));
 if(!d||typeof d.source!=='string'||!d.source.trim()||typeof d.sourceUrl!=='string'||!/^https?:\/\//.test(d.sourceUrl)||!Array.isArray(d.games)||d.games.length!==380||!Array.isArray(d.finalOrder)||d.finalOrder.length!==20||new Set(d.finalOrder).size!==20||d.finalOrder.some(id=>!ids.has(id)))throw Error('Base inválida: informe fonte, link, 380 partidas e finalOrder com os 20 IDs dos clubes.');
 const pairs=new Set<string>();
 for(let r=1;r<=38;r++){const round=d.games.filter(g=>g.round===r),teams=new Set(round.flatMap(g=>[g.home,g.away]));if(round.length!==10||teams.size!==20)throw Error(`Rodada ${r}: são exigidos dez jogos e vinte clubes distintos.`);for(const g of round){const pair=g.home+'-'+g.away;if(!ids.has(g.home)||!ids.has(g.away)||g.home===g.away||!Number.isInteger(g.hg)||!Number.isInteger(g.ag)||g.hg<0||g.ag<0||g.hg>99||g.ag>99||pairs.has(pair))throw Error(`Partida inválida ou duplicada na rodada ${r}.`);pairs.add(pair)}}
}
export function getHistoricalBase():HistoricalBase{try{if(typeof localStorage==='undefined')return originalBase;const raw=localStorage.getItem('br26-historical-base');if(!raw)return originalBase;const d=JSON.parse(raw);validateHistoricalBase(d);return d}catch{return originalBase}}
export const historicalBase=getHistoricalBase();
