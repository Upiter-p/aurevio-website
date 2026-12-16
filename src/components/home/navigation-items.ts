import type { Locale } from "./translations";

type NavEntry = { label: string; href: string; children?: { label: string; href: string }[] };
export function navigationItems(locale: Locale, inner = false): NavEntry[] {
  const local = (path: string) => locale === "en" ? path : path + "?lang=" + locale;
  const home = (anchor: string) => (inner ? local("/") : "") + "#" + anchor;
  const service = (slug: string) => local("/services/" + slug);
  const t = {
    en: ["AI & Automation", "AI Agents", "Business Automation", "Web & Digital", "Business Websites", "Landing Pages", "SEO & Marketing", "Software", "Mobile Apps", "QR Menus & Payments", "Our Work", "Pricing"],
    ua: ["AI та автоматизація", "AI-агенти", "Автоматизація бізнесу", "Сайти та digital", "Бізнес-сайти", "Лендінги", "SEO та маркетинг", "Програмні рішення", "Мобільні застосунки", "QR-меню та оплата", "Наші роботи", "Ціни"],
    ru: ["AI и автоматизация", "AI-агенты", "Автоматизация бизнеса", "Сайты и digital", "Бизнес-сайты", "Лендинги", "SEO и маркетинг", "Программные решения", "Мобильные приложения", "QR-меню и оплата", "Наши работы", "Цены"]
  }[locale];
  return [
    { label:t[0], href:service("ai-agents"), children:[{ label:t[1], href:service("ai-agents") },{ label:t[2], href:service("business-automation") }] },
    { label:t[3], href:service("website-design"), children:[{ label:t[4], href:service("website-design") },{ label:t[5], href:service("lead-generation-websites") }] },
    { label:t[6], href:service("seo-landing-pages") },
    { label:t[7], href:service("mobile-apps"), children:[{ label:t[8], href:service("mobile-apps") },{ label:t[9], href:service("qr-menu-restaurant-payments") }] },
    { label:t[10], href:home("work") }, { label:t[11], href:home("pricing") },
  ];
}
