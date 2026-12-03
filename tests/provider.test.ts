import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// @ts-expect-error Provider JavaScript exposes a runtime contract.
import {getJSON,normalize,rosters} from '../server/provider.mjs';
const data=JSON.parse(fs.readFileSync('data/scoreboard-snapshot.json','utf8'));
test('normalizador rejeita temporada, quantidade e placar invalidos',()=>{
  assert.equal(normalize(data).length,10);
  assert.throws(()=>normalize({...data,events:[]}));
  const bad=structuredClone(data);bad.leagues[0].season.year=2025;assert.throws(()=>normalize(bad));
  const score=structuredClone(data);score.events[0].competitions[0].competitors[0].score='oops';assert.throws(()=>normalize(score));
});
test('somente starter conta para os onze oficiais',()=>{
  const r=rosters({rosters:[{team:{id:'1'},roster:Array.from({length:14},(_,i)=>({starter:i<11,athlete:{id:i,displayName:'Teste'}}))}]});
  assert.equal(r['1'].players.length,11);assert(r['1'].official);
  assert.equal(rosters({rosters:[{team:{id:'2'}}]})['2'].official,false);
});
test('cache deduplica e falha preserva ultimo estado valido',async()=>{
  const original=globalThis.fetch;let calls=0,fail=false;
  globalThis.fetch=(async()=>{calls++;if(fail)throw Error('Falha temporaria');return new Response(JSON.stringify({score:2}),{status:200})}) as typeof fetch;
  try {
    const url='https://example.invalid/cache';
    const results=await Promise.all([getJSON(url,30000),getJSON(url,30000)]);
    assert.equal(calls,1);assert.deepEqual(results[0],results[1]);
    let last=results[0];fail=true;
    await assert.rejects(async()=>{last=await getJSON(url,0)},/Falha temporaria/);
    assert.equal(last.score,2);
  }finally{globalThis.fetch=original}
});
test('limite HTTP 429 nunca vira placar zero',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=(async()=>new Response('{}',{status:429})) as typeof fetch;
  try{await assert.rejects(()=>getJSON('https://example.invalid/rate',0),/429/)}finally{globalThis.fetch=original}
});

import{orderedLineup}from'../src/model.ts';
test('Cruzeiro real: SUB nos titulares usa lugares do esquema para ordenar',()=>{const snapshot=JSON.parse(fs.readFileSync('tests/fixtures/cruzeiro-lineup.json','utf8'));const players=orderedLineup(rosters(snapshot)['2022'].players);assert.deepEqual(players.map(p=>p.name),['Cássio','Kauã Moraes Silva','Fabrício Bruno','Lucas Villalba','Matías Viña','Matheus Henrique','Zé Lucas','Felipe Morais','Matheus Pereira','Gerson','Kaio Jorge']);assert.equal(players.length,11)});
