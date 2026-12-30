"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { toLocale } from "@/i18n/locales";
import { findQuestion } from "@/lib/catalog";
import { findDemo } from "@/lib/demo/lessons";
import { historyStore } from "@/lib/storage";

export function HistoryList() {
  const t = useTranslations("history");
  const locale = toLocale(useLocale());
  const entries = historyStore.useValue().filter((entry) => findDemo(entry.id));

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("intro")}</p>
      {entries.length === 0 ? (
        <p className="card mt-4 p-4 text-muted">{t("empty")}</p>
      ) : (
        <>
          <ul className="mt-4 space-y-2">
            {entries.map((entry) => (
              <li key={entry.id} className="card flex items-center gap-3 p-3">
                <div className="flex-1">
                  <p className="font-medium">{findQuestion(entry.id)?.title[locale]}</p>
                  <p className="text-sm text-muted">
                    {entry.done ? t("done") : t("progress", { current: entry.step, total: entry.total })}
                  </p>
                </div>
                <Link href={`/lesson/${entry.id}`} className="btn">
                  {t("open")}
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" className="btn mt-4 text-danger" onClick={() => historyStore.set([])}>
            {t("clear")}
          </button>
        </>
      )}
    </div>
  );
}
