"use client";

export type SoundEffect = "tap" | "tapSoft" | "stamp" | "wrong" | "fanfare" | "discover";

const MUTE_KEY = "worldtour-ar:muted:v2";

const FILE_MAP: Record<Exclude<SoundEffect, "fanfare" | "discover">, string> = {
  tap: "/audio/tap.mp3",
  tapSoft: "/audio/tap-soft.mp3",
  stamp: "/audio/stamp-unlock.mp3",
  wrong: "/audio/wrong.mp3",
};

class SoundscapeEngine {
  private muted = false;
  private bgm: HTMLAudioElement | null = null;
  private bgmStarted = false;
  private visibilityBound = false;
  private ctx: AudioContext | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        this.muted = window.localStorage.getItem(MUTE_KEY) === "1";
      } catch {
        this.muted = false;
      }
      this.bindVisibilityHandler();
    }
  }

  private bindVisibilityHandler(): void {
    if (this.visibilityBound || typeof document === "undefined") return;
    this.visibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      if (!this.bgm || !this.bgmStarted) return;
      if (document.hidden) {
        this.bgm.pause();
      } else if (!this.muted) {
        void this.bgm.play().catch(() => {});
      }
    });
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
    }
    if (this.bgm) {
      if (next) {
        this.bgm.pause();
      } else if (this.bgmStarted && !document.hidden) {
        void this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    const next = !this.muted;
    this.setMuted(next);
    if (!next) {
      this.ensureBgmPlaying();
    }
    return next;
  }

  public ensureBgmPlaying(): void {
    if (typeof window === "undefined" || this.muted || document.hidden) return;
    if (!this.bgm) {
      this.bgm = new Audio("/audio/bgm-explore.mp3");
      this.bgm.loop = true;
      this.bgm.volume = 0.22;
    }
    this.bgmStarted = true;
    if (this.bgm.paused) {
      void this.bgm.play().catch(() => {
        // Browser blocked autoplay until user gesture
      });
    }
  }

  public play(effect: SoundEffect): void {
    if (typeof window === "undefined" || this.muted) return;

    if (effect === "fanfare") {
      this.playSynthFanfare();
      return;
    }
    if (effect === "discover") {
      this.playSynthDiscover();
      return;
    }

    try {
      // Fresh lightweight Audio instance avoids Safari InvalidStateError & allows rapid overlapping taps
      const audio = new Audio(FILE_MAP[effect]);
      audio.volume = effect === "stamp" ? 0.65 : effect === "wrong" ? 0.5 : 0.35;
      void audio.play().catch(() => {});
    } catch {
      // ignore playback issues
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playSynthDiscover(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.075 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.3);
    });
  }

  private playSynthFanfare(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }
}

export const soundscape = new SoundscapeEngine();
