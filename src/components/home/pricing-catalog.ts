import { homeTranslations, type Locale } from "./translations";

export const categories = ["web", "marketing", "automation", "products"] as const;
export type Category = typeof categories[number];
export type Offer = { name: string; price: string; description: string; points: string[] };
export const pricingLabels = {
  en: { title: "Services & pricing", groups: ["Websites", "Marketing", "AI & automation", "Apps & QR menus"], from: "From", monthly: "/month", quote: "Custom quote", close: "Close", discuss: "Discuss this service", includes: "What’s included" },
  ua: { title: "Послуги та ціни", groups: ["Сайти", "Маркетинг", "AI та автоматизація", "Застосунки й QR"], from: "Від", monthly: "/міс.", quote: "За запитом", close: "Закрити", discuss: "Обговорити послугу", includes: "Що входить" },
  ru: { title: "Услуги и цены", groups: ["Сайты", "Маркетинг", "AI и автоматизация", "Приложения и QR"], from: "От", monthly: "/мес.", quote: "По запросу", close: "Закрыть", discuss: "Обсудить услугу", includes: "Что входит" },
};

type ServiceOffer = {
  category: Exclude<Category, "web">;
  usd: number | null;
  monthly: boolean;
  copy: Record<Locale, [name: string, description: string, ...points: string[]]>;
};
const services: ServiceOffer[] = [
  {
    category: "marketing", usd: 350, monthly: true,
    copy: {
      en: [
        "B2B email outreach",
        "A targeted outreach campaign for one customer segment.",
        "Define the target companies and decision-maker roles.",
        "Research up to 100 relevant business contacts a month and remove duplicates.",
        "Prepare an introduction and one follow-up. Coordinate the approved send and report replies.",
      ],
      ua: [
        "B2B-пошук клієнтів через email",
        "Email-кампанія для одного сегмента потенційних клієнтів.",
        "Визначаємо профіль компаній і посади людей, які ухвалюють рішення.",
        "Шукаємо до 100 релевантних ділових контактів на місяць та прибираємо дублікати.",
        "Готуємо перший лист і одне нагадування, погоджуємо розсилку та звітуємо про відповіді.",
      ],
      ru: [
        "B2B-поиск клиентов по email",
        "Email-кампания для одного сегмента потенциальных клиентов.",
        "Определяем профиль компаний и роли людей, принимающих решения.",
        "Ищем до 100 релевантных деловых контактов в месяц и удаляем дубликаты.",
        "Готовим первое письмо и одно напоминание, согласуем рассылку и отчитываемся об ответах.",
      ],
    },
  },
  {
    category: "marketing", usd: 450, monthly: true,
    copy: {
      en: [
        "Social media management (SMM)",
        "Monthly content for one brand.",
        "Plan a month of topics for up to two social channels.",
        "Prepare eight posts, including copy and static visuals or carousels.",
        "Schedule approved content and report on reach and engagement. Video production is quoted separately.",
      ],
      ua: [
        "Ведення соцмереж (SMM)",
        "Щомісячний контент для одного бренду.",
        "Складаємо план публікацій для двох соцмереж.",
        "Готуємо 8 дописів із текстами, зображеннями або каруселями.",
        "Публікуємо погоджені матеріали та звітуємо про охоплення й взаємодії. Відеовиробництво розраховуємо окремо.",
      ],
      ru: [
        "Ведение соцсетей (SMM)",
        "Ежемесячный контент для одного бренда.",
        "Составляем план публикаций для двух соцсетей.",
        "Готовим 8 постов с текстами, изображениями или каруселями.",
        "Публикуем согласованные материалы и отчитываемся об охвате и взаимодействиях. Производство видео рассчитывается отдельно.",
      ],
    },
  },
  {
    category: "marketing", usd: 400, monthly: true,
    copy: {
      en: [
        "Google Ads or Meta Ads",
        "Management of one campaign on one advertising platform.",
        "Select an audience or keywords and write ad copy.",
        "Configure the campaign and track the agreed conversion event.",
        "Review performance and optimise monthly. The media budget is paid separately to Google or Meta.",
      ],
      ua: [
        "Реклама в Google або Meta",
        "Ведення однієї кампанії на одній рекламній платформі.",
        "Підбираємо аудиторію або ключові слова й пишемо оголошення.",
        "Налаштовуємо кампанію та відстеження цільової дії.",
        "Оптимізуємо кампанію та готуємо щомісячний звіт. Рекламний бюджет сплачується окремо в Google або Meta.",
      ],
      ru: [
        "Реклама в Google или Meta",
        "Ведение одной кампании на одной рекламной платформе.",
        "Подбираем аудиторию или ключевые слова и пишем объявления.",
        "Настраиваем кампанию и отслеживание целевого действия.",
        "Оптимизируем кампанию и готовим ежемесячный отчёт. Рекламный бюджет оплачивается отдельно в Google или Meta.",
      ],
    },
  },
  {
    category: "marketing", usd: 350, monthly: true,
    copy: {
      en: [
        "Local SEO",
        "Search visibility for one location.",
        "Review the site and identify local search terms.",
        "Optimise titles and content for up to three existing pages a month.",
        "Check indexing and report on search impressions and clicks.",
      ],
      ua: [
        "Локальне SEO",
        "Пошукова оптимізація для однієї локації.",
        "Перевіряємо сайт і підбираємо локальні пошукові запити.",
        "Оптимізуємо заголовки й зміст до трьох наявних сторінок на місяць.",
        "Перевіряємо індексацію та звітуємо про покази й переходи з пошуку.",
      ],
      ru: [
        "Локальное SEO",
        "Поисковая оптимизация для одной локации.",
        "Проверяем сайт и подбираем локальные поисковые запросы.",
        "Оптимизируем заголовки и содержание до трёх существующих страниц в месяц.",
        "Проверяем индексацию и отчитываемся о показах и переходах из поиска.",
      ],
    },
  },
  {
    category: "automation", usd: 650, monthly: false,
    copy: {
      en: [
        "AI sales assistant",
        "A website consultant trained on your service information.",
        "Prepare answers from your approved services, prices and FAQs.",
        "Add the chat widget and a handoff to your enquiry form.",
        "Test customer questions before launch. Model usage is billed separately.",
      ],
      ua: [
        "AI-консультант для сайту",
        "Консультант, який відповідає за матеріалами вашого бізнесу.",
        "Готуємо базу відповідей із ваших послуг, цін і частих запитань.",
        "Додаємо чат на сайт із переходом до форми заявки.",
        "Перевіряємо типові запитання клієнтів перед запуском. Використання AI-моделі оплачується окремо.",
      ],
      ru: [
        "AI-консультант для сайта",
        "Консультант, который отвечает по материалам вашего бизнеса.",
        "Готовим базу ответов из ваших услуг, цен и частых вопросов.",
        "Добавляем чат на сайт с переходом к форме заявки.",
        "Проверяем типовые вопросы клиентов перед запуском. Использование AI-модели оплачивается отдельно.",
      ],
    },
  },
  {
    category: "automation", usd: 500, monthly: false,
    copy: {
      en: [
        "Business automation",
        "Automate one recurring workflow.",
        "Map the steps, for example from website enquiry to sales notification.",
        "Connect up to two systems, such as a form and a CRM or spreadsheet.",
        "Test the workflow and hand it over with operating notes. External subscriptions are separate.",
      ],
      ua: [
        "Автоматизація бізнесу",
        "Автоматизуємо один повторюваний процес.",
        "Описуємо кроки, наприклад від заявки на сайті до сповіщення менеджера.",
        "З’єднуємо до двох систем, наприклад форму та CRM або таблицю.",
        "Тестуємо процес і передаємо інструкцію. Підписки на сторонні сервіси оплачуються окремо.",
      ],
      ru: [
        "Автоматизация бизнеса",
        "Автоматизируем один повторяющийся процесс.",
        "Описываем шаги, например от заявки на сайте до уведомления менеджера.",
        "Соединяем до двух систем, например форму и CRM или таблицу.",
        "Тестируем процесс и передаём инструкцию. Подписки на сторонние сервисы оплачиваются отдельно.",
      ],
    },
  },
  {
    category: "products", usd: 300, monthly: false,
    copy: {
      en: [
        "Restaurant QR menu",
        "A mobile menu for one venue in one language.",
        "Organise up to 40 supplied menu items into categories.",
        "Add prices, descriptions and supplied photographs.",
        "Deliver a printable QR code and test the menu on phones. Ordering and payments are quoted separately.",
      ],
      ua: [
        "QR-меню для закладу",
        "Мобільне меню для одного закладу однією мовою.",
        "Розподіляємо до 40 наданих вами позицій за категоріями.",
        "Додаємо ціни, описи та ваші фотографії.",
        "Передаємо QR-код для друку й перевіряємо меню на телефонах. Замовлення та оплату за столиком розраховуємо окремо.",
      ],
      ru: [
        "QR-меню для заведения",
        "Мобильное меню для одного заведения на одном языке.",
        "Распределяем до 40 предоставленных вами позиций по категориям.",
        "Добавляем цены, описания и ваши фотографии.",
        "Передаём QR-код для печати и проверяем меню на телефонах. Заказ и оплату за столиком рассчитываем отдельно.",
      ],
    },
  },
  {
    category: "products", usd: 2500, monthly: false,
    copy: {
      en: [
        "Mobile app prototype",
        "An interactive prototype for one core customer journey.",
        "Define the main user journey and sketch the screens.",
        "Design up to five connected screens for phone users.",
        "Deliver a clickable prototype for feedback. Development and store submission are quoted separately.",
      ],
      ua: [
        "Прототип мобільного застосунку",
        "Інтерактивний прототип для одного основного сценарію.",
        "Описуємо шлях користувача та готуємо схеми екранів.",
        "Розробляємо дизайн до п’яти пов’язаних екранів для телефона.",
        "Передаємо клікабельний прототип для тестування. Розробку застосунку та публікацію в магазинах оцінюємо окремо.",
      ],
      ru: [
        "Прототип мобильного приложения",
        "Интерактивный прототип для одного основного сценария.",
        "Описываем путь пользователя и готовим схемы экранов.",
        "Разрабатываем дизайн до пяти связанных экранов для телефона.",
        "Передаём кликабельный прототип для тестирования. Разработка приложения и публикация в магазинах оцениваются отдельно.",
      ],
    },
  },
  {
    category: "products", usd: null, monthly: false,
    copy: {
      en: [
        "Mobile app development",
        "An iOS or Android app tailored to your project.",
        "Agree the platforms, features and integrations.",
        "Design and build the agreed screens and connect the backend.",
        "Test on devices and prepare the agreed store release.",
      ],
      ua: [
        "Розробка мобільного застосунку",
        "Застосунок для iOS або Android за вашим завданням.",
        "Узгоджуємо платформи, функції та інтеграції.",
        "Проєктуємо екрани, розробляємо застосунок і підключаємо серверну частину.",
        "Тестуємо на пристроях і готуємо погоджений реліз у магазині.",
      ],
      ru: [
        "Разработка мобильного приложения",
        "Приложение для iOS или Android под вашу задачу.",
        "Согласуем платформы, функции и интеграции.",
        "Проектируем экраны, разрабатываем приложение и подключаем серверную часть.",
        "Тестируем на устройствах и готовим согласованный релиз в магазине.",
      ],
    },
  },
  {
    "category": "marketing",
    "usd": null,
    "monthly": false,
    "copy": {
      "en": [
        "AI Website Analytics & Conversion Optimisation",
        "Discover where visitors lose interest, which pages drive enquiries and what to improve next using consent-based behaviour analytics and AI-assisted analysis.",
        "Consent-aware implementation, privacy masking and verification of conversion events.",
        "Analysis of traffic sources, heatmaps, scrolling, click patterns and available session recordings.",
        "Prioritised review of mobile and desktop customer journeys."
      ],
      "ua": [
        "AI-аналітика сайтів та оптимізація конверсій",
        "Дізнайтеся, де відвідувачі втрачають інтерес, які сторінки приносять заявки та що покращити завдяки аналітиці поведінки за згодою й AI-аналізу.",
        "Налаштування аналітики за згодою, маскування приватних даних і перевірка конверсій.",
        "Аналіз джерел трафіку, теплових карт, прокрутки, кліків і доступних записів відвідувань.",
        "Пріоритетний аудит мобільного та комп’ютерного шляху клієнта."
      ],
      "ru": [
        "AI-аналитика сайтов и оптимизация конверсий",
        "Узнайте, где посетители теряют интерес, какие страницы приносят обращения и что улучшить с помощью аналитики поведения по согласию и AI-анализа.",
        "Настройка аналитики по согласию, маскирование частных данных и проверка конверсий.",
        "Анализ источников трафика, тепловых карт, прокрутки, кликов и доступных записей посещений.",
        "Приоритетный аудит мобильного и компьютерного пути клиента."
      ]
    }
  },
];

export function offersFor(locale: Locale, category: Category): Offer[] {
  if (category === "web") return homeTranslations[locale].packages.items;
  const labels = pricingLabels[locale];
  return services.filter(service => service.category === category).map(service => {
    const [name, description, ...points] = service.copy[locale];
    const price = service.usd === null ? labels.quote : `${labels.from} $${service.usd}${service.monthly ? labels.monthly : ""}`;
    return { name, description, points, price };
  });
}
