"use client";

import Link from "next/link";
import { navigationItems } from "./navigation-items";
import { localePath, languageCode } from "@/lib/seo";
import { useEffect, useRef } from "react";
import { LOCALES, type HomeTranslations, type Locale } from "./translations";

export function MobileNavigation({ nav, locale, slug, pagePath }: {
  nav: HomeTranslations["nav"];
  locale: Locale;
  slug?: string;
  pagePath?: string;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => { if (menu.current) menu.current.open = false; };
  useEffect(() => {
    const wide = matchMedia("(min-width: 1280px)");
    const onResize = () => { if (wide.matches) close(); };
    const onOverlay = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail?.open && detail.source !== "menu") close();
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.current?.open) {
        close();
        menu.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("keydown", onEscape);
    wide.addListener(onResize);
    window.addEventListener("hashchange", close);
    window.addEventListener("aureviopro:overlay-change", onOverlay);
    return () => {
      wide.removeListener(onResize);
      document.removeEventListener("keydown", onEscape);
      window.removeEventListener("hashchange", close);
      window.removeEventListener("aureviopro:overlay-change", onOverlay);
    };
  }, []);
  const path = pagePath || (slug ? "/services/"+slug : "/");
  const inner = path !== "/";
  const home = inner ? localePath("/",locale) : "";
  const closeLabel = {ua:"Закрити меню",en:"Close menu",ru:"Закрыть меню"}[locale];
  return <details ref={menu} className="studio-mobile-nav xl:hidden" onToggle={event => {
    if (event.currentTarget.open)
      window.dispatchEvent(new CustomEvent("aureviopro:overlay-change", {detail:{source:"menu",open:true}}));
  }}>
    <summary className="studio-menu-trigger">
      <i aria-hidden="true" /><span>{nav.menu}</span>
      <span className="studio-close-label"><span aria-hidden="true">×</span><span className="sr-only">{closeLabel}</span></span>
    </summary>
    <button type="button" tabIndex={-1} aria-label={closeLabel} className="studio-menu-dismiss" onClick={close} />
    <div id="studio-menu" className="studio-menu-panel">
      <div className="studio-menu-top"><span>{nav.menu}</span></div>
      <nav aria-label={nav.menu}>{navigationItems(locale, inner).map(item => item.children ?
        <details key={item.label} className="av-preview-mobile-group">
          <summary>{item.label}<span aria-hidden="true">⌄</span></summary>
          {item.children.map(child => <Link key={child.href} href={child.href} onClick={close}>{child.label}</Link>)}
        </details> : <Link key={item.href} href={item.href} onClick={close}>{item.label}</Link>)}
        <Link href={home+"#contact"} onClick={close}>{nav.contact}</Link>
      </nav>
      <div className="studio-menu-foot">
        <div className="studio-menu-langs" role="group" aria-label={nav.languageSwitcherAriaLabel}>{LOCALES.map(lang =>
          <Link key={lang} href={localePath(path,lang)} hrefLang={languageCode(lang)} aria-current={lang===locale?"page":undefined} onClick={close}>{lang.toUpperCase()}</Link>)}</div>
        <Link className="studio-menu-cta" href={home+"#contact"} onClick={close}>{nav.bookCall}</Link>
      </div>
    </div>
  </details>;
}
