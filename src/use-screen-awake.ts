import{useEffect,useState}from'react';
export function useScreenAwake(enabled:boolean){
 const [status,setStatus]=useState('');
 useEffect(()=>{let disposed=false,sentinel:WakeLockSentinel|undefined,pending=false;
 async function acquire(){if(disposed||!enabled||pending||document.visibilityState!=='visible'||sentinel&&!sentinel.released)return;if(!('wakeLock'in navigator)){setStatus('Tela ativa indisponível neste navegador');return}pending=true;try{const lock=await navigator.wakeLock.request('screen');if(disposed){await lock.release();return}sentinel=lock;setStatus('Tela mantida ligada');lock.addEventListener('release',()=>{if(!disposed)setStatus(document.visibilityState==='visible'?'Tela ativa liberada pelo celular':'')})}catch{if(!disposed)setStatus('Celular não permitiu manter a tela ligada')}finally{pending=false}}
 function visible(){if(document.visibilityState==='visible')void acquire()}
 if(enabled)void acquire();else setStatus('');
 document.addEventListener('visibilitychange',visible);document.addEventListener('pointerdown',visible);
 return()=>{disposed=true;document.removeEventListener('visibilitychange',visible);document.removeEventListener('pointerdown',visible);if(sentinel&&!sentinel.released)void sentinel.release().catch(()=>{})}
 },[enabled]);return status;
}
