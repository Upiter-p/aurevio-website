import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { DesktopNavigation } from "@/components/home/desktop-navigation";
import { MobileNavigation } from "@/components/home/mobile-navigation";
import { getHomeTranslations } from "@/components/home/translations";
import "@/components/home/hero.css";
import { demoCopy } from "@/components/demos/copy";
import { WorkflowDemo } from "@/components/demos/workflow-demo";
import { localePath, siteLocales, seoAlternates, socialLocale, languageCode, type SiteLocale } from "@/lib/seo";
import "@/components/demos/demo.css";

type Request = { searchParams: Promise<{lang?: string | string[]}> };
async function getLocale({ searchParams }: Request): Promise<SiteLocale> {
  const {lang} = await searchParams;
  return lang === "ua" || lang === "ru" ? lang : "en";
}
export async function generateMetadata(request: Request): Promise<Metadata> {
  const locale = await getLocale(request);
  const t = demoCopy[locale];
  return {
    title: t.title, description: t.intro,
    alternates: seoAlternates("/demos", locale),
    openGraph: { type: "website", title:t.title, description:t.intro, url: localePath("/demos",locale), siteName:"AurevioPro", ...socialLocale(locale), images:["/opengraph-image"] },
    twitter: {card:"summary_large_image",title:t.title,description:t.intro,images:["/twitter-image"]},
  };
}
export default async function DemoPage(request: Request) {
  const locale = await getLocale(request);
  const t = demoCopy[locale];
  return <main lang={languageCode(locale)} className="demo-page">
    <div className="demo-shell">
      <header className="demo-header">
        <Link href={localePath("/",locale)} aria-label={t.home}><BrandLogo /></Link>
        <div className="hidden xl:block"><DesktopNavigation locale={locale} inner /></div>
        <nav className="demo-nav hidden xl:flex" aria-label="Language">
          {siteLocales.map(l => <Link key={l} href={localePath("/demos",l)} hrefLang={languageCode(l)} aria-current={l === locale ? "page" : undefined}>{({en:"EN",ua:"UA",ru:"RU"})[l]}</Link>)}
        </nav>
        <MobileNavigation nav={getHomeTranslations(locale).copy.nav} locale={locale} pagePath="/demos" />
      </header>
      <h1>{t.title}</h1>
      <p className="demo-intro">{t.intro}</p>
      <WorkflowDemo key={locale} locale={locale}/>
      <div className="demo-links">
        <Link href={localePath("/",locale)}>{t.home}</Link>
        <Link href={localePath("/services/ai-agents",locale)}>{t.ai}</Link>
        <Link className="demo-primary" href={localePath("/",locale)+"#contact"}>{t.contact}</Link>
      </div>
    </div>
  </main>;
}
