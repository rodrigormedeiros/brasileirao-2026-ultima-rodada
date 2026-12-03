import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// @ts-expect-error Shared adapter is pure JavaScript.
import {normalize365,live365URL} from '../shared/365scores.mjs';
// @ts-expect-error Shared ESPN adapter is pure JavaScript.
import {normalize} from '../shared/espn.mjs';
const expected=normalize(JSON.parse(fs.readFileSync('data/scoreboard-snapshot.json','utf8')));
const snapshot=JSON.parse(fs.readFileSync('data/365-scoreboard-snapshot.json','utf8'));
const ids=JSON.parse(fs.readFileSync('data/365-team-map.json','utf8'));
test('365Scores real: rodada correta, dez jogos e -1 tratado como pendente',()=>{
  const matches=normalize365(snapshot,expected,ids);assert.equal(matches.length,10);
  assert(matches.every((m:any)=>m.state==='pre'&&m.hg===null&&m.ag===null));
});
test('365Scores rejeita outra rodada, outra data e clubes desconhecidos',()=>{
  const round=structuredClone(snapshot);round.games[0].roundNum=37;assert.throws(()=>normalize365(round,expected,ids));
  const date=structuredClone(snapshot);date.games[0].startTime='2025-12-03T00:30:00Z';assert.throws(()=>normalize365(date,expected,ids));
  assert.throws(()=>normalize365(snapshot,expected,{}));
});
test('365Scores final e jogo iniciado pontuam; negativo em jogo iniciado é rejeitado',()=>{
  const data=structuredClone(snapshot);const g=data.games[0];g.statusGroup=4;g.homeCompetitor.score=2;g.awayCompetitor.score=1;
  assert.equal(normalize365(data,expected,ids)[0].state,'post');
  g.statusGroup=1;g.gameTime=35;assert.equal(normalize365(data,expected,ids)[0].minute,"35'");
  g.homeCompetitor.score=-1;assert.throws(()=>normalize365(data,expected,ids));
});

test('365Scores ao vivo real: statusGroup 3 é aceito e Santos 1 x 0 é aproveitado',()=>{const live=JSON.parse(fs.readFileSync('tests/fixtures/365-live.json','utf8'));const result=normalize365(live,expected,ids);const santos=result.find((m:any)=>m.home==='2674');assert.equal(santos.state,'in');assert.equal(santos.hg,1);assert.equal(santos.ag,0);assert.equal(result.length,10)});

test('365Scores muda URL a cada janela de consulta para evitar cache antigo no CDN',()=>{assert.equal(live365URL(30000),live365URL(59999));assert.notEqual(live365URL(59999),live365URL(60000));assert.match(live365URL(60000),/&_live=2$/)});
