import type { Locale } from "@/i18n/locales";
import type { Action, LessonScript } from "./types";

export type TimedAction = { action: Action; start: number; end: number };
export type TimedStep = { id: string; start: number; end: number; actions: TimedAction[] };
export type Timeline = { steps: TimedStep[]; total: number };

export type Frame = {
  stepIndex: number;
  done: Action[];
  current: { action: Action; progress: number } | null;
};

const MS_PER_CHARACTER = 65;
const STEP_PAUSE_MS = 500;

/** A step lasts as long as its drawing or its narration, whichever is longer. */
export function buildTimeline(script: LessonScript, locale: Locale): Timeline {
  let clock = 0;
  const steps = script.steps.map((step) => {
    const start = clock;
    const actions = step.actions.map((action) => {
      const timed = { action, start: clock, end: clock + action.duration_ms };
      clock = timed.end;
      return timed;
    });
    const speech = step.narration[locale].length * MS_PER_CHARACTER;
    clock = Math.max(clock, start + speech) + STEP_PAUSE_MS;
    return { id: step.id, start, end: clock, actions };
  });
  return { steps, total: clock };
}

export function stepAt(timeline: Timeline, time: number): number {
  const index = timeline.steps.findIndex((step) => time < step.end);
  return index === -1 ? timeline.steps.length - 1 : index;
}

export function frameAt(timeline: Timeline, time: number): Frame {
  const done: Action[] = [];
  let current: Frame["current"] = null;
  for (const step of timeline.steps) {
    for (const { action, start, end } of step.actions) {
      if (time >= end) done.push(action);
      else if (time > start) current = { action, progress: (time - start) / (end - start) };
    }
  }
  return { stepIndex: stepAt(timeline, time), done, current };
}
