import type { Localized } from "@/i18n/locales";

export type Question = { id: string; title: Localized };
export type Topic = { code: string; title: Localized; questions: Question[] };
export type Chapter = {
  number: number;
  marks: number | null;
  pages: [number, number];
  count: number;
  title: Localized;
  topics: Topic[];
};

const q = (id: string, en: string, hi: string, ne: string): Question => ({
  id,
  title: { en, hi, ne },
});

const geometry: Topic[] = [
  {
    code: "2.1",
    title: { en: "Geometrical construction", hi: "ज्यामितीय रचना", ne: "ज्यामितीय रचना" },
    questions: [
      q("2.1-01", "Trisect a straight line", "रेखा को तीन बराबर भागों में बाँटें", "रेखालाई तीन बराबर भागमा बाँड्नुहोस्"),
      q("2.1-02", "Divide a line into equal parts", "रेखा को बराबर भागों में बाँटें", "रेखालाई बराबर भागमा बाँड्नुहोस्"),
      q("2.1-03", "Divide a line in a given ratio", "रेखा को दिए अनुपात में बाँटें", "रेखालाई दिइएको अनुपातमा बाँड्नुहोस्"),
      q("2.1-04", "Trisect an acute angle", "न्यून कोण के तीन बराबर भाग करें", "न्यून कोणलाई तीन बराबर भाग गर्नुहोस्"),
      q("2.1-05", "Trisect an obtuse angle", "अधिक कोण के तीन बराबर भाग करें", "अधिक कोणलाई तीन बराबर भाग गर्नुहोस्"),
      q("2.1-06", "Pentagon inside a circle", "वृत्त के अंदर पंचभुज", "वृत्तभित्र पञ्चभुज"),
      q("2.1-07", "Pentagon on a given side", "दी गई भुजा पर पंचभुज", "दिइएको भुजामा पञ्चभुज"),
    ],
  },
  {
    code: "2.2",
    title: { en: "Tangents", hi: "स्पर्श रेखाएँ", ne: "स्पर्श रेखाहरू" },
    questions: [
      q("2.2-01", "External common tangent", "बाह्य उभयनिष्ठ स्पर्श रेखा", "बाह्य साझा स्पर्श रेखा"),
      q("2.2-02", "Internal common tangent", "आंतरिक उभयनिष्ठ स्पर्श रेखा", "आन्तरिक साझा स्पर्श रेखा"),
    ],
  },
  {
    code: "2.3",
    title: { en: "Conic sections", hi: "शांकव", ne: "शंकु खण्ड" },
    questions: [
      q("2.3-01", "Ellipse by four centres", "चार केंद्र विधि से दीर्घवृत्त", "चार केन्द्र विधिले दीर्घवृत्त"),
      q("2.3-02", "Parabola by tangent method", "स्पर्श रेखा विधि से परवलय", "स्पर्श रेखा विधिले परवलय"),
      q("2.3-03", "Hyperbola by eccentricity", "उत्केन्द्रता से अतिपरवलय", "उत्केन्द्रताबाट अतिपरवलय"),
    ],
  },
  {
    code: "2.4",
    title: { en: "Curves and helix", hi: "वक्र और कुंडलिनी", ne: "वक्र र हेलिक्स" },
    questions: [
      q("2.4-01", "Cycloid, one turn", "साइक्लॉइड, एक चक्कर", "साइक्लोइड, एक फन्को"),
      q("2.4-02", "Cycloid, one and a half turns", "साइक्लॉइड, डेढ़ चक्कर", "साइक्लोइड, डेढ फन्को"),
      q("2.4-03", "Archimedean spiral, one turn", "आर्किमिडीज़ सर्पिल, एक चक्कर", "आर्किमिडिज स्पाइरल, एक फन्को"),
      q("2.4-04", "Archimedean spiral, one and a half turns", "आर्किमिडीज़ सर्पिल, डेढ़ चक्कर", "आर्किमिडिज स्पाइरल, डेढ फन्को"),
      q("2.4-05", "Involute of a pentagon", "पंचभुज का इन्वोल्यूट", "पञ्चभुजको इन्भोल्युट"),
      q("2.4-06", "Involute of a circle", "वृत्त का इन्वोल्यूट", "वृत्तको इन्भोल्युट"),
      q("2.4-07", "Cylindrical helix, one turn", "बेलनाकार कुंडलिनी, एक चक्कर", "बेलनाकार हेलिक्स, एक फन्को"),
      q("2.4-08", "Cylindrical helix, one and a half turns", "बेलनाकार कुंडलिनी, डेढ़ चक्कर", "बेलनाकार हेलिक्स, डेढ फन्को"),
      q("2.4-09", "Cylindrical helix, two turns", "बेलनाकार कुंडलिनी, दो चक्कर", "बेलनाकार हेलिक्स, दुई फन्को"),
      q("2.4-10", "Conical helix, one turn", "शंक्वाकार कुंडलिनी, एक चक्कर", "शंक्वाकार हेलिक्स, एक फन्को"),
    ],
  },
];

export const chapters: Chapter[] = [
  {
    number: 1,
    marks: 0,
    pages: [5, 5],
    count: 2,
    title: { en: "Sheet preparation and lettering", hi: "शीट तैयारी और अक्षर लेखन", ne: "पाना तयारी र अक्षर लेखन" },
    topics: [],
  },
  {
    number: 2,
    marks: 20,
    pages: [6, 18],
    count: 22,
    title: { en: "Applied geometry", hi: "अनुप्रयुक्त ज्यामिति", ne: "प्रयोगात्मक ज्यामिति" },
    topics: geometry,
  },
  {
    number: 3,
    marks: 35,
    pages: [19, 44],
    count: 53,
    title: { en: "Orthographic projection", hi: "लंबकोणीय प्रक्षेप", ne: "अर्थोग्राफिक प्रक्षेपण" },
    topics: [],
  },
  {
    number: 4,
    marks: 15,
    pages: [45, 62],
    count: 14,
    title: { en: "Surface development", hi: "पृष्ठ विकास", ne: "सतह विकास" },
    topics: [],
  },
  {
    number: 5,
    marks: 20,
    pages: [63, 80],
    count: 34,
    title: { en: "Pictorial projection", hi: "चित्रीय प्रक्षेप", ne: "चित्रात्मक प्रक्षेपण" },
    topics: [],
  },
  {
    number: 6,
    marks: null,
    pages: [81, 84],
    count: 4,
    title: { en: "Sectional views", hi: "काट दृश्य", ne: "काट दृश्य" },
    topics: [],
  },
  {
    number: 7,
    marks: 10,
    pages: [85, 88],
    count: 3,
    title: { en: "Graphical symbols", hi: "ग्राफ़िकल प्रतीक", ne: "ग्राफिकल सङ्केत" },
    topics: [],
  },
];

export const findQuestion = (id: string) =>
  chapters.flatMap((c) => c.topics.flatMap((t) => t.questions)).find((question) => question.id === id);
