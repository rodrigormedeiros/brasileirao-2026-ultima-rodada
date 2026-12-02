import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
// @ts-expect-error Shared runtime adapter.
import{normalize}from'../shared/espn.mjs';
// @ts-expect-error Shared runtime merger.
import{createScoresHub,mergeScores}from'../server/scores-hub.mjs';
import{standings,defaultRules,scoreEvents,effective}from'../src/model.ts';
const base=JSON.parse(fs.readFileSync('data/base.json','utf8')).teams;
const expected=normalize(JSON.parse(fs.readFileSync('data/scoreboard-snapshot.json','utf8')));
const h2h=JSON.parse(fs.readFileSync('data/h2h.json','utf8'));
const at=(n:number)=>new Date(Date.parse('2026-12-03T00:30:00Z')+n*1000).toISOString();
test('ensaio da rodada: início, gol, VAR, cartões, falha, recuperação e encerramento',async()=>{
 let tick=0,fail=false,live=structuredClone(expected);
 const provider={id:'espn',name:'ESPN',updatedAt:at(tick),async scores(){if(fail)throw Error('offline');this.updatedAt=at(++tick);return structuredClone(live)}};
 const hub=createScoresHub({providers:[provider],expected,initial:{matches:expected}});
 live=live.map((m:any)=>({...m,state:'in',hg:0,ag:0,status:'Primeiro tempo',minute:"1'"}));
 await hub.refresh();let snap=hub.snapshot();let rows=standings(base,snap.matches,defaultRules,h2h);
 for(const b of base)assert.equal(rows.find(r=>r.id===b.id)!.pts,b.pts+1);
 const gre=live.find((m:any)=>m.home==='6273');const prev=structuredClone(snap.matches);gre.hg=1;
 await hub.refresh();snap=hub.snapshot();assert.equal(scoreEvents(prev,snap.matches,'real').length,1);
 hub.updateCards(gre.id,{[gre.home]:{red:0,yellow:0},[gre.away]:{red:0,yellow:2}},at(++tick));
 rows=standings(base,hub.snapshot().matches,defaultRules,h2h);assert(rows.find(r=>r.id===gre.home)!.pos<rows.find(r=>r.id===gre.away)!.pos);
 const sim={[gre.id]:{hg:3,ag:1}};assert.equal(effective(hub.snapshot().matches,sim).find(m=>m.id===gre.id)!.hg,3);
 const beforeVAR=structuredClone(hub.snapshot().matches);gre.hg=0;await hub.refresh();assert.match(scoreEvents(beforeVAR,hub.snapshot().matches,'real')[0].text,/anulado|correção/);
 const beforeFailure=structuredClone(hub.snapshot().matches);fail=true;await hub.refresh();assert.deepEqual(hub.snapshot().matches,beforeFailure);assert.equal(hub.snapshot().sources[0].status,'error');
 fail=false;live=live.map((m:any)=>({...m,state:'post',status:'Encerrado',minute:"90'"}));await hub.refresh();assert(hub.snapshot().matches.every((m:any)=>m.state==='post'));
 const final=standings(base,hub.snapshot().matches,defaultRules,h2h);await hub.refresh();assert.deepEqual(standings(base,hub.snapshot().matches,defaultRules,h2h),final);assert(base.every((b:any)=>b.played===37));
});
test('placar atrasado não apaga cartões recebidos em consulta mais recente',()=>{
 const current=[{...expected[0],state:'in',hg:0,ag:0,yellowHome:2,redHome:1,cardsUpdatedAt:at(20),cardsStatus:'complete'}];
 const delayed=[{...current[0],yellowHome:0,redHome:0}];
 const merged=mergeScores(current,delayed,'espn',at(10),{});assert.equal(merged[0].yellowHome,2);assert.equal(merged[0].redHome,1);
});
