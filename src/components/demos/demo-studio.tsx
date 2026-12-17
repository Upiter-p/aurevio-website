"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { localePath, type SiteLocale } from "@/lib/seo";
import { buildDemoReply, DEMO_QUESTION_MAX, safeDemoQuestion } from "@/lib/demo-studio";
import type { DemoOutput } from "@/lib/demo-agent";
import { studioCopy } from "./studio-copy";

type Mode = 0 | 1 | 2;
type Exchange = { question:string; reply:string; nextStep:string; generated:boolean; notice?:string };
type Copy = (typeof studioCopy)[SiteLocale];

function DemoIcon({mode}:{mode:Mode}) {
  return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {mode===0?<><rect x="3" y="6" width="18" height="14" rx="4"/><path d="M12 6V3M8.5 12h.01M15.5 12h.01M9 16h6"/></>:mode===1?<><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19v1a2 2 0 0 1-2 2h-3"/></>:<><rect x="3" y="3" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/><path d="M10 6h5a3 3 0 0 1 3 3v6M6 9v8a1 1 0 0 0 1 1h7M15 12l3 3 3-3"/></>}
  </svg>;
}
function Choices({labels,selected,onSelect,label}:{labels:readonly string[];selected:number;onSelect:(i:number)=>void;label:string}) {
  return <div className="studio-scenarios" role="group" aria-label={label}>
    {labels.map((name,i)=><button key={name} type="button" aria-pressed={i===selected} onClick={()=>onSelect(i)}>{name}</button>)}
  </div>;
}
function Bubble({label,children,customer=false}:{label:string;children:ReactNode;customer?:boolean}) {
  return <div className={"studio-bubble"+(customer?" studio-bubble-customer":"")}><strong>{label}</strong><p>{children}</p></div>;
}
function ResultContact({locale,t}:{locale:SiteLocale;t:Copy}) {
  return <Link className="demo-primary studio-contact" href={localePath("/",locale)+"#contact"}>{t.contact}<span aria-hidden="true">→</span></Link>;
}

export function DemoStudio({locale,liveEnabled=false,previewTest=false}:{locale:SiteLocale;liveEnabled?:boolean;previewTest?:boolean}) {
  const t=studioCopy[locale];
  const [mode,setMode]=useState<Mode>(0);
  const selector=useRef<HTMLElement>(null);
  const panel=useRef<HTMLElement>(null);
  function select(i:Mode) {
    setMode(i);
    requestAnimationFrame(()=>panel.current?.scrollIntoView({block:"start",behavior:"auto"}));
  }
  return <div className="studio-demo">
    <section className="studio-demo-selector" ref={selector} aria-label={t.choose}>
      {t.modeLabels.map((label,i)=><button key={label} type="button" aria-pressed={mode===i} className="studio-demo-card" onClick={()=>select(i as Mode)}>
        <span className="studio-mode-icon"><DemoIcon mode={i as Mode}/></span>
        <span className="studio-mode-text"><strong>{label}</strong><span>{t.modeBenefits[i]}</span></span>
        <span className="studio-mode-arrow" aria-hidden="true">→</span>
      </button>)}
    </section>
    <section ref={panel} id="demo-interactive" className="studio-demo-active" aria-labelledby="studio-demo-title">
      <header className="studio-demo-active-header"><div><h2 id="studio-demo-title">{t.modeLabels[mode]}</h2><p>{t.modeBenefits[mode]}</p></div>
        <button className="demo-reset" type="button" onClick={()=>selector.current?.scrollIntoView({block:"start",behavior:"auto"})}>{t.back}</button>
      </header>
      {mode===0?<SalesDemo locale={locale} t={t} liveEnabled={liveEnabled} previewTest={previewTest}/>:mode===1?<ReceptionDemo locale={locale} t={t}/>:<AutomationDemo locale={locale} t={t}/>}
      <p className="studio-demo-boundary">{t.demoOnly}</p>
    </section>
  </div>;
}

function SalesDemo({locale,t,liveEnabled,previewTest}:{locale:SiteLocale;t:Copy;liveEnabled:boolean;previewTest:boolean}) {
  const s=t.sales;
  const trial = {
    en:{notice:"Private test: 3 live requests total within 24 hours, including failed attempts. Simulation remains free.", consent:"I confirm this is fictional and consent to send this example to OpenAI. The trial stores only a shared request count."},
    ua:{notice:"Приватний тест: 3 живі запити загалом протягом 24 годин, включно з невдалими спробами. Симуляція залишається безкоштовною.", consent:"Підтверджую, що приклад вигаданий, та погоджуюся на його надсилання до OpenAI. Тест зберігає лише загальний лічильник запитів."},
    ru:{notice:"Закрытый тест: 3 живых запроса всего за 24 часа, включая неудачные попытки. Симуляция остаётся бесплатной.", consent:"Подтверждаю, что пример вымышленный, и согласен отправить его в OpenAI. Тест хранит только общий счётчик запросов."},
  }[locale];
  const [selected,setSelected]=useState(0);
  const [draft,setDraft]=useState<string>(s.messages[0]);
  const [history,setHistory]=useState<Exchange[]>([]);
  const [consent,setConsent]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  const output=useRef<HTMLElement>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function cancel() {pending.current?.abort();pending.current=null;setBusy(false);}
  function select(i:number) {cancel();setSelected(i);setDraft(s.messages[i]);setHistory([]);setConsent(false);setError("");}
  function showResult(exchange:Exchange) {
    setHistory(previous=>[...previous,exchange].slice(-3));
    requestAnimationFrame(()=>{if(window.matchMedia("(max-width: 740px)").matches)output.current?.scrollIntoView({block:"start",behavior:"auto"});});
  }
  function prepare() {
    const question=safeDemoQuestion(draft);
    if(!question){setError(s.invalid);return null;}
    setError("");
    const fallback=draft.trim()===s.messages[selected] ? s.intents[selected] : 4;
    const local=buildDemoReply(locale,question,s.industries[selected],fallback);
    return {question,local};
  }
  function simulate(event:FormEvent) {
    event.preventDefault();
    if(busy)return;
    const prepared=prepare();if(!prepared)return;
    showResult({question:prepared.question,reply:prepared.local.reply,nextStep:prepared.local.nextStep,generated:false});
    setConsent(false);
  }
  async function liveReply() {
    if(!liveEnabled||!consent||pending.current)return;
    const prepared=prepare();if(!prepared)return;
    const {question,local}=prepared;
    const controller=new AbortController();pending.current=controller;setBusy(true);setConsent(false);
    const timeout=setTimeout(()=>controller.abort(),32000);
    function fallback(notice:string) {
      if(pending.current===controller)showResult({question,reply:local.reply,nextStep:local.nextStep,generated:false,notice});
    }
    try {
      const res=await fetch("/api/demo-agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,industry:local.industry,scenario:local.scenario,question,fictional:true}),signal:controller.signal});
      if(!res.ok){fallback(res.status===429?s.limited:s.unavailable);return;}
      const data=await res.json() as {result?:DemoOutput};
      if(pending.current!==controller)return;
      if(typeof data.result?.reply!=="string"||typeof data.result?.nextStep!=="string"){fallback(s.unavailable);return;}
      showResult({question,reply:data.result.reply,nextStep:data.result.nextStep,generated:true});
    } catch {fallback(s.unavailable);}
    finally {clearTimeout(timeout);if(pending.current===controller){pending.current=null;setBusy(false);}}
  }
  return <div className="demo-workbench studio-workbench">
    <section className="demo-panel studio-input-panel">
      <h3>{t.scenario}</h3>
      <Choices labels={s.labels} selected={selected} onSelect={select} label={t.scenario}/>
      <form onSubmit={simulate}>
        <label htmlFor="studio-question">{s.input}</label>
        <textarea id="studio-question" maxLength={DEMO_QUESTION_MAX} rows={4} value={draft} placeholder={s.placeholder} disabled={busy} onChange={e=>{setDraft(e.target.value);setConsent(false);setError("");}} aria-describedby="studio-question-hint"/>
        <p className="studio-hint" id="studio-question-hint">{s.hint}</p>
        {error&&<p className="studio-error" role="alert">{error}</p>}
        {liveEnabled&&previewTest&&<p className="studio-mode-notice">{trial.notice}</p>}
        {liveEnabled&&<label className="studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} disabled={busy}/><span>{previewTest?trial.consent:s.consent}</span></label>}
        <div className="demo-actions studio-actions-row">
          <button className={liveEnabled?"demo-simulation-button":"demo-primary"} type="submit" disabled={busy}>{liveEnabled?s.simulate:s.submit}</button>
          {liveEnabled&&<button type="button" className="demo-primary" disabled={busy||!consent} onClick={liveReply}>{busy?s.working:s.live}</button>}
          <button className="demo-reset" type="button" onClick={()=>select(0)}>{t.reset}</button>
        </div>
      </form>
      {!liveEnabled&&<p className="studio-mode-notice">{t.local}</p>}
    </section>
    <section ref={output} className="demo-panel studio-result-panel" aria-live="polite" aria-busy={busy} aria-label={s.assistant}>
      <h3>{s.assistant}</h3>
      {history.length===0&&!busy&&<p className="demo-empty">{s.empty}</p>}
      <div className="studio-transcript">
        {history.map((entry,index)=><div className="studio-exchange" key={index}>
          <Bubble label={s.customer} customer>{entry.question}</Bubble>
          <Bubble label={s.assistant}>{entry.reply}</Bubble>
          <div className="studio-outcome"><strong>{s.brief}</strong><p>{entry.nextStep}</p><small>{entry.notice??(entry.generated?s.liveNotice:s.localNotice)}</small></div>
        </div>)}
      </div>
      {busy&&<p className="demo-loading" role="status">{s.working}</p>}
      {history.length>0&&<ResultContact locale={locale} t={t}/>}
    </section>
  </div>;
}

function ReceptionDemo({locale,t}:{locale:SiteLocale;t:Copy}) {
  const r=t.reception;
  const [selected,setSelected]=useState(0);
  const [started,setStarted]=useState(false);
  const [answer,setAnswer]=useState<number|null>(null);
  const [playing,setPlaying]=useState(false);
  const [voiceError,setVoiceError]=useState(false);
  const utterance=useRef<SpeechSynthesisUtterance|null>(null);
  const output=useRef<HTMLElement>(null);
  useEffect(()=>{
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    return ()=>{if(utterance.current&&"speechSynthesis" in window)window.speechSynthesis.cancel();};
  },[]);
  function stopVoice(){if(utterance.current&&"speechSynthesis" in window)window.speechSynthesis.cancel();utterance.current=null;setPlaying(false);}
  function pick(i:number){stopVoice();setSelected(i);setStarted(false);setAnswer(null);setVoiceError(false);}
  function play(){
    if(!started)return;
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){setVoiceError(true);return;}
    if(playing){stopVoice();return;}
    const language={en:"en",ua:"uk",ru:"ru"}[locale];
    const voices=window.speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().startsWith(language));
    if(!voices.length){setVoiceError(true);return;}
    const voice=voices.find(v=>locale==="en"&&v.lang.toLowerCase()==="en-gb")??voices[0];
    const u=new SpeechSynthesisUtterance(answer===null?r.replies[selected]:r.closing[selected][answer]);
    u.voice=voice;u.lang=voice.lang;u.rate=.92;
    utterance.current=u;setVoiceError(false);setPlaying(true);
    u.onend=()=>{if(utterance.current===u){utterance.current=null;setPlaying(false);}};
    u.onerror=()=>{if(utterance.current===u){utterance.current=null;setPlaying(false);setVoiceError(true);}};
    window.speechSynthesis.speak(u);
  }
  function start(){stopVoice();setVoiceError(false);setStarted(true);setAnswer(null);requestAnimationFrame(()=>{if(window.matchMedia("(max-width: 740px)").matches)output.current?.scrollIntoView({block:"start",behavior:"auto"});});}
  function choose(i:number){stopVoice();setVoiceError(false);setAnswer(i);}
  return <div className="demo-workbench studio-workbench">
    <section className="demo-panel studio-input-panel">
      <h3>{t.scenario}</h3>
      <Choices labels={r.labels} selected={selected} onSelect={pick} label={t.scenario}/>
      <Bubble label={r.callerLabel} customer>{r.caller[selected]}</Bubble>
      <div className="demo-actions studio-actions-row"><button className="demo-primary" type="button" onClick={start}>{r.start}</button><button className="demo-reset" type="button" onClick={()=>pick(0)}>{t.reset}</button></div>
      <p className="studio-hint">{r.voiceNote}</p>
    </section>
    <section className="demo-panel studio-result-panel" ref={output} aria-label={r.transcript}>
      <h3>{r.transcript}</h3>
      {!started?<p className="demo-empty">{r.start}</p>:<>
        <div className="studio-transcript" aria-live="polite">
          <Bubble label={r.callerLabel} customer>{r.caller[selected]}</Bubble>
          <Bubble label={r.assistant}>{r.replies[selected]}</Bubble>
          {answer!==null&&<><Bubble label={r.callerLabel} customer>{r.options[selected][answer]}</Bubble><Bubble label={r.assistant}>{r.closing[selected][answer]}</Bubble></>}
        </div>
        <button className="demo-simulation-button studio-voice-button" type="button" onClick={play} aria-pressed={playing}>{playing?r.stop:r.listen}</button>
        {voiceError&&<p className="studio-hint" role="status">{r.voiceUnavailable}</p>}
        <h4 className="studio-choice-heading">{r.next}</h4>
        <Choices labels={r.options[selected]} selected={answer??-1} onSelect={choose} label={r.next}/>
        {answer!==null&&<><div className="studio-outcome" aria-live="polite"><strong>{r.finish}</strong><p>{r.routes[selected][answer]}</p><small>{r.review}</small></div><ResultContact locale={locale} t={t}/></>}
      </>}
    </section>
  </div>;
}

function AutomationDemo({locale,t}:{locale:SiteLocale;t:Copy}) {
  const a=t.automation;
  const [selected,setSelected]=useState(0);
  const [progress,setProgress]=useState(0);
  const output=useRef<HTMLElement>(null);
  const running=progress>0&&progress<4;
  useEffect(()=>{
    if(!running)return;
    const timer=window.setTimeout(()=>setProgress(p=>Math.min(4,p+1)),500);
    return ()=>window.clearTimeout(timer);
  },[running,progress]);
  function select(i:number){setProgress(0);setSelected(i);}
  function run(){setProgress(window.matchMedia("(prefers-reduced-motion: reduce)").matches?4:1);requestAnimationFrame(()=>{if(window.matchMedia("(max-width: 740px)").matches)output.current?.scrollIntoView({block:"start",behavior:"auto"});});}
  return <div className="demo-workbench studio-workbench">
    <section className="demo-panel studio-input-panel">
      <h3>{t.scenario}</h3>
      <Choices labels={a.labels} selected={selected} onSelect={select} label={t.scenario}/>
      <Bubble label={a.received} customer>{a.messages[selected]}</Bubble>
      <div className="demo-actions studio-actions-row"><button className="demo-primary" type="button" disabled={running} onClick={run}>{running?a.running:a.run}</button><button className="demo-reset" type="button" onClick={()=>select(0)}>{t.reset}</button></div>
      <p className="studio-mode-notice">{t.local}</p>
    </section>
    <section ref={output} className="demo-panel studio-result-panel" aria-label={a.flow} aria-busy={running}>
      <h3>{a.flow}</h3>
      <ol className="studio-flow" aria-live="polite">
        {a.steps[selected].map((name,i)=><li key={name} className={i<progress?"is-complete":i===progress&&running?"is-running":""}><span className="studio-step-mark" aria-hidden="true">{i<progress?"✓":i+1}</span><div><strong>{name}</strong>{i<progress&&<p>{a.details[selected][i]}</p>}</div></li>)}
      </ol>
      {progress===4&&<div aria-live="polite">
        <p className="demo-complete">{a.done}</p>
        <div className="studio-crm"><h4>{a.draft}</h4><dl>{a.fields.map((field,i)=><div key={field}><dt>{field}</dt><dd>{a.records[selected][i]}</dd></div>)}</dl></div>
        <div className="studio-outcome"><strong>{a.message}</strong><p>{a.outputs[selected][0]}</p><small>{a.outputs[selected][1]}</small></div>
        <p className="studio-mode-notice">{a.review}</p><ResultContact locale={locale} t={t}/>
      </div>}
    </section>
  </div>;
}
