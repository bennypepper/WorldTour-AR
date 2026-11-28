"use client";

import { useEffect, useState } from "react";
import { Award, Compass, RotateCcw, ShieldCheck, Sparkles, Trophy } from "lucide-react";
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
      {/* Indigo-Navy Passport Book Cover Header */}
      <section className="overflow-hidden rounded-3xl border border-[#243E5C] bg-[var(--passport-navy)] text-white shadow-lg">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A853]/40 bg-[#D4A853]/10 px-3 py-1 text-xs font-semibold text-[#F0D18D]">
              <Compass className="h-3.5 w-3.5" />
              <span>WORLDTOUR AR · PASSPORT BOOK</span>
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {t.passport.coverHeading}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              {t.passport.coverSubheading}
            </p>

            {/* Explorer Name Input */}
            <div className="mt-5 max-w-sm">
              <label
                htmlFor="explorer-name-input"
                className="block text-xs font-semibold text-[#F0D18D]"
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
                className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-400 focus:border-[#D4A853] focus:outline-none"
              />
            </div>
          </div>

          {/* Live Expedition Telemetry & Certificate Trigger */}
          <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-white">
                {t.passport.progressLabel(stats.collected, stats.total)}
              </span>
              <span className="font-display text-2xl font-bold text-[#F0D18D]">
                {stats.percent}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#EE4D2D] to-[#D4A853] transition-all duration-500"
                style={{ width: `${stats.percent}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/8 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#5CC4D4]" />
                  <span>{t.passport.arVerifiedStat}</span>
                </div>
                <p className="mt-1 text-lg font-bold text-white">
                  {stats.arVerified} / {stats.total}
                </p>
              </div>
              <div className="rounded-xl bg-white/8 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <Sparkles className="h-3.5 w-3.5 text-[#F0D18D]" />
                  <span>{t.passport.goldSealsStat}</span>
                </div>
                <p className="mt-1 text-lg font-bold text-white">
                  {stats.goldSeals} / {stats.total}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenCertificate}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  stats.isComplete
                    ? "bg-[#D4A853] text-[#162C46] hover:bg-[#E2BA68]"
                    : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.passport.resetBtn}
                </button>
              )}
            </div>
            {!stats.isComplete && (
              <p className="mt-2 text-xs text-slate-300">
                {t.passport.certificateLockedHint(stats.remaining)}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 16/16 Win State Banner */}
      {stats.isComplete && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-[#D4A853] bg-[#FFFDF6] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D4A853]/20 text-[#9B721C]">
              <Trophy className="h-6 w-6" />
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
            className="shrink-0 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-vermilion-dark)]"
          >
            {t.passport.certificateBtn}
          </button>
        </div>
      )}

      {/* Continent Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {CONTINENT_FILTERS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              filter === c
                ? "bg-[var(--ink)] text-white"
                : "border border-[var(--border)] bg-white text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {t.continents[c]}
          </button>
        ))}
      </div>

      {/* 4x4 Passport Visa Stamp Pages */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visibleLandmarks.map((landmark) => {
          const rec = state.stamps[landmark.slug];
          return (
            <button
              key={landmark.slug}
              type="button"
              onClick={() => onInspectLandmark(landmark.slug)}
              className={`group flex flex-col items-center rounded-2xl border p-4 text-center transition-all ${
                rec
                  ? "border-[#D6CCB8] bg-[#FFFDF9] shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                  : "border-dashed border-[var(--border)] bg-white/75 hover:border-[var(--brand-teal)]"
              }`}
            >
              <CountryStampSvg landmark={landmark} record={rec} size={114} />

              <h3 className="font-display mt-3 text-base font-bold text-[var(--ink)]">
                {landmark.name[locale]}
              </h3>
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                {landmark.city[locale]}, {landmark.country[locale]}
              </p>

              <div className="mt-2.5 flex items-center gap-1.5">
                {rec ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {rec.bestScore}/{rec.totalQuestions} ·{" "}
                    {rec.goldSeal ? t.passport.goldLabel : t.passport.stampedOn}
                  </span>
                ) : (
                  <span className="rounded-full bg-[var(--surface-tint)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                    {t.passport.lockedSlot}
                  </span>
                )}
              </div>

              <span className="mt-2 text-xs font-semibold text-[var(--brand-teal)] opacity-80 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                {t.passport.inspectLandmark}
              </span>
            </button>
          );
        })}
      </div>

      {/* Safe Reset Confirmation Dialog */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101E28]/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xl"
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
