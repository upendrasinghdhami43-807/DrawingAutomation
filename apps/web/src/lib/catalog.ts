import manual from "../../../../data/catalogue/manual.json";
import type { Localized } from "@/i18n/locales";

export type PageSpan = [number, number];
export type Question = { id: string; pages: PageSpan; title: Localized };
export type Topic = { code: string; title: Localized; questions: Question[] };
export type Chapter = {
  number: number;
  marks: number | null;
  pages: PageSpan;
  count: number;
  title: Localized;
  topics: Topic[];
};
export type QuestionEntry = {
  chapter: Chapter;
  topic: Topic;
  question: Question;
  previous: Question | null;
  next: Question | null;
};

const toSpan = (pages: number[]): PageSpan => [pages[0], pages[1]];

export const chapters: Chapter[] = manual.chapters.map((chapter) => {
  const topics: Topic[] = chapter.topics.map((topic) => ({
    code: topic.code,
    title: topic.title,
    questions: topic.questions.map((question) => ({
      id: question.id,
      pages: toSpan(question.pages),
      title: question.title,
    })),
  }));
  const count = topics.reduce((sum, topic) => sum + topic.questions.length, 0);
  return {
    number: chapter.number,
    marks: chapter.marks,
    pages: toSpan(chapter.pages),
    count,
    title: chapter.title,
    topics,
  };
});

export const allQuestions: Question[] = chapters.flatMap((chapter) =>
  chapter.topics.flatMap((topic) => topic.questions),
);

const questionIndex = new Map<string, QuestionEntry>();
let cursor = 0;
for (const chapter of chapters) {
  for (const topic of chapter.topics) {
    for (const question of topic.questions) {
      questionIndex.set(question.id, {
        chapter,
        topic,
        question,
        previous: cursor > 0 ? allQuestions[cursor - 1] : null,
        next: cursor + 1 < allQuestions.length ? allQuestions[cursor + 1] : null,
      });
      cursor += 1;
    }
  }
}

export const findQuestion = (id: string): Question | undefined => questionIndex.get(id)?.question;

export const findQuestionEntry = (id: string): QuestionEntry | undefined => questionIndex.get(id);
