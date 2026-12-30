"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { LOCALE_COOKIE, localeNames, locales, type Locale } from "@/i18n/locales";

const links = [
  { href: "/learn", key: "topics" },
  { href: "/upload", key: "upload" },
  { href: "/library", key: "library" },
  { href: "/history", key: "history" },
] as const;

const rememberLanguage = (locale: Locale) => {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
};

export function Header() {
  const t = useTranslations();
  const current = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const changeLanguage = (locale: Locale) => {
    rememberLanguage(locale);
    router.refresh();
  };

  return (
    <header className="border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-primary">✎ {t("app.name")}</span>
          <span className="hidden text-xs text-muted sm:inline">{t("app.tagline")}</span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-gray-50 ${active ? "bg-blue-50 text-primary" : ""}`}
              >
                {t(`nav.${link.key}`)}
              </Link>
            );
          })}
        </nav>
        <div role="group" aria-label={t("nav.language")} className="ml-auto flex gap-1">
          {locales.map((locale) => (
            <button
              key={locale}
              type="button"
              lang={locale}
              aria-pressed={locale === current}
              className={`btn ${locale === current ? "btn-on" : ""}`}
              onClick={() => changeLanguage(locale)}
            >
              {localeNames[locale]}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
