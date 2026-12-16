"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HomeTranslations, Locale } from "./translations";
import "./portfolio.css";

type WorkItem = HomeTranslations["work"]["items"][number];
type ProjectId = "systemdoors" | "qwave" | "rospro" | "cdh" | "lifehelper" | "dreamy" | "automation";
type Filter = "all" | "website" | "app" | "intake";
const ui = {
  en: { intro: "Explore the websites, apps and automation we have built — with real product screens.", all: "All projects", website: "Websites", app: "Mobile apps", intake: "Automation", details: "View case", live: "Visit website", appLink: "View app", close: "Close", task: "The brief", delivery: "What we built", desktop: "Desktop", mobile: "Mobile", demo: "Try the live assistant", screen: "Live interface", projects: "projects" },
  ua: { intro: "Перегляньте наші сайти, застосунки й автоматизації — на реальних екранах готових продуктів.", all: "Усі проєкти", website: "Сайти", app: "Застосунки", intake: "Автоматизація", details: "Переглянути кейс", live: "На сайт", appLink: "До застосунку", close: "Закрити", task: "Завдання", delivery: "Що реалізували", desktop: "Комп’ютер", mobile: "Телефон", demo: "Спробувати помічника", screen: "Реальний інтерфейс", projects: "проєктів" },
  ru: { intro: "Посмотрите наши сайты, приложения и автоматизации — на реальных экранах готовых продуктов.", all: "Все проекты", website: "Сайты", app: "Приложения", intake: "Автоматизация", details: "Посмотреть кейс", live: "На сайт", appLink: "К приложению", close: "Закрыть", task: "Задача", delivery: "Что реализовали", desktop: "Компьютер", mobile: "Телефон", demo: "Попробовать помощника", screen: "Реальный интерфейс", projects: "проектов" },
};
const details: Record<Locale, Record<ProjectId, [string, string]>> = {
  en: {
    systemdoors: ["Make a broad technical door hardware and hospitality range easy to explore across markets.", "Multilingual catalogue, product and application pages, technical resources, and enquiry paths for professional buyers."],
    qwave: ["Present integrated access solutions and hotel hardware to hospitality project teams.", "A structured multilingual website, searchable product catalogue, downloadable resources and an AI-assisted enquiry path."],
    rospro: ["Show the quality of bespoke furniture and help potential clients discuss their interiors.", "A visual studio website with real project photography, visualisations, process details and consultation routes."],
    cdh: ["Create a commercial hardware sales presence for Alberta, Manitoba and Saskatchewan.", "English and French product catalogue, application navigation, technical materials, project guide and AI sales assistant."],
    lifehelper: ["Help newcomers find practical support and communicate with confidence in a new country.", "A multilingual mobile experience with an AI assistant, document tools, AI English practice, a relocation planner and local-help navigation."],
    dreamy: ["Create an engaging, calm bedtime reading experience for families.", "An illustrated story library, personalised story creation, multilingual narration and an interactive reading experience."],
    automation: ["Convert initial service enquiries into a structured brief before a discovery conversation.", "A guided five-step questionnaire, summary of the selected requirements and consent-based enquiry handoff. Try the real interface without submitting a lead."],
  },
  ua: {
    systemdoors: ["Зробити широкий асортимент технічної дверної фурнітури та готельного обладнання зручним для різних ринків.", "Багатомовний каталог, сторінки продукції та застосувань, технічні матеріали й шляхи звернення для професійних покупців."],
    qwave: ["Представити інтегровані системи доступу й готельне обладнання командам, що реалізують готельні проєкти.", "Структурований багатомовний сайт, каталог з пошуком, матеріали для завантаження та AI-помічник для звернень."],
    rospro: ["Показати якість меблів на замовлення та допомогти клієнтам обговорити їхній інтер’єр.", "Візуальний сайт студії з фотографіями реальних робіт, візуалізаціями, описом процесу та записом на консультацію."],
    cdh: ["Створити онлайн-присутність для продажів комерційної фурнітури в Альберті, Манітобі та Саскачевані.", "Каталог англійською і французькою, навігація за застосуваннями, технічні матеріали, гід проєктів і AI-помічник із продажів."],
    lifehelper: ["Допомогти новоприбулим знаходити практичну підтримку й впевнено спілкуватися в новій країні.", "Багатомовний застосунок з AI-помічником, інструментами для документів, англійською з AI, планом переїзду та пошуком місцевої допомоги."],
    dreamy: ["Створити цікаве й заспокійливе читання казок на ніч для сімей.", "Ілюстрована бібліотека казок, персоналізоване створення історій, багатомовне озвучення та інтерактивне читання."],
    automation: ["Перетворити первинне звернення щодо послуг на структурований бриф до першої розмови.", "Анкета з п’яти кроків, підсумок вимог та передача звернення за згодою. Можна спробувати реальний інтерфейс, не надсилаючи заявку."],
  },
  ru: {
    systemdoors: ["Упростить поиск технической дверной фурнитуры и гостиничного оборудования на разных рынках.", "Многоязычный каталог, страницы продукции и применений, технические материалы и формы обращений для профессиональных покупателей."],
    qwave: ["Представить интегрированные системы доступа и гостиничное оборудование проектным командам.", "Структурированный многоязычный сайт, каталог с поиском, материалы для скачивания и AI-помощник для обращений."],
    rospro: ["Показать качество мебели на заказ и помочь потенциальным клиентам обсудить интерьер.", "Визуальный сайт студии с фото реальных работ, визуализациями, описанием процесса и записью на консультацию."],
    cdh: ["Создать онлайн-присутствие для продаж коммерческой фурнитуры в Альберте, Манитобе и Саскачеване.", "Англо-французский каталог, навигация по применениям, технические материалы, руководство по проектам и AI-помощник по продажам."],
    lifehelper: ["Помочь новоприбывшим находить практическую поддержку и уверенно общаться в новой стране.", "Многоязычное приложение с AI-помощником, инструментами для документов, английским с AI, планом переезда и поиском местной помощи."],
    dreamy: ["Создать увлекательное и спокойное чтение сказок на ночь для семей.", "Иллюстрированная библиотека сказок, персонализированное создание историй, многоязычное озвучивание и интерактивное чтение."],
    automation: ["Превратить первичное обращение по услугам в структурированный бриф до первой встречи.", "Анкета из пяти шагов, краткое описание требований и передача обращения с согласия. Реальный интерфейс можно попробовать без отправки заявки."],
  },
};
function projectCount(locale: Locale, count: number) {
  const word = locale === "en" ? (count === 1 ? "project" : "projects") :
    locale === "ua" ? (count === 1 ? "проєкт" : count < 5 ? "проєкти" : "проєктів") :
    (count === 1 ? "проект" : count < 5 ? "проекта" : "проектов");
  return count + " " + word;
}
function getId(work: WorkItem): ProjectId {
  return work.kind === "intake" ? "automation" : work.id;
}
function getKind(work: WorkItem): Exclude<Filter, "all"> {
  return work.kind ?? "website";
}
function Arrow({ direction = "external" }: { direction?: "external" | "left" | "right" }) {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {direction === "external" ? <path d="M6 18 18 6M7 6h11v11" /> : direction === "left" ? <path d="M19 12H5m7-7-7 7 7 7" /> : <path d="M5 12h14m-7-7 7 7-7 7" />}
  </svg>;
}
function Gallery({ work, labels }: { work: WorkItem; labels: typeof ui.en }) {
  if (work.kind === "app") return <div className="portfolio-phones">
    {work.screens.map(screen => <div className="portfolio-phone" key={screen.file}>
      <Image src={`/images/work/${screen.file}.webp`} alt={screen.label} fill sizes="(max-width: 639px) 28vw, 160px" />
    </div>)}
  </div>;
  if (work.kind === "intake") return <div className="portfolio-intake-preview">
    <div className="portfolio-intake-screen"><Image src="/images/work/intake-real.webp" alt={labels.screen} fill sizes="(max-width: 639px) 52vw, 270px" /></div>
    <div className="portfolio-brief">
      <p>{work.sample}</p>
      <dl>{work.fields.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  </div>;
  return <div className="portfolio-web-shots">
    <div className="portfolio-desktop-shot">
      <Image src={work.image} alt={`${work.title} — ${labels.desktop}`} fill sizes="(max-width: 639px) 80vw, 500px" />
    </div>
    <div className="portfolio-mobile-shot">
      <Image src={work.mobileImage} alt={`${work.title} — ${labels.mobile}`} fill sizes="(max-width: 639px) 24vw, 150px" />
    </div>
  </div>;
}

export function Portfolio({ locale, copy }: { locale: Locale; copy: HomeTranslations["work"] }) {
  const labels = ui[locale];
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<WorkItem | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const visible = copy.items.filter(work => filter === "all" || getKind(work) === filter);
  const filters: Filter[] = ["all","website","app","intake"];

  function updateEdges() {
    const scroller = scrollerRef.current;
    if (scroller) setEdges({ start: scroller.scrollLeft < 4, end: scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 4 });
  }
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(scroller);
    const frame = requestAnimationFrame(updateEdges);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [filter]);

  useEffect(() => {
    let frame = 0;
    function linkedProject() {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("work-") || !copy.items.some(work => `work-${getId(work)}` === id)) return;
      setFilter("all");
      frame = requestAnimationFrame(() => {
        const el = document.getElementById(id);
        el?.scrollIntoView({ behavior: "instant", block: "center", inline: "start" });
        updateEdges();
      });
    }
    linkedProject();
    window.addEventListener("hashchange", linkedProject);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", linkedProject); };
  }, [copy.items]);

  function selectFilter(next: Filter) {
    setFilter(next);
    scrollerRef.current?.scrollTo({ left: 0, behavior: "instant" });
  }
  function scroll(direction: -1 | 1) {
    const el = scrollerRef.current;
    const card = el?.querySelector<HTMLElement>("[data-work-slide]");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: (card.getBoundingClientRect().width + gap) * direction, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  function openCase(work: WorkItem) {
    setSelected(work);
    dialogRef.current?.showModal();
  }
  function openAssistant() {
    dialogRef.current?.close();
    window.dispatchEvent(new CustomEvent("aurevio:open-assistant"));
  }
  return <section id="work" className="portfolio-section" aria-labelledby="portfolio-title">
    <header className="portfolio-header">
      <p className="portfolio-eyebrow">{copy.eyebrow}</p>
      <h2 id="portfolio-title">{copy.title}</h2>
      <p className="portfolio-intro">{labels.intro}</p>
    </header>
    <div className="portfolio-toolbar">
      <div className="portfolio-filters" aria-label={copy.eyebrow}>
        {filters.map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => selectFilter(item)}>
          {labels[item]}
        </button>)}
      </div>
      <div className="portfolio-navigation">
        <span aria-live="polite">{projectCount(locale, visible.length)}</span>
        <button type="button" aria-label={copy.previousSlideAriaLabel} disabled={edges.start} onClick={() => scroll(-1)}><Arrow direction="left"/></button>
        <button type="button" aria-label={copy.nextSlideAriaLabel} disabled={edges.end} onClick={() => scroll(1)}><Arrow direction="right"/></button>
      </div>
    </div>
    <div className="portfolio-scroller" ref={scrollerRef} onScroll={updateEdges}>
      {visible.map(work => <article className="portfolio-card" key={getId(work)} id={`work-${getId(work)}`} data-work-slide>
        <button className="portfolio-gallery-button" type="button" onClick={() => openCase(work)} aria-label={`${labels.details}: ${work.title}`}>
          <Gallery work={work} labels={labels}/>
        </button>
        <div className="portfolio-card-body">
          <p className="portfolio-category">{work.category}</p>
          <h3>{work.kind === "app" && <Image src={work.image} alt="" width={28} height={28} className="portfolio-app-icon"/>}{work.title}</h3>
          <p className="portfolio-result">{work.result}</p>
          <div className="portfolio-card-actions">
            <button type="button" className="portfolio-case-button" onClick={() => openCase(work)}>{labels.details} <Arrow/></button>
            {work.kind === "intake" ? <button type="button" className="portfolio-live-link" onClick={openAssistant}>{labels.demo} <Arrow/></button> :
              <a className="portfolio-live-link" href={work.href} target="_blank" rel="noopener noreferrer">{work.kind === "app" ? labels.appLink : labels.live} <Arrow/></a>}
          </div>
        </div>
      </article>)}
    </div>
    <dialog ref={dialogRef} className="portfolio-dialog" aria-labelledby="portfolio-case-title" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
      <div className="portfolio-dialog-content">
        <div className="portfolio-dialog-top"><span>{selected?.category}</span><button type="button" onClick={() => dialogRef.current?.close()} aria-label={labels.close}>{labels.close} <span aria-hidden="true">×</span></button></div>
        {selected && <>
          <h2 id="portfolio-case-title">{selected.title}</h2>
          <div className="portfolio-dialog-details">
            <div><h3>{labels.task}</h3><p>{details[locale][getId(selected)][0]}</p></div>
            <div><h3>{labels.delivery}</h3><p>{details[locale][getId(selected)][1]}</p></div>
          </div>
          <div className="portfolio-real-screens">
            {selected.kind === "app" ? selected.screens.map(screen => <figure className="portfolio-full-phone" key={screen.file}><Image src={`/images/work/${screen.file}.webp`} alt={screen.label} width={390} height={844} sizes="(max-width: 639px) 70vw, 230px" /><figcaption>{screen.label}</figcaption></figure>) :
              selected.kind === "intake" ? <figure className="portfolio-full-intake"><Image src="/images/work/intake-real.webp" alt={labels.screen} width={732} height={948} sizes="(max-width: 639px) 80vw, 420px"/><figcaption>{labels.screen}</figcaption></figure> :
              <><figure className="portfolio-full-desktop"><Image src={selected.image} alt={`${selected.title} — ${labels.desktop}`} width={1440} height={900} sizes="(max-width: 639px) 90vw, 750px"/><figcaption>{labels.desktop}</figcaption></figure><figure className="portfolio-full-phone"><Image src={selected.mobileImage} alt={`${selected.title} — ${labels.mobile}`} width={390} height={844} sizes="(max-width: 639px) 65vw, 240px"/><figcaption>{labels.mobile}</figcaption></figure></>}
          </div>
          {selected.kind === "intake" ? <button className="portfolio-case-button" onClick={openAssistant} type="button">{labels.demo} <Arrow/></button> :
            <a className="portfolio-case-button" href={selected.href} target="_blank" rel="noopener noreferrer">{selected.kind === "app" ? labels.appLink : labels.live} <Arrow/></a>}
        </>}
      </div>
    </dialog>
  </section>;
}

