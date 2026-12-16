export const LOCALES = ["en", "ua", "ru"] as const;

export type Locale = (typeof LOCALES)[number];
export type QuestionKey = "service" | "region" | "budget" | "timeline" | "contact";

export type QuickHelpQuestion = {
  key: QuestionKey;
  label: string;
  options: string[];
};

export type QuickHelpTranslations = {
  button: string;
  title: string;
  enquiryLabel: string;
  mailSubject: string;
  questions: QuickHelpQuestion[];
  actionGetRecommendation: string;
  actionBookCall: string;
  actionWhatsApp: string;
  actionSubmit: string;
  close: string;
  step: string;
  back: string;
};

export type HomeTranslations = {
  brand: string;
  contact: {
    email: string;
    whatsappNumber: string;
    strategyCallSubject: string;
  };
  nav: {
    services: string;
    work: string;
    pricing: string;
    contact: string;
    bookCall: string;
    menu: string;
    languageSwitcherAriaLabel: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    primaryCta: string;
    secondaryCta: string;
    accent: string;
    summary: string;
    stats: string[];
  };
  solutions: {
    eyebrow: string;
    title: string;
    cta: string;
    cardCta: string;
    items: Array<{
      title: string;
      summary: string;
    }>;
  };
  work: {
    eyebrow: string;
    title: string;
    viewDetails: string;
    imageAltSuffix: string;
    previousSlideAriaLabel: string;
    nextSlideAriaLabel: string;
    items: Array<{
      category: string;
      title: string;
      result: string;
    } & (
      | { kind?: "website"; id: "systemdoors" | "qwave" | "rospro" | "cdh"; image: string; mobileImage: string; href: string }
      | { kind: "app"; id: "lifehelper" | "dreamy"; image: string; href: string; screens: { file: string; label: string }[] }
      | { kind: "intake"; sample: string; fields: [string, string][]; action: string }
    )>;
  };
  smartHelpTeaser: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    assistantLabel: string;
    assistantQuestion: string;
    assistantOptions: string[];
    suggestedPathLabel: string;
    suggestedPathValue: string;
  };
  packages: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{
      name: string;
      price: string;
      description: string;
      points: string[];
      cta: string;
      light?: boolean;
      featured?: boolean;
      premium?: boolean;
    }>;
  };
  finalCta: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
  };
  footer: {
    tagline: string;
    locales: string;
  };
  quickHelp: QuickHelpTranslations;
};

export const homeTranslations: Record<Locale, HomeTranslations> = {
  en: {
    brand: "AurevioPro",
    contact: {
      email: "aureviodig@gmail.com",
      whatsappNumber: "447388772715",
      strategyCallSubject: "AurevioPro Strategy Call",
    },
    nav: {
      services: "Services",
      work: "Work",
      pricing: "Pricing",
      contact: "Contact",
      bookCall: "AI Consultation",
      menu: "Menu",
      languageSwitcherAriaLabel: "Language switcher",
    },
    hero: {
      eyebrow: "AI Automation & Digital Solutions",
      title: "Intelligence",
      accent: "built into your business.",
      summary: "We build websites and SEO landing pages that bring in enquiries, and AI agents that automate everyday work.",
      primaryCta: "Discuss AI solutions",
      secondaryCta: "Explore our work",
      stats: ["Projects delivered", "Years of experience", "Countries served"],
    },
    solutions: {
      eyebrow: "Solutions",
      title: "Modular growth capabilities.",
      cta: "Get Recommendation",
      cardCta: "Learn more",
      items: [
        {
          title: "Business Websites",
          summary: "Premium brand-led websites engineered to convert serious enquiries.",
        },
        {
          title: "Landing Pages",
          summary: "Fast, focused conversion pages for offers, launches, and campaigns.",
        },
        {
          title: "SEO Systems",
          summary: "Structured service and location SEO designed for durable growth.",
        },
        {
          title: "AI Agents",
          summary: "Business AI agents for lead qualification, follow-up, and practical automation.",
        },
        {
          title: "Business Automation",
          summary: "Workflow systems for lead routing, CRM handoff, and cleaner follow-up.",
        },
        {
          title: "Mobile Apps",
          summary:
            "Custom mobile app design and development for stronger products, user flows, and customer engagement.",
        },
        {
          title: "QR Menus & Restaurant Payments",
          summary:
            "QR-based menu systems, digital ordering flows, and seamless payment experiences for restaurants and cafes.",
        },
      ],
    },
    work: {
      eyebrow: "Selected Work",
      title: "Built for real businesses.",
      viewDetails: "View Details",
      imageAltSuffix: "case study preview",
      previousSlideAriaLabel: "Previous work slide",
      nextSlideAriaLabel: "Next work slide",
      items: [
        {
          category: "Website",
          title: "SystemDoorsPro",
          id: "systemdoors",
          image: "/images/work/systemdoors-desktop.webp",
          mobileImage: "/images/work/systemdoors-mobile.webp",
          href: "https://systemdoorspro.com/en",
          result: "A multilingual catalogue for door systems, entrance automation and hospitality equipment.",
        },
        {
          category: "Website",
          title: "QWave Hospitality",
          id: "qwave",
          image: "/images/work/qwave-desktop.webp",
          mobileImage: "/images/work/qwave-mobile.webp",
          href: "https://qwave.com.ua/",
          result: "A hospitality access-control website with a searchable catalogue and project enquiry tools.",
        },
        {
          category: "Website",
          title: "RosPro Interiors",
          id: "rospro",
          image: "/images/work/rospro-desktop.webp",
          mobileImage: "/images/work/rospro-mobile.webp",
          href: "https://rosprointeriors.com/",
          result: "A website showcasing bespoke kitchens, wardrobes and interiors.",
        },
        {
          category: "Website",
          title: "CDH Canada",
          id: "cdh",
          image: "/images/work/cdh-desktop.webp",
          mobileImage: "/images/work/cdh-mobile.webp",
          href: "https://cdhcanada.com/",
          result: "A bilingual commercial door hardware catalogue for the Canadian Prairies, with product guidance and sales enquiries.",
        },
        {
          category: "Mobile App",
          title: "LifeHelper Global",
          kind: "app",
          id: "lifehelper",
          image: "/images/home/lifehelper-global.png",
          screens: [
            { file: "lifehelper-home", label: "Home dashboard" },
            { file: "lifehelper-templates", label: "Letter templates" },
            { file: "lifehelper-translator", label: "Document translation" },
          ],
          href: "https://linktr.ee/lifehelper.uk",
          result:
            "A multilingual mobile app designed to help newcomers navigate daily life, documents, communication, and essential local tasks more confidently.",
        },
        {
          category: "Mobile App",
          title: "DREAMY: Bedtime Stories",
          kind: "app",
          id: "dreamy",
          image: "/images/home/dreamy-icon.jpg",
          screens: [
            { file: "dreamy-create", label: "Create a story" },
            { file: "dreamy-library", label: "Story library" },
            { file: "dreamy-story", label: "Reading and narration" },
          ],
          href: "https://apps.apple.com/gb/app/dreamy-bedtime-stories/id6831253517",
          result: "A children’s mobile app focused on bedtime stories and a calm, engaging reading experience for families.",
        },
        {
          kind: "intake",
          category: "Automation",
          title: "AurevioPro enquiry intake",
          result: "Five short answers become a project brief with the service, budget and timeline ready for the first conversation.",
          sample: "Example project brief",
          fields: [["Service", "New website"], ["Budget", "$1,500–$3,000"], ["Launch", "This month"]],
          action: "Try Quick Help",
        },
      ],
    },
    smartHelpTeaser: {
      eyebrow: "Quick Help",
      title: "Smart qualification widget for faster service routing.",
      description:
        "Visitors answer a few quick questions and get the right service path while your team captures warm intent instantly.",
      cta: "Enable Smart Intake",
      assistantLabel: "AurevioPro Assistant",
      assistantQuestion: "What do you need most right now?",
      assistantOptions: ["More enquiries", "Better lead quality", "Scale paid campaigns", "Automate follow-up"],
      suggestedPathLabel: "Suggested Path",
      suggestedPathValue: "Growth Engine Package",
    },
    packages: {
      eyebrow: "Pricing",
      title: "Choose the right starting point for your business.",
      subtitle: "From a clean brochure-style website to a full digital growth system.",
      items: [
        {
          name: "Starter",
          price: "From $750",
          description:
            "For businesses that need a clean, professional online presence at the right starting budget.",
          points: [
            "1–3 pages",
            "Responsive design",
            "Contact form / WhatsApp",
            "Trust-building layout",
            "Basic SEO setup",
            "Domain connection",
          ],
          cta: "Get Started",
          light: true,
        },
        {
          name: "Growth",
          price: "From $1950",
          description:
            "For businesses that need a stronger website built to generate enquiries, not just look good.",
          points: [
            "5–8 pages",
            "Conversion-focused structure",
            "Lead capture forms",
            "WhatsApp / email / CTA flow",
            "Local SEO foundation",
            "Mobile and speed optimization",
            "Services / case studies / FAQ sections",
            "Basic conversion tracking",
          ],
          cta: "Choose Growth",
          featured: true,
        },
        {
          name: "Scale",
          price: "From $6500",
          description:
            "For companies that need a premium digital growth system with strategy, automation, and performance in mind.",
          points: [
            "Custom premium design",
            "Strategic website structure",
            "Multi-page site + landing pages",
            "SEO pages for services / locations",
            "CRM / webhook / automation integration",
            "Google Ads / Meta Ads setup",
            "Lead qualification logic",
            "Analytics and conversion tracking",
            "Multilingual setup",
            "Premium launch support",
          ],
          cta: "Book a Call",
          premium: true,
        },
      ],
    },
    finalCta: {
      title: "Build your next growth system with AurevioPro.",
      subtitle: "Built to turn attention into qualified enquiries.",
      primaryCta: "Book Strategy Call",
      secondaryCta: "Message on WhatsApp",
    },
    footer: {
      tagline: "Premium digital growth and lead-generation agency for service businesses.",
      locales: "Built for service businesses that want consistent, qualified enquiries.",
    },
    quickHelp: {
      button: "Find a service",
      title: "Find the right starting point",
      enquiryLabel: "Quick Help",
      mailSubject: "AurevioPro Enquiry",
      questions: [
        {
          key: "service",
          label: "What do you need?",
          options: ["New website", "Website redesign", "Landing page", "SEO", "Paid ads", "Lead automation"],
        },
        {
          key: "region",
          label: "Where do you want to grow?",
          options: ["UK", "Europe", "USA", "Canada", "Other"],
        },
        {
          key: "budget",
          label: "What is your budget range?",
          options: ["Under $1,500", "$1,500–$3,000", "$3,000–$5,000", "$5,000+"],
        },
        {
          key: "timeline",
          label: "When do you want to launch?",
          options: ["ASAP", "This month", "Next 1–2 months", "Just exploring"],
        },
        {
          key: "contact",
          label: "How should we contact you?",
          options: ["WhatsApp", "Email", "Call"],
        },
      ],
      actionGetRecommendation: "Get Recommendation",
      actionBookCall: "Book Call",
      actionWhatsApp: "Send on WhatsApp",
      actionSubmit: "Submit Enquiry",
      close: "Close",
      step: "Step",
      back: "Back",
    },
  },
  ua: {
    brand: "AurevioPro",
    contact: {
      email: "aureviodig@gmail.com",
      whatsappNumber: "447388772715",
      strategyCallSubject: "Стратегічний дзвінок AurevioPro",
    },
    nav: {
      services: "Послуги",
      work: "Роботи",
      pricing: "Ціни",
      contact: "Контакт",
      bookCall: "AI-консультація",
      menu: "Меню",
      languageSwitcherAriaLabel: "Перемикач мови",
    },
    hero: {
      eyebrow: "AI-автоматизація та цифрові рішення",
      title: "Штучний інтелект",
      accent: "для розвитку бізнесу.",
      summary: "Створюємо сайти та SEO-лендинги для залучення клієнтів. Розробляємо ШІ-агентів для автоматизації бізнесу.",
      primaryCta: "Обговорити AI-рішення",
      secondaryCta: "Наші роботи",
      stats: ["Виконаних проєктів", "Років досвіду", "Країн, де є наші клієнти"],
    },
    solutions: {
      eyebrow: "Рішення",
      title: "Модульні можливості для зростання.",
      cta: "Отримати рекомендацію",
      cardCta: "Дізнатися більше",
      items: [
        {
          title: "Бізнес-сайти",
          summary: "Преміальні сайти з фокусом на бренд, створені для стабільного потоку заявок.",
        },
        {
          title: "Цільові сторінки",
          summary: "Швидкі та сфокусовані сторінки для оферів, запусків і рекламних кампаній.",
        },
        {
          title: "SEO-системи",
          summary: "Структуроване SEO для послуг і локацій з акцентом на довгостроковий результат.",
        },
        {
          title: "AI-агенти",
          summary: "Бізнес AI-агенти для кваліфікації лідів, фолоу-апу та практичної автоматизації.",
        },
        {
          title: "Автоматизація бізнесу",
          summary: "Workflow-системи для маршрутизації лідів, передачі в CRM і чистішого фолоу-апу.",
        },
        {
          title: "Мобільні додатки",
          summary:
            "Індивідуальний дизайн і розробка мобільних додатків для сильніших продуктів, сценаріїв та взаємодії з клієнтами.",
        },
        {
          title: "QR-меню та оплати для ресторанів",
          summary:
            "QR-меню, цифрові сценарії замовлення та зручні платіжні рішення для ресторанів і кафе.",
        },
      ],
    },
    work: {
      eyebrow: "Обрані роботи",
      title: "Реальні проєкти для бізнесу.",
      viewDetails: "Детальніше",
      imageAltSuffix: "превʼю кейсу",
      previousSlideAriaLabel: "Попередній слайд робіт",
      nextSlideAriaLabel: "Наступний слайд робіт",
      items: [
        {
          category: "Вебсайт",
          title: "SystemDoorsPro",
          id: "systemdoors",
          image: "/images/work/systemdoors-desktop.webp",
          mobileImage: "/images/work/systemdoors-mobile.webp",
          href: "https://systemdoorspro.com/en",
          result: "Багатомовний каталог дверних систем, автоматики входу та готельного обладнання.",
        },
        {
          category: "Сайт",
          title: "QWave Hospitality",
          id: "qwave",
          image: "/images/work/qwave-desktop.webp",
          mobileImage: "/images/work/qwave-mobile.webp",
          href: "https://qwave.com.ua/",
          result: "Сайт систем доступу для готелів із каталогом та інструментами для запитів щодо проєктів.",
        },
        {
          category: "Сайт",
          title: "RosPro Interiors",
          id: "rospro",
          image: "/images/work/rospro-desktop.webp",
          mobileImage: "/images/work/rospro-mobile.webp",
          href: "https://rosprointeriors.com/",
          result: "Сайт із портфоліо кухонь, шаф та інтер’єрів на замовлення.",
        },
        {
          category: "Вебсайт",
          title: "CDH Canada",
          id: "cdh",
          image: "/images/work/cdh-desktop.webp",
          mobileImage: "/images/work/cdh-mobile.webp",
          href: "https://cdhcanada.com/",
          result: "Двомовний каталог комерційної дверної фурнітури для канадських прерій із підбором продукції та запитами від клієнтів.",
        },
        {
          category: "Мобільний додаток",
          title: "LifeHelper Global",
          kind: "app",
          id: "lifehelper",
          image: "/images/home/lifehelper-global.png",
          screens: [
            { file: "lifehelper-home", label: "Головний екран" },
            { file: "lifehelper-templates", label: "Шаблони листів" },
            { file: "lifehelper-translator", label: "Переклад документів" },
          ],
          href: "https://linktr.ee/lifehelper.uk",
          result:
            "Багатомовний мобільний додаток, створений для допомоги новоприбулим у щоденних справах, документах, комунікації та важливих локальних питаннях.",
        },
        {
          category: "Мобільний додаток",
          title: "DREAMY: Bedtime Stories",
          kind: "app",
          id: "dreamy",
          image: "/images/home/dreamy-icon.jpg",
          screens: [
            { file: "dreamy-create", label: "Створення казки" },
            { file: "dreamy-library", label: "Бібліотека казок" },
            { file: "dreamy-story", label: "Читання й озвучення" },
          ],
          href: "https://apps.apple.com/gb/app/dreamy-bedtime-stories/id6831253517",
          result: "Дитячий мобільний додаток з казками на ніч і спокійним, приємним форматом читання для сімей.",
        },
        {
          kind: "intake",
          category: "Автоматизація",
          title: "Від заявки до брифу",
          result: "Клієнт відповідає на п’ять запитань. До першої розмови команда вже знає, що потрібно зробити, з яким бюджетом і в які строки.",
          sample: "Приклад брифу",
          fields: [["Послуга", "Новий сайт"], ["Бюджет", "$1 500–3 000"], ["Запуск", "Цього місяця"]],
          action: "Спробувати «Швидку допомогу»",
        },
      ],
    },
    smartHelpTeaser: {
      eyebrow: "Швидка допомога",
      title: "Віджет швидкої кваліфікації для точнішого маршрутування запитів.",
      description:
        "Відвідувачі відповідають на кілька запитань і одразу отримують правильний шлях послуги, а команда фіксує теплий попит.",
      cta: "Увімкнути Smart Intake",
      assistantLabel: "Помічник AurevioPro",
      assistantQuestion: "Що для вас найважливіше зараз?",
      assistantOptions: ["Більше заявок", "Краща якість лідів", "Масштабувати рекламу", "Автоматизувати фолоу-ап"],
      suggestedPathLabel: "Рекомендований шлях",
      suggestedPathValue: "Пакет Growth Engine",
    },
    packages: {
      eyebrow: "Ціни",
      title: "Оберіть правильну стартову модель для вашого бізнесу.",
      subtitle: "Від чистого презентаційного сайту до повної цифрової системи зростання.",
      items: [
        {
          name: "Starter",
          price: "Від $750",
          description:
            "Для бізнесів, яким потрібна чиста професійна онлайн-присутність у правильному стартовому бюджеті.",
          points: [
            "1–3 сторінки",
            "Адаптивний дизайн",
            "Контактна форма / WhatsApp",
            "Структура для формування довіри",
            "Базове SEO налаштування",
            "Підключення домену",
          ],
          cta: "Почати",
          light: true,
        },
        {
          name: "Growth",
          price: "Від $1950",
          description:
            "Для бізнесів, яким потрібен сильніший сайт, що генерує заявки, а не лише гарно виглядає.",
          points: [
            "5–8 сторінок",
            "Структура з фокусом на конверсію",
            "Форми захоплення лідів",
            "WhatsApp / email / CTA логіка",
            "Локальна SEO основа",
            "Мобільна та швидкісна оптимізація",
            "Секції послуг / кейсів / FAQ",
            "Базове відстеження конверсій",
          ],
          cta: "Обрати Growth",
          featured: true,
        },
        {
          name: "Scale",
          price: "Від $6500",
          description:
            "Для компаній, яким потрібна преміальна система цифрового зростання з фокусом на стратегію та автоматизацію.",
          points: [
            "Індивідуальний преміальний дизайн",
            "Стратегічна структура сайту",
            "Багатосторінковий сайт + лендінги",
            "SEO-сторінки для послуг / локацій",
            "CRM / webhook / automation інтеграція",
            "Налаштування Google Ads / Meta Ads",
            "Логіка кваліфікації лідів",
            "Аналітика та відстеження конверсій",
            "Мультимовне налаштування",
            "Преміальна підтримка запуску",
          ],
          cta: "Замовити дзвінок",
          premium: true,
        },
      ],
    },
    finalCta: {
      title: "Побудуйте вашу наступну систему зростання з AurevioPro.",
      subtitle: "Створено, щоб перетворювати увагу на якісні звернення.",
      primaryCta: "Замовити стратегічний дзвінок",
      secondaryCta: "Написати у WhatsApp",
    },
    footer: {
      tagline: "Преміальна агенція цифрового зростання та генерації лідів для сервісного бізнесу.",
      locales: "Для сервісного бізнесу, який прагне стабільних та якісних заявок.",
    },
    quickHelp: {
      button: "Підібрати послугу",
      title: "Знайдіть правильний старт для вашого проєкту",
      enquiryLabel: "Швидка допомога",
      mailSubject: "Запит до AurevioPro",
      questions: [
        {
          key: "service",
          label: "Що вам потрібно?",
          options: ["Новий сайт", "Редизайн сайту", "Цільова сторінка", "SEO", "Платна реклама", "Автоматизація лідів"],
        },
        {
          key: "region",
          label: "Де ви хочете рости?",
          options: ["Велика Британія", "Європа", "США", "Канада", "Інше"],
        },
        {
          key: "budget",
          label: "Який у вас бюджет?",
          options: ["До $1,500", "$1,500–$3,000", "$3,000–$5,000", "Від $5,000"],
        },
        {
          key: "timeline",
          label: "Коли хочете запуститися?",
          options: ["Якнайшвидше", "Цього місяця", "Протягом 1–2 місяців", "Поки що вивчаю"],
        },
        {
          key: "contact",
          label: "Як з вами зв’язатися?",
          options: ["WhatsApp", "Email", "Дзвінок"],
        },
      ],
      actionGetRecommendation: "Отримати рекомендацію",
      actionBookCall: "Замовити дзвінок",
      actionWhatsApp: "Написати у WhatsApp",
      actionSubmit: "Надіслати запит",
      close: "Закрити",
      step: "Крок",
      back: "Назад",
    },
  },
  ru: {
    brand: "AurevioPro",
    contact: {
      email: "aureviodig@gmail.com",
      whatsappNumber: "447388772715",
      strategyCallSubject: "Стратегический звонок AurevioPro",
    },
    nav: {
      services: "Услуги",
      work: "Работы",
      pricing: "Цены",
      contact: "Контакт",
      bookCall: "AI-консультация",
      menu: "Меню",
      languageSwitcherAriaLabel: "Переключатель языка",
    },
    hero: {
      eyebrow: "AI-автоматизация и цифровые решения",
      title: "Искусственный интеллект",
      accent: "для развития бизнеса.",
      summary: "Создаём сайты и SEO-лендинги для привлечения клиентов. Разрабатываем ИИ-агентов для автоматизации бизнеса.",
      primaryCta: "Обсудить AI-решения",
      secondaryCta: "Наши работы",
      stats: ["Выполненных проектов", "Лет опыта", "Стран, где есть наши клиенты"],
    },
    solutions: {
      eyebrow: "Решения",
      title: "Модульные возможности для роста.",
      cta: "Получить рекомендацию",
      cardCta: "Узнать больше",
      items: [
        {
          title: "Бизнес-сайты",
          summary: "Премиальные брендовые сайты, спроектированные для стабильного потока заявок.",
        },
        {
          title: "Лендинги",
          summary: "Быстрые и сфокусированные страницы для офферов, запусков и рекламных кампаний.",
        },
        {
          title: "SEO-системы",
          summary: "Структурированное SEO для услуг и локаций с фокусом на долгосрочный рост.",
        },
        {
          title: "AI-агенты",
          summary: "Бизнес AI-агенты для квалификации лидов, follow-up и практической автоматизации.",
        },
        {
          title: "Автоматизация бизнеса",
          summary: "Workflow-системы для маршрутизации лидов, передачи в CRM и более чистого follow-up.",
        },
        {
          title: "Мобильные приложения",
          summary:
            "Индивидуальный дизайн и разработка мобильных приложений для более сильных продуктов, сценариев и взаимодействия с клиентами.",
        },
        {
          title: "QR-меню и оплаты для ресторанов",
          summary:
            "QR-меню, цифровые сценарии заказа и удобные платёжные решения для ресторанов и кафе.",
        },
      ],
    },
    work: {
      eyebrow: "Избранные проекты",
      title: "Реальные проекты для бизнеса.",
      viewDetails: "Подробнее",
      imageAltSuffix: "превью кейса",
      previousSlideAriaLabel: "Предыдущий слайд работ",
      nextSlideAriaLabel: "Следующий слайд работ",
      items: [
        {
          category: "Веб-сайт",
          title: "SystemDoorsPro",
          id: "systemdoors",
          image: "/images/work/systemdoors-desktop.webp",
          mobileImage: "/images/work/systemdoors-mobile.webp",
          href: "https://systemdoorspro.com/en",
          result: "Многоязычный каталог дверных систем, входной автоматики и гостиничного оборудования.",
        },
        {
          category: "Сайт",
          title: "QWave Hospitality",
          id: "qwave",
          image: "/images/work/qwave-desktop.webp",
          mobileImage: "/images/work/qwave-mobile.webp",
          href: "https://qwave.com.ua/",
          result: "Сайт систем доступа для гостиниц с каталогом и инструментами для проектных запросов.",
        },
        {
          category: "Сайт",
          title: "RosPro Interiors",
          id: "rospro",
          image: "/images/work/rospro-desktop.webp",
          mobileImage: "/images/work/rospro-mobile.webp",
          href: "https://rosprointeriors.com/",
          result: "Сайт с портфолио кухонь, шкафов и интерьеров на заказ.",
        },
        {
          category: "Веб-сайт",
          title: "CDH Canada",
          id: "cdh",
          image: "/images/work/cdh-desktop.webp",
          mobileImage: "/images/work/cdh-mobile.webp",
          href: "https://cdhcanada.com/",
          result: "Двуязычный каталог коммерческой дверной фурнитуры для канадских прерий с подбором продукции и запросами клиентов.",
        },
        {
          category: "Мобильное приложение",
          title: "LifeHelper Global",
          kind: "app",
          id: "lifehelper",
          image: "/images/home/lifehelper-global.png",
          screens: [
            { file: "lifehelper-home", label: "Главный экран" },
            { file: "lifehelper-templates", label: "Шаблоны писем" },
            { file: "lifehelper-translator", label: "Перевод документов" },
          ],
          href: "https://linktr.ee/lifehelper.uk",
          result:
            "Многоязычное мобильное приложение, созданное для помощи новичкам в ежедневных задачах, документах, коммуникации и важных локальных вопросах.",
        },
        {
          category: "Мобильное приложение",
          title: "DREAMY: Bedtime Stories",
          kind: "app",
          id: "dreamy",
          image: "/images/home/dreamy-icon.jpg",
          screens: [
            { file: "dreamy-create", label: "Создание сказки" },
            { file: "dreamy-library", label: "Библиотека сказок" },
            { file: "dreamy-story", label: "Чтение и озвучивание" },
          ],
          href: "https://apps.apple.com/gb/app/dreamy-bedtime-stories/id6831253517",
          result: "Детское мобильное приложение со сказками на ночь и спокойным, приятным форматом чтения для семей.",
        },
        {
          kind: "intake",
          category: "Автоматизация",
          title: "От заявки до брифа",
          result: "Клиент отвечает на пять вопросов. К первому разговору команда уже знает задачу, бюджет и сроки.",
          sample: "Пример брифа",
          fields: [["Услуга", "Новый сайт"], ["Бюджет", "$1 500–3 000"], ["Запуск", "В этом месяце"]],
          action: "Попробовать «Быструю помощь»",
        },
      ],
    },
    smartHelpTeaser: {
      eyebrow: "Быстрая помощь",
      title: "Виджет быстрой квалификации для более точной маршрутизации запросов.",
      description:
        "Посетители отвечают на несколько коротких вопросов и сразу получают подходящий путь услуги, а команда фиксирует тёплый спрос.",
      cta: "Включить Smart Intake",
      assistantLabel: "Ассистент AurevioPro",
      assistantQuestion: "Что вам сейчас важнее всего?",
      assistantOptions: ["Больше заявок", "Лучшее качество лидов", "Масштабировать рекламу", "Автоматизировать фоллоу-ап"],
      suggestedPathLabel: "Рекомендованный путь",
      suggestedPathValue: "Пакет Growth Engine",
    },
    packages: {
      eyebrow: "Цены",
      title: "Выберите правильную стартовую модель для вашего бизнеса.",
      subtitle: "От аккуратного презентационного сайта до полной цифровой системы роста.",
      items: [
        {
          name: "Starter",
          price: "От $750",
          description:
            "Для бизнеса, которому нужно аккуратное профессиональное онлайн-присутствие в правильном стартовом бюджете.",
          points: [
            "1–3 страницы",
            "Адаптивный дизайн",
            "Контактная форма / WhatsApp",
            "Структура для доверия",
            "Базовая SEO-настройка",
            "Подключение домена",
          ],
          cta: "Начать",
          light: true,
        },
        {
          name: "Growth",
          price: "От $1950",
          description:
            "Для бизнеса, которому нужен более сильный сайт, созданный для заявок, а не только для внешнего вида.",
          points: [
            "5–8 страниц",
            "Конверсионная структура",
            "Формы захвата лидов",
            "WhatsApp / email / CTA логика",
            "Локальная SEO-основа",
            "Мобильная и скоростная оптимизация",
            "Разделы услуг / кейсов / FAQ",
            "Базовый трекинг конверсий",
          ],
          cta: "Выбрать Growth",
          featured: true,
        },
        {
          name: "Scale",
          price: "От $6500",
          description:
            "Для компаний, которым нужна премиальная цифровая система роста с акцентом на стратегию и автоматизацию.",
          points: [
            "Индивидуальный премиальный дизайн",
            "Стратегическая структура сайта",
            "Многостраничный сайт + лендинги",
            "SEO-страницы для услуг / локаций",
            "CRM / webhook / automation интеграция",
            "Настройка Google Ads / Meta Ads",
            "Логика квалификации лидов",
            "Аналитика и трекинг конверсий",
            "Мультиязычная настройка",
            "Премиальная поддержка запуска",
          ],
          cta: "Заказать звонок",
          premium: true,
        },
      ],
    },
    finalCta: {
      title: "Постройте вашу следующую систему роста вместе с AurevioPro.",
      subtitle: "Создано, чтобы превращать внимание в качественные заявки.",
      primaryCta: "Заказать стратегический звонок",
      secondaryCta: "Написать в WhatsApp",
    },
    footer: {
      tagline: "Премиальное агентство цифрового роста и лидогенерации для сервисного бизнеса.",
      locales: "Для сервисного бизнеса, которому нужны стабильные и качественные заявки.",
    },
    quickHelp: {
      button: "Подобрать услугу",
      title: "Найдите правильный старт для вашего проекта",
      enquiryLabel: "Быстрая помощь",
      mailSubject: "Запрос в AurevioPro",
      questions: [
        {
          key: "service",
          label: "Что вам нужно?",
          options: ["Новый сайт", "Редизайн сайта", "Лендинг", "SEO", "Платная реклама", "Автоматизация лидов"],
        },
        {
          key: "region",
          label: "Где вы хотите расти?",
          options: ["Великобритания", "Европа", "США", "Канада", "Другое"],
        },
        {
          key: "budget",
          label: "Какой у вас бюджет?",
          options: ["До $1,500", "$1,500–$3,000", "$3,000–$5,000", "От $5,000"],
        },
        {
          key: "timeline",
          label: "Когда хотите запуститься?",
          options: ["Как можно скорее", "В этом месяце", "В течение 1–2 месяцев", "Пока изучаю"],
        },
        {
          key: "contact",
          label: "Как с вами связаться?",
          options: ["WhatsApp", "Email", "Звонок"],
        },
      ],
      actionGetRecommendation: "Получить рекомендацию",
      actionBookCall: "Заказать звонок",
      actionWhatsApp: "Написать в WhatsApp",
      actionSubmit: "Отправить запрос",
      close: "Закрыть",
      step: "Шаг",
      back: "Назад",
    },
  },
};

export function resolveLocale(value: string | null | undefined): Locale {
  if (value === "ua" || value === "ru" || value === "en") {
    return value;
  }

  return "en";
}

export function getHomeTranslations(value: string | null | undefined) {
  const locale = resolveLocale(value);
  return {
    locale,
    copy: homeTranslations[locale],
  };
}
