import type { FlashcardQuestion, QuestionResult } from "@/lib/types";
import { LESSONS, type Lesson } from "./lessons";

const lessonById = new Map(LESSONS.map((l) => [l.id, l]));

/** Question ids look like "L03-Q012" -> lesson-03 */
export function lessonForQuestionId(questionId: string): Lesson | undefined {
  const m = /^L(\d+)-/.exec(questionId);
  if (!m) return undefined;
  return lessonById.get(`lesson-${m[1].padStart(2, "0")}`);
}

export function lessonLabelFor(questionId: string): string {
  const l = lessonForQuestionId(questionId);
  return l ? `Lesson ${l.number} · ${l.short}` : "Quiz";
}

/** "important" = core questions only (default). "full" = every question. */
export type QuestionSet = "important" | "full";

export function poolFor(lesson: Lesson, set: QuestionSet) {
  return set === "full" ? lesson.questions : lesson.questions.filter((q) => q.important);
}

export function totalFor(set: QuestionSet): number {
  return LESSONS.reduce((n, l) => n + poolFor(l, set).length, 0);
}

export const TOTAL_QUESTIONS = totalFor("full");

/** Key points of one or more lessons as the markdown the review page reads. */
export function keyPointsMarkdown(lessons: Lesson[]): string {
  return lessons
    .map((l) => {
      const head = lessons.length > 1 ? `**Lesson ${l.number}: ${l.title}**\n\n` : "";
      const body = l.keyPoints
        .map((s) => `**${s.heading}**\n${s.bullets.map((b) => `- ${b}`).join("\n")}`)
        .join("\n\n");
      return head + body;
    })
    .join("\n\n---\n\n");
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffle a question's options so the answer isn't always in the same spot. */
function shuffleOptions(q: FlashcardQuestion): FlashcardQuestion {
  const correct = q.options[q.correctIndex];
  const options = shuffle(q.options);
  return { ...q, options, correctIndex: options.indexOf(correct) };
}

/**
 * Builds a quiz from the chosen lessons.
 * count = "all" uses every question; a number picks that many at random.
 * For several lessons, questions are spread evenly across them.
 */
export function buildQuiz(
  lessons: Lesson[],
  count: number | "all",
  set: QuestionSet = "important"
): { questions: FlashcardQuestion[]; hints: Record<string, string> } {
  let picked: Lesson["questions"] = [];
  const pools = lessons.map((l) => shuffle(poolFor(l, set)));
  const total = pools.reduce((n, p) => n + p.length, 0);
  const want = count === "all" ? total : Math.min(count, total);

  // Round-robin so a 'mix' quiz covers every lesson.
  let round = 0;
  while (picked.length < want) {
    let added = false;
    for (const p of pools) {
      if (picked.length >= want) break;
      if (round < p.length) {
        picked.push(p[round]);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  picked = shuffle(picked);

  const questions: FlashcardQuestion[] = picked.map((q) =>
    shuffleOptions({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      initialDifficulty: 3,
      hint: q.hint,
    })
  );
  const hints: Record<string, string> = {};
  for (const q of picked) hints[q.id] = q.hint;
  return { questions, hints };
}

export interface LessonScore {
  lessonId: string;
  label: string;
  correct: number;
  total: number;
  pct: number;
}

/** Accuracy per lesson, using each question's first attempt. */
export function lessonBreakdown(
  questions: FlashcardQuestion[],
  results: QuestionResult[]
): LessonScore[] {
  const first = new Map<string, QuestionResult>();
  for (const r of results) if (!first.has(r.questionId)) first.set(r.questionId, r);
  const asked = new Set(questions.map((q) => q.id));
  const acc = new Map<string, LessonScore>();
  for (const [qid, r] of first) {
    if (!asked.has(qid)) continue;
    const l = lessonForQuestionId(qid);
    const key = l?.id ?? "other";
    const cur =
      acc.get(key) ??
      {
        lessonId: key,
        label: l ? `Lesson ${l.number} · ${l.short}` : "Other",
        correct: 0,
        total: 0,
        pct: 0,
      };
    cur.total += 1;
    if (r.correct) cur.correct += 1;
    acc.set(key, cur);
  }
  return [...acc.values()]
    .map((s) => ({ ...s, pct: s.total ? Math.round((s.correct / s.total) * 100) : 0 }))
    .sort((a, b) => a.lessonId.localeCompare(b.lessonId));
}
