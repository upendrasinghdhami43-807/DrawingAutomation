import type { Action, LessonScript, Point } from "./types";

export const SHEET = { width: 297, height: 210, border: 10, titleBlock: 16 };

export type Box = { minX: number; minY: number; maxX: number; maxY: number };
export type Placement = { scale: number; dx: number; dy: number };

export const lerp = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export const polar = (center: Point, radius: number, degrees: number): Point => {
  const radians = (degrees * Math.PI) / 180;
  return [center[0] + radius * Math.cos(radians), center[1] + radius * Math.sin(radians)];
};

function extent(action: Action): Point[] {
  switch (action.type) {
    case "draw.segment":
      return [action.from, action.to];
    case "draw.arc":
      return [
        polar(action.center, action.radius, action.start_angle),
        polar(action.center, action.radius, action.end_angle),
      ];
    case "draw.point":
      return [action.at];
    case "draw.dimension":
      return [
        [action.from[0], action.from[1] + action.offset],
        [action.to[0], action.to[1] + action.offset],
      ];
  }
}

export function bounds(script: LessonScript): Box {
  const points = script.steps.flatMap((step) => step.actions.flatMap(extent));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

const MARGIN = 6;
const usableWidth = SHEET.width - 2 * (SHEET.border + MARGIN);
const usableBottom = SHEET.border + SHEET.titleBlock + MARGIN;
const usableHeight = SHEET.height - SHEET.border - MARGIN - usableBottom;

/** Centres the drawing in the free area of the sheet at the chosen scale. */
export function placeOnSheet(box: Box, scale: number): Placement & { fits: boolean } {
  const width = (box.maxX - box.minX) * scale;
  const height = (box.maxY - box.minY) * scale;
  return {
    scale,
    dx: SHEET.width / 2 - ((box.minX + box.maxX) / 2) * scale,
    dy: usableBottom + usableHeight / 2 - ((box.minY + box.maxY) / 2) * scale,
    fits: width <= usableWidth && height <= usableHeight,
  };
}

export const onSheet = ([x, y]: Point, { scale, dx, dy }: Placement): Point => [
  x * scale + dx,
  y * scale + dy,
];

export type View = { x: number; y: number; width: number; height: number };

/** SVG viewBox around the placed drawing, keeping the sheet's proportions. */
export function viewOfDrawing(box: Box, placement: Placement, padding = 12): View {
  const [left, bottom] = onSheet([box.minX, box.minY], placement);
  const [right, top] = onSheet([box.maxX, box.maxY], placement);
  const ratio = SHEET.width / SHEET.height;
  const width = Math.max(right - left + 2 * padding, (top - bottom + 2 * padding) * ratio);
  const height = width / ratio;
  return {
    x: (left + right) / 2 - width / 2,
    y: SHEET.height - (bottom + top) / 2 - height / 2,
    width,
    height,
  };
}
