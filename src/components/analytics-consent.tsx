"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const projectId = "zv4plmfzx1";
const preferenceKey = "aurevio-analytics-consent-v1";
type Consent = "accepted" | "rejected" | "unknown";
type ClarityCommand = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityCommand; aurevioClarityStarted?: boolean };

const settingsEvent = "aurevio:cookie-settings";
type Locale = "en" | "ua" | "ru";
const copy = {
  en: {title:"Website cookies",text:"With your permission, we use Microsoft Clarity to understand how you use the site and improve it.",yes:"Allow",no:"Reject",settings:"Cookie settings",privacy:"Privacy"},
  ua: {title:"Файли cookie",text:"За вашою згодою ми використовуємо Microsoft Clarity, щоб зрозуміти, як ви користуєтеся сайтом, і покращити його.",yes:"Дозволити",no:"Відхилити",settings:"Налаштування cookie",privacy:"Конфіденційність"},
  ru: {title:"Файлы cookie",text:"С вашего согласия мы используем Microsoft Clarity, чтобы понять, как вы пользуетесь сайтом, и улучшить его.",yes:"Разрешить",no:"Отклонить",settings:"Настройки cookie",privacy:"Конфиденциальность"},
};

function isProductionHost() {
  return ["aurevio.pro","www.aurevio.pro"].includes(window.location.hostname);
}

// In development the UI can be tested without sending data to Clarity.
function canShowConsent() {
  return isProductionHost() || process.env.NODE_ENV === "development";
}

export function AnalyticsSettingsLink({locale,className=""}:{locale:Locale;className?:string}) {
  const [visible,setVisible]=useState(false);
  useEffect(()=>setVisible(canShowConsent()),[]);
  if(!visible) return null;
  return <button type="button" className={"aurevio-cookie-link "+className} onClick={()=>window.dispatchEvent(new Event(settingsEvent))}>{copy[locale].settings}</button>;
}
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
    const openSettings=()=>setSettings(true);
    onChange(); window.addEventListener("storage",onChange);window.addEventListener(settingsEvent,openSettings);
    return()=>{window.removeEventListener("storage",onChange);window.removeEventListener(settingsEvent,openSettings);};
  },[]);
  const production=loaded&&isProductionHost();
  const uiEnabled=loaded&&canShowConsent();
  const eligible=isAllowedPage(pathname,query);
  const allowed=production&&eligible;
  useEffect(()=>{
    if(!loaded) return;
    const w=window as ClarityWindow;
    if(allowed&&preference==="accepted") startClarity();
    else if(w.aurevioClarityStarted){privacyConsent(false);window.location.reload();}
  },[loaded,allowed,preference]);
  const language:Locale=(new URLSearchParams(query).get("lang")==="ua"?"ua":new URLSearchParams(query).get("lang")==="ru"?"ru":"en");
  const t=copy[language];
  function choose(v:"accepted"|"rejected"){
    try{localStorage.setItem(preferenceKey,v);}catch{setPreference("rejected");setSettings(false);return;}
    setPreference(v);setSettings(false);
  }
  // An in-flow link opens these settings; no permanent floating control.
  if(!uiEnabled || (!settings && (!eligible || preference!=="unknown"))) return null;
  const privacyHref=language==="en"?"/privacy":"/privacy?lang="+language;
  return <aside aria-label={t.title} data-clarity-mask="True" className="aurevio-cookie-banner">
    <h2>{t.title}</h2>
    <p>{t.text} <a href={privacyHref}>{t.privacy}</a></p>
    <div className="aurevio-cookie-actions">
      <button type="button" onClick={()=>choose("accepted")}>{t.yes}</button>
      <button type="button" onClick={()=>choose("rejected")}>{t.no}</button>
    </div>
  </aside>;
}
