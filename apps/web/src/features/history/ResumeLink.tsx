"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { findDemo } from "@/lib/demo/lessons";
import { historyStore } from "@/lib/storage";

export function ResumeLink() {
  const t = useTranslations("home");
  const last = historyStore.useValue().find((entry) => findDemo(entry.id));
  if (!last) return null;
  return (
    <Link href={`/lesson/${last.id}`} className="btn">
      {t("resume")}
    </Link>
  );
}
