"use client";

import { useEffect } from "react";
import {
  Award,
  BookOpen,
  Camera,
  Images,
  ScanLine,
  Smartphone,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091C24]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_60px_-16px_rgba(9,28,36,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Airy Header (Matches Original WorldTour AR Brand Identity) */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] px-6 pt-6 pb-5">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.png"
              alt="WorldTour AR"
              className="h-10 w-10 shrink-0 object-contain"
            />
            <div>
              <h2
                id="guide-modal-title"
                className="font-display text-2xl leading-tight font-bold tracking-tight text-[var(--ink)]"
              >
                {t.markers.howToTitle}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[var(--ink-muted)]">
                {t.markers.howToSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.quiz.close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--canvas)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-tint)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Connected 5-Step Timeline */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <ol className="relative space-y-4 before:absolute before:top-5 before:bottom-5 before:left-5 before:w-px before:bg-[var(--border)]">
            {t.markers.steps.map((step, idx) => {
              const StepIcon = STEP_ICONS[idx] ?? Images;
              return (
                <li key={idx} className="relative flex items-start gap-4">
                  <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#F3DDD5] bg-[#FDF4F0] text-[var(--brand-vermilion)]">
                    <StepIcon className="h-4 w-4" />
                    <span className="tabular-nums absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink)] text-[10px] font-bold text-white ring-2 ring-white">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <h3 className="text-sm font-bold text-[var(--ink)]">
                      {step.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {step.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Subtle Phone + Laptop Pro Tip */}
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#F2F6F7] px-4 py-3 text-xs text-[var(--ink)]">
            <Smartphone className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
            <p className="leading-relaxed">
              {locale === "id"
                ? "Tips: Buka Kartu Marker di layar laptop, lalu pindai langsung dari browser ponselmu — tanpa perlu instal aplikasi."
                : "Tip: Open Marker Deck on your laptop screen and scan directly from your phone browser — no app install required."}
            </p>
          </div>
        </div>

        {/* Clean Action Footer */}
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
