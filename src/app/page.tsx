import type { Metadata } from "next";
import { getHomeTranslations } from "@/components/home/translations";
import { HomePage } from "@/components/home/homepage";
import { seoAlternates, localePath, socialLocale } from "@/lib/seo";
import { socials } from "@/components/home/social-links";
import { DocumentLanguage } from "@/components/document-language";

const siteUrl = "https://aurevio.pro";
const pageTitle = "Lead-Generation Websites, AI Agents & SEO Pages for Small Businesses";
const pageDescription =
  "London-based AurevioPro helps small and local businesses turn their websites into clearer lead-generation systems with SEO landing pages, AI agents, WhatsApp lead capture, and automation.";
const socialImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "AurevioPro - AI agents, lead-generation websites and automation for growing businesses",
};
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "AurevioPro",
      url: siteUrl,
      email: "aureviodig@gmail.com",
      logo: { "@type": "ImageObject", url: siteUrl + "/images/home/aureviopro-gold.webp" },
      sameAs: socials.map(s => s.url),
      contactPoint: { "@type":"ContactPoint", contactType:"sales", email:"aureviodig@gmail.com", url:"https://wa.me/447388772715", availableLanguage:["English","Ukrainian","Russian"] },
      description:
        "AurevioPro builds lead-generation websites, SEO landing pages, AI agents, WhatsApp lead capture flows, and business automation systems for small and local businesses.",
      areaServed: ["London", "United Kingdom", "Europe", "United States", "Canada"],
      serviceType: [
        "Lead-generation website design",
        "AI agents for businesses",
        "SEO landing pages",
        "WhatsApp lead capture",
        "Business automation",
        "Local business digital growth",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "AurevioPro",
      url: siteUrl,
      publisher: {
        "@id": `${siteUrl}/#organization`,
      },
      inLanguage: "en",
    },
  ],
};

type HomeRequest = { searchParams: Promise<{ lang?: string | string[] }> };

async function getPageLocale({ searchParams }: HomeRequest) {
  const { lang } = await searchParams;
  return getHomeTranslations(Array.isArray(lang) ? lang[0] : lang);
}

export async function generateMetadata(request: HomeRequest): Promise<Metadata> {
  const { locale, copy } = await getPageLocale(request);
  const title = {
    en: pageTitle,
    ua: "Сайти для залучення клієнтів, SEO-лендинги та ШІ-агенти для бізнесу",
    ru: "Сайты для привлечения клиентов, SEO-лендинги и ИИ-агенты для бизнеса",
  }[locale];
  const description = locale === "en" ? pageDescription : copy.hero.summary;
  return {
    title,
    description,
    alternates: seoAlternates("/", locale),
    openGraph: {
      type: "website",
      url: localePath("/", locale),
      ...socialLocale(locale),
      siteName: "AurevioPro",
      title,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/twitter-image"],
    },
  };
}

export default async function Page(request: HomeRequest) {
  const { locale } = await getPageLocale(request);
  const language = locale === "ua" ? "uk" : locale;
  const pageMetadata = await generateMetadata(request);
  const schema = {
    ...structuredData,
    "@graph": [...structuredData["@graph"].map(node =>
      node["@type"] === "WebSite" ? { ...node, inLanguage: ["en","uk","ru"] } : node
    ), { "@type":"WebPage", "@id":new URL(localePath("/",locale),siteUrl).href+"#page", url:new URL(localePath("/",locale),siteUrl).href, name:pageMetadata.title, description:pageMetadata.description, inLanguage:language, isPartOf:{"@id":siteUrl+"/#website"}, about:{"@id":siteUrl+"/#organization"} }],
  };
  return (
    <div lang={language}>
      <DocumentLanguage locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <HomePage />
    </div>
  );
}
