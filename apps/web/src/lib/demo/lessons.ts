import type { Localized } from "@/i18n/locales";
import { lerp, polar } from "@/lib/lesson/geometry";
import type { Action, LessonScript, LineStyle, Point, Step, Tool } from "@/lib/lesson/types";

export type ParamKey = "length" | "parts" | "a" | "b" | "c";
export type Params = Partial<Record<ParamKey, number>>;
export type ParamSpec = { key: ParamKey; min: number; max: number; default: number };

export type DemoLesson = {
  id: string;
  params: ParamSpec[];
  build: (params: Params) => LessonScript;
};

const round = (value: number) => String(Math.round(value * 10) / 10);

const text = (localized: Localized, values: Record<string, string | number>): Localized => {
  const fill = (template: string) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
  return { en: fill(localized.en), hi: fill(localized.hi), ne: fill(localized.ne) };
};

const segment = (
  id: string,
  from: Point,
  to: Point,
  tool: Tool = "ruler",
  style: LineStyle = "object",
): Action => ({
  id,
  type: "draw.segment",
  from,
  to,
  tool,
  style,
  duration_ms: Math.min(2000, 500 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 8),
});

const point = (label: string, at: Point, label_offset: Point): Action => ({
  id: `point-${label}`,
  type: "draw.point",
  at,
  label,
  label_offset,
  duration_ms: 250,
});

const dimension = (id: string, from: Point, to: Point, offset: number): Action => ({
  id,
  type: "draw.dimension",
  from,
  to,
  offset,
  text: round(to[0] - from[0]),
  duration_ms: 600,
});

function trisect({ length = 100 }: Params): LessonScript {
  const A: Point = [0, 0];
  const B: Point = [length, 0];
  const I: Point = [length / 2, (length / 2) * Math.tan(Math.PI / 6)];
  const D: Point = [length / 3, 0];
  const C: Point = [(2 * length) / 3, 0];
  const values = { length: round(length), part: round(length / 3) };

  const steps: Step[] = [
    {
      id: "s1",
      title: { en: "Draw line AB", hi: "रेखा AB खींचें", ne: "रेखा AB कोर्नुहोस्" },
      narration: text(
        {
          en: "Draw a horizontal line AB, {length} millimetres long.",
          hi: "{length} मिलीमीटर लंबी क्षैतिज रेखा AB खींचें।",
          ne: "{length} मिलिमिटर लामो तेर्सो रेखा AB कोर्नुहोस्।",
        },
        values,
      ),
      actions: [point("A", A, [-4, -1]), segment("AB", A, B), point("B", B, [4, -1])],
    },
    {
      id: "s2",
      title: { en: "Draw 30° lines", hi: "30° की रेखाएँ खींचें", ne: "30° का रेखा कोर्नुहोस्" },
      narration: {
        en: "Using the set square, draw lines at 30 degrees from A and from B. They meet at I.",
        hi: "सेट स्क्वेयर से A और B से 30 अंश पर रेखाएँ खींचें। वे बिंदु I पर मिलती हैं।",
        ne: "सेट स्क्वायरले A र B बाट 30 डिग्रीमा रेखा कोर्नुहोस्। ती बिन्दु I मा भेटिन्छन्।",
      },
      actions: [
        segment("AI", A, I, "set_square", "construction"),
        segment("BI", B, I, "set_square", "construction"),
        point("I", I, [0, 4]),
      ],
    },
    {
      id: "s3",
      title: { en: "Draw 60° lines", hi: "60° की रेखाएँ खींचें", ne: "60° का रेखा कोर्नुहोस्" },
      narration: {
        en: "From I, draw lines at 60 degrees to AB. They cut AB at D and at C.",
        hi: "I से AB पर 60 अंश बनाती रेखाएँ खींचें। वे AB को D और C पर काटती हैं।",
        ne: "I बाट AB सँग 60 डिग्री बनाउने रेखा कोर्नुहोस्। तिनले AB लाई D र C मा काट्छन्।",
      },
      actions: [
        segment("ID", I, D, "set_square", "construction"),
        point("D", D, [0, -4.5]),
        segment("IC", I, C, "set_square", "construction"),
        point("C", C, [0, -4.5]),
      ],
    },
    {
      id: "s4",
      title: { en: "Three equal parts", hi: "तीन बराबर भाग", ne: "तीन बराबर भाग" },
      narration: text(
        {
          en: "AD, DC and CB are equal. Each part is {part} millimetres.",
          hi: "AD, DC और CB बराबर हैं। हर भाग {part} मिलीमीटर है।",
          ne: "AD, DC र CB बराबर छन्। हरेक भाग {part} मिलिमिटर छ।",
        },
        values,
      ),
      actions: [
        dimension("dim-AD", A, D, -14),
        dimension("dim-DC", D, C, -14),
        dimension("dim-CB", C, B, -14),
      ],
    },
  ];
  return { script_version: 1, steps };
}

const AUXILIARY_ANGLE = 35;

/** Auxiliary line and parallels: cuts AB at cut/total for every cut. */
function divide(length: number, total: number, cuts: number[], conclusion: Step): LessonScript {
  const A: Point = [0, 0];
  const B: Point = [length, 0];
  const unit = Math.max(3, Math.round(length / total));
  const onAC = (i: number) => polar(A, unit * i, AUXILIARY_ANGLE);
  const C = polar(A, unit * total + 10, AUXILIARY_ANGLE);
  const marks = Array.from({ length: total }, (_, index) => index + 1);
  const values = { length: round(length), total, unit };

  const steps: Step[] = [
    {
      id: "s1",
      title: { en: "Draw line AB", hi: "रेखा AB खींचें", ne: "रेखा AB कोर्नुहोस्" },
      narration: text(
        {
          en: "Draw a horizontal line AB, {length} millimetres long.",
          hi: "{length} मिलीमीटर लंबी क्षैतिज रेखा AB खींचें।",
          ne: "{length} मिलिमिटर लामो तेर्सो रेखा AB कोर्नुहोस्।",
        },
        values,
      ),
      actions: [point("A", A, [-4, -1]), segment("AB", A, B), point("B", B, [4, -1])],
    },
    {
      id: "s2",
      title: { en: "Draw line AC", hi: "रेखा AC खींचें", ne: "रेखा AC कोर्नुहोस्" },
      narration: {
        en: "From A, draw a line AC at any sharp angle to AB.",
        hi: "A से AB के साथ कोई भी न्यून कोण बनाती रेखा AC खींचें।",
        ne: "A बाट AB सँग कुनै पनि न्यून कोण बनाउने रेखा AC कोर्नुहोस्।",
      },
      actions: [segment("AC", A, C, "ruler", "construction"), point("C", C, [3, 3])],
    },
    {
      id: "s3",
      title: { en: "Mark equal divisions", hi: "बराबर निशान लगाएँ", ne: "बराबर चिन्ह लगाउनुहोस्" },
      narration: text(
        {
          en: "Set the compass to {unit} millimetres. Starting at A, mark {total} equal divisions on AC.",
          hi: "कम्पास को {unit} मिलीमीटर पर रखें। A से शुरू करके AC पर {total} बराबर भाग काटें।",
          ne: "कम्पास {unit} मिलिमिटरमा मिलाउनुहोस्। A बाट सुरु गरेर AC मा {total} बराबर भाग काट्नुहोस्।",
        },
        values,
      ),
      actions: marks.flatMap((i): Action[] => [
        {
          id: `arc-${i}`,
          type: "draw.arc",
          center: onAC(i - 1),
          radius: unit,
          start_angle: AUXILIARY_ANGLE - 14,
          end_angle: AUXILIARY_ANGLE + 14,
          duration_ms: 450,
        },
        point(String(i), onAC(i), [-2.5, 3]),
      ]),
    },
    {
      id: "s4",
      title: { en: "Join the last mark to B", hi: "अंतिम निशान को B से मिलाएँ", ne: "अन्तिम चिन्हलाई B सँग जोड्नुहोस्" },
      narration: text(
        {
          en: "Join point {total} to B.",
          hi: "बिंदु {total} को B से मिलाएँ।",
          ne: "बिन्दु {total} लाई B सँग जोड्नुहोस्।",
        },
        values,
      ),
      actions: [segment("last", onAC(total), B, "ruler", "construction")],
    },
    {
      id: "s5",
      title: { en: "Draw parallel lines", hi: "समांतर रेखाएँ खींचें", ne: "समानान्तर रेखा कोर्नुहोस्" },
      narration: text(
        {
          en: "With set squares, draw lines parallel to the line from {total} to B. Mark where they cut AB.",
          hi: "सेट स्क्वेयर से {total} से B वाली रेखा के समांतर रेखाएँ खींचें। AB पर कटान बिंदु अंकित करें।",
          ne: "सेट स्क्वायरले {total} देखि B सम्मको रेखासँग समानान्तर रेखा कोर्नुहोस्। AB मा काटिएका बिन्दु चिन्ह लगाउनुहोस्।",
        },
        values,
      ),
      actions: cuts.flatMap((i) => {
        const onAB = lerp(A, B, i / total);
        return [
          segment(`parallel-${i}`, onAC(i), onAB, "set_square", "construction"),
          point(`${i}'`, onAB, [0, -4.5]),
        ];
      }),
    },
    conclusion,
  ];
  return { script_version: 1, steps };
}

function divideEqual({ length = 100, parts = 8 }: Params): LessonScript {
  const end: Point = [length / parts, 0];
  return divide(
    length,
    parts,
    Array.from({ length: parts - 1 }, (_, index) => index + 1),
    {
      id: "s6",
      title: { en: "Equal parts", hi: "बराबर भाग", ne: "बराबर भाग" },
      narration: text(
        {
          en: "AB is now divided into {parts} equal parts of {part} millimetres each.",
          hi: "अब AB, {part} मिलीमीटर के {parts} बराबर भागों में बँट गई है।",
          ne: "अब AB, {part} मिलिमिटरका {parts} बराबर भागमा बाँडियो।",
        },
        { parts, part: round(length / parts) },
      ),
      actions: [dimension("dim-part", [0, 0], end, -14), dimension("dim-AB", [0, 0], [length, 0], -24)],
    },
  );
}

function divideRatio({ length = 100, a = 2, b = 3, c = 4 }: Params): LessonScript {
  const total = a + b + c;
  const stops = [0, a, a + b, total].map((i): Point => [(length * i) / total, 0]);
  return divide(length, total, [a, a + b], {
    id: "s6",
    title: { en: "Parts in ratio", hi: "अनुपात में भाग", ne: "अनुपातमा भाग" },
    narration: text(
      {
        en: "AB is now divided in the ratio {a} is to {b} is to {c}.",
        hi: "अब AB, {a} : {b} : {c} के अनुपात में बँट गई है।",
        ne: "अब AB, {a} : {b} : {c} को अनुपातमा बाँडियो।",
      },
      { a, b, c },
    ),
    actions: [
      ...stops.slice(1).map((stop, i) => dimension(`dim-${i}`, stops[i], stop, -14)),
      dimension("dim-AB", [0, 0], [length, 0], -24),
    ],
  });
}

const length: ParamSpec = { key: "length", min: 40, max: 200, default: 100 };

export const demoLessons: DemoLesson[] = [
  { id: "2.1-01", params: [length], build: trisect },
  { id: "2.1-02", params: [length, { key: "parts", min: 2, max: 12, default: 8 }], build: divideEqual },
  {
    id: "2.1-03",
    params: [
      length,
      { key: "a", min: 1, max: 6, default: 2 },
      { key: "b", min: 1, max: 6, default: 3 },
      { key: "c", min: 1, max: 6, default: 4 },
    ],
    build: divideRatio,
  },
];

export const findDemo = (id: string) => demoLessons.find((lesson) => lesson.id === id);

export const defaultParams = (lesson: DemoLesson): Params =>
  Object.fromEntries(lesson.params.map((spec) => [spec.key, spec.default]));

export type ParamError = "invalid" | "ratioTotal";

export function validateParams(lesson: DemoLesson, params: Params): ParamError | null {
  const inRange = lesson.params.every((spec) => {
    const value = params[spec.key];
    const whole = spec.key === "length" || Number.isInteger(value);
    return value !== undefined && value >= spec.min && value <= spec.max && whole;
  });
  if (!inRange) return "invalid";
  const ratio = (params.a ?? 0) + (params.b ?? 0) + (params.c ?? 0);
  return ratio > 12 ? "ratioTotal" : null;
}
