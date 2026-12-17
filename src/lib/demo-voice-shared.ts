// Browser + server share the same bounded voice-turn contract.
import {safeDemoText,DEMO_REPLY_MAX} from "./demo-studio";
export const VOICE_RATE=24000;
export const VOICE_SECONDS=60;
export const VOICE_PCM_MAX=VOICE_RATE*2*VOICE_SECONDS;
// 60s mono PCM16 is 3.84MB base64; leave room for context below Vercel's 4.5MB.
export const VOICE_BODY_MAX=4_100_000;
export const VOICE_TRANSCRIPT_MAX=1600;
export const VOICE_HISTORY_MAX=4;
export const VOICE_CONTEXT_BYTES=10000;
export const VOICE_REPLY_BYTES=1_600_000;
export const VOICE_SILENCE_MS=2400;
export const VOICE_INITIAL_WAIT_MS=20000;
export const VOICE_SPEECH_RMS=.012;
export type VoiceHistoryTurn={question:string;reply:string;generated:boolean};
export function safeVoiceTranscript(value:unknown){return safeDemoText(value,VOICE_TRANSCRIPT_MAX,1);}
export function safeVoiceHistory(value:unknown):VoiceHistoryTurn[]|null{
 if(!Array.isArray(value)||value.length>VOICE_HISTORY_MAX)return null;
 const history:VoiceHistoryTurn[]=[];
 for(const item of value){
  if(!item||typeof item!=="object"||Array.isArray(item)||Object.keys(item).length!==3||!Object.keys(item).every(k=>["question","reply","generated"].includes(k))||item.generated!==true)return null;
  const question=safeVoiceTranscript(item.question),reply=safeDemoText(item.reply,DEMO_REPLY_MAX,5);
  if(!question||!reply)return null;
  history.push({question,reply,generated:true});
 }
 return new TextEncoder().encode(JSON.stringify(history)).length<=VOICE_CONTEXT_BYTES?history:null;
}
export function boundedVoiceHistory(value:VoiceHistoryTurn[]):VoiceHistoryTurn[]{
 const history=value.slice(-VOICE_HISTORY_MAX);
 while(history.length&&!safeVoiceHistory(history))history.shift();
 return history;
}
export function advanceVoiceVAD(previous:{heard:boolean;voicedMs:number;lastSpeechMs:number}, elapsedMs:number, rms:number, stepMs=100){
 let {heard,voicedMs,lastSpeechMs}=previous;
 if(rms>VOICE_SPEECH_RMS){voicedMs+=stepMs;if(voicedMs>=150)heard=true;lastSpeechMs=elapsedMs;}
 else if(!heard)voicedMs=Math.max(0,voicedMs-stepMs);
 const reason=elapsedMs>=VOICE_SECONDS*1000?"limit":heard&&elapsedMs-lastSpeechMs>=VOICE_SILENCE_MS?"pause":!heard&&elapsedMs>=VOICE_INITIAL_WAIT_MS?"quiet":null;
 return {heard,voicedMs,lastSpeechMs,reason};
}
