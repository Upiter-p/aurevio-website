import type { SiteLocale } from "./seo";
import { studioCopy } from "../components/demos/studio-copy";

// A local and server-side guard, not a guarantee that text contains no personal data.
export const DEMO_QUESTION_MAX = 350;
export const DEMO_BUSINESS_MAX = 80;
export const DEMO_REPLY_MAX = 650;
export const DEMO_HISTORY_MAX = 2;
export const DEMO_BODY_MAX = 8192;
export function safeDemoText(value: unknown, max: number, min: number): string | null {
  if (typeof value !== "string" || value.length > max || /[<>@\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)) return null;
  const text = value.trim().replace(/\s+/g," ");
  if (text.length < min || /https?:\/\/|www\.|\b[\w.-]+\.(com|net|org|uk|ua|ru|io|pro)\b/i.test(text) || /(?:\+?\d[\s().-]*){7,}/.test(text)) return null;
  return text;
}
export function safeDemoQuestion(value: unknown, followUp=false): string | null {
  return safeDemoText(value, DEMO_QUESTION_MAX, followUp?1:5);
}
export function safeDemoBusiness(value:unknown):string|null {
  return safeDemoText(value,DEMO_BUSINESS_MAX,2);
}
export function inferDemoIndustry(question: string, fallback: number): number {
  const q=question.toLowerCase();
  if (/hotel|hospitality|guest room|keycard|door access|готел|гостин|отел|гостиниц|систем[аиы] доступ/.test(q)) return 2;
  if (/kitchen|wardrobe|furniture|interior|cabinet|кухн|шаф|інтер|интер|мебл|мебел/.test(q)) return 0;
  if (/construction|commercial refurb|office|building|site work|ремонт|будів|строител|офіс|офис|об'єкт|об’єкт|объект/.test(q)) return 1;
  return [0,1,2].includes(fallback)?fallback:0;
}
export function inferDemoIntent(question: string, fallback=4): number {
  const q=question.toLowerCase();
  if (/price|cost|quote|estimate|budget|вартіст|вартос|цін|кошторис|стоим|цен|смет|скільки|сколько/.test(q)) return 0;
  if (/callback|call me|consultation|talk|discuss|appointment|дзвін|телефон|консультац|обговор|поговор|звон|встреч|обсуд/.test(q)) return 1;
  if (/when|delivery|how long|lead time|timeline|availability|термін|строк|достав|коли|когда|наличи/.test(q)) return 3;
  if (/recommend|specification|compatible|product|information|offer|provide|service|під[іб]б|підібр|підбір|суміс|сертиф|послуг|продукт|специф|рекоменд|подобра|совмест|услуг|предлага/.test(q)) return 2;
  return [0,1,2,3,4].includes(fallback)?fallback:4;
}
export function buildDemoReply(locale:SiteLocale,question:string,industry:number,intentFallback=4,business?:string) {
  const s=studioCopy[locale].sales;
  const intent=inferDemoIntent(question,intentFallback);
  const sector=business?3:inferDemoIndustry(question,industry);
  const generic={en:"What outcome, quantity or requirements should the team consider?",ua:"Який результат, обсяг чи вимоги має врахувати команда?",ru:"Какой результат, объём или требования должна учесть команда?"}[locale];
  return {reply:s.replies[intent]+" "+(sector===3?generic:s.discovery[sector]),nextStep:s.next[intent],industry:sector,scenario:intent===0?0:intent===1?1:2};
}
