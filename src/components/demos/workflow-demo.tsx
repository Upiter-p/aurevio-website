"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { localePath } from "@/lib/seo";
import type { SiteLocale } from "@/lib/seo";
import type { DemoOutput } from "@/lib/demo-agent";
import { demoCopy } from "./copy";
import { liveDemoCopy } from "./live-copy";

type Result = { scenario: number; generated?: DemoOutput };
export function WorkflowDemo({ locale, liveEnabled = false }: { locale: SiteLocale; liveEnabled?: boolean }) {
  const t = demoCopy[locale], live = liveDemoCopy[locale];
  const [industry, setIndustry] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const resultPanel = useRef<HTMLElement>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function scrollToResult() {
    if (window.matchMedia("(max-width: 740px)").matches) resultPanel.current?.scrollIntoView({block:"start",behavior:"instant"});
  }
  function clear() {
    pending.current?.abort(); pending.current=null; setBusy(false); setNotice(""); setResult(null);
  }
  function run() {
    clear(); setResult({scenario}); scrollToResult();
  }
  async function runLive() {
    if (!liveEnabled || pending.current) return;
    const controller = new AbortController();
    pending.current=controller; setBusy(true); setNotice(""); setResult(null);
    scrollToResult();
    // The server also has a bounded timeout; never leave the demo spinner stuck.
    const timeout = setTimeout(() => controller.abort(), 32000);
    function fallback(message: string) {
      if (pending.current !== controller) return;
      setNotice(message);
      setResult({scenario});
    }
    try {
      const res=await fetch("/api/demo-agent",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({locale,industry,scenario}),signal:controller.signal,
      });
      if (!res.ok) {
        fallback(res.status===429?live.limit:live.failed);
        return;
      }
      const data=await res.json() as {result?:DemoOutput};
      if (pending.current!==controller) return;
      if (typeof data.result?.reply!=="string" || typeof data.result.nextStep!=="string") { fallback(live.failed); return; }
      setResult({scenario,generated:data.result});
    } catch {
      fallback(live.failed);
    } finally {
      clearTimeout(timeout);
      if (pending.current===controller) { pending.current=null; setBusy(false); }
    }
  }
  function reset() { clear(); setIndustry(0); setScenario(0); }
  const items = result === null ? [] : [
    t.intents[result.scenario],
    result.generated?.reply ?? t.responses[result.scenario],
    t.routing[result.scenario],
    result.generated?.nextStep ?? t.next[result.scenario],
  ];
  return (
    <div className="demo-workbench">
      <section className="demo-panel" aria-label={liveEnabled?live.mode:t.mode}>
        <h2>{liveEnabled?live.mode:t.mode}</h2>
        <label htmlFor="demo-business">{t.business}</label>
        <select id="demo-business" value={industry} onChange={e => {clear();setIndustry(Number(e.target.value));}}>
          {t.industries.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
        <label htmlFor="demo-scenario">{t.scenario}</label>
        <select id="demo-scenario" value={scenario} onChange={e => {clear();setScenario(Number(e.target.value));}}>
          {t.scenarios.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
        <div className="demo-message"><span>{t.input}</span><p>{t.examples[industry][scenario]}</p></div>
        <div className="demo-actions">
          {liveEnabled && <button className="demo-primary demo-live-button" type="button" disabled={busy} onClick={runLive}>{busy?live.working:live.run} <span aria-hidden="true">→</span></button>}
          <button className={liveEnabled?"demo-simulation-button":"demo-primary"} type="button" onClick={run}>{liveEnabled?live.simulation:t.run} {!liveEnabled&&<span aria-hidden="true">→</span>}</button>
          <button className="demo-reset" type="button" onClick={reset}>{t.reset}</button>
        </div>
        <p className="demo-disclaimer">{liveEnabled?live.explanation:t.disclaimer}</p>
      </section>
      <section ref={resultPanel} className="demo-panel demo-result" aria-live="polite" aria-atomic="true" aria-busy={busy}>
        <h2>{t.output}</h2>
        {notice && <p className="demo-fallback-notice" role="status">{notice}</p>}
        {busy ? <p className="demo-loading" role="status">{live.working}</p> : result === null ? <p className="demo-empty">{t.initial}</p> : <>
          <ol>
            {items.map((value,i) => <li key={t.stages[i]}><span className="demo-check" aria-hidden="true">✓</span><div><h3>{t.stages[i]}</h3><p>{value}</p></div></li>)}
          </ol>
          <p className="demo-complete">{result.generated?live.generated:t.noAction}</p>
          <Link className="demo-primary demo-result-cta" href={localePath("/",locale)+"#contact"}>{t.contact}</Link>
        </>}
      </section>
    </div>
  );
}
