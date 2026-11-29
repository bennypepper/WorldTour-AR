"use client";

import { useEffect, useState } from "react";
import { Box, ExternalLink, Maximize2, Printer, X } from "lucide-react";
import { LANDMARKS, TEAM_MEMBERS } from "@/data/landmarks";
import { STRINGS } from "@/lib/i18n";
import type { Landmark, Locale, PassportState } from "@/types/worldtour";

interface MarkersViewProps {
  locale: Locale;
  passport: PassportState;
  onInspectLandmark: (slug: string) => void;
}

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

      {/* 16 Marker Cards Grid (Flat Hairlines, Zero Drop Shadows) */}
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

      {/* 5-Step How to Use Guide */}
      <section className="no-print rounded-2xl border border-[var(--border)] bg-white p-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
          {t.markers.howToTitle}
        </h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {t.markers.steps.map((step, idx) => (
            <li
              key={idx}
              className="rounded-xl bg-[var(--surface-tint)] p-4 text-sm leading-relaxed text-[var(--ink)]"
            >
              <span className="tabular-nums mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--ink)] text-xs font-bold text-white">
                {idx + 1}
              </span>
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Original Ma Chung Development Team Credits */}
      <section className="no-print rounded-2xl border border-[var(--border)] bg-white p-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
          {t.markers.teamTitle}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">
          {t.markers.teamSubtitle}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member) => (
            <a
              key={member.name}
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] p-4 transition-colors hover:border-[var(--ink)] hover:bg-[var(--canvas)]"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--ink)]">
                  {member.name}
                </p>
                <p className="truncate text-xs text-[var(--ink-muted)]">
                  {member.role[locale]}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
            </a>
          ))}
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
