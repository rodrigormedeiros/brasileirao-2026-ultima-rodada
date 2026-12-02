import {normalize} from '../shared/espn.mjs';export {normalize,rosters} from '../shared/espn.mjs';
import fs from 'node:fs/promises';
const root='https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1';
const cache=new Map();const queues=new Map();
await fs.mkdir('data/cache',{recursive:true});
export async function getJSON(url,ttl=30000,laneName='scores'){const key=Buffer.from(url).toString('base64url');const cached=cache.get(key);if(cached&&Date.now()-cached.at<ttl)return cached.data;if(cached?.pending)return cached.pending;
 const host=new URL(url).host;const laneKey=host+':'+laneName;const lane=queues.get(laneKey)||{queue:Promise.resolve(),last:0};queues.set(laneKey,lane);
 const pending=(async()=>{const job=lane.queue.then(async()=>{await new Promise(r=>setTimeout(r,Math.max(0,1000-(Date.now()-lane.last))));lane.last=Date.now();const response=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'BrasileiraoLocal/1.0','Accept':'application/json'}});if(!response.ok)throw Error(`${host} HTTP ${response.status}`);const data=await response.json();cache.set(key,{at:Date.now(),data});await fs.writeFile(`data/cache/${key}.json`,JSON.stringify(data));return data});lane.queue=job.catch(()=>{});return job})();cache.set(key,{...cached,pending});try{return await pending}catch(e){cache.delete(key);throw e}}
export const espnProvider={id:'espn',label:'ESPN',name:'ESPN (endpoint público não oficial)',minimumInterval:30000,async scores(){const url=`${root}/scoreboard?dates=20261202&limit=100`;const matches=normalize(await getJSON(url,30000));this.updatedAt=new Date(cache.get(Buffer.from(url).toString('base64url')).at).toISOString();return matches},async summary(id,ttl=60000){return getJSON(`${root}/summary?event=${id}`,ttl,'details')},async schedule(id){return getJSON(`${root}/teams/${id}/schedule?season=2026`,86400000)}};


export const fetchedAt=url=>new Date(cache.get(Buffer.from(url).toString('base64url')).at).toISOString();
