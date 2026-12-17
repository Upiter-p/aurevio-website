"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import type { Locale, HomeTranslations } from "./translations";
import { submitLead } from "@/lib/lead-submit";
import {localePath,privacyLinkText} from "@/lib/seo";
import { buildReviewedBrief } from "@/lib/consultant-brief";

const texts = {
 en: { title:"AI Consultant", subtitle:"A clear next step for your business", hello:"Hi! I’m AurevioPro’s AI consultant. Tell me what you want to improve — I’ll help you find a practical starting point.", prompts:["I need a website","I want more enquiries","I want to automate my business","I have an app idea"], placeholder:"Tell me about your project…", send:"Send", thinking:"Thinking…", close:"Close", reset:"New chat", proposal:"Request proposal", back:"Back to chat", name:"Your name", email:"Email", brief:"Project brief — review before sending", consent:"I agree to send this brief and my contact details to AurevioPro so the team can respond.", submit:"Send enquiry", success:"Your enquiry was received. The AurevioPro team can now follow up.", fail:"The AI consultant is temporarily unavailable. Please try again or contact us on WhatsApp.", limit:"The AI conversation limit has been reached. Continue directly with our team using Request proposal, WhatsApp or email.", privacy:"AI responses may be inaccurate. Messages are processed by our AI providers. Please don’t share sensitive information.", leadFail:"We couldn’t send your enquiry. Please try again or use WhatsApp.", review:"Please advise me on the following project:", required:"Please add a short project brief." },
 ua: { title:"AI-консультант", subtitle:"Зрозумілий наступний крок для бізнесу", hello:"Вітаю! Я AI-консультант AurevioPro. Розкажіть, що хочете покращити у своєму бізнесі — допоможу знайти практичне рішення.", prompts:["Мені потрібен сайт","Хочу більше заявок","Хочу автоматизувати бізнес","Маю ідею додатка"], placeholder:"Розкажіть про ваш проєкт…", send:"Надіслати", thinking:"Обмірковую…", close:"Закрити", reset:"Новий чат", proposal:"Запит пропозиції", back:"Назад до чату", name:"Ваше ім’я", email:"Email", brief:"Опис проєкту — перевірте перед надсиланням", consent:"Погоджуюся передати цей опис і контактні дані AurevioPro для відповіді на мій запит.", submit:"Надіслати заявку", success:"Ваш запит отримано. Команда AurevioPro зможе зв’язатися з вами.", fail:"AI-консультант тимчасово недоступний. Спробуйте ще раз або напишіть нам у WhatsApp.", limit:"Досягнуто ліміту AI-розмови. Продовжіть із нашою командою через запит пропозиції, WhatsApp або email.", privacy:"AI може помилятися. Повідомлення обробляються нашими AI-провайдерами. Не надсилайте чутливі дані.", leadFail:"Не вдалося надіслати заявку. Спробуйте ще раз або напишіть у WhatsApp.", review:"Прошу порадити рішення для такого проєкту:", required:"Додайте короткий опис проєкту." },
 ru: { title:"AI-консультант", subtitle:"Понятный следующий шаг для бизнеса", hello:"Здравствуйте! Я AI-консультант AurevioPro. Расскажите, что хотите улучшить в своём бизнесе — помогу найти практичное решение.", prompts:["Мне нужен сайт","Хочу больше заявок","Хочу автоматизировать бизнес","Есть идея приложения"], placeholder:"Расскажите о вашем проекте…", send:"Отправить", thinking:"Обдумываю…", close:"Закрыть", reset:"Новый чат", proposal:"Запрос предложения", back:"Назад к чату", name:"Ваше имя", email:"Email", brief:"Описание проекта — проверьте перед отправкой", consent:"Согласен передать это описание и контактные данные AurevioPro для ответа на мой запрос.", submit:"Отправить заявку", success:"Ваш запрос получен. Команда AurevioPro сможет связаться с вами.", fail:"AI-консультант временно недоступен. Попробуйте ещё раз или напишите нам в WhatsApp.", limit:"Достигнут лимит AI-диалога. Продолжите с нашей командой через запрос предложения, WhatsApp или email.", privacy:"AI может ошибаться. Сообщения обрабатываются нашими AI-провайдерами. Не отправляйте чувствительные данные.", leadFail:"Не удалось отправить заявку. Попробуйте ещё раз или напишите в WhatsApp.", review:"Прошу посоветовать решение для такого проекта:", required:"Добавьте краткое описание проекта." },
};
type Message = { role:"user"|"assistant"; content:string };
const field = "w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface-main)] px-3 py-2.5 text-base text-[var(--text-main)] outline-none focus:ring-2 focus:ring-[var(--accent)]";
export function AIConsultant({locale,contact}:{locale:Locale;contact:HomeTranslations["contact"]}) {
 const t=texts[locale];
 const [open,setOpen]=useState(false), [messages,setMessages]=useState<Message[]>([]), [draft,setDraft]=useState(""), [busy,setBusy]=useState(false), [error,setError]=useState("");
 const [lead,setLead]=useState(false), [brief,setBrief]=useState(""), [sent,setSent]=useState(false), [sending,setSending]=useState(false);
 const launcher=useRef<HTMLButtonElement>(null), panel=useRef<HTMLElement>(null), end=useRef<HTMLDivElement>(null);
 const busyRef=useRef(false);
 const launcherLabel={ua:"Запитати ШІ",en:"Ask AI",ru:"Спросить ИИ"}[locale];
 const wa="https://wa.me/"+contact.whatsappNumber;
 function close(){setOpen(false);launcher.current?.focus();}
 useEffect(()=>{
  const change=(e:Event)=>{const d=(e as CustomEvent).detail;if(d?.open && d.source!=="ai-consultant")setOpen(false);};
  window.addEventListener("aureviopro:overlay-change",change);
  return()=>window.removeEventListener("aureviopro:overlay-change",change);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow; document.body.style.overflow="hidden";
  panel.current?.focus();
  const key=(e:KeyboardEvent)=>{
   if(e.key==="Escape"){setOpen(false);launcher.current?.focus();}
   if(e.key==="Tab"){
    const els=panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled])');
    if(!els?.length)return;
    const first=els[0],last=els[els.length-1];
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
   }
  };
  document.addEventListener("keydown",key);
  return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",key);};
 },[open]);
 useEffect(()=>{if(open&&!lead)end.current?.scrollIntoView({block:"nearest"});},[messages,busy,open,lead]);
 async function ask(value:string){
  const content=value.trim(); if(!content||busyRef.current)return;
  if(messages.length>=28){setError(t.limit);return;}
  const next:Message[]=[...messages,{role:"user",content}];
  busyRef.current=true;setBusy(true);setError("");setDraft("");setMessages(next);
  try{
   const res=await fetch("/api/consultant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next,locale}),signal:AbortSignal.timeout(35000)});
   const data=await res.json();
   if(!res.ok||typeof data.answer!=="string")throw new Error(data.error==="conversation_limit"||res.status===429?"limit":"failed");
   setMessages([...next,{role:"assistant",content:data.answer}]);
  }catch(e){setMessages(next.slice(0,-1));setDraft(content);setError(e instanceof Error&&e.message==="limit"?t.limit:t.fail);}
  finally{busyRef.current=false;setBusy(false);}
 }
 function proposal(){
  setBrief(buildReviewedBrief(messages,draft,t.review));setError("");setSent(false);setLead(true);
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault(); if(sending||sent)return;
  const form=new FormData(e.currentTarget);
  if(!brief.trim()){setError(t.required);return;}
  setSending(true);setError("");
  const result=await submitLead({name:String(form.get("name")||""),email:String(form.get("email")||""),message:brief,intakeSummary:brief,source:"ai_consultant",locale,pagePath:window.location.pathname,consent:form.get("consent")==="on",honeypot:String(form.get("company_url")||"")});
  setSending(false);if(result.success)setSent(true);else setError(t.leadFail);
 }
 return <>
  <button ref={launcher} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={()=>{if(open){close();return;}setOpen(true);window.dispatchEvent(new CustomEvent("aureviopro:overlay-change",{detail:{source:"ai-consultant",open:true}}));}} className="help-control help-control-ai" aria-label={launcherLabel} title={launcherLabel}>
   <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/></svg><span>{launcherLabel}</span>
  </button>
  {open&&createPortal(<div className="fixed inset-0 z-[180]">
   <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={close} aria-hidden="true"/>
   <section ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="ai-consultant-title" className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] flex h-[min(740px,90dvh)] flex-col overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--surface-main)] text-[var(--text-main)] shadow-2xl outline-none sm:inset-x-auto sm:right-4 sm:w-[420px]">
    <header className="bg-[linear-gradient(135deg,#786d51,#37382e)] p-4 text-white">
     <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold tracking-[0.16em] text-blue-100">AUREVIOPRO</p><h2 id="ai-consultant-title" className="mt-1 text-xl font-semibold">{t.title}</h2></div><button onClick={close} aria-label={t.close} className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/30 text-2xl">×</button></div>
     <p className="mt-2 text-sm text-blue-100">{t.subtitle}</p>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
    {lead ? <>{sent?<div role="status" className="rounded-xl border border-[var(--accent)] p-5 text-base leading-7">{t.success}</div>:<form onSubmit={submit} className="space-y-4">
      <button type="button" onClick={()=>{setLead(false);setError("");}} className="min-h-10 text-sm underline">{t.back}</button>
      <label className="block text-sm">{t.name}<input name="name" required maxLength={180} autoComplete="name" className={field+" mt-1"}/></label>
      <label className="block text-sm">{t.email}<input name="email" type="email" required maxLength={180} autoComplete="email" className={field+" mt-1"}/></label>
      <label className="block text-sm">{t.brief}<textarea required rows={5} maxLength={1800} value={brief} onChange={e=>setBrief(e.target.value)} className={field+" mt-1"}/></label>
      <input name="company_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true"/>
      <label className="flex gap-2 text-sm leading-6"><input name="consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0"/><span>{t.consent} <a href={localePath("/privacy",locale)} target="_blank" rel="noopener noreferrer" className="underline">{privacyLinkText[locale]}</a></span></label>
      <button disabled={sending} className="min-h-12 w-full rounded-xl bg-[#6a6048] px-4 font-semibold text-white disabled:opacity-50">{sending?t.thinking:t.submit}</button>
     </form>}</> : <>
      <div className="rounded-2xl rounded-tl-sm border border-[var(--line-soft)] bg-[var(--surface-subtle)] p-4 text-base leading-7">{t.hello}</div>
      {!messages.length&&<div className="mt-4 grid gap-2">{t.prompts.map(p=><button key={p} disabled={busy} onClick={()=>ask(p)} className="min-h-11 rounded-xl border border-[var(--line-strong)] px-3 py-2 text-left text-sm transition hover:bg-[var(--surface-subtle)]">{p}</button>)}</div>}
      <div role="log" aria-live="polite" aria-relevant="additions" className="mt-4 space-y-3">{messages.map((m,i)=><div key={i} className={m.role==="user"?"ml-7 rounded-2xl rounded-tr-sm bg-[#6a6048] p-3.5 text-white":"mr-3 rounded-2xl rounded-tl-sm border border-[var(--line-soft)] bg-[var(--surface-subtle)] p-3.5"}><p className="whitespace-pre-wrap break-words text-base leading-7">{m.content}</p></div>)}</div>
      {busy&&<p role="status" className="mt-4 text-sm text-[var(--text-muted)]">{t.thinking}</p>}<div ref={end}/>
     </>}
     {error&&<div className="mt-4 rounded-xl border border-[var(--line-strong)] p-3 text-sm leading-6"><p role="alert">{error}</p>{!lead&&<button type="button" onClick={proposal} disabled={busy} className="mt-3 min-h-11 w-full rounded-xl bg-[#6a6048] px-3 font-semibold text-white disabled:opacity-50">{t.proposal}</button>}</div>}
    </div>
    {!lead&&<form onSubmit={e=>{e.preventDefault();void ask(draft);}} className="border-t border-[var(--line-soft)] p-3">
     <div className="flex items-end gap-2"><textarea disabled={busy} aria-label={t.placeholder} placeholder={t.placeholder} rows={2} maxLength={1800} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void ask(draft);}}} className={field+" resize-none"}/><button disabled={busy||!draft.trim()} className="min-h-12 rounded-xl bg-[#6a6048] px-3 text-sm font-semibold text-white disabled:opacity-40">{t.send}</button></div>
     <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">{t.privacy} <a href={localePath("/privacy",locale)} target="_blank" rel="noopener noreferrer" className="underline">{privacyLinkText[locale]}</a></p>
    </form>}
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-soft)] p-3 text-sm">
     {!lead&&<button onClick={proposal} disabled={busy} className="min-h-10 rounded-lg border border-[var(--line-strong)] px-3 font-semibold">{t.proposal}</button>}
     <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center px-2 underline">WhatsApp</a>
     <a href={`mailto:${contact.email}`} className="inline-flex min-h-10 items-center px-2 underline">Email</a>
     <button disabled={busy||sending} onClick={()=>{setMessages([]);setDraft("");setError("");setLead(false);setSent(false);setBrief("");}} className="min-h-10 px-2 text-[var(--text-muted)]">{t.reset}</button>
    </footer>
   </section>
  </div>,document.body)}
 </>;
}
