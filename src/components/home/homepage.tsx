"use client";

import { HeroMotion } from "./hero-motion";
import { FlightSpace } from "./scroll-flight";
import { HeroStats } from "./hero-stats";
import "./hero.css";
import { SocialLinks } from "./social-links";
import Image from "next/image";
import Link from "next/link";
import { localePath, languageCode, privacyLinkText } from "@/lib/seo";
import { BrandLogo } from "@/components/brand-logo";
import { AnalyticsSettingsLink } from "@/components/analytics-consent";
import { BuildShowcase } from "./build-showcase";
import { Founders } from "./founders";
import "./motion.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { MobileNavigation } from "./mobile-navigation";
import { DesktopNavigation } from "./desktop-navigation";
import { QuickHelpWidget } from "@/components/home/quick-help-widget";
import { LOCALES, getHomeTranslations, type Locale } from "@/components/home/translations";
import { Pricing } from "./pricing";
import { ServiceDirections } from "./service-directions";
import { BusinessSolutions } from "./business-solutions";
import { DemoTeaser } from "@/components/demos/demo-teaser";
import { Portfolio } from "./portfolio";
import { submitLead } from "@/lib/lead-submit";

const contactFormOptions: Record<Locale, string[]> = {
  en: ["Website / landing page", "SEO / local visibility", "AI agent / automation", "Business automation", "Not sure yet"],
  ua: ["Сайт / лендінг", "SEO / локальна видимість", "AI-агент / автоматизація", "Автоматизація бізнесу", "Поки не впевнений"],
  ru: ["Сайт / лендинг", "SEO / локальная видимость", "AI-агент / автоматизация", "Автоматизация бизнеса", "Пока не уверен"],
};
const contactFormCopy = {
  en: {
    name: "Name",
    email: "Email",
    phone: "Phone / WhatsApp",
    service: "Service interest",
    message: "Message",
    consent: "I agree that AurevioPro can contact me about this enquiry.",
    privacy: "We’ll use your details only to respond to this enquiry.",
    submit: "Send Enquiry",
    sending: "Sending...",
    success: "Thanks. Your enquiry was received.",
    fallback: "If this does not send, please use WhatsApp or email as a backup.",
  },
  ua: {
    name: "Ім’я",
    email: "Email",
    phone: "Телефон / WhatsApp",
    service: "Послуга",
    message: "Повідомлення",
    consent: "Я погоджуюся, що AurevioPro може зв’язатися зі мною щодо цього запиту.",
    privacy: "Ми використаємо ваші дані лише для відповіді на цей запит.",
    submit: "Надіслати запит",
    sending: "Надсилаємо...",
    success: "Дякуємо. Ваш запит отримано.",
    fallback: "Якщо запит не надішлеться, скористайтеся WhatsApp або email як резервним способом.",
  },
  ru: {
    name: "Имя",
    email: "Email",
    phone: "Телефон / WhatsApp",
    service: "Услуга",
    message: "Сообщение",
    consent: "Я согласен, что AurevioPro может связаться со мной по этому запросу.",
    privacy: "Мы используем ваши данные только для ответа на этот запрос.",
    submit: "Отправить запрос",
    sending: "Отправляем...",
    success: "Спасибо. Ваш запрос получен.",
    fallback: "Если запрос не отправится, используйте WhatsApp или email как резервный способ.",
  },
};



type LanguageSwitcherProps = {
  lang: Locale;
  ariaLabel: string;
  compact?: boolean;
  onDark?: boolean;
  onSelect?: () => void;
};

function LanguageSwitcher({ lang, ariaLabel, compact = false, onDark = false, onSelect }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function switchLocale(next: Locale) {
    onSelect?.();
    if (next === lang) return;
    const params = new URLSearchParams(searchParams.toString());
    if (next === "en") params.delete("lang");
    else params.set("lang", next);
    const query = params.toString();
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    router.push(`${pathname}${query ? "?" + query : ""}${hash}`, { scroll: false });
  }

  return (
    <div
      className={`inline-flex items-center rounded-md border p-0.5 backdrop-blur ${
        onDark ? "border-white/20 bg-black/35" : "border-[var(--line-soft)]/80 bg-[var(--surface-main)]/95"
      } ${compact ? "" : onDark ? "shadow-[0_12px_22px_-18px_rgba(0,0,0,0.7)]" : "shadow-[0_12px_22px_-18px_rgba(14,19,28,0.62)]"}`}
      aria-label={ariaLabel}
      role="group"
    >
      {LOCALES.map((locale) => {
        const label = locale.toUpperCase();

        return (
          <Link
            key={locale}
            href={localePath(pathname, locale)}
            hrefLang={languageCode(locale)}
            onClick={e => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) { e.preventDefault(); switchLocale(locale); } }}
            aria-current={lang === locale ? "page" : undefined}
            className={`inline-flex min-h-7.5 min-w-9 items-center justify-center rounded-sm px-2 text-[0.67rem] font-semibold uppercase tracking-[0.12em] transition ${
              lang === locale
                ? "bg-[#70664d] text-white shadow-[0_8px_14px_-10px_rgba(33,54,89,0.82)]"
                : onDark
                  ? "text-white/72 hover:bg-white/10 hover:text-white"
                  : "text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-main)]"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}

export function HomePage() {
  const searchParams = useSearchParams();
  const { locale: lang, copy } = getHomeTranslations(searchParams.get("lang"));
  const progressRef = useRef<HTMLDivElement>(null);
  const strategyCallHref = `mailto:${copy.contact.email}?subject=${encodeURIComponent(copy.contact.strategyCallSubject)}`;
  const whatsappHref = `https://wa.me/${copy.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hi AurevioPro, I’m interested in discussing a website, SEO, AI agent or automation project. I came from the AurevioPro homepage."
  )}`;
  const formCopy = contactFormCopy[lang];
  const activeContactOptions = contactFormOptions[lang];
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: activeContactOptions[0],
    message: "",
    consent: false,
    honeypot: "",
  });
  const [contactFormState, setContactFormState] = useState<{
    status: "idle" | "loading" | "success" | "error";
    message: string;
  }>({ status: "idle", message: "" });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const previousScroll = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "smooth";
    const animations = new Set<Animation>();
    // Animate on entry instead of hiding content in advance: fail open if JS fails.
    const observer = new IntersectionObserver((entries) => {
      let serviceOrder = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        if (!reduced.matches && !CSS.supports("animation-timeline: view()")) {
          const isService = element.hasAttribute("data-service-card");
          const delay = isService ? Math.min(serviceOrder++, 3) * 95 : 0;
          const animation = element.animate([
            { opacity: 1, transform: isService ? "translateY(25px)" : "translateY(64px) scale(.96)" },
            { opacity: 1, transform: "translateY(0)" },
          ], { duration: isService ? 680 : 1100, delay, fill: "backwards", easing: "cubic-bezier(.16,1,.3,1)" });
          animations.add(animation);
          animation.finished.then(() => animations.delete(animation)).catch(() => {});
        }
        observer.unobserve(element);
      }
    }, { threshold: 0.18, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll(".aurevio-original h1, .aurevio-original main h2, [data-service-card], .founder-card, .founders-closing, .video-shell").forEach(el => observer.observe(el));
    let frame = 0;
    const portraits = Array.from(document.querySelectorAll<HTMLElement>(".founder-portrait"));
    const updateScrollEffects = () => {
      frame = 0;
      if (reduced.matches) return;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${fraction})`;
      portraits.forEach((portrait) => {
        const rect = portrait.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (window.innerHeight / 2 - rect.top - rect.height / 2) / window.innerHeight));
        portrait.style.setProperty("--portrait-shift", `${progress * 36}px`);
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(updateScrollEffects); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateScrollEffects();
    const stop = () => { if (reduced.matches) { observer.disconnect(); animations.forEach(a => a.cancel()); document.documentElement.style.scrollBehavior = previousScroll; } };
    reduced.addEventListener("change", stop);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); portraits.forEach(p => p.style.removeProperty("--portrait-shift")); document.documentElement.style.scrollBehavior = previousScroll; observer.disconnect(); animations.forEach(a => a.cancel()); reduced.removeEventListener("change", stop); };
  }, [lang]);

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactFormState({ status: "loading", message: formCopy.sending });

    const result = await submitLead({
      name: contactForm.name,
      email: contactForm.email,
      phone: contactForm.phone,
      service: activeContactOptions.includes(contactForm.service) ? contactForm.service : activeContactOptions[0],
      message: contactForm.message,
      source: "homepage_contact_form",
      locale: lang,
      pagePath: `${window.location.pathname}${window.location.search}`,
      consent: contactForm.consent,
      honeypot: contactForm.honeypot,
    });

    if (result.success) {
      setContactFormState({ status: "success", message: formCopy.success });
      setContactForm((prev) => ({ ...prev, name: "", email: "", phone: "", message: "", consent: false, honeypot: "" }));
      return;
    }

    const fallbackMessage =
      result.reason === "lead_delivery_not_configured" || result.reason === "lead_delivery_failed"
        ? `${result.message} ${formCopy.fallback}`
        : result.message;
    setContactFormState({ status: "error", message: fallbackMessage });
  }

  return (
    <div className="aurevio-original bg-[var(--bg-main)]">
      <div ref={progressRef} className="studio-reading-progress" aria-hidden="true" />
      <div className="home-flight">
      <section className="studio-hero">
        <div className="studio-scenes" aria-hidden="true">
          {["studio", "mobile", "restaurant"].map((scene, index) => (
            <Image key={scene} src={`/images/home/hero-${scene}.webp`} alt="" fill
              sizes="100vw" priority={index === 0} fetchPriority={index === 0 ? "high" : "low"} className="studio-scene" />
          ))}
          <FlightSpace />
          <HeroMotion />
        </div>
        <header className="relative z-10 mx-auto flex w-full max-w-[1240px] items-center justify-between px-4 pb-3 pt-5 sm:px-6 sm:pb-4 sm:pt-6 lg:px-10">
          <BrandLogo />

          <div className="hidden items-center gap-3 xl:flex">
            <DesktopNavigation locale={lang} />
            <LanguageSwitcher lang={lang} ariaLabel={copy.nav.languageSwitcherAriaLabel} onDark />
            <a
              href="#contact"
              className="inline-flex min-h-10 items-center justify-center rounded-md bg-[linear-gradient(180deg,#827658_0%,#5c533e_100%)] px-4 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_16px_30px_-20px_rgba(28,47,74,0.92)]"
            >
              {copy.nav.bookCall}
            </a>
          </div>

          <MobileNavigation nav={copy.nav} locale={lang} />
        </header>

        <div className="studio-frame">
          <div className="studio-intro">
            <p className="studio-eyebrow">{copy.hero.eyebrow}</p>
            <h1>{copy.hero.title} <em>{copy.hero.accent}</em></h1>
          </div>
          <div className="studio-actions">
            <div className="studio-ctas">
              <a href="#contact">{copy.hero.primaryCta}</a>
              <a href="#work">{copy.hero.secondaryCta}</a>
            </div>
            <SocialLinks hero />
          </div>
        </div>
      </section>
      <HeroStats labels={copy.hero.stats} />
      </div>
      <div className="homepage-help">
        <QuickHelpWidget key={lang} copy={copy.quickHelp} contact={copy.contact} locale={lang} />
      </div>

      <main className="mx-auto w-full max-w-[1240px] px-4 pb-14 pt-4 sm:px-6 sm:pb-16 sm:pt-6 lg:px-10">
        <ServiceDirections locale={lang} copy={copy} />

        <BusinessSolutions locale={lang} />
        <DemoTeaser locale={lang} />

        <BuildShowcase lang={lang} />

        <Portfolio key={`portfolio-${lang}`} locale={lang} copy={copy.work} />

        <Pricing key={lang} locale={lang} />

        <Founders lang={lang} />

        <section
          id="contact"
          className="mt-12 rounded-[1.8rem] border border-[var(--line-soft)] bg-[var(--surface-main)] px-6 py-10 text-center shadow-[0_26px_58px_-42px_rgba(14,19,28,0.85)] sm:px-8"
        >
          <h2 className="mx-auto max-w-3xl text-[2rem] font-semibold leading-[1.1] tracking-[-0.025em] text-[var(--text-main)] sm:text-[2.6rem]">
            {copy.finalCta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[1rem] leading-8 text-[var(--text-muted)] sm:text-[1.08rem]">
            {copy.finalCta.subtitle}
          </p>
          <form onSubmit={handleContactSubmit} className="mx-auto mt-7 grid max-w-2xl gap-3 text-left">
            <input
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              value={contactForm.honeypot}
              onChange={(event) => setContactForm((prev) => ({ ...prev, honeypot: event.target.value }))}
              aria-hidden="true"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-[0.78rem] font-semibold text-[var(--text-main)]">
                {formCopy.name}
                <input
                  required
                  value={contactForm.name}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="min-h-11 rounded-lg border border-[var(--line-soft)] bg-[var(--surface-subtle)] px-3 text-sm font-medium text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                />
              </label>
              <label className="grid gap-1.5 text-[0.78rem] font-semibold text-[var(--text-main)]">
                {formCopy.email}
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="min-h-11 rounded-lg border border-[var(--line-soft)] bg-[var(--surface-subtle)] px-3 text-sm font-medium text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                />
              </label>
              <label className="grid gap-1.5 text-[0.78rem] font-semibold text-[var(--text-main)]">
                {formCopy.phone}
                <input
                  value={contactForm.phone}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, phone: event.target.value }))}
                  className="min-h-11 rounded-lg border border-[var(--line-soft)] bg-[var(--surface-subtle)] px-3 text-sm font-medium text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                />
              </label>
              <label className="grid gap-1.5 text-[0.78rem] font-semibold text-[var(--text-main)]">
                {formCopy.service}
                <select
                  value={activeContactOptions.includes(contactForm.service) ? contactForm.service : activeContactOptions[0]}
                  onChange={(event) => setContactForm((prev) => ({ ...prev, service: event.target.value }))}
                  className="min-h-11 rounded-lg border border-[var(--line-soft)] bg-[var(--surface-subtle)] px-3 text-sm font-medium text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                >
                  {activeContactOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="grid gap-1.5 text-[0.78rem] font-semibold text-[var(--text-main)]">
              {formCopy.message}
              <textarea
                required
                rows={4}
                value={contactForm.message}
                onChange={(event) => setContactForm((prev) => ({ ...prev, message: event.target.value }))}
                className="rounded-lg border border-[var(--line-soft)] bg-[var(--surface-subtle)] px-3 py-2 text-sm font-medium text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="flex items-start gap-2.5 text-[0.82rem] font-medium leading-6 text-[var(--text-muted)]">
              <input
                required
                type="checkbox"
                checked={contactForm.consent}
                onChange={(event) => setContactForm((prev) => ({ ...prev, consent: event.target.checked }))}
                className="mt-1"
              />
              <span>{formCopy.consent}</span>
            </label>
            <p className="text-[0.78rem] leading-5 text-[var(--text-muted)]">{formCopy.privacy} <Link className="underline" href={localePath("/privacy",lang)}>{privacyLinkText[lang]}</Link></p>
            {contactFormState.message ? (
              <p
                className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                  contactFormState.status === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-[var(--line-soft)] bg-[var(--surface-subtle)] text-[var(--text-main)]"
                }`}
              >
                {contactFormState.message}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={contactFormState.status === "loading"}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#70664d] px-6 text-sm font-semibold text-white shadow-[0_18px_36px_-22px_rgba(33,54,89,0.82)] disabled:opacity-65"
            >
              {contactFormState.status === "loading" ? formCopy.sending : formCopy.submit}
            </button>
          </form>
          <div className="contact-ctas mt-7 flex flex-wrap justify-center gap-3">
            <a
              href={strategyCallHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#70664d] px-6 text-sm font-semibold text-white shadow-[0_18px_36px_-22px_rgba(33,54,89,0.82)]"
            >
              {copy.finalCta.primaryCta}
            </a>
            <a
              href={whatsappHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-main)] px-6 text-sm font-semibold text-[var(--text-main)]"
            >
              {copy.finalCta.secondaryCta}
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line-soft)] bg-[var(--surface-main)]">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-4 py-7 text-[0.86rem] text-[var(--text-muted)] sm:px-6 lg:px-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold tracking-[-0.01em] text-[var(--text-main)]">{copy.brand}</p>
            <p>{copy.footer.tagline}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>{copy.footer.locales} · {{en:"London, UK · International projects",ua:"Лондон, Велика Британія · Міжнародні проєкти",ru:"Лондон, Великобритания · Международные проекты"}[lang]}</p>
            <a href={`mailto:${copy.contact.email}`} className="font-medium text-[var(--text-main)]">
              {copy.contact.email}
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-5"><Link href={localePath("/privacy",lang)} className="underline">{privacyLinkText[lang]}</Link><AnalyticsSettingsLink locale={lang}/></div>
          <SocialLinks />
        </div>
      </footer>

    </div>
  );
}
