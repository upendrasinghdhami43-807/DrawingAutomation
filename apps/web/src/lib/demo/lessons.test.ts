import { describe, expect, it } from "vitest";

import { locales } from "@/i18n/locales";
import { findQuestion } from "@/lib/catalog";
import { bounds, placeOnSheet } from "@/lib/lesson/geometry";
import type { Action, LessonScript, Point } from "@/lib/lesson/types";

import { defaultParams, demoLessons, findDemo, validateParams, type Params } from "./lessons";

const actions = (script: LessonScript) => script.steps.flatMap((step) => step.actions);
const labelled = (script: LessonScript, label: string): Point => {
  const found = actions(script).find((a) => a.type === "draw.point" && a.label === label);
  if (found?.type !== "draw.point") throw new Error(`no point ${label}`);
  return found.at;
};
const build = (id: string, params: Params) => findDemo(id)!.build(params);
const direction = (a: Action) =>
  a.type === "draw.segment" ? Math.atan2(a.to[1] - a.from[1], a.to[0] - a.from[0]) : NaN;

describe("demo constructions", () => {
  it("trisects the line with 60 degree lines", () => {
    const script = build("2.1-01", { length: 90 });
    expect(labelled(script, "D")[0]).toBeCloseTo(30);
    expect(labelled(script, "C")[0]).toBeCloseTo(60);
    const id = actions(script).find((a) => a.id === "ID")!;
    expect(direction(id)).toBeCloseTo((-2 * Math.PI) / 3);
  });

  it("divides into equal parts using true parallels", () => {
    const script = build("2.1-02", { length: 105, parts: 7 });
    for (let i = 1; i < 7; i++) expect(labelled(script, `${i}'`)[0]).toBeCloseTo(15 * i);
    const last = direction(actions(script).find((a) => a.id === "last")!);
    for (const parallel of actions(script).filter((a) => a.id.startsWith("parallel-"))) {
      expect(direction(parallel)).toBeCloseTo(last);
    }
  });

  it("divides in the ratio 2:3:4", () => {
    const script = build("2.1-03", { length: 90, a: 2, b: 3, c: 4 });
    expect(labelled(script, "2'")[0]).toBeCloseTo(20);
    expect(labelled(script, "5'")[0]).toBeCloseTo(50);
  });

  it("fits the sheet at 1:1 for the smallest and largest values", () => {
    for (const lesson of demoLessons) {
      for (const pick of ["min", "max", "default"] as const) {
        const params = Object.fromEntries(lesson.params.map((spec) => [spec.key, spec[pick]]));
        expect(placeOnSheet(bounds(lesson.build(params)), 1).fits, `${lesson.id} ${pick}`).toBe(true);
      }
    }
  });

  it("has a catalogue entry and narration in every language", () => {
    for (const lesson of demoLessons) {
      expect(findQuestion(lesson.id)).toBeDefined();
      for (const step of lesson.build(defaultParams(lesson)).steps) {
        for (const locale of locales) {
          expect(step.narration[locale]).toBeTruthy();
          expect(step.narration[locale]).not.toMatch(/\{|undefined/);
        }
      }
    }
  });

  it("rejects values outside the allowed ranges", () => {
    const ratio = findDemo("2.1-03")!;
    expect(validateParams(ratio, defaultParams(ratio))).toBeNull();
    expect(validateParams(ratio, { length: 100, a: 6, b: 6, c: 1 })).toBe("ratioTotal");
    expect(validateParams(ratio, { length: NaN, a: 2, b: 3, c: 4 })).toBe("invalid");
    expect(validateParams(ratio, { length: 100, a: 2.5, b: 3, c: 4 })).toBe("invalid");
  });
});
