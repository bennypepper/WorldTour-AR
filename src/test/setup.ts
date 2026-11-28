import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Stub HTMLMediaElement playback in jsdom so audio SFX calls stay clean
if (typeof window !== "undefined" && typeof window.HTMLMediaElement !== "undefined") {
  vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() =>
    Promise.resolve()
  );
  vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
}
