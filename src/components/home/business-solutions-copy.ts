import type { Locale } from "./translations";

export const businessSolutionsCopy = {
  en: {
    title: "Business solutions",
    description: "Choose a solution to discuss your requirements and receive a tailored proposal.",
    pricing: "Explore existing packages",
    discuss: "Discuss this solution",
    items: [
      ["AI Receptionist", "Handle incoming calls and routine customer enquiries."],
      ["AI Sales Agent", "Qualify enquiries and support your sales conversations."],
      ["Business Automation", "Connect your systems and simplify repetitive workflows."],
      ["Intelligent Website", "Build a digital presence with an integrated AI assistant."],
      ["AI Growth System", "Connect visibility, lead generation and follow-up."],
      ["Custom Software", "Create tailored software and digital products around your needs."],
    ],
  },
  ua: {
    title: "Готові бізнес-рішення",
    description: "Оберіть рішення, щоб обговорити ваші потреби й отримати індивідуальну пропозицію.",
    pricing: "Переглянути наявні пакети",
    discuss: "Обговорити це рішення",
    items: [
      ["AI-адміністратор", "Приймання вхідних дзвінків і типових звернень клієнтів."],
      ["AI-агент із продажів", "Опрацювання заявок і підтримка діалогів із клієнтами."],
      ["Автоматизація бізнесу", "Поєднання систем і спрощення повторюваних процесів."],
      ["Інтелектуальний сайт", "Сайт із вбудованим AI-помічником для клієнтів."],
      ["AI-система розвитку", "Комплексне просування, залучення лідів і подальший контакт."],
      ["Індивідуальне ПЗ", "Цифрові продукти та програмні рішення під ваші завдання."],
    ],
  },
  ru: {
    title: "Готовые бизнес-решения",
    description: "Выберите решение, чтобы обсудить ваши потребности и получить индивидуальное предложение.",
    pricing: "Посмотреть имеющиеся пакеты",
    discuss: "Обсудить это решение",
    items: [
      ["AI-администратор", "Приём входящих звонков и типовых обращений клиентов."],
      ["AI-агент по продажам", "Обработка заявок и поддержка диалогов с клиентами."],
      ["Автоматизация бизнеса", "Объединение систем и упрощение повторяющихся процессов."],
      ["Интеллектуальный сайт", "Сайт со встроенным AI-помощником для клиентов."],
      ["AI-система развития", "Комплексное продвижение, привлечение лидов и дальнейший контакт."],
      ["Индивидуальное ПО", "Цифровые продукты и программные решения под ваши задачи."],
    ],
  },
} satisfies Record<Locale,{title:string; description:string; pricing:string; discuss:string;items:string[][]}>;
