# WorldTour AR v2 — Interactive WebAR & 3D World Landmarks Explorer

> **"Scan. Explore. Discover the World."**

[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-049EF4.svg)](https://threejs.org/)
[![MindAR](https://img.shields.io/badge/WebAR-MindAR-EE4D2D.svg)](https://hiukim.github.io/mind-ar-js-doc/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**WorldTour AR v2** is an interactive WebAR Progressive Web App (PWA) that brings **16 iconic world landmarks** to life through custom procedural Three.js architectural miniatures, live 16-card camera image tracking, structured bilingual Info Cards (`ID` / `EN`), Fisher-Yates Trivia Challenges, a collectible **Virtual Explorer Passport**, and a downloadable **Global Explorer Certificate**.

Originally created as a final project for the **Extended Reality Design** course (Informatics Engineering, Ma Chung University — legacy Android Unity APK preserved under GitHub Release [`v1.0.0`](../../releases/tag/v1.0.0)), v2 completely re-engineers the experience for instant cross-platform access on **Android, iOS, and Desktop** with zero license keys and zero heavy downloads.

---

## Key Features (PRD Fase 1 + Fase 2 Complete)

- **16 Bespoke 3D Architectural Miniatures:** Custom procedural Three.js dioramas with Day / Sunset / Night illumination, living animations (sparkling Eiffel Tower, animated Big Ben clock hands, flickering Statue of Liberty torch, shimmering Lake Beratan ripples, moonlit Taj Mahal), and interactive 3D architectural hotspot callouts.
- **Live 16-Marker WebAR Camera (`MindAR.js`):** Point your phone camera at any of the 16 marker cards (on paper or displayed on a laptop screen) to spawn the 3D landmark directly onto the card, complete with **AR Photo Snapshot** capture.
- **No-Marker 3D Explorer Mode:** Inspect all 16 landmarks directly in your browser without printing cards; physical camera scans earn an **AR Verified** badge on your passport stamp.
- **Collectible Virtual Passport Book:** Track progress across all 16 countries (`4×4` grid with continent filters), unlock unique vector ink country stamps with spring slam animation, and upgrade stamps to **Gold Explorer Seals** by scoring `3/3` in trivia.
- **Interactive Trivia Challenges (`48` Bilingual Questions):** 3 curated questions per landmark with **Fisher-Yates shuffled options** (anti-cheat), instant SFX feedback, and gentle info-card hints.
- **Global Explorer Certificate:** Canvas-rendered `1600×1130` PNG certificate with your explorer name, date, completion stats, stamp strip, and Web Share / PNG download support.
- **Built-In Printable Marker Deck:** Display any of the 16 markers full-screen to scan with your phone, or print the full deck directly from the browser (`@media print` layout).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, React 19, TypeScript strict) |
| **3D Engine** | Three.js (procedural PBR miniatures, ACES Filmic tone mapping, soft shadows) |
| **WebAR Tracking** | Self-hosted MindAR image tracker (`public/vendor/mindar/`, `public/targets/worldtour.mind`) |
| **Styling & Fonts** | Tailwind CSS v4 + self-hosted `Fraunces` & `Plus Jakarta Sans` (`next/font/google`) |
| **State & Audio** | `localStorage` Passport state machine + HTML5 Audio / Web Audio API soundscape |
| **Verification** | Vitest (`src/lib/__tests__`), ESLint 9, GitHub Actions CI |

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Note: live camera access on mobile phones requires HTTPS (served automatically on Vercel or via a local HTTPS tunnel).

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Documentation & Legacy Release

- **Original Product Requirement Document (PRD v2.0):** [docs/PRD_WorldTour_AR.md](docs/PRD_WorldTour_AR.md)
- **Legacy Unity 6 + Vuforia Android APK (`v1.0.0`):** [GitHub Releases](../../releases/tag/v1.0.0)
- **License:** [MIT](LICENSE)
