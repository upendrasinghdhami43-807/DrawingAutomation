import { getLocale, getTranslations } from "next-intl/server";

import { toLocale } from "@/i18n/locales";
import { chapters } from "@/lib/catalog";

export default async function LibraryPage() {
  const t = await getTranslations("library");
  const learn = await getTranslations("learn");
  const locale = toLocale(await getLocale());
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("intro")}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {chapters.map((chapter) => (
          <li key={chapter.number} className="card p-4">
            <p className="text-sm text-muted">{learn("chapter", { number: chapter.number })}</p>
            <h2 className="font-semibold">{chapter.title[locale]}</h2>
            <p className="mt-1 text-sm">{t("pages", { from: chapter.pages[0], to: chapter.pages[1] })}</p>
            <p className="mt-2 text-xs text-warning">{t("unpublished")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
