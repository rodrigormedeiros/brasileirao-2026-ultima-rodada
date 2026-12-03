// First enable uses a tap. Later resumes are attempted without losing the preference.
let context:AudioContext|undefined;
function getContext(){const Constructor=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Constructor)throw Error('Áudio não disponível neste navegador');if(!context||context.state==='closed')context=new Constructor();return context}
export async function resumeGoalAudio():Promise<boolean>{try{const audio=getContext();if(audio.state==='running')return true;await Promise.race([audio.resume(),new Promise(resolve=>setTimeout(resolve,1200))]);return (audio.state as string)==='running'}catch{return false}}
export async function enableGoalAudio(){if(!await resumeGoalAudio())throw Error('Toque novamente para liberar o áudio');playGoalAudio()}
export function playGoalAudio():boolean{
 if(!context||context.state!=='running')return false;
 const audio=context,start=audio.currentTime;
 for(const [offset,frequency] of [[0,660],[.18,880],[.36,1100]]){const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,start+offset);gain.gain.linearRampToValueAtTime(.18,start+offset+.015);gain.gain.exponentialRampToValueAtTime(.001,start+offset+.15);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(start+offset);oscillator.stop(start+offset+.17);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect()}}
 return true;
}
