import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seoAlternates, localePath, socialLocale } from "@/lib/seo";
import { ServicePageView } from "@/components/services/service-page";
import { getServicePage, resolveServiceLocale, servicePageSlugs } from "@/components/services/service-pages";

const socialImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "AurevioPro - AI agents, lead-generation websites and automation for growing businesses",
};

type ServiceRouteParams = {
  slug: string;
};

type ServicePageProps = {
  params: Promise<ServiceRouteParams>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams(): ServiceRouteParams[] {
  return servicePageSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params, searchParams }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);

  if (!page) {
    return {};
  }

  const locale = resolveServiceLocale((await searchParams)?.lang);
  const hero = page.hero.copy[locale];
  const title = locale === "en" ? page.metadataTitle : hero.h1;
  const description = locale === "en" ? page.description : hero.intro;
  const path = `/services/${page.slug}`;

  return {
    title,
    description,
    alternates: seoAlternates(path, locale),
    openGraph: {
      type: "website",
      url: localePath(path, locale),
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

export default async function ServicePage({ params, searchParams }: ServicePageProps) {
  const { slug } = await params;
  const query = searchParams ? await searchParams : {};
  const page = getServicePage(slug);

  if (!page) {
    notFound();
  }

  return <ServicePageView page={page} locale={resolveServiceLocale(query.lang)} />;
}
