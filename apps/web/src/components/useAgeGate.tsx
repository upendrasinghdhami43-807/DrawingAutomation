"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";

import { adultStore } from "@/lib/storage";

/** Runs an AI action only after the one-time "18 or older" confirmation. */
export function useAgeGate() {
  const t = useTranslations("age");
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<() => void>(() => {});

  const requireAdult = (action: () => void) => {
    if (adultStore.get()) return action();
    pending.current = action;
    dialog.current?.showModal();
  };

  const confirm = () => {
    adultStore.set(true);
    dialog.current?.close();
    pending.current();
  };

  const gate = (
    <dialog ref={dialog} className="dialog" aria-labelledby="age-title">
      <h2 id="age-title" className="text-lg font-semibold">
        {t("title")}
      </h2>
      <p className="mt-2 text-muted">{t("body")}</p>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button type="button" className="btn" onClick={() => dialog.current?.close()}>
          {t("cancel")}
        </button>
        <button type="button" className="btn btn-primary" onClick={confirm}>
          {t("confirm")}
        </button>
      </div>
    </dialog>
  );

  return { requireAdult, gate };
}
