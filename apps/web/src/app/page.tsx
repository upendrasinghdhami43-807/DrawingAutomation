import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ResumeLink } from "@/features/history/ResumeLink";

export default async function Home() {
  const t = await getTranslations("home");
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted">{t("subtitle")}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/learn" className="btn btn-primary">
          {t("start")}
        </Link>
        <Link href="/upload" className="btn">
          {t("upload")}
        </Link>
        <ResumeLink />
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {(["feature1", "feature2", "feature3"] as const).map((feature) => (
          <li key={feature} className="card p-4">
            <h2 className="font-semibold">{t(feature)}</h2>
            <p className="mt-1 text-sm text-muted">{t(`${feature}Text`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
