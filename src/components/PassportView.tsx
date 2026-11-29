"use client";

import { useEffect, useState } from "react";
import { Award, RotateCcw, Trophy } from "lucide-react";
import { LANDMARKS } from "@/data/landmarks";
import { getPassportStats } from "@/lib/passport";
import { STRINGS } from "@/lib/i18n";
import { CountryStampSvg } from "@/components/CountryStampSvg";
import type { Continent, Locale, PassportState } from "@/types/worldtour";

interface PassportViewProps {
  state: PassportState;
  locale: Locale;
  onNameChange: (name: string) => void;
  onInspectLandmark: (slug: string) => void;
  onOpenCertificate: () => void;
  onResetProgress: () => void;
}

const CONTINENT_FILTERS: (Continent | "all")[] = [
  "all",
  "asia",
  "europe",
  "americas",
  "africa",
  "oceania",
];

export function PassportView({
  state,
  locale,
  onNameChange,
  onInspectLandmark,
  onOpenCertificate,
  onResetProgress,
}: PassportViewProps) {
  const t = STRINGS[locale];
  const stats = getPassportStats(state);
  const [filter, setFilter] = useState<Continent | "all">("all");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!confirmReset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmReset(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmReset]);

  const visibleLandmarks =
    filter === "all"
      ? LANDMARKS
      : LANDMARKS.filter((l) => l.continent === filter);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Deep Petrol Passport Cover Header (Flat Architectural Framing, Zero Nested SaaS KPI Boxes) */}
      <section className="overflow-hidden rounded-2xl border border-[#0B2D3A] bg-[var(--ink)] text-white">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          <div>
            <h1 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              {t.passport.coverHeading}
            </h1>
            <p className="mt-1.5 text-sm text-[#B6CCD4]">
              {t.passport.coverSubheading}
            </p>

            {/* Explorer Name Input */}
            <div className="mt-5 max-w-sm">
              <label
                htmlFor="explorer-name-input"
                className="block text-[11px] font-bold tracking-wider text-[#DFB664] uppercase"
              >
                {t.passport.holderLabel}
              </label>
              <input
                id="explorer-name-input"
                type="text"
                maxLength={60}
                value={state.explorerName}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder={t.passport.holderPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/8 px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-[#8CA8B3] focus:border-[#DFB664] focus:outline-none"
              />
            </div>
          </div>

          {/* Flat Hairline Expedition Telemetry & Certificate Trigger */}
          <div className="border-t border-white/15 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-white">
                {t.passport.progressLabel(stats.collected, stats.total)}
              </span>
              <span className="font-display tabular-nums text-2xl font-bold text-[#DFB664]">
                {stats.percent}%
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  stats.isComplete
                    ? "bg-[#C89B3C]"
                    : "bg-[var(--brand-vermilion)]"
                }`}
                style={{ width: `${stats.percent}%` }}
              />
            </div>

            <dl className="mt-5 grid grid-cols-2 divide-x divide-white/15 border-y border-white/15 py-3">
              <div className="pr-4">
                <dt className="text-[11px] font-semibold tracking-wider text-[#9BB7C1] uppercase">
                  {t.passport.arVerifiedStat}
                </dt>
                <dd className="tabular-nums mt-0.5 text-lg font-bold text-white">
                  {stats.arVerified} / {stats.total}
                </dd>
              </div>
              <div className="pl-4">
                <dt className="text-[11px] font-semibold tracking-wider text-[#9BB7C1] uppercase">
                  {t.passport.goldSealsStat}
                </dt>
                <dd className="tabular-nums mt-0.5 text-lg font-bold text-[#DFB664]">
                  {stats.goldSeals} / {stats.total}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCertificate}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  stats.isComplete
                    ? "bg-[#C89B3C] text-[#0E3A4A] hover:bg-[#D9AE51]"
                    : "bg-white text-[var(--ink)] hover:bg-[#EEF3F4]"
                }`}
              >
                <Award className="h-4 w-4" />
                {stats.isComplete
                  ? t.passport.certificateBtn
                  : t.passport.previewCertificate}
              </button>
              {stats.collected > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2.5 text-xs font-semibold text-[#B6CCD4] transition-colors hover:border-white/40 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.passport.resetBtn}
                </button>
              )}
            </div>
            {!stats.isComplete && (
              <p className="mt-2.5 text-xs text-[#9BB7C1]">
                {t.passport.certificateLockedHint(stats.remaining)}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 16/16 Win State Banner */}
      {stats.isComplete && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C89B3C] bg-[#FAF6EB] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C89B3C]/20 text-[#8D6818]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                {t.passport.winBannerTitle}
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                {t.passport.winBannerBody}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCertificate}
            className="shrink-0 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
          >
            {t.passport.certificateBtn}
          </button>
        </div>
      )}

      {/* Clean Underline Continent Filter Tabs */}
      <div className="flex flex-wrap items-center gap-5 border-b border-[var(--border)]">
        {CONTINENT_FILTERS.map((c) => {
          const active = filter === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`relative pb-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t.continents[c]}
              {active && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--brand-vermilion)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Ruled Ivory Passport Stamp Pages (Zero Drop Shadows, Zero Hover-Lift Cliché) */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#FAF8F3]">
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E4DEC9] sm:grid-cols-3 lg:grid-cols-4">
          {visibleLandmarks.map((landmark) => {
            const rec = state.stamps[landmark.slug];
            return (
              <button
                key={landmark.slug}
                type="button"
                onClick={() => onInspectLandmark(landmark.slug)}
                className={`group flex flex-col items-center p-5 text-center transition-colors ${
                  rec
                    ? "bg-[#FCFBF7] hover:bg-white"
                    : "bg-[#F7F5EE]/75 hover:bg-white"
                }`}
              >
                <div className="mb-1 flex w-full items-center justify-between text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                  <span className="tabular-nums">
                    No. {String(landmark.number).padStart(2, "0")}
                  </span>
                  {rec && (
                    <span
                      className={
                        rec.goldSeal ? "text-[#9A711A]" : "text-emerald-700"
                      }
                    >
                      {rec.bestScore}/{rec.totalQuestions}
                    </span>
                  )}
                </div>

                <CountryStampSvg landmark={landmark} record={rec} size={112} />

                <h3 className="font-display mt-3 text-base leading-tight font-bold text-[var(--ink)]">
                  {landmark.name[locale]}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[var(--ink-muted)]">
                  {landmark.city[locale]}, {landmark.country[locale]}
                </p>

                <span className="mt-2.5 text-xs font-semibold text-[var(--brand-teal)] opacity-85 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                  {t.passport.inspectLandmark}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Safe Reset Confirmation Dialog */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091C24]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="reset-dialog-title"
              className="font-display text-xl font-bold text-[var(--ink)]"
            >
              {t.passport.resetConfirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              {t.passport.resetConfirmBody}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)]"
              >
                {t.passport.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                {t.passport.resetConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
