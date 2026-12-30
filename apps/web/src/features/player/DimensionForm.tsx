"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

import {
  defaultParams,
  validateParams,
  type DemoLesson,
  type ParamError,
  type Params,
} from "@/lib/demo/lessons";

export function DimensionForm({
  lesson,
  params,
  onApply,
}: {
  lesson: DemoLesson;
  params: Params;
  onApply: (params: Params) => void;
}) {
  const t = useTranslations("dimensions");
  const [draft, setDraft] = useState(params);
  const [error, setError] = useState<ParamError | null>(null);

  const apply = (next: Params) => {
    const problem = validateParams(lesson, next);
    setDraft(next);
    setError(problem);
    if (!problem) onApply(next);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    apply(draft);
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <p className="text-sm text-muted">{t("intro")}</p>
      {lesson.params.map((spec) => (
        <label key={spec.key} className="block text-sm font-medium">
          {t(spec.key)}
          <input
            type="number"
            className="field mt-1"
            min={spec.min}
            max={spec.max}
            value={Number.isNaN(draft[spec.key]) ? "" : draft[spec.key]}
            onChange={(event) => setDraft({ ...draft, [spec.key]: event.target.valueAsNumber })}
          />
          <span className="text-xs font-normal text-muted">
            {t("range", { min: spec.min, max: spec.max })}
          </span>
        </label>
      ))}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {t(error)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary">
          {t("redraw")}
        </button>
        <button type="button" className="btn" onClick={() => apply(defaultParams(lesson))}>
          {t("reset")}
        </button>
      </div>
    </form>
  );
}
