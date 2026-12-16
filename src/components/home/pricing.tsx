"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ServiceAssistantButton } from "@/components/services/service-assistant-button";
import { categories, offersFor, pricingLabels, type Category, type Offer } from "./pricing-catalog";
import type { Locale } from "./translations";
import "./pricing.css";

export function Pricing({ locale }: { locale: Locale }) {
  const labels = pricingLabels[locale];
  const [category, setCategory] = useState<Category>("web");
  const [selected, setSelected] = useState<Offer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function openOffer(offer: Offer) {
    // Mount the content before the browser chooses the initial modal focus.
    flushSync(() => setSelected(offer));
    dialog.current?.showModal();
  }
  useEffect(() => {
    function selectGroup(event: Event) {
      const group = (event as CustomEvent<Category>).detail;
      if (categories.includes(group)) setCategory(group);
    }
    window.addEventListener("aurevio:select-pricing", selectGroup);
    return () => window.removeEventListener("aurevio:select-pricing", selectGroup);
  }, []);
  const groupName = labels.groups[categories.indexOf(category)];
  return (
    <section id="pricing" className="price-section mt-12" aria-labelledby="price-title">
      <h2 id="price-title">{labels.title}</h2>
      <div className="price-groups" role="group" aria-labelledby="price-title">
        {categories.map((group, index) => (
          <button key={group} type="button" aria-pressed={category === group} aria-controls="price-offers"
            onClick={() => setCategory(group)}>{labels.groups[index]}</button>
        ))}
      </div>
      <ul id="price-offers" aria-label={groupName}>
        {offersFor(locale, category).map(offer => (
          <li key={offer.name}><button type="button" className="price-row" aria-haspopup="dialog" onClick={() => openOffer(offer)}>
            <strong>{offer.name}</strong><span className="price-tag">{offer.price}</span><span aria-hidden="true" className="price-plus">+</span>
          </button></li>
        ))}
      </ul>
      <dialog ref={dialog} className="price-dialog" aria-labelledby="price-detail"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        {selected && <div className="price-sheet">
          <div className="price-top"><span>{groupName}</span><button type="button" autoFocus aria-label={labels.close} onClick={() => dialog.current?.close()}>×</button></div>
          <h3 id="price-detail">{selected.name}</h3><p className="price-amount">{selected.price}</p>
          <p>{selected.description}</p><h4>{labels.includes}</h4>
          <ul>{selected.points.map(point => <li key={point}>{point}</li>)}</ul>
          <div onClickCapture={() => dialog.current?.close()}>
            <ServiceAssistantButton fallbackHref="#contact" locale={locale} packageName={selected.name} serviceTitle={groupName} sourcePage="/#pricing" className="price-enquire">
              {labels.discuss}
            </ServiceAssistantButton>
          </div>
        </div>}
      </dialog>
    </section>
  );
}
