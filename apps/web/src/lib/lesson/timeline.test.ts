import { describe, expect, it } from "vitest";

import en from "../../../messages/en.json";
import hi from "../../../messages/hi.json";
import ne from "../../../messages/ne.json";
import { checkFile } from "@/lib/upload";

import { buildTimeline, frameAt } from "./timeline";
import type { LessonScript } from "./types";

const words = { en: "Draw.", hi: "Draw.", ne: "Draw." };
const script: LessonScript = {
  script_version: 1,
  steps: ["s1", "s2"].map((id) => ({
    id,
    title: words,
    narration: words,
    actions: [
      { id: `${id}-line`, type: "draw.segment", from: [0, 0], to: [10, 0], tool: "ruler", style: "object", duration_ms: 1000 },
    ],
  })),
};

describe("timeline", () => {
  const timeline = buildTimeline(script, "en");

  it("shows finished actions fully and the current one partly", () => {
    const frame = frameAt(timeline, timeline.steps[1].start + 500);
    expect(frame.stepIndex).toBe(1);
    expect(frame.done.map((a) => a.id)).toEqual(["s1-line"]);
    expect(frame.current?.progress).toBeCloseTo(0.5);
  });

  it("shows everything at the end", () => {
    const frame = frameAt(timeline, timeline.total);
    expect(frame.done).toHaveLength(2);
    expect(frame.current).toBeNull();
    expect(frame.stepIndex).toBe(1);
  });

  it("waits for long narration", () => {
    const long = { ...words, en: "a".repeat(100) };
    const slow = buildTimeline({ ...script, steps: [{ ...script.steps[0], narration: long }] }, "en");
    expect(slow.total).toBeGreaterThan(6000);
  });
});

const keys = (value: object, prefix = ""): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

it("has the same messages in all three languages", () => {
  expect(keys(hi)).toEqual(keys(en));
  expect(keys(ne)).toEqual(keys(en));
});

it("checks upload type and size", () => {
  expect(checkFile({ type: "image/png", size: 100 })).toBeNull();
  expect(checkFile({ type: "text/plain", size: 100 })).toBe("badType");
  expect(checkFile({ type: "application/pdf", size: 11 * 1024 * 1024 })).toBe("tooLarge");
});
