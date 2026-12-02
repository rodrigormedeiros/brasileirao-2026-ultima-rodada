import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// @ts-expect-error JavaScript adapter contract is validated below.
import {normalizeGE} from '../server/ge-provider.mjs';
// @ts-expect-error JavaScript score merger has a runtime contract.
import {mergeScores,createScoresHub} from '../server/scores-hub.mjs';
// @ts-expect-error JavaScript source normalizer.
import {normalize} from '../server/provider.mjs';
const expected=normalize(JSON.parse(fs.readFileSync('data/scoreboard-snapshot.json','utf8')));
const ge=JSON.parse(fs.readFileSync('data/ge-scoreboard-snapshot.json','utf8'));
const t1='2026-12-03T00:31:00.000Z',t2='2026-12-03T00:31:30.000Z',t3='2026-12-03T00:32:00.000Z';
const game=(hg:number,ag:number,extra={})=>({...expected[0],hg,ag,state:'in',...extra});
test('ge real: dez confrontos canônicos, placares pendentes não inventados',()=>{
  const matches=normalizeGE(ge,expected);
  assert.equal(new Set(matches.map((m:any)=>m.id)).size,10);
  assert(matches.every((m:any)=>m.state==='pre'&&m.hg===null&&m.ag===null));
});
test('ge rejeita rodada, data, duplicidade e placar inválido',()=>{
  assert.throws(()=>normalizeGE([],expected));
  const date=structuredClone(ge);date[0].data_realizacao='2025-12-02T21:30';assert.throws(()=>normalizeGE(date,expected));
  const duplicate=structuredClone(ge);duplicate[0]=duplicate[1];assert.throws(()=>normalizeGE(duplicate,expected));
  const bad=structuredClone(ge);bad[0].placar_oficial_mandante=-1;assert.throws(()=>normalizeGE(bad,expected));
});
test('primeiro gol do ge é adotado; ESPN atrasada não desfaz',()=>{
  const old=[game(0,0)],ahead=[game(1,0)];
  const first=mergeScores(old,ahead,'ge',t1,{ge:{matches:ahead,observedAt:t1}});
  assert.equal(first[0].hg,1);assert.equal(first[0].scoreSource,'ge');
  const late=mergeScores(first,old,'espn',t2,{ge:{matches:ahead,observedAt:t1},espn:{matches:old,observedAt:t2}});
  assert.equal(late[0].hg,1);assert.equal(late[0].conflict.source,'espn');
});
test('correção de gol da fonte que informou o placar é aceita',()=>{
  const old=[game(1,0,{scoreSource:'ge',scoreObservedAt:t1})],corrected=[game(0,0)];
  assert.equal(mergeScores(old,corrected,'ge',t2,{})[0].hg,0);
});
test('correção por outra fonte exige confirmação posterior ao placar aceito',()=>{
  const old=[game(1,0,{scoreSource:'ge',scoreObservedAt:t2})],corrected=[game(0,0)];
  const stale=mergeScores(old,corrected,'espn',t3,{ge:{matches:corrected,observedAt:t1}});
  assert.equal(stale[0].hg,1);
  const confirmed=mergeScores(old,corrected,'espn',t3,{ge:{matches:corrected,observedAt:t3}});
  assert.equal(confirmed[0].hg,0);
});
test('ge preserva minuto detalhado e cartões da ESPN',()=>{
  const old=[game(0,0,{minute:"35'",status:'Primeiro tempo',redHome:1,yellowAway:2})];
  const merged=mergeScores(old,[game(1,0,{minute:'',status:'Em andamento'})],'ge',t1,{});
  assert.equal(merged[0].minute,"35'");assert.equal(merged[0].status,'Primeiro tempo');
  assert.equal(merged[0].redHome,1);assert.equal(merged[0].yellowAway,2);
});
test('pré-jogo e relógio atrasado não fazem status ou minuto regredir',()=>{
  const old=[game(1,0,{minute:"75'",status:'Segundo tempo',scoreSource:'ge',scoreObservedAt:t1})];
  const late=mergeScores(old,[game(0,0,{state:'pre',minute:"0'",status:'Não iniciado'})],'espn',t2,{});
  assert.equal(late[0].state,'in');assert.equal(late[0].minute,"75'");assert.equal(late[0].hg,1);
});
test('divergência persiste até a fonte atrasada concordar',()=>{
  const old=[game(1,0,{scoreSource:'ge',scoreObservedAt:t1,conflict:{source:'espn',hg:0,ag:0}})];
  assert(mergeScores(old,[game(1,0)],'ge',t2,{})[0].conflict);
  assert.equal(mergeScores(old,[game(1,0)],'espn',t3,{})[0].conflict,undefined);
});
test('hub entrega a primeira fonte antes da lenta e deduplica clientes simultâneos',async()=>{
  let finishSlow:((value:any)=>void)|undefined,calls=0;
  const slow=new Promise(resolve=>{finishSlow=resolve});
  const fast={id:'ge',name:'ge',updatedAt:t1,scores:async()=>{calls++;return expected.map((m:any,i:number)=>i?m:{...m,hg:1,ag:0,state:'in'})}};
  const second={id:'espn',name:'ESPN',updatedAt:t2,scores:async()=>{calls++;return slow}};
  const hub=createScoresHub({providers:[fast,second],expected,initial:{matches:expected}});
  const emitted:any[]=[];const one=hub.refresh((d:any)=>emitted.push(structuredClone(d)));const two=hub.refresh();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls,2);assert(emitted.some(d=>d.matches[0].hg===1));
  finishSlow!(expected);await Promise.all([one,two]);assert.equal(hub.snapshot().matches[0].hg,1);
});
test('falha parcial mantém fonte válida; falha total preserva último placar',async()=>{
  let fail=false;
  const good={id:'ge',name:'ge',updatedAt:t1,scores:async()=>{if(fail)throw Error('offline');return expected}};
  const bad={id:'espn',name:'ESPN',scores:async()=>{throw Error('offline')}};
  const hub=createScoresHub({providers:[good,bad],expected,initial:{matches:expected}});
  await hub.refresh();assert.equal(hub.snapshot().sources.find((s:any)=>s.id==='ge').status,'ok');
  const before=structuredClone(hub.snapshot().matches);fail=true;await hub.refresh();
  assert(hub.snapshot().sources.every((s:any)=>s.status==='error'));assert.deepEqual(hub.snapshot().matches,before);
});
