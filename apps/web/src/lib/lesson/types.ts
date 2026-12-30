import type { Localized } from "@/i18n/locales";

/** Millimetres. Origin bottom-left, y up (see docs/DRAWING_ENGINE.md). */
export type Point = [number, number];

export type LineStyle = "object" | "construction";
export type Tool = "ruler" | "set_square" | "compass";

export type Action = { id: string; duration_ms: number } & (
  | { type: "draw.segment"; from: Point; to: Point; style: LineStyle; tool: Tool }
  | { type: "draw.arc"; center: Point; radius: number; start_angle: number; end_angle: number }
  | { type: "draw.point"; at: Point; label: string; label_offset: Point }
  | { type: "draw.dimension"; from: Point; to: Point; offset: number; text: string }
);

export type Step = {
  id: string;
  title: Localized;
  narration: Localized;
  actions: Action[];
};

export type LessonScript = {
  script_version: 1;
  steps: Step[];
};
