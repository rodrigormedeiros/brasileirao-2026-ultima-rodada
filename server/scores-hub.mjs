import {mergeMatchCards} from '../shared/cards.mjs';
const rank={pre:0,in:1,interrupted:1,post:2};
const sameScore=(a,b)=>a?.hg===b?.hg&&a?.ag===b?.ag;

// Preserve ESPN-only fields when ge wins the score race.
function metadata(current,incoming,observedAt){
  const next={...current};
  const progressing=(rank[incoming.state]??0)>=(rank[current.state]??0);
  if(progressing){
    next.state=incoming.state;
    if(incoming.status!=='Em andamento'||current.state==='pre')next.status=incoming.status;
    if(incoming.minute){
      const oldMinute=parseInt(current.minute)||0,newMinute=parseInt(incoming.minute)||0;
      if(newMinute>=oldMinute)next.minute=incoming.minute;
    }
  }
  for(const key of ['redHome','redAway','yellowHome','yellowAway']){
    if((!current.cardsUpdatedAt||observedAt>=current.cardsUpdatedAt)&&Number.isInteger(incoming[key])&&incoming[key]>=0)next[key]=incoming[key];
  }
  return next;
}

export function mergeScores(current,incoming,source,observedAt,observations){
  return current.map(previous=>{
    const candidate=incoming.find(m=>m.id===previous.id);
    if(!candidate)return previous;
    let next=metadata(previous,candidate,observedAt);
    const hasScore=candidate.hg!==null&&candidate.ag!==null;
    if(!hasScore)return next;
    if(candidate.state==='pre'&&previous.state!=='pre')return {...next,conflict:{source,hg:candidate.hg,ag:candidate.ag,reason:'Fonte ainda em pré-jogo'}};
    const equal=sameScore(previous,candidate);
    if(equal)return {...next,conflict:previous.conflict?.source===source?undefined:previous.conflict};
    const decreases=previous.hg!==null&&previous.ag!==null&&(candidate.hg<previous.hg||candidate.ag<previous.ag);
    const newerThanAccepted=!previous.scoreObservedAt||observedAt>previous.scoreObservedAt;
    const corroborated=Object.entries(observations).some(([id,observation])=>id!==source&&observation.observedAt>=previous.scoreObservedAt&&sameScore(observation.matches.find(m=>m.id===previous.id),candidate));
    if(!newerThanAccepted||(decreases&&previous.scoreSource&&previous.scoreSource!==source&&!corroborated)){
      return {...next,conflict:{source,hg:candidate.hg,ag:candidate.ag,reason:'Placar divergente; aguardando confirmação para evitar regressão'}};
    }
    return {...next,hg:candidate.hg,ag:candidate.ag,scoreSource:source,scoreObservedAt:observedAt,conflict:undefined};
  });
}

export function createScoresHub({providers,initial,expected,persist=async()=>{}}){
  let current=initial.matches,updatedAt=initial.updatedAt||null,inflight;
  let persistence=Promise.resolve();
  const listeners=new Set(),observations={};
  const statuses=Object.fromEntries(providers.map(p=>[p.id,{id:p.id,name:p.id==='espn'?'ESPN':p.name,status:'pending',updatedAt:null}]));
  const snapshot=()=>({matches:current,updatedAt,source:providers.map(p=>p.label||p.name).join(' + '),sources:Object.values(statuses)});
  function emit(){const data=snapshot();for(const listener of listeners){try{listener(data)}catch{}}}
  function valid(matches){
    if(matches.length!==expected.length||new Set(matches.map(m=>m.id)).size!==expected.length)throw Error('Quantidade de partidas inválida');
    if(matches.some(m=>!expected.some(e=>e.id===m.id&&e.home===m.home&&e.away===m.away)))throw Error('Confrontos divergentes da rodada validada');
  }
  async function run(){
    await Promise.allSettled(providers.map(async provider=>{
      try{
        const matches=await provider.scores();valid(matches);
        const observedAt=provider.updatedAt||new Date().toISOString();
        statuses[provider.id]={...statuses[provider.id],status:'ok',updatedAt:observedAt,error:undefined};
        if(!observations[provider.id]||observedAt>observations[provider.id].observedAt){
          observations[provider.id]={matches,observedAt};
          current=mergeScores(current,matches,provider.id,observedAt,observations);
          updatedAt=!updatedAt||observedAt>updatedAt?observedAt:updatedAt;
          const data=structuredClone(snapshot());
          persistence=persistence.then(()=>persist(data)).catch(()=>{});
        }
        // Each successful source is delivered immediately, without awaiting the other.
        emit();
      }catch(error){statuses[provider.id]={...statuses[provider.id],status:'error',error:error.message};emit()}
    }));
    await persistence;
    return snapshot();
  }
  return {snapshot,updateCards(id,cards,at){current=mergeMatchCards(current,id,cards,at);const data=structuredClone(snapshot());persistence=persistence.then(()=>persist(data)).catch(()=>{});emit();return snapshot()},async refresh(listener){
    if(listener){listeners.add(listener);if(inflight)listener(snapshot())}
    if(!inflight)inflight=run().finally(()=>{inflight=null});
    try{return await inflight}finally{if(listener)listeners.delete(listener)}
  }};
}
