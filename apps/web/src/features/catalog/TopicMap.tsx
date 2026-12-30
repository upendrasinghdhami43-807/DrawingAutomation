"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { toLocale } from "@/i18n/locales";
import { chapters, type Chapter } from "@/lib/catalog";
import { findDemo } from "@/lib/demo/lessons";

export function TopicMap({ showManual = false }: { showManual?: boolean }) {
  const t = useTranslations("learn");
  const locale = toLocale(useLocale());
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"syllabus" | "marks">("syllabus");
  const needle = query.trim().toLocaleLowerCase();

  const matching = (chapter: Chapter) =>
    chapter.topics
      .map((topic) => ({
        ...topic,
        questions: topic.questions.filter((question) =>
          `${question.id} ${question.title[locale]} ${question.title.en}`.toLocaleLowerCase().includes(needle),
        ),
      }))
      .filter((topic) => topic.questions.length > 0);

  const shown = chapters
    .map((chapter) => ({ ...chapter, topics: matching(chapter) }))
    .filter((chapter) => !needle || chapter.topics.length > 0)
    .sort((a, b) => (sort === "marks" ? (b.marks ?? -1) - (a.marks ?? -1) : a.number - b.number));

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("intro")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="search"
          className="field min-w-0 flex-1"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("search")}
          aria-label={t("search")}
        />
        <label className="flex items-center gap-2 text-sm">
          {t("sort")}
          <select className="field w-auto" value={sort} onChange={(event) => setSort(event.target.value as "syllabus" | "marks")}>
            <option value="syllabus">{t("sortSyllabus")}</option>
            <option value="marks">{t("sortMarks")}</option>
          </select>
        </label>
      </div>

      {shown.length === 0 && <p className="mt-6 text-muted">{t("noResults")}</p>}
      <div className="mt-4 space-y-3">
        {shown.map((chapter) => (
          <details key={`${chapter.number}-${Boolean(needle)}`} className="card" open={Boolean(needle) || chapter.number === 2}>
            <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-2 px-4 py-2">
              <span className="text-sm text-muted">{t("chapter", { number: chapter.number })}</span>
              <span className="font-semibold">{chapter.title[locale]}</span>
              <span className="ml-auto text-sm text-muted">{t("questions", { count: chapter.count })}</span>
              {chapter.marks !== null && (
                <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-primary">
                  {t("marks", { marks: chapter.marks })}
                </span>
              )}
            </summary>
            <div className="border-t border-line px-4 py-3">
              {chapter.topics.length === 0 && <p className="text-sm text-muted">{t("soon")}</p>}
              {chapter.topics.map((topic) => (
                <section key={topic.code} className="mb-3 last:mb-0">
                  <h2 className="mb-1 text-sm font-semibold text-muted">
                    {topic.code} {topic.title[locale]}
                  </h2>
                  <ul className="divide-y divide-line">
                    {topic.questions.map((question) => {
                      const pageLabel =
                        question.pages[0] === question.pages[1]
                          ? t("manualPage", { page: question.pages[0] })
                          : t("manualPages", { from: question.pages[0], to: question.pages[1] });
                      const hasDemo = Boolean(findDemo(question.id));
                      return (
                        <li key={question.id} className="flex min-h-14 flex-wrap items-center gap-2 py-1 sm:gap-3">
                          <span className="w-14 shrink-0 text-xs tabular-nums text-muted">{question.id}</span>
                          {showManual ? (
                            <Link href={`/manual/${question.id}`} className="min-w-40 flex-1 hover:text-primary hover:underline">
                              {question.title[locale]}
                            </Link>
                          ) : (
                            <span className="min-w-40 flex-1">{question.title[locale]}</span>
                          )}
                          <div className="flex shrink-0 items-center gap-2">
                            {showManual && (
                              <Link
                                href={`/manual/${question.id}`}
                                className="btn"
                                aria-label={`${pageLabel}: ${question.title[locale]}`}
                              >
                                {pageLabel}
                              </Link>
                            )}
                            {hasDemo ? (
                              <Link
                                href={`/lesson/${question.id}`}
                                className="btn btn-primary"
                                aria-label={`${t("draw")}: ${question.title[locale]}`}
                              >
                                {t("draw")}
                              </Link>
                            ) : (
                              !showManual && <span className="text-xs text-muted">{t("soon")}</span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
