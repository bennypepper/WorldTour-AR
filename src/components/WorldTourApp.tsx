"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  BookMarked,
  Box,
  Calendar,
  Camera,
  CheckCircle2,
  Globe2,
  Images,
  MapPin,
  Ruler,
  ShieldCheck,
  Sparkles,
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
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[#EDF3F4] text-sm font-medium text-[var(--ink-muted)] lg:h-[540px]">
        WorldTour 3D...
      </div>
    ),
  }
);

const ARCameraView = dynamic(
  () => import("@/components/ARCameraView").then((m) => m.ARCameraView),
  { ssr: false }
);

export function WorldTourApp() {
  const [locale, setLocale] = useState<Locale>("id");
  const [activeTab, setActiveTab] = useState<ActiveTab>("explore");
  const [selectedSlug, setSelectedSlug] = useState<string>("ulun-danu-beratan");
  const [lighting, setLighting] = useState<LightingMode>("day");
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const [passport, setPassport] = useState<PassportState>(createEmptyPassportState);
  const [hydrated, setHydrated] = useState(false);
  const [muted, setMuted] = useState(false);

  const [triviaLandmark, setTriviaLandmark] = useState<Landmark | null>(null);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
    getLandmarkBySlug(selectedSlug) ?? LANDMARKS[LANDMARKS.length - 1];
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

  const navItems: { id: ActiveTab; label: string; icon: typeof Box }[] = [
    { id: "explore", label: t.nav.explore, icon: Box },
    { id: "ar", label: t.nav.ar, icon: Camera },
    { id: "passport", label: t.nav.passport, icon: BookMarked },
    { id: "markers", label: t.nav.markers, icon: Images },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)]">
      {/* Crisp Editorial Top Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => handleTabChange("explore")}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/logo.png"
              alt="WorldTour AR"
              className="h-9 w-9 object-contain"
            />
            <div>
              <span className="font-display block text-lg leading-none font-bold tracking-tight">
                World<span className="text-[var(--brand-vermilion)]">Tour</span> AR
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] sm:block">
                {t.appTagline}
              </span>
            </div>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-white p-1 md:flex"
          >
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  activeTab === id
                    ? "bg-[var(--passport-navy)] text-white"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("passport")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CEB8] bg-[#FFFDF8] px-3 py-1.5 text-xs font-bold text-[var(--passport-navy)] hover:border-[var(--passport-gold)]"
              title={t.nav.passport}
            >
              <Award className="h-3.5 w-3.5 text-[var(--brand-vermilion)]" />
              <span>
                {stats.collected}/{stats.total}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? t.audio.unmute : t.audio.mute}
              title={muted ? t.audio.unmute : t.audio.mute}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-tint)]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[var(--ink-muted)]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[var(--brand-teal)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundscape.play("tapSoft");
                setLocale((prev) => (prev === "id" ? "en" : "id"));
              }}
              aria-label={t.switchLanguage}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-2.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-tint)]"
            >
              <Globe2 className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
              <span>{locale.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10">
        {activeTab === "explore" && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
              <div className="space-y-3">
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
                  className="h-[420px] w-full sm:h-[480px] lg:h-[540px]"
                />

                <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-[var(--ink)]">
                      {t.explore.hotspotsTitle}
                    </h3>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {selectedLandmark.coordinates}
                    </span>
                  </div>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    {selectedLandmark.hotspots.map((hs, idx) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => {
                          soundscape.play("tapSoft");
                          setActiveHotspotId(
                            activeHotspotId === hs.id ? null : hs.id
                          );
                        }}
                        className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-colors ${
                          activeHotspotId === hs.id
                            ? "border-[var(--brand-vermilion)] bg-[#FFF4F1]"
                            : "border-[var(--border)] bg-[var(--canvas)] hover:border-[var(--brand-teal)]"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--passport-navy)] text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="text-xs leading-snug font-semibold text-[var(--ink)]">
                          {hs.title[locale]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: selectedLandmark.accentColor }}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      Landmark #{String(selectedLandmark.number).padStart(2, "0")}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    {selectedStamp?.arVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F6] px-2.5 py-1 text-[11px] font-bold text-[var(--brand-teal)]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {t.explore.arVerifiedBadge}
                      </span>
                    )}
                    {selectedStamp ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {selectedStamp.goldSeal
                          ? t.explore.goldMastered
                          : t.explore.stampedBadge}
                      </span>
                    ) : (
                      <span className="rounded-full bg-[var(--surface-tint)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                        {t.explore.lockedBadge}
                      </span>
                    )}
                  </div>
                </div>

                <h1 className="font-display mt-4 text-3xl leading-tight font-bold text-[var(--ink)]">
                  {selectedLandmark.name[locale]}
                </h1>
                {selectedLandmark.nativeName && (
                  <p className="mt-0.5 text-sm font-medium text-[var(--ink-muted)]">
                    {selectedLandmark.nativeName}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-[var(--brand-vermilion)]/35 pb-4 text-xs font-semibold text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--brand-vermilion)]" />
                    {selectedLandmark.city[locale]}, {selectedLandmark.country[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    {t.explore.builtLabel}: {selectedLandmark.yearBuilt[locale]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Ruler className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                    {selectedLandmark.heightOrScale[locale]}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]">
                  {selectedLandmark.description[locale]}
                </p>

                <div className="mt-4 rounded-xl border border-[#F8C8BC] border-l-4 border-l-[var(--brand-vermilion)] bg-[#FFF5F2] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-vermilion-dark)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.explore.funFactTitle}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E2615]">
                    {selectedLandmark.funFact[locale]}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      soundscape.ensureBgmPlaying();
                      soundscape.play("tap");
                      setTriviaLandmark(selectedLandmark);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--brand-vermilion-dark)]"
                  >
                    <Award className="h-4 w-4" />
                    <span>
                      {selectedStamp?.goldSeal
                        ? t.explore.goldMastered
                        : selectedStamp
                          ? t.explore.retakeForGold
                          : t.explore.claimStamp}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange("ar")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--passport-navy)] bg-[var(--passport-navy)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E3B5C]"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{t.explore.startAR}</span>
                  </button>
                </div>
              </aside>
            </div>

            <section aria-label={t.explore.selectLandmark} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                  {t.explore.selectLandmark}
                </h2>
                <button
                  type="button"
                  onClick={() => handleTabChange("passport")}
                  className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
                >
                  {t.explore.openPassport} ({stats.collected}/{stats.total})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                {LANDMARKS.map((lm) => {
                  const isActive = lm.slug === selectedLandmark.slug;
                  const stamp = passport.stamps[lm.slug];
                  return (
                    <button
                      key={lm.slug}
                      type="button"
                      onClick={() => handleSelectLandmark(lm.slug)}
                      className={`group relative overflow-hidden rounded-2xl border p-2 text-left transition-all ${
                        isActive
                          ? "border-[var(--brand-vermilion)] bg-white ring-2 ring-[var(--brand-vermilion)]/25"
                          : "border-[var(--border)] bg-white hover:border-[var(--brand-teal)]"
                      }`}
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--surface-tint)]">
                        <img
                          src={lm.markerImage}
                          alt={lm.name[locale]}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        {stamp && (
                          <span
                            className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow ${
                              stamp.goldSeal ? "bg-[#D4A853]" : "bg-emerald-600"
                            }`}
                            title={
                              stamp.goldSeal
                                ? t.explore.goldMastered
                                : t.explore.stampedBadge
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 truncate text-xs font-bold text-[var(--ink)]">
                        {lm.name[locale]}
                      </p>
                      <p className="truncate text-[10px] font-medium text-[var(--ink-muted)]">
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
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold ${
                activeTab === id
                  ? "bg-[#FFF2EE] text-[var(--brand-vermilion)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-50 rounded-xl bg-[var(--passport-navy)] px-4 py-3 text-sm font-semibold text-white shadow-xl md:bottom-6"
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
