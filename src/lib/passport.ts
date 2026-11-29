import { LANDMARKS, LANDMARKS_BY_SLUG } from "@/data/landmarks";
import type { PassportState, StampRecord } from "@/types/worldtour";

export const PASSPORT_STORAGE_KEY = "worldtour-ar:passport:v2";
export const TOTAL_LANDMARKS = LANDMARKS.length;

export function sanitizeExplorerName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  // Strip ASCII control chars & zero-width chars, limit length
  return raw.replace(/[\u0000-\u001F\u007F-\u009F]/g, "").slice(0, 60);
}

function isValidIsoDate(val: unknown): val is string {
  return typeof val === "string" && !Number.isNaN(Date.parse(val));
}

function sanitizeStampRecord(slug: string, raw: unknown): StampRecord | null {
  const landmark = LANDMARKS_BY_SLUG[slug];
  if (!landmark || !raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const expectedTotal = landmark.trivia.length;
  const rawTotal =
    typeof obj.totalQuestions === "number" && Number.isFinite(obj.totalQuestions)
      ? Math.max(1, Math.min(expectedTotal, Math.floor(obj.totalQuestions)))
      : expectedTotal;
  const rawScore =
    typeof obj.bestScore === "number" && Number.isFinite(obj.bestScore)
      ? Math.max(0, Math.min(rawTotal, Math.floor(obj.bestScore)))
      : 0;
  const unlockedAt = isValidIsoDate(obj.unlockedAt)
    ? obj.unlockedAt
    : new Date(0).toISOString();

  return {
    slug,
    unlockedAt,
    arVerified: Boolean(obj.arVerified),
    bestScore: rawScore,
    totalQuestions: rawTotal,
    goldSeal: Boolean(obj.goldSeal) && rawScore >= rawTotal,
  };
}

export function createEmptyPassportState(): PassportState {
  return {
    version: 2,
    explorerName: "",
    startedAt: null,
    completedAt: null,
    stamps: {},
    scannedSlugs: [],
  };
}

export function loadPassportState(): PassportState {
  if (typeof window === "undefined") return createEmptyPassportState();
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (!raw) return createEmptyPassportState();
    const parsed = JSON.parse(raw) as Partial<PassportState>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || parsed.version !== 2) {
      return createEmptyPassportState();
    }

    const sanitizedStamps: Record<string, StampRecord> = {};
    if (parsed.stamps && typeof parsed.stamps === "object" && !Array.isArray(parsed.stamps)) {
      for (const [slug, val] of Object.entries(parsed.stamps)) {
        const clean = sanitizeStampRecord(slug, val);
        if (clean) sanitizedStamps[slug] = clean;
      }
    }

    const scannedSet = new Set<string>();
    if (Array.isArray(parsed.scannedSlugs)) {
      for (const s of parsed.scannedSlugs) {
        if (typeof s === "string" && LANDMARKS_BY_SLUG[s]) {
          scannedSet.add(s);
        }
      }
    }

    const completedAt =
      Object.keys(sanitizedStamps).length >= TOTAL_LANDMARKS && isValidIsoDate(parsed.completedAt)
        ? parsed.completedAt
        : null;

    return {
      version: 2,
      explorerName: sanitizeExplorerName(parsed.explorerName),
      startedAt: isValidIsoDate(parsed.startedAt) ? parsed.startedAt : null,
      completedAt,
      stamps: sanitizedStamps,
      scannedSlugs: Array.from(scannedSet),
    };
  } catch {
    return createEmptyPassportState();
  }
}

export function savePassportState(state: PassportState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage failures gracefully
  }
}

export function recordARScan(
  state: PassportState,
  slug: string,
  nowIso: string = new Date().toISOString()
): PassportState {
  if (!LANDMARKS_BY_SLUG[slug]) return state;

  const scanned = state.scannedSlugs.includes(slug)
    ? state.scannedSlugs
    : [...state.scannedSlugs, slug];

  const existing = state.stamps[slug];
  const updatedStamps = existing
    ? {
        ...state.stamps,
        [slug]: {
          ...existing,
          arVerified: true,
        },
      }
    : state.stamps;

  return {
    ...state,
    startedAt: state.startedAt ?? nowIso,
    scannedSlugs: scanned,
    stamps: updatedStamps,
  };
}

export function unlockPassportStamp(
  state: PassportState,
  params: {
    slug: string;
    score: number;
    totalQuestions: number;
    goldEligible?: boolean;
    arVerified?: boolean;
  },
  nowIso: string = new Date().toISOString()
): { nextState: PassportState; isNewlyUnlocked: boolean; justCompletedAll: boolean } {
  if (!LANDMARKS_BY_SLUG[params.slug]) {
    return { nextState: state, isNewlyUnlocked: false, justCompletedAll: false };
  }

  const prev = state.stamps[params.slug];
  const isNewlyUnlocked = !prev;
  const clampedScore = Math.max(0, Math.min(params.totalQuestions, params.score));
  const bestScore = Math.max(prev?.bestScore ?? 0, clampedScore);
  const earnedGoldNow =
    (params.goldEligible ?? true) &&
    params.totalQuestions > 0 &&
    clampedScore >= params.totalQuestions;
  const goldSeal = Boolean(prev?.goldSeal) || earnedGoldNow;
  const arVerified =
    Boolean(prev?.arVerified) ||
    Boolean(params.arVerified) ||
    state.scannedSlugs.includes(params.slug);

  const nextRecord: StampRecord = {
    slug: params.slug,
    unlockedAt: prev?.unlockedAt ?? nowIso,
    arVerified,
    bestScore,
    totalQuestions: params.totalQuestions,
    goldSeal,
  };

  const nextStamps = {
    ...state.stamps,
    [params.slug]: nextRecord,
  };

  const prevCount = Object.keys(state.stamps).length;
  const nextCount = Object.keys(nextStamps).length;
  const justCompletedAll =
    prevCount < TOTAL_LANDMARKS && nextCount >= TOTAL_LANDMARKS;

  const nextState: PassportState = {
    ...state,
    startedAt: state.startedAt ?? nowIso,
    completedAt:
      state.completedAt ?? (nextCount >= TOTAL_LANDMARKS ? nowIso : null),
    stamps: nextStamps,
  };

  return { nextState, isNewlyUnlocked, justCompletedAll };
}

export function getPassportStats(state: PassportState) {
  const records = Object.values(state.stamps);
  const collected = records.length;
  const arVerified = records.filter((r) => r.arVerified).length;
  const goldSeals = records.filter((r) => r.goldSeal).length;
  const percent = Math.round((collected / TOTAL_LANDMARKS) * 100);
  const totalBestScore = records.reduce((acc, r) => acc + r.bestScore, 0);
  const totalPossible = records.reduce((acc, r) => acc + r.totalQuestions, 0);
  const accuracyPercent =
    totalPossible > 0 ? Math.round((totalBestScore / totalPossible) * 100) : 0;

  return {
    collected,
    total: TOTAL_LANDMARKS,
    remaining: Math.max(0, TOTAL_LANDMARKS - collected),
    percent,
    arVerified,
    goldSeals,
    accuracyPercent,
    isComplete: collected >= TOTAL_LANDMARKS,
  };
}
