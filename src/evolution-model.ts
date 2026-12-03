import base from '../data/base.json';
import {historicalBase} from './historical-source';
import {standings,defaultRules} from './model';
import type {Match,Row} from './model';

export type HistoricalMatch={round:number;home:string;away:string;hg:number;ag:number;date?:string;id?:string};
export type Milestone={id:string;name:string;group:string;club?:string;start:number;end:number;color:string;description:string;sources:string[];custom?:boolean;dateStart?:string;dateEnd?:string;verified?:boolean};
export const games:HistoricalMatch[]=historicalBase.games;
export const methodology='Classificação retrospectiva por rodada oficial: inclui todas as partidas de rodadas até R, independentemente da data efetiva. Não representa a tabela publicada na noite da rodada. Pontos, vitórias, saldo, gols pró, confronto direto, cartões e sorteio seguem o motor existente. Sem cartões históricos por rodada, empates não resolvidos são sinalizados como provisórios; não se inventam cartões. Rodada 38 usa a ordem final publicada pela ESPN. Posição antes de um período é a rodada oficial anterior, não a tabela cronológica antes do jogo. Indicadores de treinadores representam a gestão por rodada; ausências e suspensões individuais ainda não foram auditadas em todas as súmulas.';
export function buildHistory(input:HistoricalMatch[]=games):Row[][]{
 const empty=base.teams.map(t=>({...t,pts:0,wins:0,gf:0,ga:0,played:0,red:undefined,yellow:undefined}));
 return Array.from({length:38},(_,index)=>{
  const played=input.filter(m=>m.round<=index+1).map((m,i)=>({...m,id:m.id||String(i),state:'post',status:'Encerrado',minute:'',date:m.date||''})) as Match[];
  const rows=standings(empty,played,defaultRules);
  if(index===37&&input===games){rows.sort((a,b)=>historicalBase.finalOrder.indexOf(a.id)-historicalBase.finalOrder.indexOf(b.id));rows.forEach((t,i)=>{t.pos=i+1;t.provisional=false})}
  return rows;
 });
}
export const history=buildHistory();
export const finalTeams=history[37];
export const colors:Record<string,string>={'819':'#ed5361','2029':'#3cbd85','2022':'#6699ff','3445':'#d46c98','9967':'#69b6ff','3458':'#ff754e','2674':'#bbaeff','6079':'#f0b23d','3454':'#62c9e6','7632':'#9aa9bc','2026':'#ed8aa1','874':'#f1bc62','3456':'#64bf9e','3457':'#e78257','9169':'#c3cf63','6273':'#57b5ee','6086':'#c3a6de','1936':'#ff526b','4936':'#818ae6','9318':'#69d6af'};
const ge=(path:string)=>'https://ge.globo.com/'+path;
export const defaultMilestones:Milestone[]=[
 {id:'vojvoda-santos',name:'Juan Pablo Vojvoda — Santos',group:'Santos',club:'2674',start:1,end:7,color:'#e1a65d',verified:true,description:'Gestão da 1ª à 7ª rodada. Saída após Santos 1 × 2 Internacional, em 18/03/2026. As presenças no banco e eventuais suspensões não foram auditadas em todas as súmulas.',sources:[ge('sp/santos-e-regiao/futebol/times/santos/noticia/2026/03/19/santos-espera-fechar-com-cuca-nesta-quinta-feira.ghtml')]},
 {id:'cuca-santos',name:'Cuca — Santos',group:'Santos',club:'2674',start:8,end:38,color:'#55c8cf',verified:true,description:'Contratado em 19/03; primeira partida em 22/03/2026, Cruzeiro 0 × 0 Santos, pela 8ª rodada. Gestão até o fim do campeonato: 7º, 56 pontos. Não antecipar o marco à data da contratação. Presenças por jogo ainda não auditadas.',sources:[ge('mg/futebol/brasileirao-serie-a/noticia/2026/03/22/cruzeiro-x-santos-onde-assistir-ao-vivo-horario-e-escalacoes.ghtml'),'https://www.uol.com.br/esporte/futebol/ultimas-noticias/2026/03/22/brasileirao-cruzeiro-x-santos.amp.htm']},
 {id:'tite-cru',name:'Tite — Cruzeiro',group:'Tite',club:'2022',start:1,end:6,color:'#6699ff',verified:true,description:'Gestão da 1ª à 6ª rodada. Saída após Cruzeiro 3 × 3 Vasco, em 15/03. Exceções de presença no banco não auditadas.',sources:['https://agenciabrasil.ebc.com.br/esportes/noticia/2026-03/tite-e-demitido-do-cruzeiro-apos-empate-com-vasco-no-brasileirao']},
 {id:'tite-bot',name:'Tite — Botafogo',group:'Tite',club:'6086',start:28,end:38,color:'#bd97ef',verified:true,description:'Contratação anunciada em 16/09; estreia contra o Mirassol em 19/09, 28ª rodada. Gestão até o encerramento.',sources:['https://botafogo.com.br/noticias/bem-vindo-tite',ge('futebol/times/botafogo/noticia/2026/09/18/veja-o-desempenho-de-tite-tecnico-do-botafogo-em-estreias-na-serie-a-do-brasileirao.ghtml')]},
 {id:'dorival',name:'Dorival Júnior',group:'Treinadores do Corinthians',club:'874',start:1,end:10,color:'#f0bd61',verified:true,description:'Gestão até a derrota contra o Internacional em 05/04, 10ª rodada. Não há posição anterior à 1ª rodada.',sources:[ge('futebol/times/corinthians/noticia/2026/04/05/corinthians-demite-dorival-junior.ghtml')]},
 {id:'diniz',name:'Fernando Diniz',group:'Treinadores do Corinthians',club:'874',start:11,end:29,color:'#51cba5',description:'Referência analítica: 11ª–29ª rodadas. Saída em 07/10 confirmada. Estreia e eventuais ausências ainda exigem auditoria das súmulas.',sources:[ge('futebol/times/corinthians/noticia/2026/10/07/corinthians-demite-o-tecnico-fernando-diniz.ghtml')]},
 {id:'seedorf',name:'Clarence Seedorf',group:'Treinadores do Corinthians',club:'874',start:32,end:38,color:'#f184a7',verified:true,description:'Primeira partida à beira do campo: Vasco, 24/10, 32ª rodada; registro no BID em 23/10. Contratação anterior não antecipa o início do período. Rodadas 30 e 31 sem marcos de interinos, por solicitação.',sources:[ge('futebol/times/corinthians/noticia/2026/10/23/seedorf-e-registrado-na-cbf-aparece-no-bid-e-pode-comandar-o-corinthians-do-banco-de-reservas.ghtml'),'https://www.uol.com.br/esporte/futebol/ultimas-noticias/2026/10/24/vasco-vira-em-2-min-frustra-seedorf-e-afunda-corinthians-em-jogo-dramatico.ghtm']},
 {id:'santos',name:'Santos com reforços',group:'Santos',club:'2674',start:27,end:38,color:'#dfacff',description:'Referência analítica mantida na 27ª rodada: Arthur, Lima e Rodinei já haviam estreado em 11/09; Cebolinha estava regularizado desde 10/09 para a rodada 27. Coutinho ainda fazia exames em 11/09, portanto nem todos os reforços estavam disponíveis. Datas exatas de anúncio, registro e estreia de cada atleta permanecem parcialmente não confirmadas. Neymar participou da articulação segundo o UOL; financiamento pessoal não comprovado.',sources:[ge('sp/santos-e-regiao/futebol/times/santos/noticia/2026/09/11/everton-cebolinha-treina-para-reforcar-santos-contra-cruzeiro-coutinho-chega-para-exames.ghtml'),'https://www.uol.com.br/esporte/colunas/bruno-lima/2026/09/10/santos-aguarda-aval-de-coutinho-para-negociacao-e-fechar-lista-de-reforcos.htm']}
];
export function activateMilestones(clubs:string[],active:string[],items:Milestone[]){return {clubs:[...new Set([...clubs,...items.flatMap(m=>m.club?[m.club]:[])])],active:[...new Set([...active,...items.map(m=>m.id)])]}}
export function periodStats(m:Milestone){
 if(!m.club)return null;
 const matches=games.filter(g=>g.round>=m.start&&g.round<=m.end&&(g.home===m.club||g.away===m.club));
 const before=m.start>1?history[m.start-2].find(t=>t.id===m.club):undefined;
 const end=history[m.end-1].find(t=>t.id===m.club)!;
 let wins=0,draws=0,gf=0,ga=0;
 for(const g of matches){const h=g.home===m.club,a=h?g.hg:g.ag,b=h?g.ag:g.hg;gf+=a;ga+=b;if(a>b)wins++;if(a===b)draws++}
 const positions=history.slice(m.start-1,m.end).map(rows=>rows.find(t=>t.id===m.club)!.pos),points=wins*3+draws;
 return {Escudo:end.logo,Clube:end.name,'Treinador ou acontecimento':m.name,'Rodada inicial':m.start,'Rodada final':m.end,'Posição antes':before?.pos??null,'Posição final':end.pos,'Variação':before?before.pos-end.pos:null,Jogos:matches.length,Vitórias:wins,Empates:draws,Derrotas:matches.length-wins-draws,'Gols pró':gf,'Gols contra':ga,'Saldo':gf-ga,Pontos:points,'Média de pontos':matches.length?points/matches.length:0,Aproveitamento:matches.length?points/(matches.length*3)*100:0,'Melhor posição':Math.min(...positions),'Pior posição':Math.max(...positions),'Validação':m.verified?'Gestão confirmada; presenças no banco pendentes':'Referência analítica / validação parcial','Posições provisórias':history.slice(Math.max(0,m.start-2),m.end).some(rows=>rows.find(t=>t.id===m.club)?.provisional)?'Sim':'Não'};
}
export function comparison(items:Milestone[]){return items.flatMap(m=>{const list=m.id==='santos'?[{...m,id:'santos-before',name:'Santos antes dos reforços',start:1,end:26},m]:[m];return list.map(periodStats).filter((s):s is NonNullable<typeof s>=>s!==null)})}
export function csv(rows:Record<string,unknown>[]){if(!rows.length)return '\ufeff';const keys=Object.keys(rows[0]);const cell=(v:unknown)=>'"'+(typeof v==='number'?String(v).replace('.',','):String(v??'')).replaceAll('"','""')+'"';return '\ufeff'+[keys.map(cell).join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')}
export function validateCustom(m:Milestone){return !!m&&typeof m.name==='string'&&!!m.name.trim()&&typeof m.id==='string'&&typeof m.description==='string'&&Array.isArray(m.sources)&&m.sources.every(s=>typeof s==='string')&&(!m.club||base.teams.some(t=>t.id===m.club))&&Number.isInteger(m.start)&&Number.isInteger(m.end)&&m.start>=1&&m.end<=38&&m.end>=m.start&&/^#[0-9a-f]{6}$/i.test(m.color)&&(!m.dateStart||!m.dateEnd||m.dateStart<=m.dateEnd)}
