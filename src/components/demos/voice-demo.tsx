"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {localePath,type SiteLocale} from "@/lib/seo";
import {safeDemoBusiness,safeDemoQuestion,safeDemoText,DEMO_BUSINESS_MAX,DEMO_REPLY_MAX} from "@/lib/demo-studio";
import {advancedCopy} from "./advanced-copy";
import {studioCopy} from "./studio-copy";

type Turn={question:string;reply:string;url:string};
type Phase="idle"|"permission"|"recording"|"sending"|"speaking";
const maxSeconds=12;
const copy={
 en:{start:"Start conversation",next:"Continue conversation",stop:"End conversation",done:"Done speaking",listen:"Listening… speak now",think:"AI is preparing a reply…",speak:"AI is speaking…",permission:"Enabling microphone…",quiet:"I didn't hear speech. Tap to try again.",intro:"Choose a scenario, then talk with AI. It detects your pause, answers aloud and listens for your next question.",consent:"I agree to send fictional voice turns and their recent text context to OpenAI. The microphone opens again after each reply while the conversation is active. No real booking is made. Do not share personal details.",private:"Protected test: 3 voice turns shared in total, including failed requests.",fallback:"Tap Play on the reply, then Continue conversation.",replay:"Play reply",ended:"Conversation ended. You can start again when ready.",ai:"AI-generated voice"},
 ua:{start:"Почати розмову",next:"Продовжити розмову",stop:"Завершити розмову",done:"Я закінчив говорити",listen:"Слухаю вас… говоріть",think:"AI готує відповідь…",speak:"AI відповідає голосом…",permission:"Вмикаємо мікрофон…",quiet:"Не почули запитання. Натисніть, щоб спробувати ще раз.",intro:"Оберіть сценарій і поговоріть з AI. Після паузи він відповість голосом і знову слухатиме вас.",consent:"Погоджуюся надсилати вигадані голосові репліки та їхній текстовий контекст до OpenAI. Під час розмови мікрофон знову вмикатиметься після відповіді. Реального бронювання не буде. Не називайте персональних даних.",private:"Захищений тест: до 3 голосових реплік загалом, включно з невдалими запитами.",fallback:"Натисніть відтворення AI-відповіді, потім «Продовжити розмову».",replay:"Прослухати відповідь",ended:"Розмову завершено. Ви можете продовжити.",ai:"Голос, згенерований AI"},
 ru:{start:"Начать разговор",next:"Продолжить разговор",stop:"Завершить разговор",done:"Я закончил говорить",listen:"Слушаю вас… говорите",think:"AI готовит ответ…",speak:"AI отвечает голосом…",permission:"Включаем микрофон…",quiet:"Не услышали вопрос. Нажмите, чтобы попробовать ещё раз.",intro:"Выберите сценарий и поговорите с AI. После паузы он ответит голосом и снова будет слушать.",consent:"Согласен отправлять вымышленные голосовые реплики и их текстовый контекст в OpenAI. Во время разговора микрофон включается снова после ответа. Реального бронирования не будет. Не называйте персональные данные.",private:"Закрытый тест: до 3 голосовых реплик всего, включая неудачные запросы.",fallback:"Нажмите воспроизведение ответа AI, затем «Продолжить разговор».",replay:"Прослушать ответ",ended:"Разговор завершён. Вы можете продолжить.",ai:"Голос, сгенерированный AI"}
};
function encode(bytes:Uint8Array){let text="";for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);}
async function audioPcm(blob:Blob,ctx:AudioContext){
 const original=await ctx.decodeAudioData(await blob.arrayBuffer());
 const samples=Math.min(Math.floor(original.duration*24000),maxSeconds*24000);
 if(samples<6000)throw Error("short recording");
 const offline=new OfflineAudioContext(1,samples,24000),node=offline.createBufferSource();
 node.buffer=original;node.connect(offline.destination);node.start();
 const data=(await offline.startRendering()).getChannelData(0),bytes=new Uint8Array(samples*2),view=new DataView(bytes.buffer);
 for(let i=0;i<samples;i++){const v=Math.max(-1,Math.min(1,data[i]));view.setInt16(i*2,Math.round(v*(v<0?32768:32767)),true);}
 return encode(bytes);
}
function replyBytes(value:unknown){
 if(typeof value!=="string"||value.length>1600000||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error("invalid voice");
 const binary=atob(value),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 if(binary.slice(0,4)!=="RIFF"||binary.slice(8,12)!=="WAVE")throw Error("invalid wav");
 return bytes;
}

export function VoiceDemo({locale,previewTest}:{locale:SiteLocale;previewTest:boolean}){
 const a=advancedCopy[locale],t=studioCopy[locale],v=copy[locale];
 const [scenario,setScenario]=useState(0),[business,setBusiness]=useState(""),[consent,setConsent]=useState(false);
 const [turns,setTurns]=useState<Turn[]>([]),[state,setState]=useState<Phase>("idle"),[error,setError]=useState(""),[exhausted,setExhausted]=useState(false),[elapsed,setElapsed]=useState(0);
 const alive=useRef(false),session=useRef(0),running=useRef(false),history=useRef<Turn[]>([]),count=useRef(0);
 const ctx=useRef<AudioContext|null>(null),media=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),micSource=useRef<MediaStreamAudioSourceNode|null>(null),playback=useRef<AudioBufferSourceNode|null>(null);
 const interval=useRef<ReturnType<typeof setInterval>|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),pending=useRef<AbortController|null>(null),urls=useRef(new Set<string>()),log=useRef<HTMLDivElement>(null),manual=useRef(false);
 function release(){
  if(interval.current){clearInterval(interval.current);interval.current=null;}
  if(timer.current){clearTimeout(timer.current);timer.current=null;}
  micSource.current?.disconnect();micSource.current=null;
  stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;
 }
 function stopReplay(){log.current?.querySelectorAll("audio").forEach(el=>{el.pause();el.currentTime=0;});}
 function closeSession(update=true){
  stopReplay();
  running.current=false;session.current++;pending.current?.abort();pending.current=null;
  if(media.current?.state==="recording"){media.current.onstop=null;try{media.current.stop();}catch{}}
  media.current=null;release();
  if(playback.current){playback.current.onended=null;try{playback.current.stop();}catch{}playback.current=null;}
  if(ctx.current){void ctx.current.close().catch(()=>{});ctx.current=null;}
  if(update&&alive.current){setState("idle");setElapsed(0);}
 }
 useEffect(()=>{
  alive.current=true;const currentUrls=urls.current;
  const hide=()=>{if(document.visibilityState==="hidden")closeSession();};
  document.addEventListener("visibilitychange",hide);
  return()=>{alive.current=false;document.removeEventListener("visibilitychange",hide);closeSession(false);currentUrls.forEach(url=>URL.revokeObjectURL(url));currentUrls.clear();};
  // This cleanup intentionally uses refs throughout.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 function reset(index:number){
  if(running.current)return;history.current.forEach(item=>{URL.revokeObjectURL(item.url);urls.current.delete(item.url);});history.current=[];setTurns([]);setScenario(index);setBusiness("");setError("");
 }
 const current=(token:number)=>alive.current&&running.current&&session.current===token&&document.visibilityState==="visible";
 function endWith(message:string){closeSession();setError(message);}
 function stopRecording(force:boolean){manual.current=force;if(media.current?.state==="recording")try{media.current.stop();}catch{}release();}
 async function listen(token:number,sector:string|null,context:AudioContext){
  if(!current(token))return;
  setState("permission");setElapsed(0);
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   if(!current(token)){s.getTracks().forEach(track=>track.stop());return;}
   stream.current=s;
   if(context.state!=="running")await Promise.race([context.resume(),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("microphone timeout")),1500))]);
   if(!current(token))return;
   if(context.state!=="running")throw Error("microphone suspended");
   const source=context.createMediaStreamSource(s),analyser=context.createAnalyser();analyser.fftSize=1024;source.connect(analyser);micSource.current=source;
   const data=new Float32Array(analyser.fftSize),recorder=new MediaRecorder(s),chunks:Blob[]=[];let total=0,invalid=false,heard=false,voiced=0,lastSpeech=0;
   media.current=recorder;manual.current=false;
   recorder.ondataavailable=e=>{if(!current(token))return;total+=e.data.size;if(total>2000000){invalid=true;stopRecording(false);}else if(e.data.size)chunks.push(e.data);};
   recorder.onerror=()=>{invalid=true;stopRecording(false);};
   recorder.onstop=()=>{
    release();media.current=null;
    if(!current(token))return;
    if(invalid||!chunks.length){endWith(a.micError);return;}
    if(!heard&&!manual.current){endWith(v.quiet);return;}
    const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type});
    void send(token,blob,sector,context);
   };
   recorder.start(250);let elapsedMs=0;setState("recording");
   interval.current=setInterval(()=>{
    if(!current(token)){closeSession();return;}
    analyser.getFloatTimeDomainData(data);let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];
    elapsedMs+=100;const now=elapsedMs,rms=Math.sqrt(sum/data.length);
    if(rms>.014){voiced+=100;if(voiced>=200)heard=true;lastSpeech=now;}else if(!heard)voiced=Math.max(0,voiced-100);
    setElapsed(Math.min(maxSeconds,Math.floor(now/1000)));
    if(heard&&lastSpeech&&now-lastSpeech>=1250)stopRecording(false);
    else if(!heard&&now>=8500)stopRecording(false);
   },100);
   timer.current=setTimeout(()=>stopRecording(false),maxSeconds*1000);
  }catch{if(current(token))endWith(a.micError);}
 }
 async function send(token:number,blob:Blob,sector:string|null,context:AudioContext){
  if(!current(token))return;
  setState("sending");const controller=new AbortController();pending.current=controller;
  const deadline=setTimeout(()=>controller.abort(),39000);
  try{
   const audio=await audioPcm(blob,context);
   if(!current(token)||controller.signal.aborted)return;
   const contextHistory=history.current.slice(-2).map(item=>({question:item.question,reply:item.reply,generated:true}));
   count.current++;
   const resp=await fetch("/api/demo-voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,scenario,fictional:true,audio,history:contextHistory,...(sector?{business:sector}:{})}),signal:controller.signal});
   if(!current(token)||pending.current!==controller)return;
   if(resp.status===429){setExhausted(true);endWith(a.voiceLimit);return;}
   if(!resp.ok)throw Error("voice unavailable");
   const result=(await resp.json()).result as {reply?:unknown;transcript?:unknown;wav?:unknown}|undefined;
   const reply=safeDemoText(result?.reply,DEMO_REPLY_MAX,5),question=safeDemoQuestion(result?.transcript,true);
   if(!current(token)||!reply||!question)throw Error("invalid response");
   const bytes=replyBytes(result?.wav),url=URL.createObjectURL(new Blob([bytes],{type:"audio/wav"}));urls.current.add(url);
   const previous=history.current.slice(-5);history.current.slice(0,Math.max(0,history.current.length-5)).forEach(item=>{URL.revokeObjectURL(item.url);urls.current.delete(item.url);});
   history.current=[...previous,{question,reply,url}];setTurns(history.current);
   requestAnimationFrame(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;});
   setState("speaking");
   try{
    const decoded=await context.decodeAudioData(bytes.buffer);
    if(!current(token))return;
    if(context.state!=="running")await Promise.race([context.resume(),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("playback timeout")),1500))]);
    if(context.state!=="running")throw Error("playback suspended");
    const player=context.createBufferSource();player.buffer=decoded;player.connect(context.destination);playback.current=player;
    player.onended=()=>{
     playback.current=null;player.disconnect();
     if(!current(token))return;
     if(previewTest&&count.current>=3){endWith(v.ended);return;}
     void listen(token,sector,context);
    };
    player.start();
   }catch{if(current(token))endWith(v.fallback);}
  }catch{if(current(token))endWith(a.voiceFail);}
  finally{clearTimeout(deadline);if(pending.current===controller)pending.current=null;}
 }
 async function start(){
  if(!consent||running.current||exhausted)return;
  const sector=scenario===3?safeDemoBusiness(business):null;
  if(scenario===3&&!sector){setError(a.invalid);return;}
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"||typeof AudioContext==="undefined"){setError(a.micError);return;}
  stopReplay();running.current=true;const token=++session.current;count.current=0;setError("");setState("permission");
  try{
   const context=new AudioContext();ctx.current=context;
   await context.resume();
   if(!current(token))return;
   await listen(token,sector,context);
  }catch{if(current(token))endWith(a.micError);}
 }
 const locked=state!=="idle",canStart=consent&&!locked&&!exhausted&&(scenario!==3||!!safeDemoBusiness(business));
 const label=state==="permission"?v.permission:state==="recording"?v.listen:state==="sending"?v.think:state==="speaking"?v.speak:"";
 return <div className="demo-workbench studio-workbench studio-sales-workbench">
  <section className="demo-panel studio-context-panel"><h3>{t.scenario}</h3><div className="studio-scenarios" role="group" aria-label={t.scenario}>
   {[...t.reception.labels,a.custom].map((name,i)=><button type="button" key={name} aria-pressed={scenario===i} disabled={locked} onClick={()=>reset(i)}>{name}</button>)}
  </div>
  {scenario===3&&<><label htmlFor="voice-business">{a.business}</label><input className="studio-business-input" id="voice-business" value={business} disabled={locked||turns.length>0} maxLength={DEMO_BUSINESS_MAX} placeholder={a.businessPlaceholder} onChange={e=>{setBusiness(e.target.value);setConsent(false);}}/></>}
  </section>
  <section className="demo-panel studio-input-panel studio-voice-conversation" aria-label={a.voiceTitle}>
   <h3>{a.voiceTitle}</h3><p className="studio-hint">{v.intro}</p>
   {!exhausted&&<div className="studio-voice-console">
     {!locked&&turns.length===0&&<label className="studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{v.consent}</span></label>}
     {!locked&&turns.length>0&&!consent&&<label className="studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{v.consent}</span></label>}
     {locked?<><div className={"studio-voice-status studio-voice-"+state} role="status"><span className="studio-voice-orb" aria-hidden="true"><span/><span/><span/><span/><span/></span><strong>{label}</strong>{state==="recording"&&<small>{elapsed}/{maxSeconds} s</small>}</div>
      {state==="recording"&&<button type="button" className="demo-primary" onClick={()=>stopRecording(true)}>{v.done}</button>}
      <button type="button" className="demo-reset studio-voice-end" onClick={()=>endWith(v.ended)}>{v.stop}</button>
     </>:<button className="demo-primary studio-voice-start" type="button" disabled={!canStart} onClick={()=>void start()}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>{turns.length?v.next:v.start}</button>}
     {previewTest&&<small className="studio-mode-notice">{v.private}</small>}
   </div>}
   {error&&<p role="status" className="studio-mode-notice">{error}</p>}
   <div className="studio-transcript studio-chat-transcript studio-voice-log" ref={log} role="log" aria-live="polite">{turns.map(item=><div key={item.url} className="studio-exchange">
    <div className="studio-bubble studio-bubble-customer"><strong>{a.caller}</strong><p>{item.question}</p></div>
    <div className="studio-bubble"><strong>{a.receptionist}</strong><p>{item.reply}</p>{!locked&&<audio className="studio-audio" controls preload="none" src={item.url} aria-label={v.replay}/>}<small>{v.ai}</small></div>
   </div>)}</div>
   {(exhausted||turns.length>0)&&!locked&&<Link href={localePath("/",locale)+"#contact"} className="demo-primary studio-contact">{t.contact}<span aria-hidden="true">→</span></Link>}
  </section>
 </div>;
}
