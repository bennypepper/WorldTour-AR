import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  LANDMARKS,
  getLandmarkBySlug,
  getLandmarkByTargetIndex,
} from "@/data/landmarks";
import {
  fisherYatesShuffle,
  isGoldSealEarned,
  isStampEarned,
  prepareShuffledQuestions,
} from "@/lib/quiz";
import {
  PASSPORT_STORAGE_KEY,
  createEmptyPassportState,
  getPassportStats,
  loadPassportState,
  recordARScan,
  sanitizeExplorerName,
  unlockPassportStamp,
} from "@/lib/passport";
import { formatStampDate } from "@/components/CountryStampSvg";
import { TriviaModal } from "@/components/TriviaModal";
import { SUPPORTED_MODEL_SLUGS } from "@/lib/three/factory";

function hexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastWithWhite(hex: string): number {
  const l = hexLuminance(hex);
  return (1.0 + 0.05) / (l + 0.05);
}

describe("WorldTour AR Landmark Dataset Integrity", () => {
  it("contains exactly 16 landmarks indexed 1..16 matching MindAR targets 0..15", () => {
    expect(LANDMARKS).toHaveLength(16);
    LANDMARKS.forEach((lm, idx) => {
      expect(lm.number).toBe(idx + 1);
      expect(lm.targetIndex).toBe(idx);
      expect(lm.markerImage).toBe(
        `/markers/${String(idx + 1).padStart(2, "0")}.jpg`
      );
      expect(lm.countryCode).toHaveLength(3);
      expect(lm.hotspots).toHaveLength(3);
      expect(lm.trivia).toHaveLength(3);
      expect(lm.stampTagline.length).toBeLessThanOrEqual(12);
      expect(contrastWithWhite(lm.accentColor)).toBeGreaterThanOrEqual(4.5);
      expect(getLandmarkBySlug(lm.slug)).toBe(lm);
      expect(getLandmarkByTargetIndex(idx)).toBe(lm);
    });
  });

  it("maps every landmark slug to a dedicated 3D miniature builder", () => {
    const slugs = LANDMARKS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(16);
    for (const slug of slugs) {
      expect(SUPPORTED_MODEL_SLUGS).toContain(slug);
    }
  });

  it("has valid bilingual content and valid correctIndex across all 48 trivia questions", () => {
    for (const lm of LANDMARKS) {
      expect(lm.name.id.length).toBeGreaterThan(2);
      expect(lm.name.en.length).toBeGreaterThan(2);
      expect(lm.funFact.id.length).toBeGreaterThan(10);
      expect(lm.funFact.en.length).toBeGreaterThan(10);
      for (const q of lm.trivia) {
        expect(q.options).toHaveLength(3);
        expect([0, 1, 2]).toContain(q.correctIndex);
      }
    }
  });
});

describe("Fisher-Yates Trivia Engine", () => {
  it("preserves all elements without mutating input array", () => {
    const input = ["A", "B", "C", "D"];
    const copy = [...input];
    const shuffled = fisherYatesShuffle(input, () => 0.25);
    expect(input).toEqual(copy);
    expect([...shuffled].sort()).toEqual([...input].sort());
  });

  it("remaps correctIndex accurately after shuffling options", () => {
    const eiffel = getLandmarkBySlug("eiffel-tower")!;
    const prepared = prepareShuffledQuestions(eiffel.trivia, () => 0.0);
    prepared.forEach((pq, idx) => {
      const original = eiffel.trivia[idx];
      expect(pq.options[pq.correctIndex].en).toBe(
        original.options[original.correctIndex].en
      );
    });
  });

  it("evaluates stamp and gold seal thresholds accurately", () => {
    expect(isStampEarned(0)).toBe(false);
    expect(isStampEarned(1)).toBe(true);
    expect(isGoldSealEarned(2, 3)).toBe(false);
    expect(isGoldSealEarned(3, 3)).toBe(true);
  });
});

describe("Virtual Passport State Machine & Validation", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("tracks AR scan verification, stamp unlocking, Gold Seal upgrades, and 16/16 completion", () => {
    let state = createEmptyPassportState();
    state = recordARScan(state, "burj-khalifa", "2026-11-28T10:00:00Z");

    const res1 = unlockPassportStamp(
      state,
      { slug: "burj-khalifa", score: 1, totalQuestions: 3, goldEligible: false },
      "2026-11-28T10:05:00Z"
    );
    state = res1.nextState;
    expect(res1.isNewlyUnlocked).toBe(true);
    expect(state.stamps["burj-khalifa"].arVerified).toBe(true);
    expect(state.stamps["burj-khalifa"].goldSeal).toBe(false);

    const res2 = unlockPassportStamp(
      state,
      { slug: "burj-khalifa", score: 3, totalQuestions: 3, goldEligible: true },
      "2026-11-28T10:10:00Z"
    );
    state = res2.nextState;
    expect(state.stamps["burj-khalifa"].goldSeal).toBe(true);

    let completedTriggers = 0;
    for (const lm of LANDMARKS.slice(1)) {
      const res = unlockPassportStamp(state, {
        slug: lm.slug,
        score: 2,
        totalQuestions: 3,
        goldEligible: false,
      });
      state = res.nextState;
      if (res.justCompletedAll) completedTriggers++;
    }

    expect(completedTriggers).toBe(1);
    const stats = getPassportStats(state);
    expect(stats.collected).toBe(16);
    expect(stats.percent).toBe(100);
    expect(stats.isComplete).toBe(true);
  });

  it("rejects corrupted localStorage payloads, unknown slugs, and invalid dates safely", () => {
    window.localStorage.setItem(
      PASSPORT_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        explorerName: "Benny\u0000\u0007Explorer",
        startedAt: "not-a-date",
        completedAt: "2026-11-28T10:00:00Z",
        stamps: {
          "fake-landmark": { slug: "fake-landmark", bestScore: 99, totalQuestions: 3 },
          "burj-khalifa": {
            slug: "burj-khalifa",
            unlockedAt: "invalid-date",
            bestScore: Number.NaN,
            totalQuestions: 99,
            goldSeal: true,
          },
        },
        scannedSlugs: ["burj-khalifa", "unknown-slug", "burj-khalifa"],
      })
    );

    const loaded = loadPassportState();
    expect(loaded.explorerName).toBe("BennyExplorer");
    expect(loaded.startedAt).toBeNull();
    expect(loaded.completedAt).toBeNull();
    expect(Object.keys(loaded.stamps)).toEqual(["burj-khalifa"]);
    expect(loaded.stamps["burj-khalifa"].bestScore).toBe(0);
    expect(loaded.stamps["burj-khalifa"].goldSeal).toBe(false);
    expect(loaded.scannedSlugs).toEqual(["burj-khalifa"]);
    expect(formatStampDate("not-a-valid-date")).toBe("VERIFIED");
    expect(sanitizeExplorerName("A\x00B")).toBe("AB");
  });
});

describe("TriviaModal Anti-Farming & 0/3 Retake Flow", () => {
  it("prevents Gold Seal farming via wrong-answer retries and offers Retake Quiz on 0/3", () => {
    const landmark = getLandmarkBySlug("burj-khalifa")!;
    let earnedArgs: [number, number, boolean] | null = null;

    render(
      <TriviaModal
        landmark={landmark}
        locale="en"
        arVerified={false}
        onClose={() => {}}
        onStampEarned={(s, t, g) => {
          earnedArgs = [s, t, g];
        }}
        onGoToPassport={() => {}}
      />
    );

    // Intentionally click a wrong answer on every question and skip forward (0/3)
    for (let i = 0; i < 3; i++) {
      const correctText =
        landmark.trivia[i].options[landmark.trivia[i].correctIndex].en;
      const buttons = screen
        .getAllByRole("button")
        .filter((btn) =>
          ["A", "B", "C"].includes(btn.querySelector("span")?.textContent ?? "")
        );
      const wrongBtn = buttons.find(
        (b) => !b.textContent?.includes(correctText)
      )!;
      fireEvent.click(wrongBtn);

      // Correct option must NOT show green emerald highlight when wrong
      const correctBtn = buttons.find((b) =>
        b.textContent?.includes(correctText)
      )!;
      expect(correctBtn.className).not.toContain("border-emerald-600");

      const advanceBtn = screen.getByRole("button", {
        name: i < 2 ? /Next Question/i : /Finish & Claim Stamp/i,
      });
      fireEvent.click(advanceBtn);
    }

    // 0/3 -> no stamp earned, Retake Quiz button must be visible
    expect(earnedArgs).toBeNull();
    const retakeBtn = screen.getByRole("button", { name: /Retake Quiz/i });
    expect(retakeBtn).toBeInTheDocument();

    // Retake and miss Q1 once, retry Q1 right, then answer Q2 & Q3 right -> stamp unlocked, NOT Gold Seal
    fireEvent.click(retakeBtn);
    for (let i = 0; i < 3; i++) {
      const correctText =
        landmark.trivia[i].options[landmark.trivia[i].correctIndex].en;
      const buttons = screen
        .getAllByRole("button")
        .filter((btn) =>
          ["A", "B", "C"].includes(btn.querySelector("span")?.textContent ?? "")
        );

      if (i === 0) {
        const wrongBtn = buttons.find(
          (b) => !b.textContent?.includes(correctText)
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));
      }

      const freshButtons = screen
        .getAllByRole("button")
        .filter((btn) =>
          ["A", "B", "C"].includes(btn.querySelector("span")?.textContent ?? "")
        );
      const rightBtn = freshButtons.find((b) =>
        b.textContent?.includes(correctText)
      )!;
      fireEvent.click(rightBtn);

      fireEvent.click(
        screen.getByRole("button", {
          name: i < 2 ? /Next Question/i : /Finish & Claim Stamp/i,
        })
      );
    }

    expect(earnedArgs).toEqual([2, 3, false]);
  });
});
