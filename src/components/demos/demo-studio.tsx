"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { localePath, type SiteLocale } from "@/lib/seo";
import { buildDemoReply, DEMO_QUESTION_MAX, DEMO_BUSINESS_MAX, DEMO_HISTORY_MAX, safeDemoQuestion, safeDemoBusiness } from "@/lib/demo-studio";
import type { DemoOutput, AutomationOutput } from "@/lib/demo-agent";
import { advancedCopy } from "./advanced-copy";
import { VoiceDemo } from "./voice-demo";
import { studioCopy } from "./studio-copy";

type Mode = 0 | 1 | 2;
type Exchange = { question:string; reply:string; nextStep:string; generated:boolean; notice?:string };
type Copy = (typeof studioCopy)[SiteLocale];

function DemoIcon({mode}:{mode:Mode}) {
  return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {mode===0?<><rect x="3" y="6" width="18" height="14" rx="4"/><path d="M12 6V3M8.5 12h.01M15.5 12h.01M9 16h6"/></>:mode===1?<><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19v1a2 2 0 0 1-2 2h-3"/></>:<><rect x="3" y="3" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/><path d="M10 6h5a3 3 0 0 1 3 3v6M6 9v8a1 1 0 0 0 1 1h7M15 12l3 3 3-3"/></>}
  </svg>;
}
function Choices({labels,selected,onSelect,label,disabled=false}:{labels:readonly string[];selected:number;onSelect:(i:number)=>void;label:string;disabled?:boolean}) {
  return <div className="studio-scenarios" role="group" aria-label={label}>
    {labels.map((name,i)=><button key={name} type="button" aria-pressed={i===selected} disabled={disabled} onClick={()=>onSelect(i)}>{name}</button>)}
  </div>;
}
function Bubble({label,children,customer=false}:{label:string;children:ReactNode;customer?:boolean}) {
  return <div className={"studio-bubble"+(customer?" studio-bubble-customer":"")}><strong>{label}</strong><p>{children}</p></div>;
}
function ResultContact({locale,t}:{locale:SiteLocale;t:Copy}) {
  return <Link className="demo-primary studio-contact" href={localePath("/",locale)+"#contact"}>{t.contact}<span aria-hidden="true">→</span></Link>;
}

export function DemoStudio({locale,liveEnabled=false,previewTest=false,advancedEnabled=false,voiceEnabled=false}:{locale:SiteLocale;liveEnabled?:boolean;previewTest?:boolean;advancedEnabled?:boolean;voiceEnabled?:boolean}) {
  const t=studioCopy[locale];
  const [mode,setMode]=useState<Mode>(0);
  const [textExhausted,setTextExhausted]=useState(false);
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
      {mode===0?<SalesDemo locale={locale} t={t} liveEnabled={liveEnabled} previewTest={previewTest} exhausted={textExhausted} onExhausted={()=>setTextExhausted(true)}/>:mode===1?<ReceptionPanel locale={locale} t={t} advancedEnabled={advancedEnabled} voiceEnabled={voiceEnabled} previewTest={previewTest} exhausted={textExhausted} onExhausted={()=>setTextExhausted(true)}/>:<AutomationPanel locale={locale} t={t} advancedEnabled={advancedEnabled} exhausted={textExhausted} onExhausted={()=>setTextExhausted(true)}/>}
      <p className="studio-demo-boundary">{t.demoOnly}</p>
    </section>
  </div>;
}

function SalesDemo({locale,t,liveEnabled,previewTest,exhausted,onExhausted,reception=false}:{locale:SiteLocale;t:Copy;liveEnabled:boolean;previewTest:boolean;exhausted:boolean;onExhausted:()=>void;reception?:boolean}) {
  const s=t.sales;
  const a=advancedCopy[locale];
  const labels=reception?t.reception.labels:s.labels;
  const messages=reception?t.reception.caller:s.messages;
  const chat = {
    en:{custom:"Your own scenario",business:"Fictional business or industry",businessPlaceholder:"e.g. Travel agency, hair salon, online shop",businessError:"Enter a fictional business type (2–80 characters, no contact details or links).",intro:"Choose an example or create a scenario for any kind of business.",title:"Conversation with the sales manager",follow:"Your follow-up",followPlaceholder:"Answer the manager or ask another question…",send:"Send to AI",continue:"Send follow-up to AI",newChat:"New conversation",context:"AI uses the two most recent exchanges in this conversation. The conversation stays on this page until you start again or leave.",trial:"Private 24-hour trial: 3 live requests in total, including failed attempts. Every AI turn counts as one request; simulation is free.",consent:"I confirm that all examples are fictional and agree to send the business description, my questions and the recent conversation to OpenAI when I choose Send to AI.",quotaPrivacy:"A daily pseudonymous identifier is used for the demo limit.",live:"Live AI",sim:"Simulation",latest:"Latest suggested next step",end:"The live test limit has been reached. You can still use the simulation."},
    ua:{custom:"Власний сценарій",business:"Вигадана сфера бізнесу",businessPlaceholder:"Наприклад: туристична агенція, салон краси, інтернет-магазин",businessError:"Вкажіть вигадану сферу бізнесу (2–80 символів, без контактів і посилань).",intro:"Виберіть готовий приклад або створіть власний сценарій для будь-якого бізнесу.",title:"Діалог із менеджером з продажів",follow:"Ваше уточнення",followPlaceholder:"Відповідайте менеджеру або поставте наступне запитання…",send:"Надіслати AI",continue:"Надіслати уточнення AI",newChat:"Новий діалог",context:"AI враховує два останні обміни репліками. Історія залишається на цій сторінці до початку нового діалогу або виходу.",trial:"Приватний тест на 24 години: 3 живі запити загалом, включно з невдалими спробами. Кожна AI-відповідь — один запит; симуляція безкоштовна.",consent:"Підтверджую, що всі приклади вигадані, та погоджуюся надсилати опис бізнесу, мої запитання й попередні репліки до OpenAI, коли натискаю «Надіслати AI».",quotaPrivacy:"Для ліміту демо використовується щоденний псевдонімізований ідентифікатор.",live:"Живий AI",sim:"Симуляція",latest:"Рекомендований наступний крок",end:"Ліміт живого тесту вичерпано. Симуляція залишається доступною."},
    ru:{custom:"Свой сценарий",business:"Вымышленная сфера бизнеса",businessPlaceholder:"Например: турагентство, салон красоты, интернет-магазин",businessError:"Укажите вымышленную сферу бизнеса (2–80 символов, без контактов и ссылок).",intro:"Выберите готовый пример или создайте свой сценарий для любого бизнеса.",title:"Диалог с менеджером продаж",follow:"Ваше уточнение",followPlaceholder:"Ответьте менеджеру или задайте следующий вопрос…",send:"Отправить AI",continue:"Отправить уточнение AI",newChat:"Новый диалог",context:"AI учитывает два последних обмена репликами. История остаётся на этой странице до начала нового диалога или выхода.",trial:"Закрытый тест на 24 часа: 3 живых запроса всего, включая неудачные попытки. Каждый AI-ответ — один запрос; симуляция бесплатна.",consent:"Подтверждаю, что все примеры вымышлены, и соглашаюсь отправлять описание бизнеса, мои вопросы и предыдущие реплики в OpenAI, когда нажимаю «Отправить AI».",quotaPrivacy:"Для лимита демо используется ежедневный псевдонимизированный идентификатор.",live:"Живой AI",sim:"Симуляция",latest:"Рекомендуемый следующий шаг",end:"Лимит живого теста исчерпан. Симуляция остаётся доступной."},
  }[locale];
  const [selected,setSelected]=useState(0);
  const [business,setBusiness]=useState("");
  const [draft,setDraft]=useState<string>(messages[0]);
  const [history,setHistory]=useState<Exchange[]>([]);
  const [consent,setConsent]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [finished,setFinished]=useState(false);
  const [simulation,setSimulation]=useState(!liveEnabled);
  const [notice,setNotice]=useState("");
  const pending=useRef<AbortController|null>(null);
  const lastExchange=useRef<HTMLDivElement>(null);
  const own=selected===3;
  const follow=history.length>0;
  const last=history.at(-1);
  const ended=finished||(liveEnabled&&exhausted&&!simulation);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function select(i:number) {
    if(busy||pending.current)return;
    setSelected(i);setBusiness("");setDraft(i===3?"":messages[i]);setHistory([]);setConsent(false);setError("");setNotice("");setFinished(false);setSimulation(!liveEnabled);
  }
  function showResult(exchange:Exchange) {
    setHistory(previous=>[...previous,exchange].slice(-8));
    setDraft("");
    requestAnimationFrame(()=>lastExchange.current?.scrollIntoView({block:"nearest",behavior:"auto"}));
  }
  function prepare() {
    const sector=own?safeDemoBusiness(business):undefined;
    if(own&&!sector){setError(chat.businessError);return null;}
    const question=safeDemoQuestion(draft,follow);
    if(!question){setError(s.invalid);return null;}
    setError("");setNotice("");
    const fallback=!follow&&!own&&draft.trim()===messages[selected] ? s.intents[selected] : 4;
    const local:{reply:string;nextStep:string;scenario:number}=buildDemoReply(locale,question,own?3:reception?0:s.industries[selected],fallback,sector??undefined);
    if(reception) {
      const responseIndex=t.reception.options[Math.min(selected,2)].findIndex(v=>v.toLowerCase()===question.toLowerCase());
      local.reply=own?local.reply:responseIndex>=0?t.reception.closing[selected][responseIndex]:t.reception.replies[selected];
      local.nextStep=own?local.nextStep:responseIndex>=0?t.reception.routes[selected][responseIndex]:t.reception.review;
    }
    return {question,local,business:sector??undefined};
  }
  function simulate() {
    if(busy)return;
    const prepared=prepare();if(!prepared)return;
    showResult({question:prepared.question,reply:prepared.local.reply,nextStep:prepared.local.nextStep,generated:false});
  }
  async function liveReply() {
    if(!liveEnabled||exhausted||finished||!consent||pending.current)return;
    const prepared=prepare();if(!prepared)return;
    const {question,local,business:sector}=prepared;
    const context=history.slice(-DEMO_HISTORY_MAX).map(({question,reply,generated})=>({question,reply,generated}));
    const controller=new AbortController();pending.current=controller;setBusy(true);
    const timeout=setTimeout(()=>controller.abort(),32000);
    function fallback(notice:string) {
      if(pending.current===controller)setNotice(notice);
    }
    try {
      const res=await fetch("/api/demo-agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({locale,industry:own?3:reception?0:s.industries[selected],scenario:reception?Math.min(selected,2):local.scenario,question,fictional:true,history:context,...(reception?{mode:"reception"}:{}),...(sector?{business:sector}:{})}),signal:controller.signal});
      if(!res.ok){if(res.status===429){onExhausted();setFinished(true);}fallback(res.status===429?a.limit:a.failed);return;}
      const data=await res.json() as {result?:DemoOutput};
      if(pending.current!==controller)return;
      if(typeof data.result?.reply!=="string"||typeof data.result?.nextStep!=="string"){fallback(a.failed);return;}
      showResult({question,reply:data.result.reply,nextStep:data.result.nextStep,generated:true});
    } catch {fallback(a.failed);}
    finally {clearTimeout(timeout);if(pending.current===controller){pending.current=null;setBusy(false);}}
  }
  function submit(event:FormEvent) {
    event.preventDefault();
    if(liveEnabled&&!exhausted&&!simulation&&!finished){void liveReply();}else if(!ended){simulate();}
  }
  return <div className="demo-workbench studio-workbench studio-sales-workbench">
    <section className="demo-panel studio-context-panel">
      <h3>{t.scenario}</h3>
      <p className="studio-scenario-intro">{chat.intro}</p>
      <Choices labels={[...labels,chat.custom]} selected={selected} onSelect={select} label={t.scenario} disabled={busy}/>
      {own&&<><label htmlFor="studio-business">{chat.business}</label><input id="studio-business" type="text" value={business} maxLength={DEMO_BUSINESS_MAX} placeholder={chat.businessPlaceholder} disabled={busy||follow} onChange={e=>{setBusiness(e.target.value);setConsent(false);setError("");}}/></>}
      {follow&&<button className="demo-reset studio-new-chat" type="button" disabled={busy} onClick={()=>{if(own){setHistory([]);setDraft("");setConsent(false);setError("");setFinished(false);setSimulation(!liveEnabled);setNotice("");}else{select(selected);}}}>{chat.newChat}</button>}
    </section>
    <section className="demo-panel studio-input-panel studio-chat-panel" aria-label={reception?a.receptionTitle:chat.title}>
      <h3>{reception?a.receptionTitle:chat.title}</h3>
      <div role="log" className="studio-transcript studio-chat-transcript" aria-live="polite" aria-busy={busy}>
        {!follow&&!busy&&<p className="demo-empty">{s.empty}</p>}
        {history.map((entry,index)=><div className="studio-exchange" key={index} ref={index===history.length-1?lastExchange:undefined}>
          <Bubble label={reception?a.caller:s.customer} customer>{entry.question}</Bubble>
          <div><Bubble label={reception?a.receptionist:s.assistant}>{entry.reply}</Bubble><p className={"studio-chat-source"+(entry.generated?" is-live":"")}>{entry.generated?chat.live:chat.sim}{entry.notice?" — "+entry.notice:""}</p></div>
        </div>)}
        {busy&&<p className="demo-loading" role="status">{s.working}</p>}
      </div>
      {ended?<div className="studio-finish" role="status">
        <h3>{a.finished}</h3>
        <p>{notice||a.finishedBody}</p>
        {history.length>0?<><strong>{a.captured}</strong><ul>{history.slice(-3).map((entry,i)=><li key={i}>{entry.question}</li>)}</ul></>:<p>{a.noLive}</p>}
        {last&&<div className="studio-outcome"><strong>{chat.latest}</strong><p>{last.nextStep}</p></div>}
        <ResultContact locale={locale} t={t}/>
        <button className="demo-simulation-button studio-voice-button" type="button" onClick={()=>{setFinished(false);setSimulation(true);setNotice("");}}>{a.continueSim}</button>
      </div>:<form onSubmit={submit} className="studio-chat-composer">
        <label htmlFor="studio-question">{follow?chat.follow:s.input}</label>
        <textarea id="studio-question" maxLength={DEMO_QUESTION_MAX} rows={3} value={draft} placeholder={follow?(reception?a.receptionFollow:chat.followPlaceholder):s.placeholder} disabled={busy} onChange={e=>{setDraft(e.target.value);setError("");}} aria-describedby="studio-question-hint"/>
        <p className="studio-hint" id="studio-question-hint">{s.hint}{liveEnabled?" "+chat.context:""}</p>
        {error&&<p className="studio-error" role="alert">{error}</p>}{notice&&<p className="studio-mode-notice" role="status">{notice}</p>}
        {liveEnabled&&previewTest&&!simulation&&<p className="studio-mode-notice">{chat.trial}</p>}
        {liveEnabled&&!exhausted&&!simulation&&<label className="studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} disabled={busy}/><span>{chat.consent}{previewTest?"": " "+chat.quotaPrivacy}</span></label>}

        <div className="demo-actions studio-actions-row">
          {liveEnabled&&!exhausted&&!simulation&&<button className="demo-primary" type="submit" disabled={busy||!consent||!draft.trim()}>{busy?s.working:follow?chat.continue:chat.send}</button>}
          <button className={liveEnabled&&!exhausted&&!simulation?"demo-simulation-button":"demo-primary"} type={liveEnabled&&!exhausted&&!simulation?"button":"submit"} disabled={busy||!draft.trim()} onClick={liveEnabled&&!exhausted&&!simulation?simulate:undefined}>{liveEnabled?s.simulate:s.submit}</button>
        </div>
      </form>}
      {!liveEnabled&&<p className="studio-mode-notice">{t.local}</p>}
      {last&&!ended&&<><div className="studio-outcome" aria-live="polite"><strong>{chat.latest}</strong><p>{last.nextStep}</p><small>{last.generated?s.liveNotice:s.localNotice}</small></div><button className="demo-reset" disabled={busy} type="button" onClick={()=>setFinished(true)}>{a.finish}</button><ResultContact locale={locale} t={t}/></>}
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

function ReceptionPanel({locale,t,advancedEnabled,voiceEnabled,previewTest,exhausted,onExhausted}:{locale:SiteLocale;t:Copy;advancedEnabled:boolean;voiceEnabled:boolean;previewTest:boolean;exhausted:boolean;onExhausted:()=>void}) {
  const a=advancedCopy[locale];
  const [choice,setChoice]=useState(0);
  const modes=voiceEnabled?[a.voice,...(advancedEnabled?[a.text]:[]),a.example]:advancedEnabled?[a.text,a.example]:[a.example];
  const current=modes[choice]??a.example;
  return <>{modes.length>1&&<div className="studio-mode-tabs studio-reception-tabs"><Choices labels={modes} selected={choice} onSelect={setChoice} label={t.choose}/></div>}
   {current===a.voice?<VoiceDemo locale={locale} previewTest={previewTest} onText={advancedEnabled?()=>setChoice(modes.indexOf(a.text)):()=>setChoice(modes.indexOf(a.example))}/>:current===a.text?<SalesDemo locale={locale} t={t} liveEnabled previewTest={previewTest} exhausted={exhausted} onExhausted={onExhausted} reception/>:<ReceptionDemo locale={locale} t={t}/>}
  </>;
}

function AutomationPanel({locale,t,advancedEnabled,exhausted,onExhausted}:{locale:SiteLocale;t:Copy;advancedEnabled:boolean;exhausted:boolean;onExhausted:()=>void}) {
  const a=advancedCopy[locale];
  const [choice,setChoice]=useState(0);
  return <>{advancedEnabled&&<div className="studio-mode-tabs"><Choices labels={[a.workflow,a.example]} selected={choice} onSelect={setChoice} label={t.choose}/></div>}
   {advancedEnabled&&choice===0?<LiveAutomation locale={locale} t={t} exhausted={exhausted} onExhausted={onExhausted} onSimulation={()=>setChoice(1)}/>:<AutomationDemo locale={locale} t={t}/>}
  </>;
}

function LiveAutomation({locale,t,exhausted,onExhausted,onSimulation}:{locale:SiteLocale;t:Copy;exhausted:boolean;onExhausted:()=>void;onSimulation:()=>void}) {
  const a=advancedCopy[locale],ex=t.automation;
  const [selected,setSelected]=useState(0);
  const [business,setBusiness]=useState("");
  const [draft,setDraft]=useState<string>(ex.messages[0]);
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [result,setResult]=useState<AutomationOutput|null>(null);
  const pending=useRef<AbortController|null>(null);
  const output=useRef<HTMLElement>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function reset(i:number) {
    if(busy)return;
    setSelected(i);setBusiness("");setDraft(i===3?"":ex.messages[i]);setResult(null);setError("");setConsent(false);
  }
  async function run(event:FormEvent) {
    event.preventDefault();
    if(busy||pending.current||exhausted||!consent)return;
    const question=safeDemoQuestion(draft),sector=selected===3?safeDemoBusiness(business):undefined;
    if(!question||(selected===3&&!sector)){setError(a.invalid);return;}
    const c=new AbortController();pending.current=c;setBusy(true);setError("");setResult(null);
    const timer=setTimeout(()=>c.abort(),32000);
    try {
      const res=await fetch("/api/demo-agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"automation",locale,industry:selected===3?3:0,scenario:selected===3?0:selected,question,fictional:true,...(sector?{business:sector}:{})}),signal:c.signal});
      if(!res.ok){if(res.status===429)onExhausted();setError(res.status===429?a.limit:a.failed);return;}
      const data=await res.json() as {result?:AutomationOutput};
      const v=data.result;
      if(!v||typeof v.reply!=="string"||typeof v.nextStep!=="string"||typeof v.summary!=="string"||!["sales","support","general"].includes(v.category)||!["normal","priority"].includes(v.priority)){setError(a.failed);return;}
      if(pending.current===c){setResult(v);requestAnimationFrame(()=>output.current?.scrollIntoView({block:"nearest",behavior:"auto"}));}
    }catch{if(pending.current===c)setError(a.failed);}
    finally{clearTimeout(timer);if(pending.current===c){pending.current=null;setBusy(false);}}
  }
  return <div className="demo-workbench studio-workbench">
   <section className="demo-panel studio-input-panel">
    <h3>{t.scenario}</h3><Choices labels={[...ex.labels,a.custom]} selected={selected} onSelect={reset} label={t.scenario} disabled={busy}/>
    <form onSubmit={run}>
     {selected===3&&<><label htmlFor="workflow-business">{a.business}</label><input id="workflow-business" className="studio-business-input" maxLength={DEMO_BUSINESS_MAX} value={business} disabled={busy} placeholder={a.businessPlaceholder} onChange={e=>{setBusiness(e.target.value);setResult(null);setError("");}}/></>}
     <label htmlFor="workflow-question">{a.source}</label><textarea id="workflow-question" rows={4} value={draft} maxLength={DEMO_QUESTION_MAX} disabled={busy} placeholder={a.placeholder} onChange={e=>{setDraft(e.target.value);setResult(null);setError("");}}/>
     <p className="studio-hint">{t.sales.hint}</p>
     {!exhausted&&<label className="studio-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} disabled={busy}/><span>{a.consent}</span></label>}
     {error&&<p className="studio-error" role="alert">{error}</p>}
     <div className="demo-actions studio-actions-row">
      {!exhausted&&<button type="submit" className="demo-primary" disabled={busy||!consent||!draft.trim()}>{busy?a.analysis:a.workflow}</button>}
      <button type="button" className="demo-simulation-button" disabled={busy} onClick={onSimulation}>{a.example}</button>
     </div>
     {exhausted&&<p className="studio-mode-notice" role="status">{a.limit}</p>}
    </form>
   </section>
   <section className="demo-panel studio-result-panel" ref={output} aria-live="polite" aria-busy={busy}>
    <h3>{a.workflowTitle}</h3>
    {busy?<p className="demo-loading">{a.analysis}</p>:result?<>
     <div className="studio-outcome"><strong>{a.summary}</strong><p>{result.summary}</p></div>
     <div className="studio-crm"><h4>{ex.draft}</h4><dl>
      <div><dt>{a.category}</dt><dd>{a[result.category]}</dd></div>
      <div><dt>{a.priority}</dt><dd>{result.priority==="priority"?a.urgent:a.normal}</dd></div>
      <div><dt>{a.team}</dt><dd>{a[result.category]}</dd></div>
      <div><dt>{a.status}</dt><dd>{selected===1?a.duplicate:a.review}</dd></div>
     </dl></div>
     <Bubble label={a.draft}>{result.reply}</Bubble>
     <div className="studio-outcome"><strong>{a.next}</strong><p>{result.nextStep}</p></div>
     <p className="studio-chat-source is-live">AI · {a.notSent}</p><ResultContact locale={locale} t={t}/>
    </>:<><p className="demo-empty">{a.notSent}</p>{exhausted&&<ResultContact locale={locale} t={t}/>}</>}
   </section>
  </div>;
}
