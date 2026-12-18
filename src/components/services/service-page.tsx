import type { CSSProperties } from "react";
import { localePath, languageCode } from "@/lib/seo";
import { DocumentLanguage } from "@/components/document-language";
import Link from "next/link";
import Image from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { AnalyticsSettingsLink } from "@/components/analytics-consent";
import { MobileNavigation } from "@/components/home/mobile-navigation";
import { DesktopNavigation } from "@/components/home/desktop-navigation";
import { HeroMotion } from "@/components/home/hero-motion";
import { ScrollFlight, FlightSpace } from "@/components/home/scroll-flight";
import "@/components/home/hero.css";
import { getHomeTranslations } from "@/components/home/translations";
import { QuickHelpWidget } from "@/components/home/quick-help-widget";
import { ServiceAssistantButton } from "@/components/services/service-assistant-button";
import { DemoTeaser } from "@/components/demos/demo-teaser";
import {
  contactEmail,
  getLocalizedServiceContent,
  serviceChromeTranslations,
  siteUrl,
  type ServiceLocale,
  type ServicePage,
  whatsappNumber,
} from "@/components/services/service-pages";

type ServicePageViewProps = {
  page: ServicePage;
  locale: ServiceLocale;
};

export function ServicePageView({ page, locale }: ServicePageViewProps) {
  const pageUrl = `${siteUrl}${localePath(`/services/${page.slug}`,locale)}`;
  const hero = page.hero?.copy?.[locale] ?? page.hero?.copy?.en;
  const heroImage = page.hero?.image;
  const content = getLocalizedServiceContent(page, locale);
  const { copy: homeCopy } = getHomeTranslations(locale);
  const chrome = serviceChromeTranslations[locale] ?? serviceChromeTranslations.en;
  const heroEyebrow = hero?.eyebrow ?? page.eyebrow ?? page.title;
  const heroTitle = hero?.h1 ?? page.h1 ?? page.title;
  const heroIntro = hero?.intro ?? page.intro ?? page.description;
  const heroPrimaryLabel = hero?.primaryLabel ?? content.cta.primaryLabel;
  const heroSecondaryLabel = hero?.secondaryLabel ?? content.cta.secondaryLabel;
  const homeHref = localePath("/",locale);
  const contactHref = `${homeHref}#contact`;
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi AurevioPro, I would like to discuss ${page.title}.`
  )}`;
  const mailHref = `mailto:${contactEmail}?subject=${encodeURIComponent(`AurevioPro enquiry: ${page.title}`)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type":"WebPage", "@id":pageUrl+"#page", url:pageUrl, name:heroTitle, description:heroIntro, inLanguage:languageCode(locale), isPartOf:{"@id":siteUrl+"/#website"}, mainEntity:{"@id":pageUrl+"#service"}, breadcrumb:{"@id":pageUrl+"#breadcrumbs"} },
      { "@type":"BreadcrumbList", "@id":pageUrl+"#breadcrumbs", itemListElement:[
        {"@type":"ListItem",position:1,name:({en:"Home",ua:"Головна",ru:"Главная"})[locale],item:siteUrl+homeHref},
        {"@type":"ListItem",position:2,name:heroTitle,item:pageUrl},
      ] },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: locale === "en" ? page.title : heroTitle,
        description: locale === "en" ? page.description : heroIntro,
        provider: {
          "@type": "Organization",
          "@id": `${siteUrl}/#organization`,
          name: "AurevioPro",
          url: siteUrl,
        },
        areaServed: ["United Kingdom", "Europe", "United States", "Canada"],
        serviceType: locale === "en" ? page.title : heroEyebrow,
        url: pageUrl,
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: languageCode(locale),
        mainEntity: content.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <main lang={locale === "ua" ? "uk" : locale} className="service-page bg-[var(--bg-main)]">
      <DocumentLanguage locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <ScrollFlight>
      <section className="studio-hero service-hero" style={{
        "--service-film-wide": `var(--av-${page.slug}-wide, url('/images/services/motion/${page.slug}-wide.webp'))`,
        "--service-film-portrait": `var(--av-${page.slug}-portrait, url('/images/services/motion/${page.slug}-portrait.webp'))`,
      } as CSSProperties}>
        <div className="studio-scenes" aria-hidden="true">
          {heroImage && <Image src={heroImage} alt="" className="studio-scene" fill priority fetchPriority="high" sizes="100vw" />}
          {heroImage && <><FlightSpace /><HeroMotion /></>}
        </div>
        <div className="service-hero-layout relative z-10 mx-auto flex min-h-[78svh] w-full max-w-[1240px] flex-col px-4 py-6 sm:px-6 lg:px-10">
          <header className="flex items-center justify-between gap-4">
            <Link href={homeHref} className="text-base font-semibold tracking-[-0.01em] text-white">
              <BrandLogo />
            </Link>

            <div className="hidden items-center gap-3 xl:flex">
              <DesktopNavigation locale={locale} inner />
              <LanguageSwitcher pageSlug={page.slug} locale={locale} ariaLabel={chrome.nav.languageSwitcherAriaLabel} />
              <Link
                href={contactHref}
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-[linear-gradient(180deg,#72634f_0%,#514938_100%)] px-4 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_16px_30px_-20px_rgba(28,47,74,0.92)]"
              >
                {homeCopy.nav.bookCall}
              </Link>
            </div>

            <MobileNavigation nav={homeCopy.nav} locale={locale} slug={page.slug} />
          </header>

          <div className="flex-1 pt-6 pb-8 md:pt-10">
            <div className="service-intro max-w-3xl space-y-7">
              <p className="inline-flex items-center rounded-full bg-white/12 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/90">
                {heroEyebrow}
              </p>
              <div className="space-y-5">
                <h1 className="max-w-4xl text-[2.35rem] font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-[4.2rem]">
                  {heroTitle}
                </h1>
                <p className="max-w-2xl text-[1.02rem] leading-8 text-white/82 sm:text-[1.14rem]">{heroIntro}</p>
              </div>

            </div>
          </div>
          <div className="service-ctas flex flex-wrap gap-3">
            <ServiceAssistantButton
              fallbackHref={contactHref}
              locale={locale}
              serviceSlug={page.slug}
              serviceTitle={heroTitle}
              sourcePage={`/services/${page.slug}`}
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[linear-gradient(180deg,#72634f_0%,#514938_100%)] px-6 text-sm font-semibold text-white shadow-[0_22px_40px_-24px_rgba(21,37,58,0.95)]"
            >
              {heroPrimaryLabel}
            </ServiceAssistantButton>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 bg-white/8 px-6 text-sm font-semibold text-white shadow-[0_12px_24px_-20px_rgba(0,0,0,0.7)]"
            >
              {heroSecondaryLabel}
            </a>
          </div>
        </div>
      </section>

      </ScrollFlight>
      <div className="service-content mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 sm:py-14 lg:px-10">
        <section className="grid gap-4 lg:grid-cols-3">
          <InfoPanel title={chrome.sections.forWho} items={content.forWho} />
          <InfoPanel title={chrome.sections.delivers} items={content.delivers} />
          <InfoPanel title={chrome.sections.benefits} items={content.benefits} />
        </section>

        <section className="mt-12 space-y-6">
          <header className="space-y-2">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {chrome.sections.processEyebrow}
            </p>
            <h2 className="text-[1.8rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--text-main)] sm:text-[2.3rem]">
              {chrome.sections.processTitle}
            </h2>
          </header>
          <div className="grid gap-4 lg:grid-cols-3">
            {content.process.map((step, index) => (
              <article
                key={step.title}
                className="rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-main)] p-5 shadow-[0_16px_36px_-30px_rgba(14,19,28,0.75)]"
              >
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {chrome.sections.step} {index + 1}
                </p>
                <h3 className="mt-2 text-[1.1rem] font-semibold tracking-[-0.012em] text-[var(--text-main)]">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-7 text-[var(--text-muted)]">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 space-y-6">
          <header className="space-y-2">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {chrome.sections.faqEyebrow}
            </p>
            <h2 className="text-[1.8rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--text-main)] sm:text-[2.3rem]">
              {chrome.sections.faqTitle}
            </h2>
          </header>
          <div className="grid gap-4 lg:grid-cols-3">
            {content.faqs.map((faq) => (
              <article
                key={faq.question}
                className="rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-main)] p-5 shadow-[0_16px_36px_-30px_rgba(14,19,28,0.75)]"
              >
                <h3 className="text-[1.05rem] font-semibold tracking-[-0.012em] text-[var(--text-main)]">{faq.question}</h3>
                <p className="mt-2 text-[0.95rem] leading-7 text-[var(--text-muted)]">{faq.answer}</p>
              </article>
            ))}
          </div>
        </section>

        {["ai-agents","business-automation"].includes(page.slug) && <DemoTeaser locale={locale}/>}
        <section className="service-final-cta mt-12 rounded-[1.8rem] border border-[var(--line-soft)] bg-[var(--surface-main)] px-6 py-10 text-center shadow-[0_26px_58px_-42px_rgba(14,19,28,0.85)] sm:px-8">
          <h2 className="mx-auto max-w-3xl text-[clamp(1.6rem,7vw,2rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[var(--text-main)] [overflow-wrap:anywhere] [hyphens:auto] sm:text-[2.6rem]">
            {content.cta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-[1rem] leading-8 text-[var(--text-muted)] sm:text-[1.08rem]">
            {content.cta.text}
          </p>
          <div className="service-ctas mt-7 flex flex-wrap justify-center gap-3">
            <ServiceAssistantButton
              fallbackHref={contactHref}
              locale={locale}
              serviceSlug={page.slug}
              serviceTitle={heroTitle}
              sourcePage={`/services/${page.slug}`}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-white shadow-[0_18px_36px_-22px_rgba(33,54,89,0.82)]"
            >
              {content.cta.primaryLabel}
            </ServiceAssistantButton>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-main)] px-6 text-sm font-semibold text-[var(--text-main)]"
            >
              {content.cta.secondaryLabel}
            </a>
            <a
              href={mailHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-main)] px-6 text-sm font-semibold text-[var(--text-main)]"
            >
              {content.cta.emailLabel}
            </a>
          </div>
        </section>
        <div className="mt-5 mb-12 flex justify-center text-[0.8rem] text-[var(--text-muted)]"><AnalyticsSettingsLink locale={locale}/></div>
      </div>
      <QuickHelpWidget copy={homeCopy.quickHelp} contact={homeCopy.contact} locale={locale} />
    </main>
  );
}

function InfoPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-main)] p-5 shadow-[0_18px_40px_-35px_rgba(14,19,28,0.7)]">
      <h2 className="text-[1.25rem] font-semibold tracking-[-0.015em] text-[var(--text-main)]">{title}</h2>
      <ul className="mt-4 space-y-3 text-[0.94rem] leading-7 text-[var(--text-muted)]">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span className="mt-3 h-1.5 w-1.5 flex-none rounded-full bg-[var(--accent)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LanguageSwitcher({
  pageSlug,
  locale,
  ariaLabel,
  compact = false,
}: {
  pageSlug: string;
  locale: ServiceLocale;
  ariaLabel: string;
  compact?: boolean;
}) {
  const locales: ServiceLocale[] = ["en", "ua", "ru"];

  return (
    <div className="inline-flex items-center rounded-md border border-white/20 bg-black/35 p-0.5 backdrop-blur" aria-label={ariaLabel} role="group">
      {locales.map((nextLocale) => (
        <Link
          key={nextLocale}
          href={localePath(`/services/${pageSlug}`,nextLocale)}
          hrefLang={languageCode(nextLocale)}
          aria-current={locale === nextLocale ? "page" : undefined}
          className={`inline-flex min-h-7.5 min-w-9 items-center justify-center rounded-sm px-2 text-[0.67rem] font-semibold uppercase tracking-[0.12em] transition ${
            locale === nextLocale ? "bg-[var(--accent)] text-[#211e18]" : "text-white/72 hover:bg-white/10 hover:text-white"
          } ${compact ? "min-w-8 px-1.5" : ""}`}
        >
          {nextLocale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
