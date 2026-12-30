"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type RefObject } from "react";

import { Icon } from "@/components/Icon";
import { useAgeGate } from "@/components/useAgeGate";
import { speechLang, toLocale } from "@/i18n/locales";

type Recognition = {
  lang: string;
  onresult: (event: { results: { 0: { transcript: string } }[] }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export type Question = { step: number; text: string };

export function AskPanel({
  step,
  questions,
  onAsk,
  inputRef,
}: {
  step: number;
  questions: Question[];
  onAsk: (question: Question) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const t = useTranslations("ask");
  const locale = toLocale(useLocale());
  const { requireAdult, gate } = useAgeGate();
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    requireAdult(() => {
      onAsk({ step, text: text.trim() });
      setText("");
    });
  };

  const toggleMic = () => {
    if (listening) return recognition.current?.stop();
    requireAdult(() => {
      const scope = window as RecognitionWindow;
      const Speech = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
      if (!Speech) return inputRef.current?.focus();
      const session = new Speech();
      session.lang = speechLang[locale];
      session.onresult = (event) => setText(event.results[0][0].transcript);
      session.onend = () => setListening(false);
      recognition.current = session;
      setListening(true);
      session.start();
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{t("intro")}</p>
      <ul className="space-y-3 text-sm" aria-live="polite">
        {questions.map((question, index) => (
          <li key={index} className="space-y-1">
            <p className="rounded-lg bg-blue-50 p-2">
              <strong>{t("you")}</strong> · {t("aboutStep", { step: question.step })}
              <br />
              {question.text}
            </p>
            <p className="rounded-lg border border-dashed border-line p-2 text-muted">
              <strong>{t("tutor")}</strong>
              <br />
              {t("pending")}
            </p>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="flex gap-2">
        <input
          ref={inputRef}
          className="field min-w-0 flex-1"
          value={text}
          maxLength={500}
          aria-label={t("placeholder")}
          placeholder={t("placeholder")}
          onChange={(event) => setText(event.target.value)}
        />
        <button
          type="button"
          className={`btn btn-icon ${listening ? "btn-primary" : ""}`}
          onClick={toggleMic}
          aria-pressed={listening}
          aria-label={listening ? t("stopMic") : t("mic")}
          title={listening ? t("stopMic") : t("mic")}
        >
          <Icon name="mic" />
        </button>
        <button type="submit" className="btn btn-primary">
          {t("send")}
        </button>
      </form>
      {gate}
    </div>
  );
}
