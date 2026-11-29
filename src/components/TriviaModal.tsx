"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import {
  isGoldSealEarned,
  isStampEarned,
  prepareShuffledQuestions,
} from "@/lib/quiz";
import { soundscape } from "@/lib/audio";
import { STRINGS } from "@/lib/i18n";
import { CountryStampSvg } from "@/components/CountryStampSvg";
import type { Landmark, Locale, StampRecord } from "@/types/worldtour";

interface TriviaModalProps {
  landmark: Landmark;
  locale: Locale;
  arVerified: boolean;
  onClose: () => void;
  onStampEarned: (score: number, total: number, goldEligible: boolean) => void;
  onGoToPassport: () => void;
}

const OPTION_LETTERS = ["A", "B", "C"] as const;

export function TriviaModal({
  landmark,
  locale,
  arVerified,
  onClose,
  onStampEarned,
  onGoToPassport,
}: TriviaModalProps) {
  const t = STRINGS[locale];
  const [attemptSeed, setAttemptSeed] = useState(0);

  const questions = useMemo(
    () => prepareShuffledQuestions(landmark.trivia),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [landmark, attemptSeed]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  // Close on Escape & lock background body scroll
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const current = questions[currentIdx];
  const isAnswered = selectedIdx !== null;
  const isCorrect = isAnswered && selectedIdx === current.correctIndex;
  const wasMissedBefore = Boolean(missedIds[current.id]);

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      setResolvedCount((c) => c + 1);
      if (!wasMissedBefore) {
        setFirstTryCorrectCount((c) => c + 1);
      }
      soundscape.play("stamp");
    } else {
      setMissedIds((prev) => ({ ...prev, [current.id]: true }));
      setShakeKey((k) => k + 1);
      soundscape.play("wrong");
    }
  };

  const handleRetryQuestion = () => {
    soundscape.play("tapSoft");
    setSelectedIdx(null);
  };

  const handleRetakeFullQuiz = () => {
    soundscape.play("tap");
    setAttemptSeed((s) => s + 1);
    setCurrentIdx(0);
    setSelectedIdx(null);
    setResolvedCount(0);
    setFirstTryCorrectCount(0);
    setMissedIds({});
    setFinished(false);
  };

  const handleNext = () => {
    soundscape.play("tap");
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      if (isStampEarned(resolvedCount)) {
        const goldEligible = isGoldSealEarned(
          firstTryCorrectCount,
          questions.length
        );
        onStampEarned(firstTryCorrectCount, questions.length, goldEligible);
        soundscape.play("stamp");
      }
    }
  };

  const earnedStamp = isStampEarned(resolvedCount);
  const earnedGold = isGoldSealEarned(firstTryCorrectCount, questions.length);

  const previewRecord: StampRecord | undefined = earnedStamp
    ? {
        slug: landmark.slug,
        unlockedAt: new Date().toISOString(),
        arVerified,
        bestScore: firstTryCorrectCount,
        totalQuestions: questions.length,
        goldSeal: earnedGold,
      }
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091C24]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trivia-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--surface)] shadow-[0_24px_60px_-16px_rgba(9,28,36,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Unified Deep Petrol Header */}
        <div className="flex items-center justify-between bg-[var(--ink)] px-5 py-4 text-white">
          <div>
            <p className="tabular-nums text-[11px] font-bold tracking-wider text-[#9BB7C1] uppercase">
              No. {String(landmark.number).padStart(2, "0")} — {t.quiz.title}
            </p>
            <h2 id="trivia-modal-title" className="font-display mt-0.5 text-2xl font-bold tracking-tight">
              {landmark.name[locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.quiz.close}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!finished ? (
          <div className="p-5 sm:p-6">
            {/* Step Progress Bar */}
            <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[var(--ink-muted)]">
              <span>{t.quiz.questionProgress(currentIdx + 1, questions.length)}</span>
              <span>{t.quiz.scoreLabel(firstTryCorrectCount, questions.length)}</span>
            </div>
            <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-tint)]">
              <div
                className="h-full rounded-full bg-[var(--brand-vermilion)] transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Question Text */}
            <p className="font-display text-lg leading-snug font-semibold text-[var(--ink)]">
              {current.question[locale]}
            </p>

            {/* Shuffled Answer Options — never spoil correct answer while Retry is available */}
            <div key={shakeKey} className="mt-4 space-y-2.5">
              {current.options.map((opt, idx) => {
                let btnStyle =
                  "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand-teal)] hover:bg-[#F5FAFA]";

                if (isAnswered) {
                  if (isCorrect && idx === current.correctIndex) {
                    btnStyle =
                      "border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold";
                  } else if (idx === selectedIdx && !isCorrect) {
                    btnStyle =
                      "border-rose-500 bg-rose-50 text-rose-950 animate-wrong-shake";
                  } else {
                    btnStyle =
                      "border-[var(--border)] bg-white/60 text-[var(--ink-muted)] opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition-all ${btnStyle}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-tint)] text-xs font-bold text-[var(--ink)]">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="flex-1">{opt[locale]}</span>
                    {isAnswered && isCorrect && idx === current.correctIndex && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isAnswered && !isCorrect && idx === selectedIdx && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Panel */}
            {isAnswered && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-sm ${
                  isCorrect
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                    : "border-amber-200 bg-amber-50 text-amber-950"
                }`}
              >
                <p className="font-bold">
                  {isCorrect ? t.quiz.correctFeedback : t.quiz.wrongFeedback}
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  {isCorrect
                    ? current.explanation[locale]
                    : t.quiz.readInfoHint}
                </p>
                {!isCorrect && (
                  <p className="mt-1.5 text-[11px] font-medium text-amber-800">
                    {t.quiz.retryPenaltyNote}
                  </p>
                )}
              </div>
            )}

            {/* Action Footer */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              {isAnswered && !isCorrect && (
                <button
                  type="button"
                  onClick={handleRetryQuestion}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                >
                  <BookOpen className="h-4 w-4" />
                  {t.quiz.retryQuestion}
                </button>
              )}
              {isAnswered && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
                >
                  {currentIdx + 1 < questions.length
                    ? t.quiz.nextQuestion
                    : t.quiz.finishQuiz}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Result & Animated Passport Stamp Slam Reveal */
          <div className="relative overflow-hidden p-6 text-center">
            {earnedStamp && (
              <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around">
                {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                  <span
                    key={n}
                    className="animate-confetti h-2.5 w-2.5 rounded-sm"
                    style={{
                      backgroundColor:
                        n % 3 === 0
                          ? "#EE4D2D"
                          : n % 3 === 1
                            ? "#D4A853"
                            : "#2A7B88",
                      animationDelay: `${n * 0.08}s`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="my-2 flex justify-center">
              <CountryStampSvg
                landmark={landmark}
                record={previewRecord}
                size={136}
                animate={earnedStamp}
              />
            </div>

            <h3 className="font-display mt-3 text-2xl font-bold text-[var(--ink)]">
              {earnedStamp ? t.quiz.stampUnlockedTitle : t.quiz.wrongFeedback}
            </h3>

            <p className="mt-1 text-sm font-semibold text-[var(--brand-teal)]">
              {t.quiz.scoreLabel(firstTryCorrectCount, questions.length)}
            </p>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--ink-muted)]">
              {earnedGold
                ? t.quiz.goldSealUnlocked
                : earnedStamp
                  ? t.quiz.standardSealUnlocked
                  : t.quiz.readInfoHint}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {!earnedGold && (
                <button
                  type="button"
                  onClick={handleRetakeFullQuiz}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-vermilion)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-vermilion-dark)]"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t.quiz.retakeQuiz}
                </button>
              )}
              {earnedStamp && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToPassport();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--passport-navy)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3B5C]"
                >
                  <Award className="h-4 w-4 text-[var(--passport-gold)]" />
                  {t.quiz.viewInPassport}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)]"
              >
                {t.quiz.keepExploring}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
