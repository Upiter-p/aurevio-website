"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const projectId = "zv4plmfzx1";
const preferenceKey = "aurevio-analytics-consent-v1";
type Consent = "accepted" | "rejected" | "unknown";
type ClarityCommand = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityCommand; aurevioClarityStarted?: boolean };

const copy = {
  en: {title:"Optional website analytics",text:"With your permission, Microsoft Clarity measures clicks, scrolling and masked website interactions to help us improve this site. It is not needed to use the site.",yes:"Allow analytics",no:"Reject analytics",settings:"Analytics settings",privacy:"Privacy information"},
  uk: {title:"Необов’язкова аналітика сайту",text:"За вашою згодою Microsoft Clarity аналізує кліки, прокручування та замасковані взаємодії із сайтом. Аналітика не потрібна для користування сайтом.",yes:"Дозволити аналітику",no:"Відхилити аналітику",settings:"Налаштування аналітики",privacy:"Конфіденційність"},
  ru: {title:"Необязательная аналитика сайта",text:"С вашего согласия Microsoft Clarity анализирует клики, прокрутку и замаскированные взаимодействия с сайтом. Аналитика не нужна для использования сайта.",yes:"Разрешить аналитику",no:"Отклонить аналитику",settings:"Настройки аналитики",privacy:"Конфиденциальность"},
};
function isAllowedPage(path: string, query: string) {
  if (path !== "/" && !/^\/services\/[a-z0-9-]+\/?$/.test(path)) return false;
  const params = new URLSearchParams(query);
  for (const [key,value] of params) {
    if (key === "lang" && /^(ua|en|ru)$/.test(value)) continue;
    if (/^utm_(source|medium|campaign|content)$/.test(key) && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) continue;
    return false;
  }
  return true;
}
function privacyConsent(granted: boolean) {
  const w=window as ClarityWindow;
  w.clarity?.("consentv2",{ad_Storage:"denied",analytics_Storage:granted?"granted":"denied"});
}
function startClarity() {
  const w=window as ClarityWindow;
  if(w.aurevioClarityStarted || w.clarity || document.getElementById("aurevio-clarity-script")) return;
  const queue: ClarityCommand = (...args:unknown[])=>{(queue.q??=[]).push(args);};
  w.clarity=queue;
  w.aurevioClarityStarted=true;
  privacyConsent(true);
  const script=document.createElement("script");
  script.id="aurevio-clarity-script";
  script.async=true;
  script.src="https://www.clarity.ms/tag/"+projectId;
  document.head.appendChild(script);
}

export function AnalyticsConsent() {
  const pathname=usePathname();
  const query=useSearchParams().toString();
  const [preference,setPreference]=useState<Consent>("unknown");
  const [loaded,setLoaded]=useState(false);
  const [settings,setSettings]=useState(false);
  useEffect(()=>{
    const onChange=()=>{ let v: string|null=null; try{v=localStorage.getItem(preferenceKey);}catch{} setPreference(v==="accepted"||v==="rejected"?v:"unknown");setLoaded(true); };
    onChange(); window.addEventListener("storage",onChange);return()=>window.removeEventListener("storage",onChange);
  },[]);
  const production=loaded&&["aurevio.pro","www.aurevio.pro"].includes(window.location.hostname);
  const allowed=production&&isAllowedPage(pathname,query);
  useEffect(()=>{
    if(!loaded) return;
    const w=window as ClarityWindow;
    if(allowed&&preference==="accepted") startClarity();
    else if(w.aurevioClarityStarted){privacyConsent(false);window.location.reload();}
  },[loaded,allowed,preference]);
  const language=(new URLSearchParams(query).get("lang")==="ua"?"uk":new URLSearchParams(query).get("lang")==="ru"?"ru":"en");
  const t=copy[language];
  function choose(v:"accepted"|"rejected"){
    try{localStorage.setItem(preferenceKey,v);}catch{setPreference("rejected");setSettings(false);return;}
    setPreference(v);setSettings(false);
  }
  // Settings remain reachable even on pages on which tracking is excluded.
  if(!production) return null;
  const privacyHref=language==="en"?"/privacy":"/privacy?lang="+(language==="uk"?"ua":"ru");
  if(!allowed && preference==="unknown") return null;
  if(preference!=="unknown"&&!settings) return <button type="button" className="fixed bottom-3 left-3 z-[70] max-w-[47vw] rounded border border-white/20 bg-[#191b23] px-3 py-2 text-xs font-medium text-white shadow-lg" onClick={()=>setSettings(true)}>{t.settings}</button>;
  return <aside aria-label={t.title} data-clarity-mask="True" className="fixed bottom-3 left-3 right-3 z-[75] max-w-[425px] rounded-xl border border-white/20 bg-[#191b23] p-4 text-white shadow-2xl sm:right-auto">
    <h2 className="text-sm font-semibold">{t.title}</h2>
    <p className="mt-2 text-xs leading-relaxed text-white/85">{t.text} <a className="underline" href={privacyHref}>{t.privacy}</a></p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={()=>choose("accepted")} className="min-h-10 flex-1 rounded-md border border-white/35 px-3 py-2 text-xs font-medium hover:bg-white/10">{t.yes}</button>
      <button type="button" onClick={()=>choose("rejected")} className="min-h-10 flex-1 rounded-md border border-white/35 px-3 py-2 text-xs font-medium hover:bg-white/10">{t.no}</button>
    </div>
  </aside>;
}
