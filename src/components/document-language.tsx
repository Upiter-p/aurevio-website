"use client";
import { useEffect } from "react";
import { languageCode, type SiteLocale } from "@/lib/seo";

/** Keep assistive technology in the selected language after client navigation.
 * Each localized page also renders its own language on the server.
 */
export function DocumentLanguage({ locale }: { locale: SiteLocale }) {
 useEffect(() => { document.documentElement.lang = languageCode(locale); }, [locale]);
 return null;
}
