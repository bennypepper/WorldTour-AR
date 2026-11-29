"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookMarked,
  Box,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Images,
  Volume2,
  VolumeX,
} from "lucide-react";
import { LANDMARKS, getLandmarkBySlug } from "@/data/landmarks";
import { STRINGS } from "@/lib/i18n";
import {
  createEmptyPassportState,
  getPassportStats,
  loadPassportState,
  recordARScan,
  sanitizeExplorerName,
  savePassportState,
  unlockPassportStamp,
} from "@/lib/passport";
import { soundscape } from "@/lib/audio";
import { PassportView } from "@/components/PassportView";
import { MarkersView } from "@/components/MarkersView";
import { TriviaModal } from "@/components/TriviaModal";
import { CertificateModal } from "@/components/CertificateModal";
import type {
  ActiveTab,
  Landmark,
  LightingMode,
  Locale,
  PassportState,
} from "@/types/worldtour";

const LOCALE_STORAGE_KEY = "worldtour-ar:locale:v2";

const LandmarkViewport3D = dynamic(
  () =>
    import("@/components/LandmarkViewport3D").then(
      (m) => m.LandmarkViewport3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[300px] items-center justify-center bg-[#EDF2F3] text-sm font-medium text-[var(--ink-muted)]">
        WorldTour 3D...
      </div>
    ),
  }
);

const ARCameraView = dynamic(
  () => import("@/components/ARCameraView").then((m) => m.ARCameraView),
  { ssr: false }
);

function shouldShowNativeName(name: string, nativeName?: string): boolean {
  if (!nativeName) return false;
  const a = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const b = nativeName.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!b || a === b) return false;
  // Suppress near-duplicate spelling variants (e.g. "Pura Ulun Danu Beratan" vs "Bratan")
  if (a.includes(b) || b.includes(a)) return false;
  if (a.startsWith(b.slice(0, 10)) && Math.abs(a.length - b.length) <= 2) {
    return false;
  }
  return true;
}

export function WorldTourApp() {
  const [locale, setLocale] = useState<Locale>("id");
  const [activeTab, setActiveTab] = useState<ActiveTab>("explore");
  const [selectedSlug, setSelectedSlug] = useState<string>("burj-khalifa");
  const [lighting, setLighting] = useState<LightingMode>("day");
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const [passport, setPassport] = useState<PassportState>(createEmptyPassportState);
  const [hydrated, setHydrated] = useState(false);
  const [muted, setMuted] = useState(false);

  const [triviaLandmark, setTriviaLandmark] = useState<Landmark | null>(null);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setPassport(loadPassportState());
      setMuted(soundscape.isMuted());
      try {
        const savedLoc = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (savedLoc === "id" || savedLoc === "en") {
          setLocale(savedLoc);
        }
      } catch {
        // ignore private mode
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePassportState(passport);
  }, [passport, hydrated]);

  // Keep <html lang> synced & persist locale preference
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
    if (!hydrated) return;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const selectedLandmark =
    getLandmarkBySlug(selectedSlug) ?? LANDMARKS[0];
  const selectedStamp = passport.stamps[selectedLandmark.slug];
  const stats = getPassportStats(passport);
  const t = STRINGS[locale];

  const handleSelectLandmark = (slug: string) => {
    soundscape.ensureBgmPlaying();
    soundscape.play("tapSoft");
    setSelectedSlug(slug);
    setActiveHotspotId(null);
  };

  const handleTabChange = (tab: ActiveTab) => {
    soundscape.ensureBgmPlaying();
    soundscape.play("tap");
    setActiveTab(tab);
  };

  const handleToggleMute = () => {
    const nextMuted = soundscape.toggleMute();
    setMuted(nextMuted);
  };

  const handleMarkerDetected = useCallback((landmark: Landmark) => {
    setPassport((prev) => recordARScan(prev, landmark.slug));
  }, []);

  const handleStampEarned = (
    landmark: Landmark,
    score: number,
    total: number,
    goldEligible: boolean
  ) => {
    setPassport((prev) => {
      const { nextState, justCompletedAll } = unlockPassportStamp(prev, {
        slug: landmark.slug,
        score,
        totalQuestions: total,
        goldEligible,
      });
      if (justCompletedAll) {
        soundscape.play("fanfare");
        showToast(t.passport.winBannerTitle);
      }
      return nextState;
    });
  };

  const handleResetProgress = () => {
    soundscape.play("tap");
    setPassport(createEmptyPassportState());
  };

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 420, behavior: "smooth" });
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof Box }[] = [
    { id: "explore", label: t.nav.explore, icon: Box },
    { id: "ar", label: t.nav.ar, icon: Camera },
    { id: "passport", label: t.nav.passport, icon: BookMarked },
    { id: "markers", label: t.nav.markers, icon: Images },
  ];

  const showNative = shouldShowNativeName(
    selectedLandmark.name[locale],
    selectedLandmark.nativeName
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)]">
      {/* Crisp Flat Architectural Top Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-15 sm:px-6">
          <button
            type="button"
            onClick={() => handleTabChange("explore")}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/logo.png"
              alt="WorldTour AR"
              className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
            />
            <span className="font-display text-[22px] leading-none font-bold tracking-tight text-[var(--ink)] sm:text-[24px]">
              World<span className="text-[var(--brand-vermilion)]">Tour</span> AR
            </span>
          </button>

          {/* Clean Underline Desktop Navigation (Zero Pill-Wrapper or Leading Icon Clutter) */}
          <nav
            aria-label="Primary navigation"
            className="hidden h-full items-center gap-7 md:flex"
          >
            {navItems.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabChange(id)}
                  className={`relative flex h-full items-center text-sm font-semibold transition-colors ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span>{label}</span>
                  {active && (
                    <span className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-[var(--brand-vermilion)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Clean Utility Cluster */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("passport")}
              className="tabular-nums hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--canvas)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--ink)] md:inline-flex"
              title={t.nav.passport}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-vermilion)]" />
              <span>
                {stats.collected}/{stats.total}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? t.audio.unmute : t.audio.mute}
              title={muted ? t.audio.unmute : t.audio.mute}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[var(--ink)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundscape.play("tapSoft");
                setLocale((prev) => (prev === "id" ? "en" : "id"));
              }}
              aria-label={t.switchLanguage}
              className="flex h-8 items-center rounded-lg border border-[var(--border)] bg-white px-2.5 text-xs font-bold tracking-wide text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              {locale.toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 pb-24 sm:px-6 sm:py-5 md:pb-8">
        {activeTab === "explore" && (
          <div className="space-y-4">
            {/* Unified Equal-Height Split Exhibition Workbench (Zero Dead Space, Zero Drop Shadows) */}
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white lg:grid lg:h-[580px] lg:grid-cols-[1.38fr_1fr] lg:divide-x lg:divide-[var(--border)] xl:h-[600px]">
              {/* Left Column: Adaptive 3D Miniature Stage */}
              <LandmarkViewport3D
                landmark={selectedLandmark}
                locale={locale}
                lighting={lighting}
                onLightingChange={(m) => {
                  soundscape.play("tapSoft");
                  setLighting(m);
                }}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={(id) => {
                  soundscape.play("tapSoft");
                  setActiveHotspotId(id);
                }}
                className="h-[300px] min-h-0 w-full sm:h-[380px] lg:h-full"
              />

              {/* Right Column: Architectural Field Inspector + Pinned CTA Footer */}
              <aside className="flex min-h-0 flex-col border-t border-[var(--border)] bg-white lg:h-full lg:border-t-0">
                <div className="min-h-0 flex-1 p-5 sm:p-6 lg:overflow-y-auto">
                  {/* Quiet Typographic Header Row (No Colliding Color Pills or Duplicate Icons) */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="tabular-nums font-bold tracking-wider text-[var(--brand-teal)] uppercase">
                      No. {String(selectedLandmark.number).padStart(2, "0")}
                    </span>

                    <div className="flex items-center gap-2 font-semibold">
                      {selectedStamp?.arVerified && (
                        <span className="text-[var(--brand-teal)]">
                          {t.explore.arVerifiedBadge}
                        </span>
                      )}
                      {selectedStamp ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <Check className="h-3.5 w-3.5" />
                          {selectedStamp.goldSeal
                            ? t.explore.goldMastered
                            : t.explore.stampedBadge}
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">
                          {t.explore.lockedBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Monument Title */}
                  <h1 className="font-display mt-2 text-[30px] leading-[1.06] font-bold tracking-tight text-[var(--ink)] sm:text-[36px]">
                    {selectedLandmark.name[locale]}
                  </h1>
                  {showNative && (
                    <p className="mt-0.5 text-sm font-medium text-[var(--ink-muted)]">
                      {selectedLandmark.nativeName}
                    </p>
                  )}

                  {/* Hairline 3-Column Architectural Spec Strip (Zero Icon Clutter) */}
                  <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-[var(--border)] py-3">
                    <div className="min-w-0">
                      <dt className="text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                        {locale === "id" ? "Lokasi" : "Location"}
                      </dt>
                      <dd className="mt-0.5 truncate text-xs font-semibold text-[var(--ink)]">
                        {selectedLandmark.city[locale]}, {selectedLandmark.country[locale]}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                        {t.explore.builtLabel}
                      </dt>
                      <dd className="tabular-nums mt-0.5 truncate text-xs font-semibold text-[var(--ink)]">
                        {selectedLandmark.yearBuilt[locale]}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[10px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                        {t.explore.scaleLabel}
                      </dt>
                      <dd className="mt-0.5 truncate text-xs font-semibold text-[var(--ink)]">
                        {selectedLandmark.heightOrScale[locale]}
                      </dd>
                    </div>
                  </dl>

                  {/* Editorial Overview */}
                  <p className="mt-4 text-sm leading-relaxed text-[#2C4B57]">
                    {selectedLandmark.description[locale]}
                  </p>

                  {/* Flat Tonal Field Note (Zero Left Accent Stroke, Zero Sparkles, Zero Shadow) */}
                  <div className="mt-4 rounded-xl bg-[var(--surface-tint)] px-4 py-3">
                    <p className="text-[11px] font-bold tracking-wider text-[var(--brand-teal)] uppercase">
                      {t.explore.funFactTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink)]">
                      {selectedLandmark.funFact[locale]}
                    </p>
                  </div>

                  {/* Inline Interactive Architectural Notes (Synced Live with 3D Pins) */}
                  <div className="mt-5">
                    <h2 className="text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                      {t.explore.hotspotsTitle}
                    </h2>
                    <div className="mt-2 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                      {selectedLandmark.hotspots.map((hs, idx) => {
                        const isOpen = activeHotspotId === hs.id;
                        return (
                          <button
                            key={hs.id}
                            type="button"
                            onClick={() => {
                              soundscape.play("tapSoft");
                              setActiveHotspotId(isOpen ? null : hs.id);
                            }}
                            className="flex w-full items-start gap-3 py-2.5 text-left transition-colors hover:bg-[var(--canvas)]/70"
                          >
                            <span
                              className={`tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                                isOpen
                                  ? "bg-[var(--brand-vermilion)] text-white"
                                  : "bg-[var(--surface-tint)] text-[var(--ink)]"
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-xs font-semibold ${
                                  isOpen
                                    ? "text-[var(--brand-vermilion)]"
                                    : "text-[var(--ink)]"
                                }`}
                              >
                                {hs.title[locale]}
                              </p>
                              {isOpen && (
                                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                                  {hs.detail[locale]}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pinned Bottom Action Bar (Clear Primary vs Secondary Hierarchy) */}
                <div className="flex shrink-0 flex-col gap-2.5 border-t border-[var(--border)] bg-white px-5 py-4 sm:flex-row sm:px-6">
                  <button
                    type="button"
                    onClick={() => {
                      soundscape.ensureBgmPlaying();
                      soundscape.play("tap");
                      setTriviaLandmark(selectedLandmark);
                    }}
                    className="inline-flex flex-1 items-center justify-center rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
                  >
                    {selectedStamp?.goldSeal
                      ? t.explore.goldMastered
                      : selectedStamp
                        ? t.explore.retakeForGold
                        : t.explore.claimStamp}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange("ar")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--canvas)]"
                  >
                    <Camera className="h-4 w-4 text-[var(--brand-teal)]" />
                    <span>{t.explore.startAR}</span>
                  </button>
                </div>
              </aside>
            </div>

            {/* Above-the-Fold Horizontal 16-Landmark Rail (Edge-to-Edge Artwork, Zero Truncation, Zero Scroll Jump) */}
            <section aria-label={t.explore.selectLandmark} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-display text-lg font-bold tracking-tight text-[var(--ink)] sm:text-xl">
                    {t.explore.selectLandmark}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange("passport")}
                    className="tabular-nums text-xs font-semibold text-[var(--brand-teal)] hover:underline"
                  >
                    {t.explore.openPassport} ({stats.collected}/{stats.total})
                  </button>
                </div>

                <div className="hidden items-center gap-1.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => scrollRail(-1)}
                    aria-label="Scroll landmarks left"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRail(1)}
                    aria-label="Scroll landmarks right"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={railRef}
                className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-1"
              >
                {LANDMARKS.map((lm) => {
                  const isActive = lm.slug === selectedLandmark.slug;
                  const stamp = passport.stamps[lm.slug];
                  return (
                    <button
                      key={lm.slug}
                      type="button"
                      onClick={() => handleSelectLandmark(lm.slug)}
                      className="group w-[114px] shrink-0 snap-start text-left sm:w-[122px]"
                    >
                      <div
                        className={`relative aspect-square w-full overflow-hidden rounded-xl border bg-white transition-colors ${
                          isActive
                            ? "border-[var(--brand-vermilion)] ring-2 ring-[var(--brand-vermilion)]/30"
                            : "border-[var(--border)] group-hover:border-[var(--ink)]"
                        }`}
                      >
                        <img
                          src={lm.markerImage}
                          alt={lm.name[locale]}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
                        />
                        {stamp && (
                          <span
                            className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white ${
                              stamp.goldSeal ? "bg-[#C89B3C]" : "bg-emerald-600"
                            }`}
                            title={
                              stamp.goldSeal
                                ? t.explore.goldMastered
                                : t.explore.stampedBadge
                            }
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1.5 line-clamp-2 text-xs leading-tight font-semibold ${
                          isActive
                            ? "text-[var(--brand-vermilion)]"
                            : "text-[var(--ink)]"
                        }`}
                      >
                        {lm.name[locale]}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] font-medium text-[var(--ink-muted)]">
                        {lm.country[locale]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === "ar" && (
          <ARCameraView
            locale={locale}
            lighting={lighting}
            onLightingChange={setLighting}
            passport={passport}
            onMarkerDetected={handleMarkerDetected}
            onOpenTrivia={(lm) => setTriviaLandmark(lm)}
            onSwitchTo3D={(slug) => {
              if (slug) setSelectedSlug(slug);
              handleTabChange("explore");
            }}
            onOpenMarkers={() => handleTabChange("markers")}
          />
        )}

        {activeTab === "passport" && (
          <PassportView
            state={passport}
            locale={locale}
            onNameChange={(name) =>
              setPassport((prev) => ({
                ...prev,
                explorerName: sanitizeExplorerName(name),
              }))
            }
            onInspectLandmark={(slug) => {
              setSelectedSlug(slug);
              setActiveHotspotId(null);
              handleTabChange("explore");
            }}
            onOpenCertificate={() => {
              soundscape.play("tap");
              setCertificateOpen(true);
            }}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeTab === "markers" && (
          <MarkersView
            locale={locale}
            passport={passport}
            onInspectLandmark={(slug) => {
              setSelectedSlug(slug);
              setActiveHotspotId(null);
              handleTabChange("explore");
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar with iOS Safe-Area Inset */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed right-0 bottom-0 left-0 z-40 border-t border-[var(--border)] bg-white/95 px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4 gap-1">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleTabChange(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                activeTab === id
                  ? "text-[var(--brand-vermilion)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <div className="relative">
                <Icon className="h-4 w-4" />
                {id === "passport" && stats.collected > 0 && (
                  <span className="tabular-nums absolute -top-1.5 -right-3 rounded-full bg-[var(--ink)] px-1 text-[9px] leading-tight font-bold text-white">
                    {stats.collected}
                  </span>
                )}
              </div>
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-50 rounded-xl border border-white/15 bg-[var(--ink)] px-4 py-3 text-sm font-semibold text-white md:bottom-6"
        >
          {toast}
        </div>
      )}

      {/* Interactive Trivia Modal */}
      {triviaLandmark && (
        <TriviaModal
          key={triviaLandmark.slug}
          landmark={triviaLandmark}
          locale={locale}
          arVerified={
            passport.scannedSlugs.includes(triviaLandmark.slug) ||
            Boolean(passport.stamps[triviaLandmark.slug]?.arVerified)
          }
          onClose={() => setTriviaLandmark(null)}
          onStampEarned={(score, total, goldEligible) =>
            handleStampEarned(triviaLandmark, score, total, goldEligible)
          }
          onGoToPassport={() => handleTabChange("passport")}
        />
      )}

      {/* Global Explorer Certificate Modal */}
      {certificateOpen && (
        <CertificateModal
          state={passport}
          locale={locale}
          onNameChange={(name) =>
            setPassport((prev) => ({
              ...prev,
              explorerName: sanitizeExplorerName(name),
            }))
          }
          onClose={() => setCertificateOpen(false)}
        />
      )}
    </div>
  );
}
