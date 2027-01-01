"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import type { Quiz, QuizQuestion } from "@/lib/gemini";
import { saveReflection } from "@/lib/reflections";
import { useDialog } from "@/lib/use-dialog";

type Phase = "loading" | "quiz" | "conclusion" | "result";

export default function QuizModal({
  open,
  articleUrl,
  articleTitle,
  bodyHtml,
  onClose,
}: {
  open: boolean;
  articleUrl: string;
  articleTitle: string;
  bodyHtml?: string;
  onClose: () => void;
}) {
  const dialogRef = useDialog(open, onClose);
  const inFlightRef = useRef(false);

  const [phase, setPhase] = useState<Phase>("loading");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [conclusion, setConclusion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);

  const ensureLoaded = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setPhase("loading");
    setError(null);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: articleUrl, title: articleTitle, bodyHtml }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error && !data.quiz) {
        setError(String(data.error));
        setPhase("loading");
        return;
      }
      if (!data.quiz) {
        setError(String(data.error || "Could not generate quiz"));
        return;
      }
      if (data.fallback) setFallbackNote(String(data.error || ""));
      setQuiz(data.quiz as Quiz);
      setAnswers(new Array((data.quiz as Quiz).questions.length).fill(-1));
      setStep(0);
      setPhase("quiz");
    } catch (e) {
      setError(String(e));
    } finally {
      inFlightRef.current = false;
    }
  };

  // Every open is a fresh quiz: reset prior result, then fetch new questions.
  useEffect(() => {
    if (!open) return;
    setPhase("loading");
    setQuiz(null);
    setAnswers([]);
    setStep(0);
    setConclusion("");
    setError(null);
    setFallbackNote(null);
    void ensureLoaded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const totalQuestions = quiz?.questions.length ?? 3;
  const progress = quiz
    ? ((step + (phase === "result" ? 1 : 0)) / (totalQuestions + 1)) * 100
    : 0;

  const pick = (idx: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = idx;
      return next;
    });
  };

  const nextStep = () => {
    if (step < (quiz?.questions.length ?? 0) - 1) {
      setStep((s) => s + 1);
    } else {
      setPhase("conclusion");
    }
  };

  const score = quiz
    ? quiz.questions.reduce((n, q, i) => n + (answers[i] === q.answerIndex ? 1 : 0), 0)
    : 0;

  const submitConclusion = () => {
    saveReflection({
      articleId: articleUrl,
      articleUrl,
      articleTitle,
      text: conclusion.trim(),
      score,
    });
    setPhase("result");
  };

  const q: QuizQuestion | undefined = quiz?.questions[step];

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-[#070d24]/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Article quiz"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-soft flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-[#fff6e3] text-[#0f1b3e] shadow-[var(--elev-lg)] sm:rounded-[28px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-black/10 bg-[#0f1b3e] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ffc94d] text-[#0f1b3e]">
              <Sparkles className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-black leading-tight text-white">Quick check</h2>
              <p className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-snug text-white/65">
                {articleTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Close quiz"
          >
            <X className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>

        {/* Progress */}
        {quiz && (
          <div className="px-5 pt-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-[var(--ink-soft)]">
              <span>
                {phase === "quiz" && `Question ${step + 1} of ${totalQuestions}`}
                {phase === "conclusion" && "Your conclusion"}
                {phase === "result" && "Results"}
              </span>
              <span className="tnum font-black text-[#0f1b3e]">{score}/{totalQuestions}</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#ffc94d] transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(6, Math.min(100, progress))}%` }}
              />
            </div>
          </div>
        )}

        <div
          className="skim-scroll flex-1 overflow-y-auto overscroll-contain px-5 py-4"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          {phase === "loading" && (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffc94d]/20 text-[#a9760f]">
                <Sparkles className="h-7 w-7 animate-pulse" strokeWidth={2} aria-hidden="true" />
              </span>
              <p className="font-display text-lg font-bold">Crafting your quiz…</p>
              <p className="max-w-xs text-xs font-semibold leading-relaxed text-[var(--ink-soft)]">
                Reading the story and picking three questions to help it stick.
              </p>
              {error && (
                <>
                  <p className="max-w-xs text-sm font-bold text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => void ensureLoaded()}
                    className="mt-1 rounded-full bg-[#0f1b3e] px-5 py-2.5 text-sm font-extrabold text-[#ffc94d] transition-transform active:scale-95"
                  >
                    Try again
                  </button>
                </>
              )}
            </div>
          )}

          {phase === "quiz" && quiz && q && (
            <div>
              <h3 className="font-display text-lg font-bold leading-snug">{q.question}</h3>
              {fallbackNote && (
                <p className="mt-2 rounded-xl bg-[#ffc94d]/20 px-3 py-2 text-[11px] font-bold leading-snug text-[#8a5a12]">
                  Basic quiz mode — AI questions are unavailable right now.
                </p>
              )}
              <div className="mt-4 flex flex-col gap-2.5">
                {q.options.map((opt, i) => {
                  const selected = answers[step] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => pick(i)}
                      aria-pressed={selected}
                      className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold leading-snug transition-colors duration-150 ${
                        selected
                          ? "border-[#0f1b3e] bg-[#0f1b3e] text-white shadow-[var(--elev-sm)]"
                          : "border-black/10 bg-white/70 text-[#0f1b3e] hover:border-[#ffc94d] hover:bg-[#ffc94d]/10"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-black ${
                          selected ? "bg-[#ffc94d] text-[#0f1b3e]" : "bg-[#ffc94d]/25 text-[#8a5a12]"
                        }`}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={answers[step] === -1}
                  className="flex-1 rounded-full bg-[#0f1b3e] py-3 text-sm font-black text-[#ffc94d] transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#0f1b3e]/12 disabled:text-[#0f1b3e]/35"
                >
                  {step === (quiz?.questions.length ?? 0) - 1 ? "Next: Conclusion →" : "Next →"}
                </button>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="rounded-full border-2 border-black/10 px-5 py-3 text-sm font-extrabold text-[#0f1b3e] transition-colors hover:bg-black/5"
                  >
                    Back
                  </button>
                )}
              </div>
              <p className="mt-2 text-center text-[11px] font-bold text-[#0f1b3e]/45">
                Pick an answer to continue
              </p>
            </div>
          )}

          {phase === "conclusion" && quiz && (
            <div>
              <h3 className="font-display text-lg font-bold leading-snug">
                {quiz.conclusionPrompt}
              </h3>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-[var(--ink-soft)]">
                Write it in your own words — saved for your future profile, private by default.
              </p>
              <textarea
                value={conclusion}
                onChange={(e) => setConclusion(e.target.value)}
                placeholder="Your takeaway…"
                aria-label="Your takeaway"
                rows={5}
                className="mt-3 w-full resize-y rounded-2xl border-2 border-black/10 bg-white px-4 py-3 text-[15px] leading-relaxed text-[#0f1b3e] outline-none transition-colors placeholder:text-[#0f1b3e]/35 focus:border-[#ffc94d]"
              />
              <p className="mt-1 text-right text-[11px] font-bold text-[#0f1b3e]/45">
                {conclusion.trim().length} chars
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={submitConclusion}
                  disabled={!conclusion.trim()}
                  className="flex-1 rounded-full bg-[#ffc94d] py-3 text-base font-black text-[#0f1b3e] transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#ffc94d]/40 disabled:text-[#0f1b3e]/40"
                >
                  See my score →
                </button>
                <button
                  type="button"
                  onClick={() => setPhase("quiz")}
                  className="rounded-full border-2 border-black/10 px-5 py-3 text-sm font-extrabold text-[#0f1b3e] transition-colors hover:bg-black/5"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {phase === "result" && quiz && (
            <div>
              <div className="rounded-[22px] bg-[#0f1b3e] p-5 text-center">
                <p className="tnum font-display text-5xl font-bold text-[#ffc94d]">
                  {score}/{totalQuestions}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white/80">
                  {score === totalQuestions && "Perfect — you really got it."}
                  {score === 2 && "Nice — a solid grasp of this story."}
                  {score === 1 && "Good start — revisit the article for the gaps."}
                  {score === 0 && "Tough one — skim again and retry."}
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {quiz.questions.map((qq, i) => {
                  const correct = answers[i] === qq.answerIndex;
                  return (
                    <div key={i} className="rounded-2xl border border-black/10 bg-white/70 p-4">
                      <p className="text-sm font-extrabold leading-snug">{qq.question}</p>
                      <p
                        className={`mt-1.5 flex items-start gap-1.5 text-xs font-extrabold ${
                          correct ? "text-green-700" : "text-red-600"
                        }`}
                      >
                        {correct ? (
                          <Check className="mt-px h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                        ) : (
                          <X className="mt-px h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                        )}
                        <span>
                          {correct
                            ? "Correct"
                            : `You picked ${String.fromCharCode(65 + (answers[i] ?? 0))} — correct was ${String.fromCharCode(
                                65 + qq.answerIndex
                              )}`}
                        </span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-soft)]">
                        {qq.options[qq.answerIndex]} — {qq.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl bg-[#ffc94d]/25 p-4">
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#8a5a12]">
                  Your conclusion
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#0f1b3e]">
                  {conclusion || "—"}
                </p>
                <p className="mt-2 text-[11px] font-bold text-[#0f1b3e]/50">
                  Saved privately for your future profile.
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setAnswers(new Array(quiz.questions.length).fill(-1));
                    setConclusion("");
                    setPhase("quiz");
                  }}
                  className="rounded-full border-2 border-black/10 px-5 py-3 text-sm font-extrabold text-[#0f1b3e] transition-colors hover:bg-black/5"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-full bg-[#0f1b3e] py-3 text-sm font-black text-[#ffc94d] transition-transform active:scale-[0.98]"
                >
                  Keep reading →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
