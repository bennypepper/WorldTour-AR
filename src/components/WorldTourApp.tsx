"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  BookMarked,
  Box,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Globe2,
  GraduationCap,
  HelpCircle,
  Images,
  MapPin,
  Ruler,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  LANDMARKS,
  TEAM_MEMBERS,
  TEAM_SUPERVISOR,
  getLandmarkBySlug,
} from "@/data/landmarks";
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
import { GuideModal } from "@/components/GuideModal";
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
  const [guideOpen, setGuideOpen] = useState(false);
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
      {/* Crisp Tactile App Top Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--canvas)]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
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
            <div>
              <span className="font-display block text-[21px] leading-none font-bold tracking-tight text-[var(--ink)] sm:text-[23px]">
                World<span className="text-[var(--brand-vermilion)]">Tour</span> AR
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] sm:block">
                {t.appTagline}
              </span>
            </div>
          </button>

          {/* Tactile Segmented Mode Switcher (Deep Petrol Active Capsule + Icons, Zero Drop Shadow) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-white p-1 md:flex"
          >
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabChange(id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[var(--ink)] text-white"
                      : "text-[var(--ink-muted)] hover:bg-[var(--canvas)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Inviting Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundscape.play("tapSoft");
                setGuideOpen(true);
              }}
              aria-label={t.markers.howToTitle}
              title={t.markers.howToTitle}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-2.5 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-vermilion)]" />
              <span className="hidden sm:inline">{t.nav.guide}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("passport")}
              className="tabular-nums hidden items-center gap-1.5 rounded-full border border-[#DFD6C3] bg-[#FFFDF8] px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--passport-gold)] md:inline-flex"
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
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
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
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-2.5 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              <Globe2 className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
              <span>{locale.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 sm:py-5">
        {activeTab === "explore" && (
          <div className="space-y-4">
            {/* Unified Equal-Height Split Workbench (Zero Dead Space, Zero Muddy Drop Shadows) */}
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

              {/* Right Column: Warm, Organized Landmark Inspector + Pinned CTA Bar */}
              <aside className="flex min-h-0 flex-col border-t border-[var(--border)] bg-white lg:h-full lg:border-t-0">
                <div className="min-h-0 flex-1 p-5 sm:p-6 lg:overflow-y-auto">
                  {/* Landmark Identity Badge + Passport Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="tabular-nums inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: selectedLandmark.accentColor }}
                    >
                      <Compass className="h-3.5 w-3.5" />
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

                  {/* Monument Title */}
                  <h1 className="font-display mt-3 text-[32px] leading-[1.06] font-bold tracking-tight text-[var(--ink)] sm:text-[36px]">
                    {selectedLandmark.name[locale]}
                  </h1>
                  {showNative && (
                    <p className="mt-0.5 text-sm font-medium text-[var(--ink-muted)]">
                      {selectedLandmark.nativeName}
                    </p>
                  )}

                  {/* Scannable Inline Icon-Led Landmark Metadata (Zero Truncation) */}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-[var(--border)] pb-3.5 text-xs font-semibold text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--brand-vermilion)]" />
                      {selectedLandmark.city[locale]}, {selectedLandmark.country[locale]}
                    </span>
                    <span className="tabular-nums inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)]" />
                      {t.explore.builtLabel}: {selectedLandmark.yearBuilt[locale]}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Ruler className="h-3.5 w-3.5 shrink-0 text-[var(--brand-teal)]" />
                      {selectedLandmark.heightOrScale[locale]}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-3.5 text-sm leading-relaxed text-[#2C4B57]">
                    {selectedLandmark.description[locale]}
                  </p>

                  {/* Warm Clean Fun Fact Card (Zero border-l-4 Left Stripe, Zero Sparkles, Zero Shadow) */}
                  <div className="mt-4 rounded-xl border border-[#F2DDD4] bg-[#FDF5F1] px-4 py-3">
                    <p className="text-[11px] font-bold tracking-wider text-[var(--brand-vermilion-dark)] uppercase">
                      {t.explore.funFactTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C2A1B]">
                      {selectedLandmark.funFact[locale]}
                    </p>
                  </div>

                  {/* Inline Interactive Architectural Notes (Synced Live with 3D Pins) */}
                  <div className="mt-4">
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
                            className="flex w-full items-start gap-3 py-2.5 text-left transition-colors hover:bg-[var(--canvas)]/80"
                          >
                            <span
                              className={`tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                                isOpen
                                  ? "bg-[var(--brand-vermilion)] text-white"
                                  : "bg-[var(--ink)] text-white"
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

                {/* Pinned Bottom Action Bar (Clear Primary vs Secondary Hierarchy, Inviting Icons, Zero Drop Shadow) */}
                <div className="flex shrink-0 flex-col gap-2.5 border-t border-[var(--border)] bg-white px-5 py-4 sm:flex-row sm:px-6">
                  <button
                    type="button"
                    onClick={() => {
                      soundscape.ensureBgmPlaying();
                      soundscape.play("tap");
                      setTriviaLandmark(selectedLandmark);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--ink)]/20 bg-[var(--canvas)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--surface-tint)]"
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
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRail(1)}
                    aria-label="Scroll landmarks right"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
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
            onOpenGuide={() => setGuideOpen(true)}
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
            onOpenGuide={() => setGuideOpen(true)}
          />
        )}
      </main>

      {/* Clean Persistent Credits & Team Footer */}
      <footer className="no-print mt-10 border-t border-[var(--border)] bg-white pb-24 md:pb-8">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="WorldTour AR"
                className="h-9 w-9 shrink-0 object-contain"
              />
              <div>
                <p className="font-display text-lg leading-none font-bold tracking-tight text-[var(--ink)]">
                  World<span className="text-[var(--brand-vermilion)]">Tour</span> AR
                </p>
                <p className="mt-1 max-w-xl text-xs text-[var(--ink-muted)]">
                  {t.markers.teamSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundscape.play("tapSoft");
                setGuideOpen(true);
              }}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] transition-colors hover:border-[var(--ink)] sm:self-auto"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-vermilion)]" />
              {t.markers.howToTitle}
            </button>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[2.2fr_1fr] lg:items-start">
            <div>
              <p className="mb-3 text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                {t.markers.teamTitle}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {TEAM_MEMBERS.map((member) => (
                  <a
                    key={member.name}
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[#FCFBF8] px-3.5 py-3 transition-colors hover:border-[var(--brand-vermilion)] hover:bg-white"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--brand-vermilion)]/75 bg-[var(--ink)] text-xs font-bold text-white">
                      {member.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[var(--ink)]">
                        {member.name}
                      </p>
                      <p className="truncate text-xs font-semibold text-[var(--brand-vermilion-dark)]">
                        {member.role[locale]}
                      </p>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--brand-vermilion)]" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                {t.markers.supervisorLabel}
              </p>
              <a
                href={TEAM_SUPERVISOR.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[#F5F8F9] px-4 py-3.5 transition-colors hover:border-[var(--ink)] hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-white">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug font-bold text-[var(--ink)]">
                      {TEAM_SUPERVISOR.name}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--brand-teal)]">
                      {TEAM_SUPERVISOR.role[locale]}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]" />
              </a>
            </div>
          </div>
        </div>
      </footer>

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
                  ? "bg-[#FDF3EF] text-[var(--brand-vermilion)]"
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

      {/* Global How to Use Guide Modal */}
      {guideOpen && (
        <GuideModal
          locale={locale}
          onClose={() => setGuideOpen(false)}
          onOpenMarkers={() => handleTabChange("markers")}
          onOpenAR={() => handleTabChange("ar")}
        />
      )}
    </div>
  );
}
