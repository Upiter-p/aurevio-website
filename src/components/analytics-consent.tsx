"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const projectId = "zv4plmfzx1";
const preferenceKey = "aurevio-analytics-consent-v1";
const expiry=180*86400000;
type Consent = "accepted" | "rejected" | "unknown";
type ClarityCommand = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityCommand; aurevioClarityStarted?: boolean };

const settingsEvent = "aurevio:cookie-settings";
type Locale = "en" | "ua" | "ru";
const copy = {"en":{"title":"We use cookies","text":"We use essential cookies for the site and optional analytics to improve your experience.","no":"Reject","yes":"Accept","settings":"Cookie settings","more":"More information","detail":"Optional analytics uses Microsoft Clarity to measure clicks, scrolling and masked interactions (including session recordings). It runs only with your permission. Advertising storage is disabled. Your choice is remembered for up to six months and can be changed at any time.","privacy":"Privacy policy"},"ua":{"title":"Ми використовуємо файли cookie","text":"Файли cookie потрібні для роботи сайту, а необов’язкова аналітика допомагає покращувати ваш досвід.","no":"Відхилити","yes":"Прийняти","settings":"Налаштування cookie","more":"Докладніше","detail":"Необов’язкова аналітика Microsoft Clarity вимірює кліки, прокручування та замасковані взаємодії, зокрема записи сеансів. Вона працює лише за вашою згодою. Рекламне зберігання вимкнено. Вибір зберігається до шести місяців, його можна змінити будь-коли.","privacy":"Політика конфіденційності"},"ru":{"title":"Мы используем файлы cookie","text":"Файлы cookie помогают работе сайта, а необязательная аналитика — улучшать ваш опыт.","no":"Отклонить","yes":"Принять","settings":"Настройки cookie","more":"Подробнее","detail":"Необязательная аналитика Microsoft Clarity измеряет клики, прокрутку и замаскированные взаимодействия, включая записи сеансов. Она работает только с вашего согласия. Рекламное хранение отключено. Выбор сохраняется до шести месяцев, его можно изменить в любое время.","privacy":"Политика конфиденциальности"}};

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
    const onChange=()=>{ let v:Consent="unknown";try{const raw=localStorage.getItem(preferenceKey);if(raw==="accepted"||raw==="rejected"){v=raw;localStorage.setItem(preferenceKey,JSON.stringify({choice:raw,at:Date.now()}))}else{const data=JSON.parse(raw||"null");if(data&&["accepted","rejected"].includes(data.choice)&&Number.isFinite(data.at)&&Date.now()>=data.at&&Date.now()-data.at<expiry)v=data.choice;}}catch{}setPreference(v);setLoaded(true); };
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
    try{localStorage.setItem(preferenceKey,JSON.stringify({choice:v,at:Date.now()}));}catch{setPreference("rejected");setSettings(false);return;}
    setPreference(v);setSettings(false);
  }
  // An in-flow link opens these settings; no permanent floating control.
  if(!uiEnabled || (!settings && (!eligible || preference!=="unknown"))) return null;
  const privacyHref=language==="en"?"/privacy":"/privacy?lang="+language;
  return <aside aria-label={t.title} data-clarity-mask="True" className="aurevio-cookie-banner">
    <h2>{t.title}</h2>
    <p>{t.text}</p>
    <div className="aurevio-cookie-actions">
      <button type="button" onClick={()=>choose("rejected")}>{t.no}</button>
      <button type="button" onClick={()=>choose("accepted")}>{t.yes}</button>
    </div>
    <details className="aurevio-cookie-more" open={settings||undefined}><summary>{t.more}</summary><p>{t.detail} <a href={privacyHref}>{t.privacy}</a></p></details>
  </aside>;
}
