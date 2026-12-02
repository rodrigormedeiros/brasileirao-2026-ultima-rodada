export function extractCards(summary){
  const result={};
  for(const entry of summary.boxscore?.teams||[]){
    const id=String(entry.team?.id||'');if(!id)continue;
    const value=name=>{const stat=entry.statistics?.find(s=>s.name===name),raw=stat?.displayValue??stat?.value;if(raw===undefined||raw===null||raw==='')return undefined;const n=Number(raw);return Number.isInteger(n)&&n>=0?n:undefined};
    result[id]={red:value('redCards'),yellow:value('yellowCards')};
  }
  return result;
}
export function mergeMatchCards(matches,id,cards,updatedAt){
  return matches.map(match=>{
    if(match.id!==id||match.cardsUpdatedAt&&updatedAt<match.cardsUpdatedAt)return match;
    const home=cards[match.home]||{},away=cards[match.away]||{};
    const incoming={redHome:home.red,yellowHome:home.yellow,redAway:away.red,yellowAway:away.yellow};
    const complete=Object.values(incoming).every(n=>Number.isInteger(n)&&n>=0);
    const next={...match,cardsUpdatedAt:updatedAt,cardsStatus:complete?'complete':'incomplete'};
    for(const[key,value]of Object.entries(incoming))if(Number.isInteger(value)&&value>=0)next[key]=value;
    return next;
  });
}
