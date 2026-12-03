import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const central=path.resolve(project,'../../Central de Aplicativos');
const runtime=path.join(process.env.LOCALAPPDATA,'Stefanini','Central de Aplicativos');
const entry={id:'brasileirao-2026',name:'Brasileirão 2026 — Análise histórica',category:'Projetos pessoais',description:'Resultados finais, evolução dos clubes, treinadores e comparação de períodos.',icon:'BR',directory:project,script:'server.py',port:8786,url:'https://rodrigormedeiros.github.io/brasileirao-2026-ultima-rodada/',marker:'brasileirao-final-2026',health:'/api/health',streamlit:false,state:'online'};
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
function write(file,content){fs.copyFileSync(file,file+'.brasileirao-'+stamp+'.bak');fs.writeFileSync(file+'.tmp',content);fs.renameSync(file+'.tmp',file)}
for(const dir of [central,runtime]){
 const file=path.join(dir,'apps.json');if(!fs.existsSync(file))continue;
 const apps=JSON.parse(fs.readFileSync(file,'utf8'));
 if(apps.some(a=>a.port===entry.port&&a.id!==entry.id))throw Error('Porta já cadastrada');
 write(file,JSON.stringify(apps.filter(a=>a.id!==entry.id).concat(entry),null,2)+'\n');
 // O menu legado e o protocolo do Windows devem abrir o site sem iniciar Node.
 const serverFile=path.join(dir,'server.py');
 if(fs.existsSync(serverFile)){
  const code=fs.readFileSync(serverFile,'utf8');
  if(!code.includes("if app.get('state') == 'online':"))write(serverFile,code.replace('def healthy(app):',"def healthy(app):\n    if app.get('state') == 'online':\n        return True"));
 }
}
const menus=[path.join(central,'Central de Aplicativos.html'),path.join(runtime,'Central de Aplicativos.html'),path.resolve(central,'../../Desktop/Central de Aplicativos.html'),path.resolve(central,'../Desktop/Central de Aplicativos.html')];
for(const file of menus){
 if(!fs.existsSync(file))continue;
 const html=fs.readFileSync(file,'utf8'),match=html.match(/let apps=(\[.*?\]),category=/s);
 if(!match)throw Error('Lista de aplicativos não encontrada: '+file);
 const apps=JSON.parse(match[1]).filter(a=>a.id!==entry.id);
 apps.push({...Object.fromEntries(['id','name','category','description','icon','url'].map(k=>[k,entry[k]])),state:'online'});
 write(file,html.replace(match[0],'let apps='+JSON.stringify(apps)+',category='));
}
console.log('Cadastrado em Projetos pessoais. Cópias do menu atualizadas:',menus.filter(fs.existsSync));
