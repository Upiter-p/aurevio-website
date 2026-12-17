"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {localePath,privacyLinkText,type SiteLocale} from "@/lib/seo";
import {safeDemoBusiness,safeDemoText,DEMO_BUSINESS_MAX,DEMO_REPLY_MAX} from "@/lib/demo-studio";
import {advanceVoiceVAD,boundedVoiceHistory,safeVoiceTranscript,VOICE_RATE,VOICE_SECONDS,VOICE_REPLY_BYTES} from "@/lib/demo-voice-shared";
import {advancedCopy} from "./advanced-copy";
import {studioCopy} from "./studio-copy";
import {AUREVIO_VOICE_SCENARIO,CUSTOM_VOICE_SCENARIO,VOICE_SCENARIO_ORDER,isVoiceScenario,voiceScenarioCopy,type VoiceScenarioId} from "@/lib/voice-scenarios";

type Turn={question:string;reply:string;url:string};
type Phase="idle"|"permission"|"recording"|"sending"|"speaking";
const copy={
 en:{start:"Start conversation",next:"Continue conversation",stop:"End conversation",pause:"Pause",interrupt:"Interrupt and speak",done:"Send my reply",listen:"Listening — go ahead",think:"Thinking…",speak:"AI receptionist is speaking",permission:"Connecting microphone…",quiet:"I couldn't hear you. Tap Continue to try again.",intro:"Talk to our AI receptionist just as you would to a real one.",consent:"I agree to send fictional speech and recent conversation to OpenAI.",privacy:"About this demo",detail:"The microphone stays available during an active conversation, but recording is paused while AI speaks. Never share personal or confidential details. No real booking, call or CRM record is made.",private:"Protected test",remaining:"Voice turns left",fallback:"Tap Play on the AI reply, then Continue conversation.",replay:"Play AI reply",ended:"Conversation ended. You can continue or start a new one.",paused:"Paused. Tap Continue when ready.",ai:"AI-generated voice",ready:"Ready to talk",scenario:"Example scenario",text:"Try the text demo",newChat:"New conversation",history:"Conversation",timer:"Time left",warn:"Finish your thought or continue in the next turn.",fail:"An AI reply could not be completed. You can try again or use the text demo.",mic:"Microphone unavailable. Check microphone permission or try the text demo.",limit:"The voice-demo allowance is used up. You can replay replies, try the text demo or contact us.",transcript:"Conversation transcript"},
 ua:{start:"Почати розмову",next:"Продовжити розмову",stop:"Завершити розмову",pause:"Пауза",interrupt:"Перервати й говорити",done:"Надіслати репліку",listen:"Слухаю вас — говоріть",think:"Готую відповідь…",speak:"AI-адміністратор відповідає",permission:"Підключаємо мікрофон…",quiet:"Не почули вас. Натисніть «Продовжити розмову».",intro:"Поговоріть з AI-адміністратором, як зі справжнім.",consent:"Погоджуюся надсилати вигадані репліки та контекст розмови до OpenAI.",privacy:"Про демонстрацію",detail:"Мікрофон доступний під час активної розмови, але запис зупиняється, коли AI відповідає. Не називайте персональних чи конфіденційних даних. Реальних бронювань, дзвінків і записів CRM не створюємо.",private:"Захищений тест",remaining:"Залишилося голосових реплік",fallback:"Прослухайте AI-відповідь, потім натисніть «Продовжити розмову».",replay:"Прослухати AI-відповідь",ended:"Розмову завершено. Можете продовжити або почати нову.",paused:"Пауза. Натисніть «Продовжити розмову», коли будете готові.",ai:"Голос, згенерований AI",ready:"Готовий до розмови",scenario:"Приклад сценарію",text:"Спробувати текстове демо",newChat:"Нова розмова",history:"Розмова",timer:"Залишилося",warn:"Завершіть думку або продовжте наступною реплікою.",fail:"Не вдалося завершити AI-відповідь. Спробуйте ще раз або перейдіть до текстового демо.",mic:"Мікрофон недоступний. Перевірте дозвіл або спробуйте текстове демо.",limit:"Ліміт голосового демо вичерпано. Можете прослухати відповіді, спробувати текстове демо або зв'язатися з нами.",transcript:"Текст розмови"},
 ru:{start:"Начать разговор",next:"Продолжить разговор",stop:"Завершить разговор",pause:"Пауза",interrupt:"Прервать и говорить",done:"Отправить реплику",listen:"Слушаю вас — говорите",think:"Готовлю ответ…",speak:"AI-администратор отвечает",permission:"Подключаем микрофон…",quiet:"Не услышали вас. Нажмите «Продолжить разговор».",intro:"Поговорите с AI-администратором, как с настоящим.",consent:"Согласен отправлять вымышленные реплики и контекст разговора в OpenAI.",privacy:"О демонстрации",detail:"Микрофон доступен во время активного разговора, но запись приостанавливается, когда AI отвечает. Не сообщайте персональные или конфиденциальные данные. Реальных бронирований, звонков и записей CRM не создаём.",private:"Закрытый тест",remaining:"Осталось голосовых реплик",fallback:"Прослушайте AI-ответ, затем нажмите «Продолжить разговор».",replay:"Прослушать AI-ответ",ended:"Разговор завершён. Можете продолжить или начать новый.",paused:"Пауза. Нажмите «Продолжить разговор», когда будете готовы.",ai:"Голос, сгенерированный AI",ready:"Готов к разговору",scenario:"Пример сценария",text:"Попробовать текстовое демо",newChat:"Новый разговор",history:"Разговор",timer:"Осталось",warn:"Завершите мысль или продолжите следующей репликой.",fail:"Не удалось завершить AI-ответ. Попробуйте ещё раз или перейдите к текстовому демо.",mic:"Микрофон недоступен. Проверьте разрешение или попробуйте текстовое демо.",limit:"Лимит голосового демо исчерпан. Можно прослушать ответы, попробовать текстовое демо или связаться с нами.",transcript:"Текст разговора"}
};
function encode(bytes:Uint8Array){let text="";for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);}
async function audioPcm(blob:Blob,ctx:AudioContext){
 const original=await ctx.decodeAudioData(await blob.arrayBuffer());
 const samples=Math.min(Math.floor(original.duration*VOICE_RATE),VOICE_SECONDS*VOICE_RATE);
 if(samples<6000)throw Error("short recording");
 const offline=new OfflineAudioContext(1,samples,VOICE_RATE),node=offline.createBufferSource();
 node.buffer=original;node.connect(offline.destination);node.start();
 const data=(await offline.startRendering()).getChannelData(0),bytes=new Uint8Array(samples*2),view=new DataView(bytes.buffer);
 let peak=0;
 for(let i=0;i<samples;i++){const v=Math.max(-1,Math.min(1,data[i]));peak=Math.max(peak,Math.abs(v));view.setInt16(i*2,Math.round(v*(v<0?32768:32767)),true);}
 if(peak<.006)throw Error("silent recording");
 return encode(bytes);
}
function replyBytes(value:unknown){
 if(typeof value!=="string"||value.length>VOICE_REPLY_BYTES||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error("invalid voice");
 const binary=atob(value),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 if(binary.slice(0,4)!=="RIFF"||binary.slice(8,12)!=="WAVE")throw Error("invalid wav");
 return bytes;
}
function MicIcon(){return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/></svg>;}
export function VoiceDemo({locale,previewTest,onText}:{locale:SiteLocale;previewTest:boolean;onText?:()=>void}){
 const a=advancedCopy[locale],v=copy[locale],guide=voiceScenarioCopy[locale];
 const [scenario,setScenario]=useState<VoiceScenarioId>(AUREVIO_VOICE_SCENARIO),[business,setBusiness]=useState(""),[consent,setConsent]=useState(false),[started,setStarted]=useState(false);
 const [turns,setTurns]=useState<Turn[]>([]),[state,setState]=useState<Phase>("idle"),[notice,setNotice]=useState(""),[exhausted,setExhausted]=useState(false),[remaining,setRemaining]=useState<number|null>(null),[elapsed,setElapsed]=useState(0);
 const alive=useRef(false),session=useRef(0),running=useRef(false),history=useRef<Turn[]>([]);
 const ctx=useRef<AudioContext|null>(null),media=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),micSource=useRef<MediaStreamAudioSourceNode|null>(null),playback=useRef<AudioBufferSourceNode|null>(null);
 const interval=useRef<ReturnType<typeof setInterval>|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),pending=useRef<AbortController|null>(null),urls=useRef(new Set<string>()),log=useRef<HTMLDivElement>(null),manual=useRef(false),lastRemaining=useRef<number|null>(null);
 function muteMic(){stream.current?.getAudioTracks().forEach(track=>{track.enabled=false;});}
 function releaseTurn(){
  if(interval.current){clearInterval(interval.current);interval.current=null;}
  if(timer.current){clearTimeout(timer.current);timer.current=null;}
  micSource.current?.disconnect();micSource.current=null;muteMic();
 }
 function stopReplay(){log.current?.querySelectorAll("audio").forEach(el=>{el.pause();el.currentTime=0;});}
 function closeSession(update=true){
  running.current=false;session.current++;pending.current?.abort();pending.current=null;stopReplay();
  if(media.current?.state==="recording"){media.current.onstop=null;media.current.ondataavailable=null;try{media.current.stop();}catch{}}
  media.current=null;releaseTurn();
  stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;
  if(playback.current){playback.current.onended=null;try{playback.current.stop();}catch{}playback.current.disconnect();playback.current=null;}
  if(ctx.current){void ctx.current.close().catch(()=>{});ctx.current=null;}
  if(update&&alive.current){setState("idle");setElapsed(0);}
 }
 useEffect(()=>{
  alive.current=true;const currentUrls=urls.current;
  const hide=()=>{if(document.visibilityState==="hidden")closeSession();};
  document.addEventListener("visibilitychange",hide);
  return()=>{alive.current=false;document.removeEventListener("visibilitychange",hide);closeSession(false);currentUrls.forEach(url=>URL.revokeObjectURL(url));currentUrls.clear();};
  // Cleanup intentionally uses refs only.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 function clearConversation(){
  if(running.current||exhausted)return;stopReplay();history.current.forEach(item=>{URL.revokeObjectURL(item.url);urls.current.delete(item.url);});history.current=[];setTurns([]);setStarted(false);setNotice("");
 }
 function choose(index:number){if(running.current||started||!isVoiceScenario(index))return;setScenario(index);setBusiness("");setNotice("");}
 const current=(token:number)=>alive.current&&running.current&&session.current===token&&document.visibilityState==="visible";
 function endWith(message:string){closeSession();setNotice(message);}
 function stopRecording(force:boolean){
  if(media.current?.state!=="recording")return;
  manual.current=force;
  try{media.current.stop();}catch{releaseTurn();endWith(v.mic);}
  releaseTurn();
 }
 async function listen(token:number,sector:string|null,context:AudioContext){
  if(!current(token))return;
  setState("permission");setElapsed(0);
  try{
   let s=stream.current;
   if(!s||s.getAudioTracks().every(track=>track.readyState!=="live")){
    s?.getTracks().forEach(track=>track.stop());
    s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    if(!current(token)){s.getTracks().forEach(track=>track.stop());return;}
    stream.current=s;
   }
   if(context.state!=="running")await Promise.race([context.resume(),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("microphone timeout")),2000))]);
   if(!current(token))return;
   if(context.state!=="running")throw Error("microphone suspended");
   s.getAudioTracks().forEach(track=>{track.enabled=true;});
   const source=context.createMediaStreamSource(s),analyser=context.createAnalyser();analyser.fftSize=1024;source.connect(analyser);micSource.current=source;
   const data=new Float32Array(analyser.fftSize),recorder=new MediaRecorder(s),chunks:Blob[]=[];let total=0,invalid=false,vad={heard:false,voicedMs:0,lastSpeechMs:0};
   media.current=recorder;manual.current=false;
   recorder.ondataavailable=e=>{if(!current(token))return;total+=e.data.size;if(total>2_500_000){invalid=true;stopRecording(false);}else if(e.data.size)chunks.push(e.data);};
   recorder.onerror=()=>{invalid=true;stopRecording(false);};
   recorder.onstop=()=>{
    if(!current(token))return;
    releaseTurn();media.current=null;
    if(invalid||!chunks.length){endWith(v.mic);return;}
    if(!vad.heard&&!manual.current){endWith(v.quiet);return;}
    void send(token,new Blob(chunks,{type:recorder.mimeType||chunks[0].type}),sector,context);
   };
   recorder.start(250);let elapsedMs=0;setState("recording");setNotice("");
   interval.current=setInterval(()=>{
    if(!current(token)){closeSession();return;}
    analyser.getFloatTimeDomainData(data);let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];
    elapsedMs+=100;const rms=Math.sqrt(sum/data.length);
    const result=advanceVoiceVAD(vad,elapsedMs,rms);vad=result;
    setElapsed(Math.min(VOICE_SECONDS,Math.floor(elapsedMs/1000)));
    if(result.reason)stopRecording(false);
   },100);
   timer.current=setTimeout(()=>stopRecording(false),VOICE_SECONDS*1000);
  }catch{if(current(token))endWith(v.mic);}
 }
 async function send(token:number,blob:Blob,sector:string|null,context:AudioContext){
  if(!current(token))return;
  setState("sending");const controller=new AbortController();pending.current=controller;
  const deadline=setTimeout(()=>controller.abort(),55000);
  try{
   let audio:string;try{audio=await audioPcm(blob,context);}catch{if(current(token))endWith(v.quiet);return;}
   if(!current(token)||controller.signal.aborted)return;
   const contextHistory=boundedVoiceHistory(history.current.map(item=>({question:item.question,reply:item.reply,generated:true})));
   const resp=await fetch("/api/demo-voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,scenario,fictional:true,audio,history:contextHistory,...(sector?{business:sector}:{})}),signal:controller.signal});
   if(!current(token)||pending.current!==controller)return;
   const payload=await resp.json().catch(()=>null);
   if(!current(token))return;
   const left=payload?.remaining;
   if(typeof left==="number"&&Number.isInteger(left)&&left>=0){lastRemaining.current=left;setRemaining(left);if(left===0)setExhausted(true);}
   if(resp.status===429){lastRemaining.current=0;setRemaining(0);setExhausted(true);endWith(v.limit);return;}
   if(!resp.ok){endWith(left===0?v.limit:v.fail);return;}
   const result=payload?.result as {reply?:unknown;transcript?:unknown;wav?:unknown}|undefined;
   const reply=safeDemoText(result?.reply,DEMO_REPLY_MAX,5),question=safeVoiceTranscript(result?.transcript);
   if(!current(token)||!reply||!question)throw Error("invalid response");
   const bytes=replyBytes(result?.wav),url=URL.createObjectURL(new Blob([bytes],{type:"audio/wav"}));urls.current.add(url);
   const previous=history.current.slice(-11);history.current.slice(0,Math.max(0,history.current.length-11)).forEach(item=>{URL.revokeObjectURL(item.url);urls.current.delete(item.url);});
   history.current=[...previous,{question,reply,url}];setTurns(history.current);
   requestAnimationFrame(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight;});
   try{
    const decoded=await context.decodeAudioData(bytes.buffer);
    if(!current(token))return;
    if(context.state!=="running")await Promise.race([context.resume(),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("playback timeout")),2000))]);
    if(!current(token))return;
    if(context.state!=="running")throw Error("playback suspended");
    const player=context.createBufferSource();player.buffer=decoded;player.connect(context.destination);playback.current=player;
    player.onended=()=>{
     playback.current=null;player.disconnect();
     if(!current(token))return;
     if(lastRemaining.current===0){endWith(v.limit);return;}
     void listen(token,sector,context);
    };
    setState("speaking");player.start();
   }catch{if(current(token))endWith(lastRemaining.current===0?v.limit:v.fallback);}
  }catch{if(current(token))endWith(lastRemaining.current===0?v.limit:v.fail);}
  finally{clearTimeout(deadline);if(pending.current===controller)pending.current=null;}
 }
 function interrupt(){
  if(!running.current||lastRemaining.current===0||!playback.current||!ctx.current)return;
  const player=playback.current;playback.current=null;player.onended=null;try{player.stop();}catch{}player.disconnect();
  void listen(session.current,scenario===CUSTOM_VOICE_SCENARIO?safeDemoBusiness(business):null,ctx.current);
 }
 async function start(){
  if(!consent||running.current||exhausted||lastRemaining.current===0)return;
  const sector=scenario===CUSTOM_VOICE_SCENARIO?safeDemoBusiness(business):null;
  if(scenario===CUSTOM_VOICE_SCENARIO&&!sector){setNotice(a.invalid);return;}
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"||typeof AudioContext==="undefined"){setNotice(v.mic);return;}
  stopReplay();running.current=true;const token=++session.current;setStarted(true);setNotice("");setState("permission");
  try{
   const context=new AudioContext();ctx.current=context;
   await context.resume();
   if(!current(token))return;
   await listen(token,sector,context);
  }catch{if(current(token))endWith(v.mic);}
 }
 const locked=state!=="idle",canStart=consent&&!locked&&!exhausted&&(scenario!==CUSTOM_VOICE_SCENARIO||!!safeDemoBusiness(business));
 const label=state==="permission"?v.permission:state==="recording"?v.listen:state==="sending"?v.think:state==="speaking"?v.speak:exhausted?v.limit:v.ready;
 const example=guide.scenarios[scenario];
 return <section className="demo-panel studio-call-card studio-voice-conversation" aria-label={a.voiceTitle}>
  {!started&&<><label className="studio-call-scenario" htmlFor="voice-scenario"><span>{guide.select}</span><select id="voice-scenario" value={scenario} onChange={e=>choose(Number(e.target.value))}>{VOICE_SCENARIO_ORDER.map(id=><option value={id} key={id}>{guide.scenarios[id].label}</option>)}</select></label>
   {scenario===CUSTOM_VOICE_SCENARIO&&<label className="studio-call-scenario" htmlFor="voice-business"><span>{a.business}</span><input className="studio-business-input" id="voice-business" value={business} maxLength={DEMO_BUSINESS_MAX} placeholder={a.businessPlaceholder} onChange={e=>{setBusiness(e.target.value);setConsent(false);}}/></label>}
   <div className="studio-call-examples"><strong>{guide.examples}</strong><ul>{example.questions.map(q=><li key={q}>«{q}»</li>)}</ul><small>{guide.ownQuestion}</small></div>
  </>}
  {started&&<p className="studio-call-role"><span>{guide.talkingTo}</span> <strong>{scenario===CUSTOM_VOICE_SCENARIO?business:example.label}</strong></p>}
  <div className="studio-call-main">
   <div className={"studio-voice-status studio-voice-"+state} role="status"><span className="studio-voice-orb" aria-hidden="true">{locked?<><span/><span/><span/><span/><span/></>:<MicIcon/>}</span><strong>{label}</strong>
    {state==="recording"&&<><small>{v.timer}: {VOICE_SECONDS-elapsed} s</small><progress max={VOICE_SECONDS} value={elapsed} aria-label={v.timer}/>{elapsed>=VOICE_SECONDS-10&&<small>{v.warn}</small>}</>}
   </div>
   {!started&&<label className="studio-call-consent studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{v.consent}</span></label>}
   {!locked&&!exhausted&&<button className="demo-primary studio-voice-start" type="button" disabled={!canStart} onClick={()=>void start()}><MicIcon/>{started?v.next:v.start}</button>}
   {state==="recording"&&<button type="button" className="demo-primary studio-voice-turn" onClick={()=>stopRecording(true)}>{v.done}</button>}
   {state==="speaking"&&!exhausted&&<button className="demo-primary studio-voice-turn" type="button" onClick={interrupt}>{v.interrupt}</button>}
   {locked&&<div className="studio-call-secondary"><button type="button" className="demo-reset" onClick={()=>endWith(v.paused)}>{v.pause}</button><button type="button" className="demo-reset" onClick={()=>endWith(v.ended)}>{v.stop}</button></div>}
   {!locked&&started&&!exhausted&&<button type="button" className="demo-reset studio-call-new" onClick={clearConversation}>{v.newChat}</button>}
   {previewTest&&<small className="studio-call-trial">{v.private}{remaining!==null?" · "+v.remaining+": "+remaining:""}</small>}
   {notice&&notice!==label&&<p role="status" className="studio-call-notice">{notice}</p>}
  </div>
  {turns.length>0&&<><h4 className="studio-call-transcript-heading">{v.history}</h4><div className="studio-transcript studio-chat-transcript studio-voice-log" ref={log} role="log" aria-label={v.transcript} aria-live="polite">{turns.map(item=><div key={item.url} className="studio-exchange">
    <div className="studio-bubble studio-bubble-customer"><strong>{a.caller}</strong><p>{item.question}</p></div>
    <div className="studio-bubble"><strong>{a.receptionist}</strong><p>{item.reply}</p>{!locked&&<audio className="studio-audio" controls preload="none" src={item.url} aria-label={v.replay}/>}</div>
   </div>)}</div></>}
  {!locked&&<div className="studio-call-footer">{onText&&<button className="demo-reset" type="button" onClick={onText}>{v.text}</button>}{exhausted&&<Link href={localePath("/",locale)+"#contact"} className="demo-primary studio-contact">{studioCopy[locale].contact}<span aria-hidden="true">→</span></Link>}<details className="studio-call-privacy"><summary>{v.privacy}</summary><p>{v.ai}. {v.detail} <Link href={localePath("/privacy",locale)} className="underline">{privacyLinkText[locale]}</Link></p></details></div>}
 </section>;
}
