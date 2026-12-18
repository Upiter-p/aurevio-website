import {AnalyticsSettingsLink} from "@/components/analytics-consent";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { DocumentLanguage } from "@/components/document-language";
import { DesktopNavigation } from "@/components/home/desktop-navigation";
import { MobileNavigation } from "@/components/home/mobile-navigation";
import { getHomeTranslations } from "@/components/home/translations";
import "@/components/home/hero.css";
import { demoCopy } from "@/components/demos/copy";
import { DemoStudio } from "@/components/demos/demo-studio";
import { studioCopy } from "@/components/demos/studio-copy";
import { liveDemoCopy } from "@/components/demos/live-copy";
import { getDemoLiveConfig } from "@/lib/demo-agent";
import { localePath, siteLocales, seoAlternates, socialLocale, languageCode, privacyLinkText, type SiteLocale } from "@/lib/seo";
import "@/components/demos/demo.css";

type Request = { searchParams: Promise<{lang?: string | string[]}> };
async function getLocale({ searchParams }: Request): Promise<SiteLocale> {
  const {lang} = await searchParams;
  return lang === "ua" || lang === "ru" ? lang : "en";
}
export async function generateMetadata(request: Request): Promise<Metadata> {
  const locale = await getLocale(request);
  const t = demoCopy[locale];
  const description=studioCopy[locale].intro;
  return {
    title: t.title, description,
    alternates: seoAlternates("/demos", locale),
    openGraph: { type: "website", title:t.title, description, url: localePath("/demos",locale), siteName:"AurevioPro", ...socialLocale(locale), images:["/opengraph-image"] },
    twitter: {card:"summary_large_image",title:t.title,description,images:["/twitter-image"]},
  };
}
export default async function DemoPage(request: Request) {
  const locale = await getLocale(request);
  const t = demoCopy[locale];
  const live = liveDemoCopy[locale];
  const canonical = new URL(localePath("/demos",locale),"https://aurevio.pro").href;
  const data = {"@context":"https://schema.org","@graph":[{"@type":"WebPage","@id":canonical+"#page",url:canonical,name:t.title,description:studioCopy[locale].intro,inLanguage:languageCode(locale),isPartOf:{"@id":"https://aurevio.pro/#website"}},{"@type":"BreadcrumbList","@id":canonical+"#breadcrumbs",itemListElement:[{"@type":"ListItem",position:1,name:t.home,item:new URL(localePath("/",locale),"https://aurevio.pro").href},{"@type":"ListItem",position:2,name:t.title,item:canonical}] }]};
  const contact = getHomeTranslations(locale).copy.contact;
  const config = getDemoLiveConfig();
  return <main lang={languageCode(locale)} className="demo-page">
    <DocumentLanguage locale={locale} />
    <div className="demo-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>
      <header className="demo-header">
        <Link href={localePath("/",locale)} aria-label={t.home}><BrandLogo /></Link>
        <div className="hidden xl:block"><DesktopNavigation locale={locale} inner /></div>
        <nav className="demo-nav hidden xl:flex" aria-label="Language">
          {siteLocales.map(l => <Link key={l} href={localePath("/demos",l)} hrefLang={languageCode(l)} aria-current={l === locale ? "page" : undefined}>{({en:"EN",ua:"UA",ru:"RU"})[l]}</Link>)}
        </nav>
        <MobileNavigation nav={getHomeTranslations(locale).copy.nav} locale={locale} pagePath="/demos" />
      </header>
      <h1>{t.title}</h1>
      <p className="demo-intro">{studioCopy[locale].intro}</p>
      <DemoStudio key={locale} locale={locale} liveEnabled={Boolean(config?.customQuestions)} previewTest={Boolean(config?.previewTest)} advancedEnabled={Boolean(config?.customQuestions&&config.advancedModes)} voiceEnabled={Boolean(config?.advancedModes&&config.voiceEnabled)}/>
      <section className="demo-about" aria-labelledby="demo-about-title">
        <h2 id="demo-about-title">{live.aboutTitle}</h2><p>{live.aboutIntro}</p>
        <div className="demo-about-grid">{live.cards.map(([title,body])=><article className="demo-panel" key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
        <Link href={localePath("/services/business-automation",locale)}>{live.automation}</Link>
      </section>
      <section className="demo-about demo-faq" aria-labelledby="demo-faq-title">
        <h2 id="demo-faq-title">{live.faqTitle}</h2>
        {live.faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
      <div className="demo-links">
        <Link href={localePath("/",locale)}>{t.home}</Link>
        <Link href={localePath("/services/ai-agents",locale)}>{t.ai}</Link>
        <Link className="demo-primary" href={localePath("/",locale)+"#contact"}>{t.contact}</Link>
        <a href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a href={`mailto:${contact.email}`}>Email</a>
        <Link href={localePath("/privacy",locale)}>{privacyLinkText[locale]}</Link><AnalyticsSettingsLink locale={locale}/>
      </div>
    </div>
  </main>;
}
