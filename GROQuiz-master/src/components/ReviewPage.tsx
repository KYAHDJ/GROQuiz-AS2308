"use client";

import { useMemo } from "react";
import { ArrowLeft, BookOpen, Play } from "lucide-react";
import { useQuiz } from "@/context/QuizContext";
import { APP_NAME } from "@/lib/brand";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    const bold = part.match(/^\*\*(.+)\*\*$/);
    if (bold) {
      return (
        <strong key={i} className="text-[#F0EAF6] font-semibold">
          {bold[1]}
        </strong>
      );
    }
    const italic = part.match(/^\*(.+)\*$/);
    if (italic) {
      return (
        <em key={i} className="text-[#F0EAF6]/80">
          {italic[1]}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function ReviewBody({ text }: { text: string }) {
  const blocks = useMemo(() => {
    const lines = text.split(/\r?\n/);
    const out: React.ReactNode[] = [];
    let key = 0;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      key += 1;

      if (/^-{3,}$/.test(line)) {
        out.push(
          <hr key={key} className="border-[#3A2E50] my-6" />
        );
        continue;
      }

      const heading = line.match(/^\*\*(.+)\*\*$/);
      if (heading) {
        out.push(
          <h2
            key={key}
            className="text-base font-bold text-fuchsia-300 mt-6 mb-2 tracking-tight [overflow-wrap:anywhere]"
          >
            {renderInline(heading[1])}
          </h2>
        );
        continue;
      }

      const bullet = line.match(/^\*+\s*(.*)$/) || line.match(/^[-•]\s+(.*)$/);
      if (bullet) {
        out.push(
          <p
            key={key}
            className="flex items-start gap-2.5 text-sm text-[#B8A9C8] leading-relaxed py-1 [overflow-wrap:anywhere]"
          >
            <span className="shrink-0 mt-0.5 text-fuchsia-400">•</span>
            <span className="flex-1 min-w-0">{renderInline(bullet[1])}</span>
          </p>
        );
        continue;
      }

      out.push(
        <p
          key={key}
          className="text-sm text-[#B8A9C8] leading-relaxed py-1 [overflow-wrap:anywhere]"
        >
          {renderInline(line)}
        </p>
      );
    }

    return out;
  }, [text]);

  return <div className="space-y-0.5">{blocks}</div>;
}

export default function ReviewPage() {
  const { state, setScreen, exitToLanding } = useQuiz();
  const total = state.questions.length;
  const topic = state.currentTopics;

  return (
    <div className="min-h-dvh bg-[#151021] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#151021]/95 backdrop-blur-sm border-b border-[#3A2E50] px-4 md:px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={exitToLanding}
          aria-label="Back to home"
          className="w-9 h-9 shrink-0 rounded-xl border border-[#3A2E50] flex items-center justify-center text-[#8D7FA0] hover:text-[#F0EAF6] hover:border-[#6E5F81] transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-fuchsia-400/15 flex items-center justify-center shrink-0">
            <BookOpen size={16} className="text-fuchsia-400" />
          </div>
          <p className="text-[#F0EAF6] font-bold text-base truncate [overflow-wrap:anywhere]">
            {topic || "Review guide"}
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-full text-xs font-bold border border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-400 whitespace-nowrap">
          {total} question{total === 1 ? "" : "s"}
        </span>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 sm:py-10 screen-enter">
        <div className="text-center space-y-1 mb-6">
          <p className="text-sm font-semibold text-[#8D7FA0] uppercase tracking-widest">
            Key points
          </p>
          <h1 className="text-fluid-grade font-extrabold text-[#F0EAF6] [overflow-wrap:anywhere]">
            Key points first, then the quiz
          </h1>
          <p className="text-sm text-[#8D7FA0]">
            Skim the key points from the handout, then start when you're ready.
          </p>
        </div>

        {state.review ? (
          <div className="bg-[#251C33] rounded-2xl border border-[#3A2E50] p-5 sm:p-6">
            <ReviewBody text={state.review} />
          </div>
        ) : (
          <div className="bg-[#251C33] rounded-2xl border border-[#3A2E50] p-6 text-sm text-[#B8A9C8]">
            No key points were saved for this quiz.
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setScreen("quiz")}
            className="flex-1 py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-fuchsia-600 via-fuchsia-500 to-violet-500 text-white hover:from-fuchsia-500 hover:via-fuchsia-400 hover:to-violet-400 transition-all shadow-lg shadow-fuchsia-500/20 flex items-center justify-center gap-2"
          >
            <Play size={18} />
            Start Quiz
          </button>
          <button
            type="button"
            onClick={exitToLanding}
            className="flex-1 py-4 rounded-2xl font-bold text-base border-2 border-[#3A2E50] text-[#F0EAF6] hover:border-[#6E5F81] hover:bg-[#251C33] transition-all"
          >
            Back to Home
          </button>
        </div>
      </main>

      <footer className="text-center py-4 text-xs text-[#3A2E50]">
        {APP_NAME}
      </footer>
    </div>
  );
}