import { describe, expect, it } from "vitest";

import en from "../../messages/en.json";
import hi from "../../messages/hi.json";
import ne from "../../messages/ne.json";
import { locales } from "@/i18n/locales";
import { MANUAL_TOTAL_PAGES } from "@/lib/manualPages";

import { allQuestions, chapters, findQuestion, findQuestionEntry } from "./catalog";

function flattenKeys(value: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, entry] of Object.entries(value)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (typeof entry === "string") {
      expect(entry.trim().length, `empty translation for ${full}`).toBeGreaterThan(0);
      keys.push(full);
    } else if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      keys.push(...flattenKeys(entry as Record<string, unknown>, full));
    }
  }
  return keys.sort();
}

describe("solution manual catalogue", () => {
  it("contains all 7 chapters and 132 questions with expected counts", () => {
    expect(chapters.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(chapters.map((c) => c.count)).toEqual([2, 22, 53, 14, 34, 4, 3]);
    expect(allQuestions).toHaveLength(132);
  });

  it("has non-empty en, hi and ne titles for every chapter, topic and question", () => {
    for (const chapter of chapters) {
      for (const locale of locales) {
        expect(chapter.title[locale].trim().length, `ch ${chapter.number} ${locale}`).toBeGreaterThan(0);
      }
      for (const topic of chapter.topics) {
        for (const locale of locales) {
          expect(topic.title[locale].trim().length, `topic ${topic.code} ${locale}`).toBeGreaterThan(0);
        }
        for (const question of topic.questions) {
          for (const locale of locales) {
            expect(question.title[locale].trim().length, `q ${question.id} ${locale}`).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("has unique ids, valid page spans inside each chapter, and working lookup links", () => {
    const seen = new Set<string>();
    for (const chapter of chapters) {
      expect(chapter.pages[0]).toBeGreaterThanOrEqual(1);
      expect(chapter.pages[1]).toBeGreaterThanOrEqual(chapter.pages[0]);
      expect(chapter.pages[1]).toBeLessThanOrEqual(MANUAL_TOTAL_PAGES);
      for (const topic of chapter.topics) {
        for (const question of topic.questions) {
          expect(seen.has(question.id), `duplicate id ${question.id}`).toBe(false);
          seen.add(question.id);
          expect(question.pages[0], `${question.id} start`).toBeGreaterThanOrEqual(chapter.pages[0]);
          expect(question.pages[1], `${question.id} end`).toBeLessThanOrEqual(chapter.pages[1]);
          expect(question.pages[0], `${question.id} order`).toBeLessThanOrEqual(question.pages[1]);
          expect(findQuestion(question.id)?.id).toBe(question.id);
        }
      }
    }
    const first = findQuestionEntry(allQuestions[0].id);
    const last = findQuestionEntry(allQuestions[allQuestions.length - 1].id);
    expect(first?.previous).toBeNull();
    expect(first?.next?.id).toBe(allQuestions[1].id);
    expect(last?.next).toBeNull();
    expect(last?.previous?.id).toBe(allQuestions[allQuestions.length - 2].id);
  });

  it("keeps message keys identical across en, hi and ne", () => {
    const enKeys = flattenKeys(en);
    expect(flattenKeys(hi)).toEqual(enKeys);
    expect(flattenKeys(ne)).toEqual(enKeys);
  });
});
