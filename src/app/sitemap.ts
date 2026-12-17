import type { MetadataRoute } from "next";
import { servicePageSlugs } from "@/components/services/service-pages";
import { SITE_URL, siteLocales, localePath, languageAlternates } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/demos", "/privacy", ...servicePageSlugs.map(slug => `/services/${slug}`)];
  return paths.flatMap(path => siteLocales.map(locale => ({
    url: new URL(localePath(path, locale), SITE_URL).href,
    alternates: { languages: Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([code, href]) => [code, new URL(href, SITE_URL).href])
    ) },
  })));
}
