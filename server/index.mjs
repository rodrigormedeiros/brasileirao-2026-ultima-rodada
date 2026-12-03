import express from 'express';import fs from 'node:fs/promises';
const app=express();app.use(express.json({limit:'2mb'}));const base=JSON.parse(await fs.readFile('data/base.json','utf8'));
const h2h=JSON.parse(await fs.readFile('data/h2h.json','utf8'));
// Rotas de provedores desativadas: servir somente o arquivo local.
const final=JSON.parse(await fs.readFile('data/final-results.json','utf8'));
app.get('/api/bootstrap',(_,res)=>res.json({h2h,base,...final,sources:[],minInterval:0}));
app.get('/api/histories',async(_,res)=>res.json(JSON.parse(await fs.readFile('data/lineup-history.json','utf8'))));
app.use('/api',(req,res,next)=>{if(/^\/(scores|cards|lineups|history)(\/|$)/.test(req.path))return res.status(410).json({error:'Campeonato encerrado. Integrações ao vivo desativadas.'});next()});
app.get('/api/health',(_,res)=>res.json({ok:true,app:'brasileirao-final-2026',source:'Arquivo local — campeonato encerrado'}));
if(process.argv.includes('--production'))app.use(express.static('dist'));else{const {createServer}=await import('vite');const vite=await createServer({server:{middlewareMode:true},appType:'spa'});app.use(vite.middlewares)}
const port=Number(process.env.PORT||8786);const server=app.listen(port,'127.0.0.1',()=>console.log(`Brasileirão local: http://127.0.0.1:${port}`));
server.on('error',async error=>{if(error.code==='EADDRINUSE'){try{const response=await fetch(`http://127.0.0.1:${port}/api/health`,{signal:AbortSignal.timeout(2000)});const health=await response.json();if(health.app==='brasileirao-final-2026'){console.log('Aplicativo já está em execução.');process.exit(0)}}catch{}}console.error('Não foi possível abrir o servidor:',error.message);process.exit(1)});
