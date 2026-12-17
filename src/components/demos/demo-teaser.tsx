import Link from "next/link";
import { localePath, type SiteLocale } from "@/lib/seo";
import { demoCopy } from "./copy";
import "./demo.css";
export function DemoTeaser({ locale }: { locale: SiteLocale }) {
  const t = demoCopy[locale];
  return <section className="demo-teaser"><div><h2>{t.title}</h2><p>{t.teaser}</p></div><Link href={localePath("/demos",locale)} className="demo-primary">{t.link} <span aria-hidden="true">→</span></Link></section>;
}
