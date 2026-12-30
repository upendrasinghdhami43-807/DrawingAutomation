import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { toLocale } from "@/i18n/locales";
import { findQuestionEntry } from "@/lib/catalog";
import { findDemo } from "@/lib/demo/lessons";
import { hasManualPageFile, isManualEnabled } from "@/lib/manualPages";

export const dynamic = "force-dynamic";

export default async function ManualQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isManualEnabled()) notFound();
  const { id } = await params;
  const entry = findQuestionEntry(id);
  if (!entry) notFound();

  const [t, learn] = await Promise.all([
    getTranslations("manual"),
    getTranslations("learn"),
  ]);
  const locale = toLocale(await getLocale());
  const { chapter, topic, question, previous, next } = entry;
  const pages: number[] = [];
  for (let p = question.pages[0]; p <= question.pages[1]; p += 1) {
    pages.push(p);
  }
  const hasImages = await hasManualPageFile(pages[0]);
  const pageBadge =
    pages.length === 1
      ? t("page", { page: pages[0] })
      : t("pages", { from: pages[0], to: pages[pages.length - 1] });
  const hasDemo = Boolean(findDemo(question.id));

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/learn" className="btn">
          ‹ {t("back")}
        </Link>
        <span className="text-sm text-muted">
          {learn("chapter", { number: chapter.number })} · {topic.code} {topic.title[locale]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">
            <span className="mr-2 tabular-nums text-muted">{question.id}</span>
            {question.title[locale]}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-primary">
              {pageBadge}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-warning">
              {t("badge")}
            </span>
          </div>
        </div>
        {hasDemo ? (
          <Link href={`/lesson/${question.id}`} className="btn btn-primary">
            {t("draw")}
          </Link>
        ) : (
          <span className="text-xs text-muted">{t("whiteboardSoon")}</span>
        )}
      </div>

      {!hasImages ? (
        <p className="card mt-6 p-4 text-sm text-muted">{t("missing")}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {pages.map((page) => (
            <figure key={page} className="card overflow-hidden bg-white p-2">
              <figcaption className="mb-2 px-2 text-xs text-muted">
                {t("page", { page })}
              </figcaption>
              <Image
                src={`/api/manual-pages/${page}`}
                alt={t("imageAlt", { page, title: question.title[locale] })}
                width={910}
                height={1287}
                unoptimized
                className="mx-auto block h-auto w-full"
              />
            </figure>
          ))}
        </div>
      )}

      <nav className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {previous ? (
          <Link href={`/manual/${previous.id}`} className="btn">
            ‹ {t("previous")}: <span className="tabular-nums">{previous.id}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/manual/${next.id}`} className="btn">
            {t("next")}: <span className="tabular-nums">{next.id}</span> ›
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
