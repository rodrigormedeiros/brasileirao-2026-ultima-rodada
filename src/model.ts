export type Team={id:string;name:string;logo:string;pts:number;wins:number;gf:number;ga:number;played:number;rank:number;red?:number;yellow?:number};
export type Match={id:string;home:string;away:string;hg:number|null;ag:number|null;state:string;status:string;minute:string;date:string;redHome?:number;redAway?:number;yellowHome?:number;yellowAway?:number;cardState?:string;cardsUpdatedAt?:string;cardsStatus?:'complete'|'incomplete';scoreSource?:string;scoreObservedAt?:string;conflict?:{source:string;hg:number|null;ag:number|null;reason:string}};
export type Score={hg:number;ag:number};
export function simulationScore(real:Pick<Match,'hg'|'ag'>,hg=real.hg??0,ag=real.ag??0):Score{
 const clamp=(value:number,floor:number)=>Math.max(floor,Math.min(99,Number.isFinite(value)?Math.trunc(value):floor));
 return {hg:clamp(hg,real.hg??0),ag:clamp(ag,real.ag??0)};
}
export type Rules={groups:number;pre:number;sula:number;continental:string[];cupChampion:string;cupRunner:string;provisional:boolean;ineligible:string[]};
export type Row=Team & {pos:number;delta:number;situation:string;provisional:boolean;cardAssumption?:boolean;cardsUncertain?:boolean;tieBreak?:string};
export type Player={id:string;name:string;position?:string;lineupOrder?:number};
export function positionAbbreviation(position?:string):string{
 const labels:Record<string,string>={G:'GOL',GK:'GOL',RB:'LD',RWB:'LD',LB:'LE',LWB:'LE',D:'DEF',CD:'ZAG',CB:'ZAG','CD-R':'ZAG',RCB:'ZAG','CD-L':'ZAG',LCB:'ZAG',DM:'VOL',CDM:'VOL','DM-R':'VOL','DM-L':'VOL',M:'MEI',CM:'MEI','CM-R':'MEI','CM-L':'MEI',RM:'MEI',LM:'MEI',AM:'MEI',CAM:'MEI','AM-R':'MEI','AM-L':'MEI',F:'ATA',CF:'ATA',ST:'ATA',RW:'ATA',LW:'ATA','CF-R':'ATA','CF-L':'ATA'};
 return labels[position||'']||'';
}
// Presentation only: preserve the actual formation and never assign invented roles.
export function orderedLineup(players:Player[]):Player[]{
 const order:Record<string,number>={G:0,GK:0,RB:10,RWB:10,'CD-R':20,RCB:20,CD:25,CB:25,D:25,'CD-L':30,LCB:30,LB:40,LWB:40,DM:50,'DM-R':50,'DM-L':51,CDM:50,'CM-R':52,CM:53,'CM-L':54,M:55,RM:60,LM:61,'AM-R':62,AM:63,'AM-L':64,CAM:63,RW:70,'CF-R':70,F:71,CF:71,ST:71,'CF-L':72,LW:72};
 return players.map((player,index)=>({player,index})).sort((a,b)=>(a.player.lineupOrder??order[a.player.position||'']??100)-(b.player.lineupOrder??order[b.player.position||'']??100)||a.index-b.index).map(x=>x.player);
}
export type Lineup={official:boolean;simulated?:boolean;players:Player[]};
export type HistoryRound={round:number;players:Player[]};
export type H2H={home:string;away:string;hg:number;ag:number};
export const defaultRules:Rules={groups:4,pre:1,sula:6,continental:['2029'],cupChampion:'2029',cupRunner:'6273',provisional:true,ineligible:[]};
export function effective(matches:Match[],sim:Record<string,Score>):Match[]{return matches.map(m=>sim[m.id]?{...m,...simulationScore(m,sim[m.id].hg,sim[m.id].ag),cardState:m.state,state:'sim'}:m)}
export function standings(base:Team[],matches:Match[],rules:Rules,h2h:H2H[]=[]):Row[]{
 const rows:Row[]=base.map(t=>({...t,pos:0,delta:0,situation:'',provisional:false}));const by=new Map(rows.map(t=>[t.id,t]));
 for(const m of matches){if(!['in','post','sim','interrupted'].includes(m.state)||m.hg===null||m.ag===null)continue;const h=by.get(m.home),a=by.get(m.away);if(!h||!a)continue;
 h.gf+=m.hg;h.ga+=m.ag;a.gf+=m.ag;a.ga+=m.hg;h.played++;a.played++;
 if(m.hg===m.ag){h.pts++;a.pts++}else{const w=m.hg>m.ag?h:a;w.pts+=3;w.wins++}
 const simulated=m.state==='sim';const preSimulation=simulated&&(!m.cardState||m.cardState==='pre');for(const [t,r,y] of [[h,m.redHome,m.yellowHome],[a,m.redAway,m.yellowAway]] as const){const red=r??(preSimulation?0:undefined),yellow=y??(preSimulation?0:undefined);t.red=red==null||t.red==null?undefined:t.red+red;t.yellow=yellow==null||t.yellow==null?undefined:t.yellow+yellow;if(simulated)t.cardAssumption=true;if(m.cardsStatus==='incomplete')t.cardsUncertain=true}
 }
 const first=(a:Row,b:Row)=>b.pts-a.pts||b.wins-a.wins||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
 rows.sort(first);for(let i=0;i<rows.length;){let end=i+1;while(end<rows.length&&first(rows[i],rows[end])===0)end++;const group=rows.slice(i,end);
 group.sort((a,b)=>{if(group.length===2){const games=[...h2h,...matches.filter(m=>['in','post','sim','interrupted'].includes(m.state)&&m.hg!==null&&m.ag!==null).map(m=>({...m,hg:m.hg!,ag:m.ag!}))].filter(m=>(m.home===a.id&&m.away===b.id)||(m.home===b.id&&m.away===a.id));if(games.length!==2){a.provisional=b.provisional=true;return a.rank-b.rank}let ap=0,bp=0,sg=0;for(const m of games){const x=m.home===a.id?m.hg:m.ag,y=m.home===a.id?m.ag:m.hg;ap+=x>y?3:x===y?1:0;bp+=y>x?3:x===y?1:0;sg+=x-y}if(ap!==bp)return bp-ap;if(sg)return -sg}
 if(a.cardAssumption||b.cardAssumption||a.cardsUncertain||b.cardsUncertain)a.provisional=b.provisional=true;
 if(a.red==null||b.red==null){a.provisional=b.provisional=true;a.tieBreak=b.tieBreak='Cartões vermelhos da rodada indisponíveis: ordem não confirmada';return a.rank-b.rank}if(a.red!==b.red){a.tieBreak=b.tieBreak='Menor número de cartões vermelhos';return a.red-b.red;}
 if(a.yellow==null||b.yellow==null){a.provisional=b.provisional=true;a.tieBreak=b.tieBreak='Cartões amarelos da rodada indisponíveis: ordem não confirmada';return a.rank-b.rank}if(a.yellow!==b.yellow){a.tieBreak=b.tieBreak='Menor número de cartões amarelos';return a.yellow-b.yellow;}a.provisional=b.provisional=true;return a.rank-b.rank});rows.splice(i,group.length,...group);i=end}
 rows.forEach((t,i)=>{t.pos=i+1;t.delta=t.rank-t.pos;if(i>=rows.length-4)t.situation='REBAIXADO'});
 const qualifications=qualificationForOrder(rows.map(t=>t.id),rules);for(const t of rows)t.situation=qualifications.get(t.id)||'';return rows;
}

export function lineupMetrics(current:Lineup|undefined,history:HistoryRound[]){
 const valid=history.filter(h=>h.round>=33&&h.round<=37&&h.players.length===11&&new Set(h.players.map(p=>p.id)).size===11);const counts=new Map<string,number>();for(const h of valid)for(const p of h.players)counts.set(p.id,(counts.get(p.id)||0)+1);
 const previous=valid.find(h=>h.round===37);const pending=!(current?.official||current?.simulated)||current.players.length!==11||new Set(current.players.map(p=>p.id)).size!==11;
 const sufficient=new Set(valid.map(h=>h.round)).size===5;const last=pending||!previous?null:current!.players.filter(p=>previous.players.some(q=>q.id===p.id)).length;
 const core=pending||!sufficient?null:current!.players.filter(p=>(counts.get(p.id)||0)>=3).length;
 return {last,core,counts,previous:previous?.players||[],profile:pending?'PENDENTE':core===null?'DADOS INSUFICIENTES':core===11?'FORÇA MÁXIMA':core>=7?'TITULAR':core>=4?'MISTO':'RESERVA'};
}
export type Log={id:string;time:string;text:string;kind:'real'|'sim'};
export function scoreEvents(old:Match[],next:Match[],kind:'real'|'sim',time=new Date().toISOString()):Log[]{return next.flatMap(m=>{if(kind==='real'&&!['in','post','interrupted'].includes(m.state))return [];const p=old.find(x=>x.id===m.id);if(!p||p.hg===null||p.ag===null||m.hg===null||m.ag===null||(p.hg===m.hg&&p.ag===m.ag))return [];const correction=m.hg<p.hg||m.ag<p.ag;return [{id:`${time}-${m.id}-${m.hg}-${m.ag}-${kind}`,time,kind,text:`${correction?'Gol anulado / correção':'Gol / alteração de placar'}: ${m.home} ${p.hg} × ${p.ag} ${m.away} → ${m.hg} × ${m.ag}`} ]})}

export function qualificationForOrder(order:string[],rules:Rules):Map<string,string>{
 const result=new Map<string,string>();for(const id of order.slice(-4))result.set(id,'REBAIXADO');
 const eligible=(id:string)=>order.includes(id)&&result.get(id)!=='REBAIXADO'&&!rules.ineligible.includes(id);
 const assigned=new Map<string,string>();for(const id of rules.continental)if(eligible(id))assigned.set(id,'LIBERTA');
 const allocate=(kind:string)=>{const id=order.find(id=>eligible(id)&&(kind==='LIBERTA'?assigned.get(id)!=='LIBERTA':!assigned.has(id)));if(id){const old=assigned.get(id);assigned.set(id,kind);if(kind==='LIBERTA'&&old==='PRÉ-LIBERTA')allocate('PRÉ-LIBERTA')}};
 for(let i=0;i<rules.groups;i++)allocate('LIBERTA');for(let i=0;i<rules.pre;i++)allocate('PRÉ-LIBERTA');
 const c=rules.cupChampion,v=rules.cupRunner;
 if(c){if(eligible(c)&&assigned.get(c)!=='LIBERTA'){const old=assigned.get(c);assigned.set(c,'LIBERTA');if(old)allocate(old)}else if(v&&eligible(v)&&assigned.get(v)!=='LIBERTA'){const old=assigned.get(v);assigned.set(v,'LIBERTA');if(old)allocate(old)}else allocate('LIBERTA');if(v){if(eligible(v)&&!assigned.has(v))assigned.set(v,'PRÉ-LIBERTA');else allocate('PRÉ-LIBERTA')}}
 for(let i=0;i<rules.sula;i++)allocate('SULA');for(const[id,situation]of assigned)result.set(id,situation);return result;
}
export type Certainty={minPosition:number;maxPosition:number;positionGuaranteed:boolean;situations:Set<string>;situationGuaranteed:boolean};
type FinalOption={pts:number;wins:number;minSG:number;maxSG:number;minGF:number;maxGF:number;game:string;result:string};
/** Conservative mathematical bounds, with no assumed maximum score or invented cards.
 * Unfinished games may end with any legal score; only concluded games are fixed.
 * Unresolved ties are allowed in either order. This may leave extra provisional
 * marks, but cannot claim a guarantee from an arbitrary 1-0 score assumption.
 */
export function analyzeCertainty(base:Team[],matches:Match[],rules:Rules,h2h:H2H[]=[]):Map<string,Certainty>{
 const answer=new Map<string,Certainty>();if(!base.length)return answer;
 const finished=matches.filter(m=>m.state==='post'&&m.hg!==null&&m.ag!==null);
 const current=standings(base,finished,rules,h2h);
 const options=new Map<string,FinalOption[]>();
 for(const team of current){const game=matches.find(m=>m.home===team.id||m.away===team.id);const sg=team.gf-team.ga;
 if(game?.state==='post'&&game.hg!==null&&game.ag!==null){options.set(team.id,[{pts:team.pts,wins:team.wins,minSG:sg,maxSG:sg,minGF:team.gf,maxGF:team.gf,game:game.id,result:'F'}]);continue}
 options.set(team.id,[
 {pts:team.pts,wins:team.wins,minSG:-Infinity,maxSG:sg-1,minGF:team.gf,maxGF:Infinity,game:game?.id||team.id,result:'L'},
 {pts:team.pts+1,wins:team.wins,minSG:sg,maxSG:sg,minGF:team.gf,maxGF:Infinity,game:game?.id||team.id,result:'D'},
 {pts:team.pts+3,wins:team.wins+1,minSG:sg+1,maxSG:Infinity,minGF:team.gf+1,maxGF:Infinity,game:game?.id||team.id,result:'W'}]);
 }
 const couldFinishAhead=(a:string,b:string)=>options.get(a)!.some(x=>options.get(b)!.some(y=>{
 if(x.game===y.game&&x.result!=='F'&&y.result!=='F'&&!((x.result==='W'&&y.result==='L')||(x.result==='L'&&y.result==='W')||(x.result==='D'&&y.result==='D')))return false;
 if(x.pts!==y.pts)return x.pts>y.pts;if(x.wins!==y.wins)return x.wins>y.wins;
 if(x.maxSG!==y.minSG)return x.maxSG>y.minSG;if(x.maxGF!==y.minGF)return x.maxGF>y.minGF;
 // A tie may depend on direct meetings, cards or drawing lots: never invent its winner.
 return true;
 }));
 for(const t of base){const others=base.filter(o=>o.id!==t.id);const min=1+others.filter(o=>!couldFinishAhead(t.id,o.id)).length,max=1+others.filter(o=>couldFinishAhead(o.id,t.id)).length;answer.set(t.id,{minPosition:min,maxPosition:max,positionGuaranteed:min===max,situations:new Set(),situationGuaranteed:false})}
 // Only externally qualified clubs can alter how league berths are redistributed.
 // Enumerate their bounded positions and the target position. Other clubs are
 // interchangeable for qualification allocation; impossible orders are included
 // conservatively, never removed to manufacture certainty.
 const special=[...new Set([...rules.continental,rules.cupChampion,rules.cupRunner,...rules.ineligible])].filter(id=>answer.has(id));
 const ids=base.map(t=>t.id);
 for(const target of ids){const info=answer.get(target)!;let attempts=0,overflow=false;
 for(let pos=info.minPosition;pos<=info.maxPosition;pos++){
 const placed=new Map<number,string>([[pos,target]]);
 const rest=special.filter(id=>id!==target);
 const visit=(index:number)=>{if(++attempts>20000){overflow=true;return}if(index<rest.length){const id=rest[index],bound=answer.get(id)!;for(let rank=bound.minPosition;rank<=bound.maxPosition;rank++)if(!placed.has(rank)){placed.set(rank,id);visit(index+1);placed.delete(rank);if(overflow)return}return}
 const remaining=ids.filter(id=>![...placed.values()].includes(id));const order=ids.map((_,i)=>placed.get(i+1)||remaining.shift()!);info.situations.add(qualificationForOrder(order,rules).get(target)||'');};visit(0);if(overflow)break;
 }
 info.situationGuaranteed=!overflow&&info.situations.size===1;
 }
 return answer;
}

export function nextRefreshAt(started:number,finished:number,seconds:number):number{return Math.max(finished+1000,started+Math.max(seconds,30)*1000)}

export function hasNewRealGoal(previous:Match[],next:Match[]):boolean{return next.some(m=>{const old=previous.find(p=>p.id===m.id);return ['in','post','interrupted'].includes(m.state)&&!!old&&old.hg!==null&&old.ag!==null&&m.hg!==null&&m.ag!==null&&m.hg>=old.hg&&m.ag>=old.ag&&(m.hg>old.hg||m.ag>old.ag)})}
