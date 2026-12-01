"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { LOCALES, type HomeTranslations, type Locale } from "./translations";

export function MobileNavigation({ nav, locale, slug }: {
  nav: HomeTranslations["nav"];
  locale: Locale;
  slug?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = () => panel.current?.hidePopover();
  useEffect(() => {
    const wide = matchMedia("(min-width: 768px)");
    const onResize = () => { if (wide.matches) close(); };
    const onOverlay = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail?.open && detail.source !== "menu") close();
    };
    wide.addEventListener("change", onResize);
    window.addEventListener("hashchange", close);
    window.addEventListener("aureviopro:overlay-change", onOverlay);
    return () => {
      wide.removeEventListener("change", onResize);
      window.removeEventListener("hashchange", close);
      window.removeEventListener("aureviopro:overlay-change", onOverlay);
    };
  }, []);
  const home = slug ? `/?lang=${locale}` : "";
  const closeLabel = {ua:"Закрити меню",en:"Close menu",ru:"Закрыть меню"}[locale];
  return <div className="studio-mobile-nav md:hidden">
    <button type="button" className="studio-menu-trigger" popoverTarget="studio-menu">
      <i aria-hidden="true" />{nav.menu}
    </button>
    <div id="studio-menu" className="studio-menu-panel" popover="auto" ref={panel}
      onToggle={event => {
        if (event.currentTarget.matches(":popover-open"))
          window.dispatchEvent(new CustomEvent("aureviopro:overlay-change", {detail:{source:"menu",open:true}}));
      }}>
      <div className="studio-menu-top"><span>{nav.menu}</span>
        <button type="button" className="studio-menu-close" popoverTarget="studio-menu" popoverTargetAction="hide" aria-label={closeLabel}>×</button>
      </div>
      <nav aria-label={nav.menu}>{(["services","work","pricing","contact"] as const).map(key =>
        <Link key={key} href={home+"#"+key} onClick={close}>{nav[key]}</Link>)}</nav>
      <div className="studio-menu-foot">
        <div className="studio-menu-langs" role="group" aria-label={nav.languageSwitcherAriaLabel}>{LOCALES.map(lang =>
          <Link key={lang} href={(slug ? "/services/"+slug : "/")+"?lang="+lang} aria-current={lang===locale?"page":undefined} onClick={close}>{lang.toUpperCase()}</Link>)}</div>
        <Link className="studio-menu-cta" href={home+"#contact"} onClick={close}>{nav.bookCall}</Link>
      </div>
    </div>
  </div>;
}
