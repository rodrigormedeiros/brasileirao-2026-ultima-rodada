const stat=(c,name)=>{const s=c.statistics?.find(x=>x.name===name);return s?Number(s.displayValue??s.value):undefined};
export function normalize(d){if(d.leagues?.[0]?.season?.year!==2026)throw Error('Temporada inesperada');const events=d.events||[];if(events.length!==10)throw Error(`Esperados 10 jogos; recebidos ${events.length}`);return events.map(e=>{const c=e.competitions[0],h=c.competitors.find(x=>x.homeAway==='home'),a=c.competitors.find(x=>x.homeAway==='away'),s=e.status||c.status,t=s.type;const score=x=>{if(x==null)return null;const n=Number(typeof x==='object'?x.value:x);if(!Number.isInteger(n)||n<0||n>99)throw Error('Placar inválido recebido');return n};const names={STATUS_SCHEDULED:'Não iniciado',STATUS_IN_PROGRESS:s.period===1?'Primeiro tempo':'Segundo tempo',STATUS_HALFTIME:'Intervalo',STATUS_FINAL:'Encerrado',STATUS_POSTPONED:'Adiado',STATUS_SUSPENDED:'Interrompido',STATUS_DELAYED:'Adiado',STATUS_CANCELED:'Cancelado'};return {id:e.id,home:h.team.id,away:a.team.id,hg:score(h.score),ag:score(a.score),state:t.name==='STATUS_SUSPENDED'?'interrupted':t.state,status:t.state==='in'&&s.displayClock?.includes('+')?'Acréscimos':names[t.name]||t.description,minute:s.displayClock,date:e.date,redHome:stat(h,'redCards'),redAway:stat(a,'redCards'),yellowHome:stat(h,'yellowCards'),yellowAway:stat(a,'yellowCards')}})}

const detailedPositions=new Set(['G','GK','RB','RWB','CD-R','RCB','CD','CB','CD-L','LCB','LB','LWB','DM','DM-R','DM-L','CDM','CM-R','CM','CM-L','RM','LM','AM-R','AM','AM-L','CAM','RW','CF-R','F','CF','ST','CF-L','LW']);
function rosterPosition(p,formation){
 const position=p.position?.abbreviation;
 if(detailedPositions.has(position))return {position};
 // ESPN can label confirmed starters SUB or only D/M. Formation slots still carry tactical order.
 const place=Number(p.formationPlace),backs=Number(formation?.split('-')[0]);
 const slots=backs===3?{1:0,2:10,6:20,5:25,4:30,3:40,7:50,8:51,10:62,11:64,9:71}:backs===4?{1:0,2:10,5:20,6:30,3:40,4:50,8:51,7:62,10:63,11:64,9:71}:null;
 const fallback=p.athlete.position?.abbreviation;
 const defense=backs===4?{1:'G',2:'RB',5:'CD-R',6:'CD-L',3:'LB'}:backs===3?{1:'G',2:'RWB',6:'CD-R',5:'CD',4:'CD-L',3:'LWB'}:{};
 const midfield=formation==='4-2-3-1'?{4:'DM-R',8:'DM-L',7:'AM-R',10:'AM',11:'AM-L',9:'F'}:{};
 const tactical=defense[place]||midfield[place];
 return {position:tactical||(position==='SUB'?fallback:position||fallback),...(slots&&slots[place]!==undefined?{lineupOrder:slots[place]}:{})};
}
export function rosters(d){return Object.fromEntries((d.rosters||[]).map(r=>{const players=(r.roster||[]).filter(p=>p.starter===true).map(p=>({id:String(p.athlete.id),name:p.athlete.displayName,...rosterPosition(p,r.formation)}));return [String(r.team.id),{official:players.length===11,players}]}))}
