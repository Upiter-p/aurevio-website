"use client";

import { useRef, useState } from "react";
import type { SiteLocale } from "@/lib/seo";
import { demoCopy } from "./copy";

export function WorkflowDemo({ locale }: { locale: SiteLocale }) {
  const t = demoCopy[locale];
  const [industry, setIndustry] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const resultPanel = useRef<HTMLElement>(null);
  function run() {
    setResult(scenario);
    if (window.matchMedia("(max-width: 740px)").matches) resultPanel.current?.scrollIntoView({block: "start", behavior: "instant"});
  }
  function reset() { setIndustry(0); setScenario(0); setResult(null); }
  const items = result === null ? [] : [t.intents[result], t.responses[result], t.routing[result], t.next[result]];
  return (
    <div className="demo-workbench">
      <section className="demo-panel" aria-label={t.mode}>
        <h2>{t.mode}</h2>
        <label htmlFor="demo-business">{t.business}</label>
        <select id="demo-business" value={industry} onChange={e => {setIndustry(Number(e.target.value)); setResult(null);}}>
          {t.industries.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
        <label htmlFor="demo-scenario">{t.scenario}</label>
        <select id="demo-scenario" value={scenario} onChange={e => {setScenario(Number(e.target.value)); setResult(null);}}>
          {t.scenarios.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
        <div className="demo-message"><span>{t.input}</span><p>{t.examples[industry][scenario]}</p></div>
        <div className="demo-actions">
          <button className="demo-primary" type="button" onClick={run}>{t.run} <span aria-hidden="true">→</span></button>
          <button className="demo-reset" type="button" onClick={reset}>{t.reset}</button>
        </div>
        <p className="demo-disclaimer">{t.disclaimer}</p>
      </section>
      <section ref={resultPanel} className="demo-panel demo-result" aria-live="polite" aria-atomic="true">
        <h2>{t.output}</h2>
        {result === null ? <p className="demo-empty">{t.initial}</p> : <>
          <ol>
            {items.map((value,i) => <li key={t.stages[i]}><span className="demo-check" aria-hidden="true">✓</span><div><h3>{t.stages[i]}</h3><p>{value}</p></div></li>)}
          </ol>
          <p className="demo-complete">{t.noAction}</p>
        </>}
      </section>
    </div>
  );
}
