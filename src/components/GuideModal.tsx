"use client";

import { useEffect } from "react";
import {
  Award,
  BookOpen,
  Camera,
  Images,
  ScanLine,
  X,
} from "lucide-react";
import { STRINGS } from "@/lib/i18n";
import type { Locale } from "@/types/worldtour";

interface GuideModalProps {
  locale: Locale;
  onClose: () => void;
  onOpenMarkers: () => void;
  onOpenAR: () => void;
}

const STEP_ICONS = [Images, Camera, ScanLine, BookOpen, Award] as const;

export function GuideModal({
  locale,
  onClose,
  onOpenMarkers,
  onOpenAR,
}: GuideModalProps) {
  const t = STRINGS[locale];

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091C24]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Crisp Deep Petrol Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 bg-[var(--ink)] px-6 py-5 text-white">
          <div>
            <h2
              id="guide-modal-title"
              className="font-display text-2xl font-bold tracking-tight"
            >
              {t.markers.howToTitle}
            </h2>
            <p className="mt-1 text-sm text-[#C3D7DE]">
              {t.markers.howToSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.quiz.close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* High-Legibility 5-Step Walkthrough */}
        <ol className="flex-1 divide-y divide-[var(--border)] overflow-y-auto px-6 py-2">
          {t.markers.steps.map((step, idx) => {
            const StepIcon = STEP_ICONS[idx] ?? Images;
            return (
              <li
                key={idx}
                className="flex items-start gap-4 py-4"
              >
                <span className="tabular-nums mt-0.5 inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-vermilion)] text-xs font-bold text-white">
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <StepIcon className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
                    <h3 className="font-display text-base font-bold text-[var(--ink)]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#2C4B57]">
                    {step.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Quick Jump Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border)] bg-[var(--canvas)] px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMarkers();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
          >
            <Images className="h-4 w-4 text-[var(--brand-teal)]" />
            {t.ar.openMarkers}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAR();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
          >
            <Camera className="h-4 w-4" />
            {t.explore.startAR}
          </button>
        </div>
      </div>
    </div>
  );
}
