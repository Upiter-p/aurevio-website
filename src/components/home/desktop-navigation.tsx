"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { navigationItems } from "./navigation-items";
import type { Locale } from "./translations";

export function DesktopNavigation({ locale, inner = false }: { locale: Locale; inner?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const close = () => root.current?.querySelectorAll("details[open]").forEach(element => (element as HTMLDetailsElement).open = false);
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) close(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { const open = root.current?.querySelector("details[open]"); if (open) { close(); open.querySelector("summary")?.focus(); } } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, []);
  return <nav ref={root} aria-label={{en:"Main navigation",ua:"Основне меню",ru:"Основное меню"}[locale]} className="av-preview-nav">
    {navigationItems(locale, inner).map(item => item.children ? <details className="av-preview-group" key={item.label} onToggle={event => { if (event.currentTarget.open) root.current?.querySelectorAll("details[open]").forEach(el => { if(el !== event.currentTarget) (el as HTMLDetailsElement).open = false; }); }}>
      <summary>{item.label}<span aria-hidden="true">⌄</span></summary>
      <div className="av-preview-dropdown">{item.children.map(child => <Link key={child.href} href={child.href} onClick={close}>{child.label}</Link>)}</div>
    </details> : <Link key={item.href} href={item.href} onClick={close}>{item.label}</Link>)}
  </nav>;
}
