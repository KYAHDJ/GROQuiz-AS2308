"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Scale,
  Lock,
  Star,
  BookOpen,
  Play,
  RotateCcw,
  Trash2,
  ChevronRight,
  Shuffle,
  HardDrive,
} from "lucide-react";
import { useQuiz } from "@/context/QuizContext";
import type { HistoryRecord, QuizMode } from "@/lib/types";
import { APP_NAME } from "@/lib/brand";
import { COURSE_CODE, COURSE_TITLE, LESSONS, type Lesson } from "@/data/lessons";
import {
  buildQuiz,
  keyPointsMarkdown,
  poolFor,
  totalFor,
  type QuestionSet,
} from "@/data/lessonUtils";
import ConfirmModal from "./ConfirmModal";

const TIME_OPTIONS = [15, 30, 45, 60, 90];
const COUNT_OPTIONS: (number | "all")[] = ["all", 10, 20, 50];
const COUNT_KEY = "groquiz:count:v1";
const SET_KEY = "groquiz:set:v1";
const MIX_TOPIC = "All lessons (mix)";

const setSuffix = (set: QuestionSet) => (set === "full" ? " (Full set)" : "");
const topicFor = (l: Lesson, set: QuestionSet) =>
  `Lesson ${l.number}: ${l.title}${setSuffix(set)}`;

function BrandLogo({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-lg bg-gradient-to-br from-fuchsia-400 to-violet-500 flex items-center justify-center shrink-0"
    >
      <svg width={size * 0.5} height={size * 0.5} fill="none" viewBox="0 0 16 16">
        <path d="M8 1L10.5 6H15L11 9.5L12.5 15L8 12L3.5 15L5 9.5L1 6H5.5L8 1Z" fill="white" />
      </svg>
    </div>
  );
}

export default function LessonPicker({
  onReview,
}: {
  onReview?: (r: HistoryRecord) => void;
}) {
  const {
    state,
    setMode,
    setTimeLimit,
    loadQuestions,
    resumeRecord,
    previewRecord,
    history,
    deleteHistory,
  } = useQuiz();

  const [mode, setModeLocal] = useState<QuizMode>(state.mode);
  const [count, setCount] = useState<number | "all">("all");
  const [qset, setQset] = useState<QuestionSet>("important");
  const [showAll, setShowAll] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HistoryRecord | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COUNT_KEY);
      if (raw === "all") setCount("all");
      else if (raw && !Number.isNaN(Number(raw))) setCount(Number(raw));
      if (localStorage.getItem(SET_KEY) === "full") setQset("full");
    } catch {
      // storage unavailable; keep default
    }
  }, []);

  const chooseCount = (c: number | "all") => {
    setCount(c);
    try {
      localStorage.setItem(COUNT_KEY, String(c));
    } catch {
      // ignore
    }
  };

  const chooseSet = (s: QuestionSet) => {
    setQset(s);
    try {
      localStorage.setItem(SET_KEY, s);
    } catch {
      // ignore
    }
  };

  // Best finished score per topic, from local history.
  const bestByTopic = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of history) {
      if (r.unfinished) continue;
      const total = r.results.length || r.stats.answered;
      if (!total) continue;
      const correct = r.results.filter((x) => x.correct).length || r.stats.correct;
      const pct = Math.round((correct / total) * 100);
      m.set(r.topic, Math.max(m.get(r.topic) ?? 0, pct));
    }
    return m;
  }, [history]);

  const start = (lessons: Lesson[], topic: string, withKeyPoints: boolean) => {
    const { questions, hints } = buildQuiz(lessons, count, qset);
    if (questions.length === 0) return;
    loadQuestions(questions, {
      topics: topic,
      review: keyPointsMarkdown(lessons),
      hints,
      startScreen: withKeyPoints ? "review" : "quiz",
    });
  };

  const countLabel = (n: number) =>
    count === "all" ? n : Math.min(count, n);

  const visibleHistory = showAll ? history : history.slice(0, 5);
  const accFor = (r: HistoryRecord) => {
    const total = r.results.length || r.stats.answered;
    const correct = r.results.filter((x) => x.correct).length || r.stats.correct;
    return total ? Math.round((correct / total) * 100) : 0;
  };

  const scoreBadge = (pct: number | undefined) =>
    pct === undefined ? null : (
      <span
        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
          pct >= 85
            ? "bg-emerald-400/20 text-emerald-400"
            : pct >= 70
              ? "bg-amber-400/20 text-amber-400"
              : "bg-red-400/20 text-red-400"
        }`}
        title="Best score"
      >
        Best {pct}%
      </span>
    );

  return (
    <div className="min-h-full bg-[#151021] pb-16">
      {/* Top nav bar */}
      <header className="sticky top-0 z-30 bg-[#151021]/95 backdrop-blur-sm border-b border-[#3A2E50] px-4 md:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandLogo />
          <span className="text-xl font-bold text-[#F0EAF6] tracking-tight">{APP_NAME}</span>
        </div>
        <div
          className="flex items-center gap-2 rounded-full border border-[#3A2E50] bg-[#251C33] px-4 py-1.5"
          title="Progress and history are saved in this browser only"
        >
          <HardDrive size={13} className="text-emerald-400" />
          <span className="text-sm text-[#F0EAF6] whitespace-nowrap">Saved on this device</span>
        </div>
      </header>

      <main className="max-w-[672px] mx-auto px-4 pt-8 sm:pt-10 space-y-6 sm:space-y-8 screen-enter">
        {/* Hero */}
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-400">
            {COURSE_CODE}
          </p>
          <h1 className="text-fluid-hero font-extrabold text-[#F0EAF6] tracking-tight [overflow-wrap:anywhere]">
            {COURSE_TITLE}{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-violet-400">
              review quiz
            </span>
          </h1>
          <p className="text-fluid-base text-[#B8A9C8]">
            {totalFor("important")} important questions across {LESSONS.length} lessons
            (plus {totalFor("full") - totalFor("important")} bonus). Pick a lesson or mix them all.
          </p>
        </div>

        {/* Mode cards */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7FA0]">
            Select mode
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setModeLocal("balanced");
                setMode("balanced");
              }}
              className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                mode === "balanced"
                  ? "border-fuchsia-400 bg-fuchsia-400/10"
                  : "border-[#3A2E50] bg-[#251C33] hover:border-[#6E5F81]"
              }`}
            >
              {mode === "balanced" && (
                <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-fuchsia-400 flex items-center justify-center">
                  <Check size={12} strokeWidth={3} className="text-[#151021]" />
                </span>
              )}
              <div className="w-10 h-10 rounded-xl bg-fuchsia-400/20 flex items-center justify-center mb-3">
                <Scale size={20} className="text-fuchsia-400" />
              </div>
              <p className="font-bold text-[#F0EAF6] text-sm mb-1">Balanced</p>
              <p className="text-[#8D7FA0] text-xs leading-relaxed">
                Hints as time runs low, power-ups, your own timer
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setModeLocal("hard");
                setMode("hard");
              }}
              className={`relative p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                mode === "hard"
                  ? "border-red-400 bg-red-400/10"
                  : "border-[#3A2E50] bg-[#251C33] hover:border-[#6E5F81]"
              }`}
            >
              {mode === "hard" && (
                <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-red-400 flex items-center justify-center">
                  <Check size={12} strokeWidth={3} className="text-[#151021]" />
                </span>
              )}
              <div className="w-10 h-10 rounded-xl bg-red-400/20 flex items-center justify-center mb-3">
                <Lock size={20} className="text-red-400" />
              </div>
              <p className="font-bold text-[#F0EAF6] text-sm mb-1">Hard</p>
              <p className="text-[#8D7FA0] text-xs leading-relaxed">
                No hints, no power-ups, fixed 30s each
              </p>
            </button>
          </div>
        </div>

        {/* Time limit + question count */}
        <div className="space-y-5 bg-[#251C33] rounded-2xl p-5 border border-[#3A2E50]">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#F0EAF6]">
              {mode === "hard" ? "Time per question" : "Pick your time limit per question"}
            </p>
            <div className="flex gap-2 flex-wrap">
              {TIME_OPTIONS.map((t) => {
                const on = mode === "hard" ? t === 30 : state.timeLimit === t;
                const isFixed = mode === "hard";
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => !isFixed && setTimeLimit(t)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 ${
                      on
                        ? "bg-fuchsia-400 text-[#151021] font-bold"
                        : "bg-[#151021] border border-[#3A2E50] text-[#B8A9C8] hover:border-fuchsia-400/50 hover:text-[#F0EAF6]"
                    } ${isFixed && !on ? "opacity-40 cursor-not-allowed" : ""}`}
                    title={isFixed ? "Fixed at 30s in Hard mode" : `${t} seconds per question`}
                  >
                    {t}s
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#8D7FA0]">
              Time out = marked wrong, then a retry at the end.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#3A2E50] pt-4">
            <p className="text-sm font-semibold text-[#F0EAF6]">Question set</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["important", "Important", `${totalFor("important")} core questions`],
                  ["full", "Full set", `All ${totalFor("full")}, incl. bonus`],
                ] as const
              ).map(([key, label, sub]) => {
                const on = qset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => chooseSet(key)}
                    className={`rounded-xl px-3 py-2.5 text-left transition-all duration-150 border ${
                      on
                        ? "bg-fuchsia-400/15 border-fuchsia-400 text-[#F0EAF6]"
                        : "bg-[#151021] border-[#3A2E50] text-[#B8A9C8] hover:border-fuchsia-400/50"
                    }`}
                  >
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="block text-[11px] text-[#8D7FA0]">{sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-[#3A2E50] pt-4">
            <p className="text-sm font-semibold text-[#F0EAF6]">Questions per quiz</p>
            <div className="flex gap-2 flex-wrap">
              {COUNT_OPTIONS.map((c) => {
                const on = count === c;
                return (
                  <button
                    key={String(c)}
                    type="button"
                    onClick={() => chooseCount(c)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 ${
                      on
                        ? "bg-fuchsia-400 text-[#151021] font-bold"
                        : "bg-[#151021] border border-[#3A2E50] text-[#B8A9C8] hover:border-fuchsia-400/50 hover:text-[#F0EAF6]"
                    }`}
                  >
                    {c === "all" ? "All" : c}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#8D7FA0]">
              &quot;All&quot; uses every question in the chosen set. Order is shuffled each time.
            </p>
          </div>
        </div>

        {/* Mix all */}
        <div className="bg-gradient-to-br from-fuchsia-500/15 to-violet-500/15 border border-fuchsia-400/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-fuchsia-400/20 flex items-center justify-center shrink-0">
            <Shuffle size={20} className="text-fuchsia-300" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-[#F0EAF6]">Mix all lessons</p>
              {scoreBadge(bestByTopic.get(MIX_TOPIC + setSuffix(qset)))}
            </div>
            <p className="text-xs text-[#B8A9C8] mt-0.5">
              {countLabel(totalFor(qset))} questions, spread across all {LESSONS.length} lessons
            </p>
          </div>
          <button
            type="button"
            onClick={() => start(LESSONS, MIX_TOPIC + setSuffix(qset), false)}
            className="px-5 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-fuchsia-600 to-violet-500 text-white hover:from-fuchsia-500 hover:to-violet-400 transition-all flex items-center justify-center gap-2"
          >
            <Play size={15} />
            Start mix
          </button>
        </div>

        {/* Lessons */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7FA0]">
            Lessons
          </p>
          <div className="space-y-2">
            {LESSONS.map((l) => (
              <div
                key={l.id}
                className="group flex items-center gap-3 bg-[#251C33] rounded-xl pl-3 pr-2 py-3 border border-[#3A2E50] hover:border-[#6E5F81] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[#151021] border border-[#3A2E50] flex items-center justify-center shrink-0 text-sm font-bold text-fuchsia-300 tabular-nums">
                  {String(l.number).padStart(2, "0")}
                </div>
                <button
                  type="button"
                  onClick={() => start([l], topicFor(l, qset), true)}
                  className="flex-1 min-w-0 text-left"
                  title="Read the key points, then start the quiz"
                >
                  <p className="text-sm font-semibold text-[#F0EAF6] group-hover:text-white leading-snug [overflow-wrap:anywhere]">
                    {l.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-[#8D7FA0]">
                      {countLabel(poolFor(l, qset).length)} questions
                    </span>
                    {scoreBadge(bestByTopic.get(topicFor(l, qset)))}
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => start([l], topicFor(l, qset), true)}
                    aria-label={`Key points for lesson ${l.number}`}
                    title="Key points first"
                    className="w-9 h-9 flex items-center justify-center rounded-lg text-[#8D7FA0] hover:text-fuchsia-400 hover:bg-fuchsia-400/10 transition-colors"
                  >
                    <BookOpen size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => start([l], topicFor(l, qset), false)}
                    aria-label={`Start lesson ${l.number} quiz`}
                    title="Start quiz now"
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-fuchsia-400 text-[#151021] hover:bg-fuchsia-300 transition-colors"
                  >
                    <Play size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="space-y-3 screen-enter">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7FA0]">
                Recent quizzes
              </p>
              {history.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="text-xs text-fuchsia-400 hover:text-fuchsia-300 transition-colors"
                >
                  {showAll ? "Show recent" : "View all"}
                </button>
              )}
            </div>
            <div className="space-y-2">
              {visibleHistory.map((r) => {
                const acc = accFor(r);
                return (
                  <div
                    key={r.id}
                    className="group flex items-center justify-between gap-2 bg-[#251C33] rounded-xl pl-4 pr-2 py-3 border border-[#3A2E50] hover:border-[#6E5F81] transition-colors cursor-pointer"
                    onClick={() => (r.unfinished ? resumeRecord(r) : onReview?.(r))}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F0EAF6] group-hover:text-white transition-colors [overflow-wrap:anywhere] leading-snug">
                        {r.topic}
                      </p>
                      <p className="text-xs text-[#8D7FA0] mt-0.5">
                        {r.unfinished
                          ? `${r.results.length} done · ${r.questions.length} total`
                          : `${r.results.length} questions · ${r.points} pts · ${new Date(r.date).toLocaleDateString()}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {r.unfinished ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            resumeRecord(r);
                          }}
                          className="px-3 py-1.5 rounded-full text-xs font-bold transition-all bg-fuchsia-400 text-[#151021] hover:bg-fuchsia-300"
                        >
                          Continue
                        </button>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold mr-1 ${
                            acc >= 85
                              ? "bg-emerald-400/20 text-emerald-400"
                              : acc >= 70
                                ? "bg-amber-400/20 text-amber-400"
                                : "bg-red-400/20 text-red-400"
                          }`}
                        >
                          {acc}%
                        </span>
                      )}
                      {r.review ? (
                        <button
                          type="button"
                          aria-label="View key points"
                          title="Key points"
                          onClick={(e) => {
                            e.stopPropagation();
                            previewRecord(r);
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8D7FA0] hover:text-fuchsia-400 hover:bg-fuchsia-400/10 transition-colors"
                        >
                          <BookOpen size={15} />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        aria-label="Restart from beginning"
                        title="Start over"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadQuestions(r.questions, {
                            topics: r.topic,
                            review: r.review,
                            hints: r.hints,
                            startScreen: "quiz",
                          });
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[#8D7FA0] hover:text-fuchsia-400 hover:bg-fuchsia-400/10 transition-colors"
                      >
                        <RotateCcw size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete quiz"
                        title="Delete quiz"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(r);
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-[#6E5F81] hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                      <ChevronRight
                        size={16}
                        className="text-[#6E5F81] group-hover:text-[#8D7FA0] transition-colors"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="text-center mt-12 text-xs text-[#6E5F81] flex items-center justify-center gap-1.5">
        <Star size={10} className="text-violet-500" />
        {APP_NAME}
      </footer>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this quiz?"
        message={
          deleteTarget
            ? `"${deleteTarget.topic}" will be removed from your history. This can't be undone.`
            : undefined
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) deleteHistory(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
