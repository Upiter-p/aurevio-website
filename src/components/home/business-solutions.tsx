import { ServiceAssistantButton } from "@/components/services/service-assistant-button";
import type { Locale } from "./translations";
import "./business-solutions.css";

import { businessSolutionsCopy as copy } from "./business-solutions-copy";


export function BusinessSolutions({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return (
    <section id="business-solutions" className="business-solutions" aria-labelledby="business-solutions-title">
      <header className="business-solutions-heading">
        <div>
          <h2 id="business-solutions-title">{text.title}</h2>
          <p>{text.description}</p>
        </div>
        <a href="#pricing" className="business-solutions-pricing">{text.pricing}<span className="business-solutions-arrow" aria-hidden="true"/></a>
      </header>
      <ul className="business-solutions-grid">
        {text.items.map(([name, description]) => (
          <li key={name}>
            <ServiceAssistantButton className="business-solutions-card" fallbackHref="#contact"
              locale={locale} serviceTitle={name} sourcePage="/#business-solutions">
              <span className="business-solutions-copy">
                <span className="business-solutions-name">{name}</span>
                <span className="business-solutions-description">{description}</span>
              </span>
              <span className="business-solutions-arrow-box" aria-hidden="true"><span className="business-solutions-arrow"/></span>
              <span className="sr-only">{text.discuss}</span>
            </ServiceAssistantButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
