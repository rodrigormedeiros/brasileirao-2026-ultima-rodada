export type Team={id:string;name:string;logo:string;pts:number;wins:number;gf:number;ga:number;played:number;rank:number;red?:number;yellow?:number};
export type Match={id:string;home:string;away:string;hg:number|null;ag:number|null;state:string;status:string;minute:string;date:string;redHome?:number;redAway?:number;yellowHome?:number;yellowAway?:number;cardState?:string;scoreSource?:string;scoreObservedAt?:string;conflict?:{source:string;hg:number|null;ag:number|null;reason:string}};
export type Score={hg:number;ag:number};
export type Rules={groups:number;pre:number;sula:number;continental:string[];cupChampion:string;cupRunner:string;provisional:boolean;ineligible:string[]};
export type Row=Team & {pos:number;delta:number;situation:string;provisional:boolean;cardAssumption?:boolean;tieBreak?:string};
export type Player={id:string;name:string};
export type Lineup={official:boolean;players:Player[]};
export type HistoryRound={round:number;players:Player[]};
export type H2H={home:string;away:string;hg:number;ag:number};
export const defaultRules:Rules={groups:4,pre:1,sula:6,continental:['2029'],cupChampion:'2029',cupRunner:'6273',provisional:true,ineligible:[]};
export function effective(matches:Match[],sim:Record<string,Score>):Match[]{return matches.map(m=>sim[m.id]?{...m,...sim[m.id],cardState:m.state,state:'sim'}:m)}
export function standings(base:Team[],matches:Match[],rules:Rules,h2h:H2H[]=[]):Row[]{
 const rows:Row[]=base.map(t=>({...t,pos:0,delta:0,situation:'',provisional:false}));const by=new Map(rows.map(t=>[t.id,t]));
 for(const m of matches){if(!['in','post','sim','interrupted'].includes(m.state)||m.hg===null||m.ag===null)continue;const h=by.get(m.home),a=by.get(m.away);if(!h||!a)continue;
 h.gf+=m.hg;h.ga+=m.ag;a.gf+=m.ag;a.ga+=m.hg;h.played++;a.played++;
 if(m.hg===m.ag){h.pts++;a.pts++}else{const w=m.hg>m.ag?h:a;w.pts+=3;w.wins++}
 const simulated=m.state==='sim';const preSimulation=simulated&&(!m.cardState||m.cardState==='pre');for(const [t,r,y] of [[h,m.redHome,m.yellowHome],[a,m.redAway,m.yellowAway]] as const){const red=r??(preSimulation?0:undefined),yellow=y??(preSimulation?0:undefined);t.red=red==null||t.red==null?undefined:t.red+red;t.yellow=yellow==null||t.yellow==null?undefined:t.yellow+yellow;if(simulated)t.cardAssumption=true}
 }
 const first=(a:Row,b:Row)=>b.pts-a.pts||b.wins-a.wins||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
 rows.sort(first);for(let i=0;i<rows.length;){let end=i+1;while(end<rows.length&&first(rows[i],rows[end])===0)end++;const group=rows.slice(i,end);
 group.sort((a,b)=>{if(group.length===2){const games=[...h2h,...matches.filter(m=>['in','post','sim','interrupted'].includes(m.state)&&m.hg!==null&&m.ag!==null).map(m=>({...m,hg:m.hg!,ag:m.ag!}))].filter(m=>(m.home===a.id&&m.away===b.id)||(m.home===b.id&&m.away===a.id));if(games.length!==2){a.provisional=b.provisional=true;return a.rank-b.rank}let ap=0,bp=0,sg=0;for(const m of games){const x=m.home===a.id?m.hg:m.ag,y=m.home===a.id?m.ag:m.hg;ap+=x>y?3:x===y?1:0;bp+=y>x?3:x===y?1:0;sg+=x-y}if(ap!==bp)return bp-ap;if(sg)return -sg}
 if(a.cardAssumption||b.cardAssumption)a.provisional=b.provisional=true;
 if(a.red==null||b.red==null){a.provisional=b.provisional=true;a.tieBreak=b.tieBreak='Cartões vermelhos da rodada indisponíveis: ordem não confirmada';return a.rank-b.rank}if(a.red!==b.red){a.tieBreak=b.tieBreak='Menor número de cartões vermelhos';return a.red-b.red;}
 if(a.yellow==null||b.yellow==null){a.provisional=b.provisional=true;a.tieBreak=b.tieBreak='Cartões amarelos da rodada indisponíveis: ordem não confirmada';return a.rank-b.rank}if(a.yellow!==b.yellow){a.tieBreak=b.tieBreak='Menor número de cartões amarelos';return a.yellow-b.yellow;}a.provisional=b.provisional=true;return a.rank-b.rank});rows.splice(i,group.length,...group);i=end}
 rows.forEach((t,i)=>{t.pos=i+1;t.delta=t.rank-t.pos;if(i>=rows.length-4)t.situation='REBAIXADO'});
 const eligible=(id:string)=>!!by.get(id)&&by.get(id)!.situation!=='REBAIXADO'&&!rules.ineligible.includes(id);
 const assigned=new Map<string,string>();for(const id of rules.continental)if(eligible(id))assigned.set(id,'LIBERTA');
 const allocate=(kind:string)=>{const t=rows.find(t=>eligible(t.id)&&(kind==='LIBERTA'?assigned.get(t.id)!=='LIBERTA':!assigned.has(t.id)));if(t){const old=assigned.get(t.id);assigned.set(t.id,kind);if(kind==='LIBERTA'&&old==='PRÉ-LIBERTA')allocate('PRÉ-LIBERTA')}};
 // League slots are redistributed when their original holder qualified as continental champion.
 for(let i=0;i<rules.groups;i++)allocate('LIBERTA');
 for(let i=0;i<rules.pre;i++)allocate('PRÉ-LIBERTA');
 const c=rules.cupChampion,v=rules.cupRunner;
 if(c){const championAlready=assigned.get(c)==='LIBERTA';if(eligible(c)&&!championAlready){const old=assigned.get(c);assigned.set(c,'LIBERTA');if(old)allocate(old)}else if(v&&eligible(v)&&assigned.get(v)!=='LIBERTA'){const old=assigned.get(v);assigned.set(v,'LIBERTA');if(old)allocate(old)}else allocate('LIBERTA');
 if(v){if(eligible(v)&&!assigned.has(v))assigned.set(v,'PRÉ-LIBERTA');else allocate('PRÉ-LIBERTA')}}
 for(let i=0;i<rules.sula;i++)allocate('SULA');
 for(const t of rows){if(t.situation!=='REBAIXADO')t.situation=assigned.get(t.id)||''}return rows;
}
export function lineupMetrics(current:Lineup|undefined,history:HistoryRound[]){
 const valid=history.filter(h=>h.round>=33&&h.round<=37&&h.players.length===11&&new Set(h.players.map(p=>p.id)).size===11);const counts=new Map<string,number>();for(const h of valid)for(const p of h.players)counts.set(p.id,(counts.get(p.id)||0)+1);
 const previous=valid.find(h=>h.round===37);const pending=!current?.official||current.players.length!==11||new Set(current.players.map(p=>p.id)).size!==11;
 const sufficient=new Set(valid.map(h=>h.round)).size===5;const last=pending||!previous?null:current!.players.filter(p=>previous.players.some(q=>q.id===p.id)).length;
 const core=pending||!sufficient?null:current!.players.filter(p=>(counts.get(p.id)||0)>=3).length;
 return {last,core,counts,previous:previous?.players||[],profile:pending?'PENDENTE':core===null?'DADOS INSUFICIENTES':core===11?'FORÇA MÁXIMA':core>=8?'TITULAR':core>=4?'MISTO':'RESERVA'};
}
export type Log={id:string;time:string;text:string;kind:'real'|'sim'};
export function scoreEvents(old:Match[],next:Match[],kind:'real'|'sim',time=new Date().toISOString()):Log[]{return next.flatMap(m=>{if(kind==='real'&&!['in','post','interrupted'].includes(m.state))return [];const p=old.find(x=>x.id===m.id);if(!p||p.hg===null||p.ag===null||m.hg===null||m.ag===null||(p.hg===m.hg&&p.ag===m.ag))return [];const correction=m.hg<p.hg||m.ag<p.ag;return [{id:`${time}-${m.id}-${m.hg}-${m.ag}-${kind}`,time,kind,text:`${correction?'Gol anulado / correção':'Gol / alteração de placar'}: ${m.home} ${p.hg} × ${p.ag} ${m.away} → ${m.hg} × ${m.ag}`} ]})}
