"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

import { speechLang, type Locale } from "@/i18n/locales";

const findVoice = (locale: Locale) =>
  window.speechSynthesis
    .getVoices()
    .find((voice) => voice.lang.toLowerCase().startsWith(locale));

const subscribe = (listener: () => void) => {
  window.speechSynthesis?.addEventListener("voiceschanged", listener);
  return () => window.speechSynthesis?.removeEventListener("voiceschanged", listener);
};

export const useHasVoice = (locale: Locale) =>
  useSyncExternalStore(
    subscribe,
    () => Boolean(window.speechSynthesis && findVoice(locale)),
    () => true,
  );

type SpeechOptions = {
  text: string;
  locale: Locale;
  active: boolean;
  stepId: string;
  rate: number;
  speakingRef: RefObject<boolean>;
};

/** Reads the current step with the free browser voice. */
export function useSpeech({ text, locale, active, stepId, rate, speakingRef }: SpeechOptions) {
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!active || !synth) return;
    const voice = findVoice(locale);
    if (!voice) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang[locale];
    utterance.voice = voice;
    utterance.rate = rate;
    let cancelled = false;
    const finish = () => {
      if (!cancelled) speakingRef.current = false;
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    // Some browsers never report the end; do not let the lesson hang.
    const timeout = window.setTimeout(finish, (text.length * 150) / rate + 3000);
    speakingRef.current = true;
    synth.speak(utterance);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      speakingRef.current = false;
      synth.cancel();
    };
  }, [text, locale, active, stepId, rate, speakingRef]);
}
