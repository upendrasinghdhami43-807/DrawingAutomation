"use client";

import { useTranslations } from "next-intl";
import { useState, type DragEvent, type FormEvent } from "react";

import { useAgeGate } from "@/components/useAgeGate";
import { checkFile, type FileProblem } from "@/lib/upload";

export function UploadForm() {
  const t = useTranslations("upload");
  const { requireAdult, gate } = useAgeGate();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<FileProblem | "empty" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [dragging, setDragging] = useState(false);

  const choose = (next: File | undefined) => {
    if (!next) return;
    const issue = checkFile(next);
    setProblem(issue);
    setFile(issue ? null : next);
    setSubmitted(false);
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    choose(event.dataTransfer.files[0]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file && !text.trim()) return setProblem("empty");
    requireAdult(() => {
      setProblem(null);
      setSubmitted(true);
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("intro")}</p>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div
          className={`card border-2 border-dashed p-6 text-center ${dragging ? "border-primary bg-blue-50" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
        >
          {file ? (
            <p className="flex flex-wrap items-center justify-center gap-2">
              <strong className="break-all">{file.name}</strong>
              <button type="button" className="btn" onClick={() => setFile(null)}>
                {t("remove")}
              </button>
            </p>
          ) : (
            <p className="text-muted">{t("drop")}</p>
          )}
          <label className="btn mt-3 focus-within:outline-2 focus-within:outline-primary">
            {t("choose")}
            <input
              type="file"
              className="sr-only"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) => {
                choose(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          {t("text")}
          <textarea
            className="field mt-1 min-h-24 py-2"
            maxLength={2000}
            value={text}
            placeholder={t("textPlaceholder")}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        {problem && (
          <p role="alert" className="text-sm text-danger">
            {t(problem)}
          </p>
        )}
        <button type="submit" className="btn btn-primary">
          {t("submit")}
        </button>
        {submitted && (
          <p role="status" className="card border-dashed p-3 text-sm text-warning">
            {t("pending")}
          </p>
        )}
      </form>
      <h2 className="mt-8 font-semibold">{t("how")}</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
        <li>{t("how1")}</li>
        <li>{t("how2")}</li>
        <li>{t("how3")}</li>
      </ol>
      {gate}
    </div>
  );
}
