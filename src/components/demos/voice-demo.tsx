"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {localePath,type SiteLocale} from "@/lib/seo";
import {safeDemoBusiness,safeDemoQuestion,safeDemoText,DEMO_BUSINESS_MAX,DEMO_REPLY_MAX} from "@/lib/demo-studio";
import {advancedCopy} from "./advanced-copy";
import {studioCopy} from "./studio-copy";

type Turn={question:string;reply:string;url:string};
type Recording={blob:Blob;url:string};
const maxSeconds=12;
function encode(bytes:Uint8Array){let text="";for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);}
async function audioPcm(blob:Blob){
 const ctx=new AudioContext();try{
  const original=await ctx.decodeAudioData(await blob.arrayBuffer());
  const samples=Math.min(Math.floor(original.duration*24000),maxSeconds*24000);
  if(samples<6000)throw Error("short recording");
  const offline=new OfflineAudioContext(1,samples,24000),node=offline.createBufferSource();
  node.buffer=original;node.connect(offline.destination);node.start();
  const data=(await offline.startRendering()).getChannelData(0),bytes=new Uint8Array(samples*2),view=new DataView(bytes.buffer);
  for(let i=0;i<samples;i++){const v=Math.max(-1,Math.min(1,data[i]));view.setInt16(i*2,Math.round(v*(v<0?32768:32767)),true);}
  return encode(bytes);
 }finally{await ctx.close().catch(()=>{});}
}
function replyUrl(value:unknown){
 if(typeof value!=="string"||value.length>1600000||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error("invalid voice");
 const binary=atob(value),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 if(binary.slice(0,4)!=="RIFF"||binary.slice(8,12)!=="WAVE")throw Error("invalid wav");
 return URL.createObjectURL(new Blob([bytes],{type:"audio/wav"}));
}

export function VoiceDemo({locale,previewTest}:{locale:SiteLocale;previewTest:boolean}){
 const a=advancedCopy[locale],t=studioCopy[locale];
 const [scenario,setScenario]=useState(0),[business,setBusiness]=useState(""),[consent,setConsent]=useState(false);
 const [turns,setTurns]=useState<Turn[]>([]),[clip,setClip]=useState<Recording|null>(null);
 const [state,setState]=useState<"idle"|"permission"|"recording"|"sending">("idle"),[error,setError]=useState(""),[exhausted,setExhausted]=useState(false);
 const active=useRef(false),media=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const urls=useRef(new Set<string>()),pending=useRef<AbortController|null>(null),recordToken=useRef(0),busy=useRef(false),last=useRef<HTMLDivElement>(null);
 function release(){if(timer.current){clearTimeout(timer.current);timer.current=null;}stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;}
 function revoke(url:string){URL.revokeObjectURL(url);urls.current.delete(url);}
 useEffect(()=>{active.current=true;const currentUrls=urls.current;return()=>{active.current=false;recordToken.current++;pending.current?.abort();pending.current=null;busy.current=false;if(timer.current)clearTimeout(timer.current);if(media.current?.state==="recording"){media.current.onstop=null;media.current.stop();}stream.current?.getTracks().forEach(track=>track.stop());currentUrls.forEach(url=>URL.revokeObjectURL(url));currentUrls.clear();};},[]);
 function drop(){if(clip)revoke(clip.url);setClip(null);}
 function reset(index:number){if(busy.current)return;drop();turns.forEach(v=>revoke(v.url));setTurns([]);setScenario(index);setBusiness("");setConsent(false);setError("");}
 function stop(){if(media.current?.state==="recording")media.current.stop();release();}
 async function start(){
  if(!consent||busy.current||exhausted||clip)return;
  if(scenario===3&&!safeDemoBusiness(business)){setError(a.invalid);return;}
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){setError(a.micError);return;}
  busy.current=true;setState("permission");setError("");const token=++recordToken.current;
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});
   if(!active.current||recordToken.current!==token){s.getTracks().forEach(track=>track.stop());return;}
   stream.current=s;const recorder=new MediaRecorder(s),chunks:Blob[]=[];let total=0,invalid=false;
   media.current=recorder;recorder.ondataavailable=e=>{total+=e.data.size;if(total>2000000){invalid=true;stop();}else if(e.data.size)chunks.push(e.data);};
   recorder.onerror=()=>{invalid=true;stop();};
   recorder.onstop=()=>{release();media.current=null;busy.current=false;
    if(!active.current||recordToken.current!==token)return;
    setState("idle");
    if(invalid||!chunks.length){setError(a.micError);return;}
    const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type}),url=URL.createObjectURL(blob);urls.current.add(url);setClip({blob,url});
   };
   recorder.start(250);setState("recording");timer.current=setTimeout(stop,maxSeconds*1000);
  }catch{release();if(active.current&&recordToken.current===token){busy.current=false;setState("idle");setError(a.micError);}}
 }
 async function send(){
  if(!clip||!consent||busy.current||exhausted)return;
  const sector=scenario===3?safeDemoBusiness(business):null;if(scenario===3&&!sector){setError(a.invalid);return;}
  busy.current=true;setError("");setState("sending");const controller=new AbortController();pending.current=controller;
  const deadline=setTimeout(()=>controller.abort(),38000);
  try{
   const audio=await audioPcm(clip.blob);
   if(!active.current||controller.signal.aborted)return;
   const history=turns.slice(-2).map(v=>({question:safeDemoQuestion(v.question,true)??a.notTranscribed,reply:v.reply,generated:true}));
   const resp=await fetch("/api/demo-voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,scenario,fictional:true,audio,history,...(sector?{business:sector}:{})}),signal:controller.signal});
   if(!active.current||pending.current!==controller)return;
   if(resp.status===429){setExhausted(true);setError(a.voiceLimit);drop();return;}
   if(!resp.ok)throw Error("voice unavailable");
   const result=(await resp.json()).result as {reply?:unknown;transcript?:unknown;wav?:unknown}|undefined;
   const reply=safeDemoText(result?.reply,DEMO_REPLY_MAX,5);
   if(!reply||!active.current||pending.current!==controller)throw Error("invalid response");
   const question=safeDemoQuestion(result?.transcript,true)??a.notTranscribed,url=replyUrl(result?.wav);urls.current.add(url);
   const previous=turns.slice(-5);turns.slice(0,Math.max(0,turns.length-5)).forEach(v=>revoke(v.url));
   setTurns([...previous,{question,reply,url}]);drop();requestAnimationFrame(()=>last.current?.scrollIntoView({block:"nearest",behavior:"auto"}));
  }catch{if(active.current&&pending.current===controller)setError(a.voiceFail);}
  finally{clearTimeout(deadline);if(pending.current===controller){pending.current=null;busy.current=false;if(active.current)setState("idle");}}
 }
 const locked=state!=="idle",canStart=consent&&!locked&&!exhausted&&!clip&&(scenario!==3||!!safeDemoBusiness(business));
 return <div className="demo-workbench studio-workbench studio-sales-workbench">
  <section className="demo-panel studio-context-panel"><h3>{t.scenario}</h3><div className="studio-scenarios" role="group" aria-label={t.scenario}>
   {[...t.reception.labels,a.custom].map((v,i)=><button type="button" key={v} aria-pressed={scenario===i} disabled={locked||!!clip} onClick={()=>reset(i)}>{v}</button>)}
  </div>
  {scenario===3&&<><label htmlFor="voice-business">{a.business}</label><input className="studio-business-input" id="voice-business" value={business} disabled={locked||!!clip||turns.length>0} maxLength={DEMO_BUSINESS_MAX} placeholder={a.businessPlaceholder} onChange={e=>{setBusiness(e.target.value);setConsent(false);}}/></>}
  </section>
  <section className="demo-panel studio-input-panel" aria-label={a.voiceTitle}>
   <h3>{a.voiceTitle}</h3><p className="studio-hint">{a.voiceIntro}</p>
   <div className="studio-transcript studio-chat-transcript" role="log" aria-live="polite">{turns.map((v,i)=><div key={v.url} className="studio-exchange" ref={i===turns.length-1?last:undefined}>
    <div className="studio-bubble studio-bubble-customer"><strong>{a.caller}</strong><p>{v.question}</p></div>
    <div className="studio-bubble"><strong>{a.receptionist}</strong><p>{v.reply}</p><audio className="studio-audio" controls preload="none" src={v.url} aria-label={a.play}/><small>{a.voiceLabel}</small></div>
   </div>)}</div>
   {previewTest&&<p className="studio-mode-notice">{a.voicePrivate}</p>}
   <p className="studio-hint">{a.voiceNoData}</p>
   {!exhausted&&<><label className="studio-consent"><input type="checkbox" checked={consent} disabled={locked} onChange={e=>{setConsent(e.target.checked);if(!e.target.checked)drop();}}/><span>{a.voiceConsent}</span></label>
   <div className="studio-voice-actions">
    {state==="recording"?<><p role="status">{a.recording}</p><button className="demo-primary" onClick={stop} type="button">{a.stopRecord}</button></>:clip?<><strong>{a.reviewRecording}</strong><audio className="studio-audio" controls src={clip.url} preload="metadata"/><button className="demo-primary" type="button" disabled={!consent||locked} onClick={()=>void send()}>{state==="sending"?a.sendingVoice:a.sendVoice}</button><button className="demo-reset" type="button" disabled={locked} onClick={drop}>{a.discard}</button></>:<button className="demo-primary" type="button" disabled={!canStart} onClick={()=>void start()}>{a.record}</button>}
   </div></>}
   {error&&<p role="alert" className="studio-mode-notice">{error}</p>}
   {(exhausted||turns.length>0)&&<Link href={localePath("/",locale)+"#contact"} className="demo-primary studio-contact">{t.contact}<span aria-hidden="true">→</span></Link>}
  </section>
 </div>;
}
