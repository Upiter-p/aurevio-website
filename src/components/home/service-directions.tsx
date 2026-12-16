"use client";

import Image from "next/image";
import Link from "next/link";
import { ServiceAssistantButton } from "@/components/services/service-assistant-button";
import { offersFor, type Category } from "./pricing-catalog";
import type { HomeTranslations, Locale } from "./translations";
import "./service-directions.css";

type Direction = { id: string; category: Category; image: string; pages: number[]; offers: number[] };
const directions: Direction[] = [
  {id:"automation", category:"automation", image:"hero-ai-agents.png", pages:[3,4], offers:[0]},
  {id:"web", category:"web", image:"hero-website-design.png", pages:[0,1], offers:[]},
  {id:"marketing", category:"marketing", image:"hero-seo-landing-pages.png", pages:[2], offers:[0,1,2,3]},
  {id:"software", category:"products", image:"hero-mobile-apps.png", pages:[5,6], offers:[1,2]},
];
const pagePaths = ["website-design","lead-generation-websites","seo-landing-pages","ai-agents","business-automation","mobile-apps","qr-menu-restaurant-payments"];
const content = {
  en: {
    heading:"Intelligent solutions. Real business needs.",
    title:["AI & Business Automation","Web & Digital Design","AI Marketing & Business Growth","Software & Product Development"],
    description:[
      "Connect intelligent agents, workflows and business systems to reduce repetitive work and improve customer service.",
      "Distinctive digital experiences designed around your brand, customers and commercial goals.",
      "Reach the right audience, build visibility and turn marketing into measurable business opportunities.",
      "Build tailored digital products, mobile experiences and software around practical business problems."
    ],
    more:[
      ["AI voice receptionists","CRM, WhatsApp & email automation","Document & invoice automation","AI consulting & knowledge bases"],
      ["E-commerce & digital catalogues","UX/UI & digital platforms"],
      ["AI content production & video","AI content factory"],
      ["Custom software & SaaS development","AI product development"]
    ],
    custom:"Tailored solutions — discuss your needs", packages:"View existing packages", discuss:"Discuss your project",
  },
  ua: {
    heading:"Інтелектуальні рішення для реального бізнесу.",
    title:["AI та автоматизація бізнесу","Сайти та цифровий дизайн","AI-маркетинг та розвиток бізнесу","Програмне забезпечення та цифрові продукти"],
    description:[
      "Поєднуємо AI-агентів, робочі процеси та бізнес-системи, щоб зменшити рутинну роботу й покращити сервіс.",
      "Створюємо виразні цифрові продукти навколо вашого бренду, клієнтів та комерційних цілей.",
      "Допомагаємо охопити цільову аудиторію, посилити видимість і перетворити маркетинг на бізнес-можливості.",
      "Розробляємо цифрові продукти, мобільні рішення та програмне забезпечення для практичних бізнес-завдань."
    ],
    more:[
      ["AI-голосові адміністратори","Автоматизація CRM, WhatsApp та email","Автоматизація документів і рахунків","AI-консалтинг та бази знань"],
      ["Інтернет-магазини та цифрові каталоги","UX/UI та цифрові платформи"],
      ["AI-контент та відеовиробництво","AI-фабрика контенту"],
      ["Індивідуальне ПЗ та SaaS-платформи","Розробка AI-продуктів"]
    ],
    custom:"Індивідуальні рішення — за запитом", packages:"Переглянути наявні пакети", discuss:"Обговорити проєкт",
  },
  ru: {
    heading:"Интеллектуальные решения для реального бизнеса.",
    title:["AI и автоматизация бизнеса","Сайты и цифровой дизайн","AI-маркетинг и развитие бизнеса","Программное обеспечение и цифровые продукты"],
    description:[
      "Объединяем AI-агентов, рабочие процессы и бизнес-системы, чтобы сократить рутинную работу и улучшить сервис.",
      "Создаём выразительные цифровые продукты вокруг вашего бренда, клиентов и коммерческих целей.",
      "Помогаем охватить целевую аудиторию, повысить видимость и превратить маркетинг в бизнес-возможности.",
      "Разрабатываем цифровые продукты, мобильные решения и программное обеспечение для практических бизнес-задач."
    ],
    more:[
      ["AI-голосовые администраторы","Автоматизация CRM, WhatsApp и email","Автоматизация документов и счетов","AI-консалтинг и базы знаний"],
      ["Интернет-магазины и цифровые каталоги","UX/UI и цифровые платформы"],
      ["AI-контент и видеопроизводство","AI-фабрика контента"],
      ["Индивидуальное ПО и SaaS-платформы","Разработка AI-продуктов"]
    ],
    custom:"Индивидуальные решения — по запросу", packages:"Посмотреть имеющиеся пакеты", discuss:"Обсудить проект",
  },
};
function choosePricing(category: Category) {
  window.dispatchEvent(new CustomEvent("aurevio:select-pricing", {detail:category}));
}
function Arrow() {return <span className="direction-arrow" aria-hidden="true" />;}

export function ServiceDirections({locale,copy}:{locale:Locale;copy:HomeTranslations}) {
  const text=content[locale];
  const hrefFor=(idx:number)=>"/services/"+pagePaths[idx]+(locale==="en"?"":"?lang="+locale);
  return <section id="services" className="service-directions" aria-labelledby="directions-heading">
    {/* Same sRGB color matrix as the photograph() shader in hero-motion.tsx:
        75% warm luminance (.28R + .59G + .13B), 25% original color.
        Exposure is adjusted separately in CSS for the smaller cards. */}
    <svg aria-hidden="true" width="0" height="0" style={{position:"absolute",pointerEvents:"none"}}>
      <defs>
        <filter id="direction-hero-grade" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="
            .481 .48675 .10725 0 0
            .21315 .6991375 .0989625 0 0
            .1848 .3894 .3358 0 0
            0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
    <header className="directions-heading">
      <h2 id="directions-heading">{text.heading}</h2>
      <a href="#contact" className="directions-consult">{copy.solutions.cta} <Arrow /></a>
    </header>
    <div className="directions-grid">
      {directions.map((item,index)=>{
        const featured=index===0;
        const offers=offersFor(locale,item.category);
        return <article key={item.id} id={"solutions-"+item.id} className={"direction-card"+(featured?" direction-featured":"")} aria-labelledby={"direction-"+item.id}>
          <div className="direction-media">
            <Image src={"/images/services/"+item.image} alt="" fill sizes={featured?"(min-width: 1000px) 480px, 100vw":"(min-width: 1000px) 380px, (min-width: 700px) 50vw, 100vw"} className="direction-image"/>
            <div className="direction-media-tint"/>
            <h3 id={"direction-"+item.id}>{text.title[index]}</h3>
          </div>
          <div className="direction-content">
            <p className="direction-description">{text.description[index]}</p>
            <ul className="direction-list">
              {item.pages.map(idx=><li key={idx}><Link href={hrefFor(idx)} data-service-card><span>{copy.solutions.items[idx].title}</span><Arrow/></Link></li>)}
              {item.offers.map(idx=><li key={"offer-"+idx}><a href="#pricing" onClick={()=>choosePricing(item.category)}><span>{offers[idx].name}</span><Arrow/></a></li>)}
            </ul>
            <div className="direction-custom">
              <p>{text.custom}</p>
              <ul className="direction-custom-list">
                {text.more[index].map(label=><li key={label}><ServiceAssistantButton className="direction-custom-link" fallbackHref="#contact" locale={locale} serviceTitle={label} sourcePage="/#services">{label}<Arrow/></ServiceAssistantButton></li>)}
              </ul>
            </div>
            <a href="#pricing" onClick={()=>choosePricing(item.category)} className="direction-package">{text.packages}<Arrow/></a>
          </div>
        </article>;
      })}
    </div>
  </section>
}
