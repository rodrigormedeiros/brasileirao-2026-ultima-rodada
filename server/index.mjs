import {extractCards} from '../shared/cards.mjs';import {fetchedAt} from './provider.mjs';
import {createGEProvider} from './ge-provider.mjs';import {createScoresHub} from './scores-hub.mjs';import express from 'express';import fs from 'node:fs/promises';import {espnProvider as provider,rosters} from './provider.mjs';
const app=express();app.use(express.json({limit:'2mb'}));const base=JSON.parse(await fs.readFile('data/base.json','utf8'));let latest;try{latest=JSON.parse(await fs.readFile('data/cache/latest.json','utf8'))}catch{}
const seeded=JSON.parse(await fs.readFile('data/scoreboard-snapshot.json','utf8'));const {normalize}=await import('./provider.mjs');const expected=normalize(seeded);
const hub=createScoresHub({providers:[provider,createGEProvider(expected)],expected,initial:latest||{matches:expected,updatedAt:null},persist:async data=>{await fs.writeFile('data/cache/latest.json.tmp',JSON.stringify(data));await fs.rename('data/cache/latest.json.tmp','data/cache/latest.json')}});
const h2h=JSON.parse(await fs.readFile('data/h2h.json','utf8'));
app.get('/api/histories',async(_,res)=>{try{res.json(JSON.parse(await fs.readFile('data/lineup-history.json','utf8')))}catch{res.json({})}});
app.get('/api/bootstrap',(_,res)=>res.json({h2h,base,...hub.snapshot(),minInterval:30000}));
app.get('/api/scores',async(_,res)=>{const result=await hub.refresh();if(result.sources.every(s=>s.status==='error'))return res.status(502).json({error:'ESPN e ge indisponíveis',...result});res.json(result)});
app.get('/api/scores/stream',async(req,res)=>{
 res.setHeader('Content-Type','application/x-ndjson; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.flushHeaders();
 const send=data=>{if(!res.destroyed)res.write(JSON.stringify(data)+'\n')};
 try{const result=await hub.refresh(data=>send({type:'snapshot',...data}));send({type:'done',...result})}catch(e){send({type:'error',error:e.message})}finally{res.end()}
});
app.get('/api/cards/:id',async(req,res)=>{
 const match=hub.snapshot().matches.find(m=>m.id===req.params.id);if(!match)return res.status(400).json({error:'Partida inválida'});
 if(!['in','post','interrupted'].includes(match.state))return res.json({skipped:true});
 try{const summary=await provider.summary(match.id,30000),cards=extractCards(summary);const at=fetchedAt(`https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/summary?event=${match.id}`);res.json(hub.updateCards(match.id,cards,at))}catch(e){res.status(502).json({error:e.message})}
});
app.get('/api/lineups/:id',async(req,res)=>{if(!expected.some(m=>m.id===req.params.id))return res.status(400).json({error:'Partida inválida'});try{res.json({lineups:rosters(await provider.summary(req.params.id))})}catch(e){res.status(502).json({error:e.message})}});
app.get('/api/history/:team',async(req,res)=>{if(!base.teams.some(t=>t.id===req.params.team))return res.status(400).json({error:'Clube inválido'});try{try{const saved=JSON.parse(await fs.readFile('data/lineup-history.json','utf8'));if(saved[req.params.team]?.length===5)return res.json({history:saved[req.params.team],note:'Rodadas 33–37 conferidas com tabela CBF.'})}catch{}let mapping={};try{mapping=JSON.parse(await fs.readFile('data/round-map.json','utf8'))}catch{}const d=await provider.schedule(req.params.team);const events=(d.events||[]).filter(e=>e.season?.year===2026&&e.competitions[0].status.type.completed).sort((a,b)=>b.date.localeCompare(a.date));const rounds=[];for(const e of events.filter(e=>mapping[e.id]>=33&&mapping[e.id]<=37)){const lineup=rosters(await provider.summary(e.id))[req.params.team];if(lineup?.official)rounds.push({round:mapping[e.id],players:lineup.players})}res.json({history:rounds,note:rounds.length===5?'Rodadas 33–37 verificadas':'Histórico insuficiente: exige mapeamento confirmado das rodadas em data/round-map.json.'})}catch(e){res.status(502).json({error:e.message})}});
app.get('/api/health',(_,res)=>res.json({ok:true,app:'brasileirao-final-2026',source:'ESPN + ge'}));
if(process.argv.includes('--production'))app.use(express.static('dist'));else{const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares)}
const port=Number(process.env.PORT||8786);const server=app.listen(port,'127.0.0.1',()=>console.log(`Brasileirão local: http://127.0.0.1:${port}`));
server.on('error',async error=>{if(error.code==='EADDRINUSE'){try{const response=await fetch(`http://127.0.0.1:${port}/api/health`,{signal:AbortSignal.timeout(2000)});const health=await response.json();if(health.app==='brasileirao-final-2026'){console.log('Aplicativo já está em execução.');process.exit(0)}}catch{}}console.error('Não foi possível abrir o servidor:',error.message);process.exit(1)});
