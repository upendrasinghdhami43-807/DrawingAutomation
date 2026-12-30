"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { Icon } from "@/components/Icon";
import { toLocale } from "@/i18n/locales";
import { findQuestion } from "@/lib/catalog";
import { defaultParams, findDemo, type Params } from "@/lib/demo/lessons";
import { bounds, placeOnSheet, viewOfDrawing } from "@/lib/lesson/geometry";
import { buildTimeline, frameAt, stepAt } from "@/lib/lesson/timeline";
import { recordHistory } from "@/lib/storage";

import { AskPanel, type Question } from "./AskPanel";
import { Board } from "./Board";
import { DimensionForm } from "./DimensionForm";
import { savePng, saveSvg } from "./export";
import { useHasVoice, useSpeech } from "./useSpeech";
import { useZoom } from "./useZoom";

const speeds = [0.5, 0.75, 1, 1.5, 2];
const scales = [
  { label: "1:2", value: 0.5 },
  { label: "1:1", value: 1 },
  { label: "2:1", value: 2 },
];
const tabs = ["steps", "dimensions", "ask"] as const;

const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

export function Player({ id, showManual = false }: { id: string; showManual?: boolean }) {
  const t = useTranslations("player");
  const locale = toLocale(useLocale());
  const lesson = findDemo(id)!;
  const title = findQuestion(id)!.title[locale];

  const [params, setParams] = useState<Params>(() => defaultParams(lesson));
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [scale, setScale] = useState(1);
  const [voice, setVoice] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [tools, setTools] = useState(true);
  const [tab, setTab] = useState<(typeof tabs)[number]>("steps");
  const [questions, setQuestions] = useState<Question[]>([]);

  const stage = useRef<HTMLDivElement>(null);
  const askInput = useRef<HTMLInputElement>(null);
  const speakingRef = useRef(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const narrow = useMediaQuery("(max-width: 640px)");
  const hasVoice = useHasVoice(locale);

  const script = useMemo(() => lesson.build(params), [lesson, params]);
  const timeline = useMemo(() => buildTimeline(script, locale), [script, locale]);
  const placement = useMemo(() => placeOnSheet(bounds(script), scale), [script, scale]);
  // Small screens start zoomed to the drawing so it can be read.
  const { svg, viewBox, zoom, fit, handlers } = useZoom(
    narrow ? viewOfDrawing(bounds(script), placement) : null,
  );

  const frame = frameAt(timeline, time);
  const shown =
    reducedMotion && frame.current ? { ...frame, current: { ...frame.current, progress: 1 } } : frame;
  const stepIndex = frame.stepIndex;
  const step = script.steps[stepIndex];
  const total = script.steps.length;
  const finished = time >= timeline.total;
  const running = playing && !finished;

  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    let request = requestAnimationFrame(function tick(now) {
      const elapsed = Math.min(100, Math.max(0, now - previous)) * speed;
      previous = now;
      setTime((current) => {
        const end = timeline.steps[stepAt(timeline, current)].end;
        const next = current + elapsed;
        // Wait for the voice to finish before moving to the next step.
        if (speakingRef.current && next >= end) return end - 1;
        return Math.min(next, timeline.total);
      });
      request = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(request);
  }, [running, speed, timeline]);

  useSpeech({
    text: step.narration[locale],
    locale,
    active: running && voice,
    stepId: step.id,
    rate: speed,
    speakingRef,
  });

  const started = time > 0;
  useEffect(() => {
    if (started) recordHistory({ id, step: stepIndex + 1, total, done: finished, at: Date.now() });
  }, [id, started, stepIndex, total, finished]);

  const togglePlay = () => {
    if (finished) setTime(0);
    setPlaying(!running);
  };
  const goToStep = (index: number) => {
    const target = timeline.steps[Math.min(total - 1, Math.max(0, index))];
    // While paused, show the chosen step fully drawn.
    setTime(running ? target.start : target.end - 1);
  };
  const changeSpeed = (direction: number) =>
    setSpeed((current) => speeds[Math.min(speeds.length - 1, Math.max(0, speeds.indexOf(current) + direction))]);
  const restart = () => {
    setTime(0);
    setPlaying(false);
  };
  const openAsk = () => {
    setPlaying(false);
    setTab("ask");
    requestAnimationFrame(() => askInput.current?.focus());
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, button, a, dialog")) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const actions: Record<string, () => void> = {
        " ": togglePlay,
        ArrowLeft: () => goToStep(stepIndex - 1),
        ArrowRight: () => goToStep(stepIndex + 1),
        "[": () => changeSpeed(-1),
        "]": () => changeSpeed(1),
        "+": () => zoom(1.25),
        "-": () => zoom(0.8),
        "0": fit,
        "/": openAsk,
      };
      if (actions[event.key]) {
        event.preventDefault();
        actions[event.key]();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const control = (label: string, icon: Parameters<typeof Icon>[0]["name"], onClick: () => void) => (
    <button type="button" className="btn btn-icon" onClick={onClick} aria-label={label} title={label}>
      <Icon name={icon} />
    </button>
  );
  const toggle = (label: string, pressed: boolean, onClick: () => void) => (
    <button type="button" className={`btn ${pressed ? "btn-on" : ""}`} aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  );
  const exportBoard = (save: typeof saveSvg) => svg.current && save(svg.current, `drawing-${id}`);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4">
      <div className="mb-3 flex flex-wrap items-center gap-3 print:hidden">
        <Link href="/learn" className="btn">
          ‹ {t("back")}
        </Link>
        <h1 className="text-xl font-semibold">{title}</h1>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-warning">
          {t("demo")}
        </span>
        {showManual && (
          <Link href={`/manual/${id}`} className="btn ml-auto">
            {t("manual")}
          </Link>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div ref={stage} className="flex min-w-0 flex-col gap-3 bg-app">
          <div className="card overflow-hidden" id="print-area">
            <Board
              ref={svg}
              viewBox={viewBox}
              frame={shown}
              placement={placement}
              showTools={tools && !reducedMotion}
              title={title}
              scaleLabel={scales.find((item) => item.value === scale)!.label}
              aria-label={`${t("board")}: ${step.title[locale]}`}
              className="block aspect-[297/210] w-full cursor-grab touch-none select-none active:cursor-grabbing"
              {...handlers}
            />
          </div>
          {!placement.fits && (
            <p role="alert" className="text-sm text-danger">
              {t("tooBig")}
            </p>
          )}
          {captions && (
            <p aria-live="polite" className="card min-h-16 p-3 text-center print:hidden">
              {step.narration[locale]}
            </p>
          )}
          {voice && !hasVoice && <p className="text-sm text-warning print:hidden">{t("noVoice")}</p>}

          <div className="card space-y-3 p-3 print:hidden">
            <input
              type="range"
              className="w-full accent-primary"
              min={0}
              max={timeline.total}
              value={time}
              aria-label={t("timeline")}
              onChange={(event) => setTime(Number(event.target.value))}
            />
            <div className="flex flex-wrap items-center gap-2">
              {control(t("restart"), "restart", restart)}
              {control(t("previous"), "previous", () => goToStep(stepIndex - 1))}
              <button type="button" className="btn btn-primary min-w-28" onClick={togglePlay}>
                <Icon name={running ? "pause" : "play"} />
                {running ? t("pause") : t("play")}
              </button>
              {control(t("next"), "next", () => goToStep(stepIndex + 1))}
              <span className="text-sm tabular-nums text-muted">
                {t("step", { current: stepIndex + 1, total })}
              </span>
              <label className="ml-auto flex items-center gap-1 text-sm">
                {t("speed")}
                <select className="field w-auto" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                  {speeds.map((value) => (
                    <option key={value} value={value}>
                      {value}×
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
              {toggle(t("voice"), voice, () => setVoice(!voice))}
              {toggle(t("captions"), captions, () => setCaptions(!captions))}
              {toggle(t("tools"), tools, () => setTools(!tools))}
              {control(t("zoomOut"), "zoomOut", () => zoom(0.8))}
              {control(t("zoomIn"), "zoomIn", () => zoom(1.25))}
              {control(t("fit"), "fit", fit)}
              <label className="flex items-center gap-1 text-sm">
                {t("scale")}
                <select className="field w-auto" value={scale} onChange={(event) => setScale(Number(event.target.value))}>
                  {scales.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <button type="button" className="btn" onClick={() => exportBoard(saveSvg)}>
                {t("svg")}
              </button>
              <button type="button" className="btn" onClick={() => exportBoard(savePng)}>
                {t("png")}
              </button>
              <button type="button" className="btn" onClick={() => window.print()}>
                {t("print")}
              </button>
              <button type="button" className="btn" onClick={() => stage.current?.requestFullscreen()}>
                {t("fullscreen")}
              </button>
            </div>
          </div>
          <p className="hidden text-xs text-muted md:block print:hidden">{t("shortcuts")}</p>
        </div>

        <aside className="card h-fit p-3 print:hidden">
          <div role="tablist" className="mb-3 grid grid-cols-3 gap-1">
            {tabs.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={tab === name}
                className={`btn justify-center ${tab === name ? "btn-on" : ""}`}
                onClick={() => (name === "ask" ? openAsk() : setTab(name))}
              >
                {t(name)}
              </button>
            ))}
          </div>
          {tab === "steps" && (
            <ol className="space-y-1">
              {script.steps.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-gray-50 ${
                      index === stepIndex ? "bg-blue-50 font-semibold" : ""
                    }`}
                    aria-current={index === stepIndex ? "step" : undefined}
                    onClick={() => goToStep(index)}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-xs">
                      {time >= timeline.steps[index].end - 1 ? <Icon name="check" /> : index + 1}
                    </span>
                    {item.title[locale]}
                  </button>
                </li>
              ))}
            </ol>
          )}
          {tab === "dimensions" && (
            <DimensionForm
              lesson={lesson}
              params={params}
              onApply={(next) => {
                setParams(next);
                restart();
              }}
            />
          )}
          {tab === "ask" && (
            <AskPanel
              step={stepIndex + 1}
              questions={questions}
              inputRef={askInput}
              onAsk={(question) => {
                setPlaying(false);
                setQuestions((current) => [...current, question]);
              }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
