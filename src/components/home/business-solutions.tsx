import { ServiceAssistantButton } from "@/components/services/service-assistant-button";
import type { Locale } from "./translations";
import "./business-solutions.css";

const copy = {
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

export function BusinessSolutions({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return (
    <section id="business-solutions" className="business-solutions" aria-labelledby="business-solutions-title">
      <header className="business-solutions-heading">
        <div>
          <h2 id="business-solutions-title">{text.title}</h2>
          <p>{text.description}</p>
        </div>
        <a href="#pricing" className="business-solutions-pricing">{text.pricing}<span className="business-solutions-arrow" aria-hidden="true"/></a>
      </header>
      <ul className="business-solutions-grid">
        {text.items.map(([name, description]) => (
          <li key={name}>
            <ServiceAssistantButton className="business-solutions-card" fallbackHref="#contact"
              locale={locale} serviceTitle={name} sourcePage="/#business-solutions">
              <span className="business-solutions-copy">
                <span className="business-solutions-name">{name}</span>
                <span className="business-solutions-description">{description}</span>
              </span>
              <span className="business-solutions-arrow-box" aria-hidden="true"><span className="business-solutions-arrow"/></span>
              <span className="sr-only">{text.discuss}</span>
            </ServiceAssistantButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
