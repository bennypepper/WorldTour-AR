"use client";

import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Box,
  Camera,
  ExternalLink,
  GraduationCap,
  Images,
  Maximize2,
  Printer,
  ScanLine,
  X,
} from "lucide-react";
import { LANDMARKS, TEAM_MEMBERS, TEAM_SUPERVISOR } from "@/data/landmarks";
import { STRINGS } from "@/lib/i18n";
import type { Landmark, Locale, PassportState } from "@/types/worldtour";

interface MarkersViewProps {
  locale: Locale;
  passport: PassportState;
  onInspectLandmark: (slug: string) => void;
}

const STEP_ICONS = [Images, Camera, ScanLine, BookOpen, Award] as const;

export function MarkersView({
  locale,
  passport,
  onInspectLandmark,
}: MarkersViewProps) {
  const t = STRINGS[locale];
  const [zoomed, setZoomed] = useState<Landmark | null>(null);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomed]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header + Print Action */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)]">
            {t.markers.title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
            {t.markers.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164E62]"
        >
          <Printer className="h-4 w-4" />
          {t.markers.printDeck}
        </button>
      </div>

      {/* 16 Marker Cards Grid */}
      <div className="print-marker-grid grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {LANDMARKS.map((landmark) => {
          const stamped = Boolean(passport.stamps[landmark.slug]);
          return (
            <div
              key={landmark.slug}
              className="print-marker-card overflow-hidden rounded-2xl border border-[var(--border)] bg-white transition-colors hover:border-[var(--ink)]"
            >
              <button
                type="button"
                onClick={() => setZoomed(landmark)}
                className="group relative block aspect-square w-full overflow-hidden bg-white p-2"
                aria-label={`${t.markers.openFullscreen}: ${landmark.name[locale]}`}
              >
                <img
                  src={landmark.markerImage}
                  alt={`AR Marker #${landmark.number} — ${landmark.name[locale]}`}
                  loading="lazy"
                  className="h-full w-full rounded-xl object-contain"
                />
                <span className="no-print absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#0E3A4A]/85 text-white opacity-80 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="tabular-nums truncate text-sm font-bold text-[var(--ink)]">
                    {String(landmark.number).padStart(2, "0")}. {landmark.name[locale]}
                  </p>
                  <p className="truncate text-xs text-[var(--ink-muted)]">
                    {landmark.country[locale]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectLandmark(landmark.slug)}
                  title={t.markers.inspectIn3D}
                  aria-label={`${t.markers.inspectIn3D}: ${landmark.name[locale]}`}
                  className="no-print flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <Box className="h-4 w-4" />
                </button>
              </div>
              {stamped && (
                <div className="no-print border-t border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-semibold text-emerald-800">
                  {t.explore.stampedBadge}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* High-Legibility 5-Step How to Use WorldTour AR Guide */}
      <section className="no-print overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
        <div className="border-b border-[var(--border)] bg-[var(--ink)] px-6 py-5 text-white">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {t.markers.howToTitle}
          </h2>
          <p className="mt-1 text-sm text-[#C3D7DE]">
            {t.markers.howToSubtitle}
          </p>
        </div>

        <ol className="grid divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-x sm:divide-y lg:grid-cols-5 lg:divide-y-0">
          {t.markers.steps.map((step, idx) => {
            const StepIcon = STEP_ICONS[idx] ?? Box;
            return (
              <li
                key={idx}
                className="flex flex-col bg-white p-5 transition-colors hover:bg-[#FCFBF8]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums inline-flex h-7 items-center justify-center rounded-full bg-[var(--brand-vermilion)] px-2.5 text-xs font-bold text-white">
                    0{idx + 1}
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDF5F6] text-[var(--brand-teal)]">
                    <StepIcon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="font-display mt-4 text-base leading-snug font-bold text-[var(--ink)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#2C4B57]">
                  {step.detail}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Official Ma Chung Development Team & Supervisor Credits */}
      <section className="no-print rounded-2xl border border-[var(--border)] bg-white p-6">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
              {t.markers.teamTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">
              {t.markers.teamSubtitle}
            </p>
          </div>
        </div>

        {/* 4 Student Team Members */}
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member) => (
            <a
              key={member.name}
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[#FCFBF8] p-4 transition-colors hover:border-[var(--brand-vermilion)] hover:bg-white"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--brand-vermilion)]/80 bg-[var(--ink)] text-xs font-bold tracking-wide text-white">
                {member.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1.5">
                  <p className="text-sm leading-snug font-bold text-[var(--ink)]">
                    {member.name}
                  </p>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--brand-vermilion)]" />
                </div>
                <p className="mt-1 text-xs font-semibold text-[var(--brand-vermilion-dark)]">
                  {member.role[locale]}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Dedicated Team Supervisor Credit */}
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
            {t.markers.supervisorLabel}
          </p>
          <a
            href={TEAM_SUPERVISOR.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[#F5F8F9] px-4 py-3.5 transition-colors hover:border-[var(--ink)] hover:bg-white sm:max-w-lg"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--ink)]">
                  {TEAM_SUPERVISOR.name}
                </p>
                <p className="text-xs font-semibold text-[var(--brand-teal)]">
                  {TEAM_SUPERVISOR.role[locale]}
                </p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]" />
          </a>
        </div>
      </section>

      {/* Fullscreen Marker Lightbox for Phone-to-Laptop Scanning */}
      {zoomed && (
        <div
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#091C24]/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="marker-lightbox-title"
          onClick={() => setZoomed(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p
                  id="marker-lightbox-title"
                  className="font-display text-lg font-bold text-[var(--ink)]"
                >
                  #{String(zoomed.number).padStart(2, "0")} {zoomed.name[locale]}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {t.markers.scanPrompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(null)}
                aria-label={t.markers.closeFullscreen}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-tint)] text-[var(--ink)] hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={zoomed.markerImage}
              alt={zoomed.name[locale]}
              className="aspect-square w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
