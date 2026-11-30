<p align="center">
  <img src="docs/screenshots/explorer.png" alt="WorldTour AR 3D Landmark Explorer" width="49%" />
  <img src="docs/screenshots/passport.png" alt="WorldTour AR Virtual Explorer Passport" width="49%" />
</p>

# WorldTour AR v2: Interactive WebAR & 3D World Landmarks Explorer

> **"Scan. Explore. Discover the World."**

[![Live Demo](https://img.shields.io/badge/Live-worldtour--ar.vercel.app-EE4D2D.svg)](https://worldtour-ar.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-049EF4.svg)](https://threejs.org/)
[![MindAR](https://img.shields.io/badge/WebAR-MindAR-0E3A4A.svg)](https://hiukim.github.io/mind-ar-js-doc/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live App:** [https://worldtour-ar.vercel.app](https://worldtour-ar.vercel.app)

**WorldTour AR v2** is an interactive WebAR Progressive Web App (PWA) that brings **16 iconic world landmarks** to life through optimized Draco+WebP 3D models and custom Three.js dioramas, live 16-card camera image tracking, bilingual Info Cards (`ID` / `EN`), Fisher-Yates Trivia Challenges, a collectible **Virtual Explorer Passport**, and a downloadable HD **Global Explorer Certificate**.

Originally created as a final project for the **Extended Reality Design** course (Informatics Engineering, Ma Chung University; legacy Android Unity APK preserved under GitHub Release [`v1.0.0`](../../releases/tag/v1.0.0)), v2 re-engineers the experience for instant browser access on **Android, iOS, and Desktop** with zero license keys and zero app install.

---

## Key Features (PRD Phase 1 + Phase 2 Complete)

- **16 Interactive 3D Architectural Miniatures:** Hybrid pipeline combining 12 Draco+WebP PBR `.glb` models (`2.15 MB` total) and 4 bespoke procedural Three.js dioramas, with Day / Sunset / Night illumination, living animations (choreographed Dubai Fountain, sparkling Eiffel Tower, flickering Statue of Liberty torch, shimmering Lake Beratan ripples), and 3D architectural hotspot pins.
- **Live 16-Marker WebAR Camera (`MindAR.js`):** Point your phone browser camera at any of the 16 marker cards (on paper or displayed on a laptop screen) to spawn the 3D landmark directly onto the card, complete with **AR Photo Snapshot** capture.
- **No-Marker 3D Explorer Mode:** Inspect all 16 landmarks directly in your browser without printing cards; physical camera scans earn an **AR Verified** badge on your passport stamp.
- **Collectible Virtual Passport Book:** Track progress across all 16 countries (`4x4` stamp grid with continent filters), unlock custom vector ink country stamps with spring slam animation, and upgrade stamps to **Gold Explorer Seals** by scoring `3/3` on the first attempt.
- **Interactive Trivia Challenges (`48` Bilingual Questions):** 3 curated questions per landmark with **Fisher-Yates shuffled options**, instant SFX feedback, and first-try Gold Seal verification.
- **HD Global Explorer Certificate (`2000x1414` PNG):** Canvas-rendered commemorative certificate in two archival editions (**Ivory Parchment** and **Midnight Passport**) with live custom name editing, dynamic Explorer Rank, 16-stamp ledger, embossed foil seal, and Web Share / PNG download.
- **Built-In Printable Marker Deck & Guide:** Display any of the 16 markers full-screen to scan with your phone, print the full deck directly from the browser (`@media print` layout), or open the 5-step **Guide** anytime from the top header.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, React 19, TypeScript strict) |
| **3D Engine** | Three.js (12 Draco+WebP `.glb` heroes + 4 procedural dioramas, PMREM environment, ACES Filmic tone mapping) |
| **WebAR Tracking** | Self-hosted MindAR image tracker (`public/vendor/mindar/`, `public/targets/worldtour.mind`) |
| **Styling & Fonts** | Tailwind CSS v4 + self-hosted `Barlow Semi Condensed` & `Plus Jakarta Sans` (`next/font/google`) |
| **State & Audio** | `localStorage` Passport state machine + HTML5 Audio / Web Audio API soundscape |
| **Verification** | Vitest (`src/lib/__tests__`), ESLint 9, GitHub Actions CI |

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Note: live camera access on mobile phones requires HTTPS (served automatically on Vercel at [worldtour-ar.vercel.app](https://worldtour-ar.vercel.app) or via a local HTTPS tunnel).

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Team Credits (Ma Chung University)

- **Benedict Michael Pepper** (Project Manager & Lead)
- **Alfond Manuel Joseph** (Lead Developer)
- **Alexandra Jennifer Matahurila** (UI/UX Designer)
- **Elizabeth Anndini Shayna Putri** (Concept & Asset Designer)
- **Team Supervisor:** Paulus Lucky Tirma Irawan, S.Kom., MT. (Lecturer in Extended Reality Design)

---

## Documentation & Legacy Release

- **Original Product Requirement Document (PRD v2.0):** [docs/PRD_WorldTour_AR.md](docs/PRD_WorldTour_AR.md)
- **Legacy Unity 6 + Vuforia Android APK (`v1.0.0`):** [GitHub Releases](../../releases/tag/v1.0.0)
- **License:** [MIT](LICENSE)
