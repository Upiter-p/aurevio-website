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
  const group = {en:["All AI solutions","All web services","All marketing services","All software solutions"],ua:["Усі AI-рішення","Усі вебпослуги","Усі маркетингові послуги","Усі програмні рішення"],ru:["Все AI-решения","Все веб-услуги","Все маркетинговые услуги","Все программные решения"]}[locale];
  return [
    { label:t[0], href:service("ai-agents"), children:[{label:group[0],href:home("solutions-automation")},{ label:t[1], href:service("ai-agents") },{ label:t[2], href:service("business-automation") },{label:({en:"Demo centre",ua:"Демо-центр",ru:"Демо-центр"})[locale],href:local("/demos")}] },
    { label:t[3], href:service("website-design"), children:[{label:group[1],href:home("solutions-web")},{ label:t[4], href:service("website-design") },{ label:t[5], href:service("lead-generation-websites") }] },
    { label:t[6], href:service("seo-landing-pages"), children:[{label:group[2],href:home("solutions-marketing")},{label:({en:"SEO Systems",ua:"SEO-системи",ru:"SEO-системы"})[locale],href:service("seo-landing-pages")},{label:({en:"Website Analytics & Conversion",ua:"Аналітика сайтів та конверсій",ru:"Аналитика сайтов и конверсий"})[locale],href:service("website-analytics-conversion")}] },
    { label:t[7], href:service("mobile-apps"), children:[{label:group[3],href:home("solutions-software")},{ label:t[8], href:service("mobile-apps") },{ label:t[9], href:service("qr-menu-restaurant-payments") }] },
    { label:t[10], href:home("work") }, { label:t[11], href:home("pricing") },
  ];
}
