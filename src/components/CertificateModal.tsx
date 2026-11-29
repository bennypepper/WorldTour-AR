"use client";

import { useEffect, useRef, useState } from "react";
import { Download, PenLine, Share2, X } from "lucide-react";
import { LANDMARKS } from "@/data/landmarks";
import { getPassportStats, sanitizeExplorerName } from "@/lib/passport";
import { STRINGS } from "@/lib/i18n";
import type { Locale, PassportState } from "@/types/worldtour";

type CertificateEdition = "ivory" | "midnight";

interface CertificateModalProps {
  state: PassportState;
  locale: Locale;
  onNameChange: (name: string) => void;
  onClose: () => void;
}

interface Palette {
  bgCenter: string;
  bgEdge: string;
  outerFrame: string;
  outerFrameInner: string;
  accentRule: string;
  gold: string;
  goldLight: string;
  goldDark: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  hairline: string;
  watermark: string;
  ledgerBg: string;
  stampLockedBg: string;
  stampLockedStroke: string;
  stampLockedText: string;
  grainAlpha: number;
}

const PALETTES: Record<CertificateEdition, Palette> = {
  ivory: {
    bgCenter: "#FCF9F1",
    bgEdge: "#F2E9D6",
    outerFrame: "#0E3A4A",
    outerFrameInner: "#1A5265",
    accentRule: "#F04E23",
    gold: "#C6953B",
    goldLight: "#E6C47A",
    goldDark: "#8F671E",
    inkPrimary: "#0D2B36",
    inkSecondary: "#2F4E59",
    inkMuted: "#607780",
    hairline: "rgba(14, 58, 74, 0.16)",
    watermark: "rgba(14, 58, 74, 0.045)",
    ledgerBg: "rgba(14, 58, 74, 0.03)",
    stampLockedBg: "rgba(14, 58, 74, 0.035)",
    stampLockedStroke: "rgba(14, 58, 74, 0.22)",
    stampLockedText: "rgba(14, 58, 74, 0.42)",
    grainAlpha: 0.028,
  },
  midnight: {
    bgCenter: "#113545",
    bgEdge: "#081E29",
    outerFrame: "#06151D",
    outerFrameInner: "#1D5165",
    accentRule: "#F04E23",
    gold: "#DFB664",
    goldLight: "#F5DC9F",
    goldDark: "#9E762A",
    inkPrimary: "#FAF5E8",
    inkSecondary: "#D0DEE3",
    inkMuted: "#8CA8B3",
    hairline: "rgba(223, 182, 100, 0.24)",
    watermark: "rgba(223, 182, 100, 0.055)",
    ledgerBg: "rgba(255, 255, 255, 0.035)",
    stampLockedBg: "rgba(255, 255, 255, 0.03)",
    stampLockedStroke: "rgba(223, 182, 100, 0.24)",
    stampLockedText: "rgba(208, 222, 227, 0.36)",
    grainAlpha: 0.032,
  },
};

function getExplorerRank(
  collected: number,
  goldSeals: number,
  locale: Locale
): string {
  if (collected >= 16 && goldSeals >= 16) {
    return locale === "id"
      ? "GRAND MASTER PENJELAJAH DUNIA"
      : "GRAND MASTER GLOBAL EXPLORER";
  }
  if (collected >= 16) {
    return locale === "id"
      ? "PENJELAJAH DUNIA TERSERTIFIKASI"
      : "CERTIFIED GLOBAL EXPLORER";
  }
  if (collected >= 9) {
    return locale === "id" ? "NAVIGATOR EKSPEDISI" : "MASTER NAVIGATOR";
  }
  if (collected >= 4) {
    return locale === "id" ? "PENJELAJAH LINTAS BENUA" : "CONTINENTAL VOYAGER";
  }
  return locale === "id" ? "KARTOGRAFER PERINTIS" : "EXPEDITION CARTOGRAPHER";
}

function buildSerialNumber(state: PassportState, collected: number, goldSeals: number): string {
  const year = new Date(state.completedAt ?? state.startedAt ?? Date.now()).getFullYear();
  const seed = `${state.explorerName}|${collected}|${goldSeals}|${Object.keys(state.stamps).sort().join(",")}`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  const tier = collected >= 16 ? (goldSeals >= 16 ? "GM" : "GE") : "PR";
  return `WTAR-${year}-${tier}-${code}`;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: CanvasTextAlign = "center"
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * tracking;

  let cursorX = x;
  if (align === "center") cursorX = x - totalWidth / 2;
  else if (align === "right") cursorX = x - totalWidth;

  ctx.save();
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + tracking;
  }
  ctx.restore();
}

function drawCompassStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dirX: 1 | -1,
  dirY: 1 | -1,
  gold: string,
  accent: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirX, dirY);

  // Nested L-bracket ornament
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(0, 0);
  ctx.lineTo(52, 0);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, 36);
  ctx.lineTo(10, 10);
  ctx.lineTo(36, 10);
  ctx.stroke();

  // Diagonal micro-line to 4-point star
  drawCompassStar(ctx, 22, 22, 9, 3, gold);
  ctx.restore();
}

function drawCartographicWatermark(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;

  // Clip inside inner certificate frame
  ctx.beginPath();
  ctx.rect(86, 86, W - 172, H - 172);
  ctx.clip();

  const cx = W / 2;
  const cy = H * 0.48;

  // Concentric latitude / navigation rings
  for (const r of [160, 290, 420, 560, 720]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 16 rhumb lines radiating from compass center
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 65, cy + Math.sin(a) * 65);
    ctx.lineTo(cx + Math.cos(a) * 920, cy + Math.sin(a) * 920);
    ctx.stroke();
  }

  // Central delicate 8-point compass rose watermark
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 150 : 98;
    const spread = 0.14;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - spread) * 28, cy + Math.sin(a - spread) * 28);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a + spread) * 28, cy + Math.sin(a + spread) * 28);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawEmbossedSeal(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  isComplete: boolean,
  label: string,
  scoreText: string,
  palette: Palette
) {
  ctx.save();

  // Dual ceremonial ribbon tails beneath medallion
  const drawRibbonTail = (angle: number) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle);
    ctx.fillStyle = isComplete ? palette.accentRule : "#1B5E72";
    ctx.beginPath();
    ctx.moveTo(-18, 42);
    ctx.lineTo(18, 42);
    ctx.lineTo(22, 118);
    ctx.lineTo(0, 102);
    ctx.lineTo(-22, 118);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = palette.goldLight;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 46);
    ctx.lineTo(-14, 108);
    ctx.moveTo(11, 46);
    ctx.lineTo(14, 108);
    ctx.stroke();
    ctx.restore();
  };

  drawRibbonTail(-0.34);
  drawRibbonTail(0.34);

  // Scalloped 24-tooth foil/wax outer medallion
  const teeth = 24;
  const outerR = 76;
  const innerR = 69;

  const grad = ctx.createLinearGradient(sx - outerR, sy - outerR, sx + outerR, sy + outerR);
  if (isComplete) {
    grad.addColorStop(0, "#F3D68A");
    grad.addColorStop(0.45, "#CA993B");
    grad.addColorStop(1, "#946A1B");
  } else {
    grad.addColorStop(0, "#2A7B88");
    grad.addColorStop(0.55, "#15495C");
    grad.addColorStop(1, "#0C2D3B");
  }

  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const px = sx + Math.cos(a) * r;
    const py = sy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isComplete ? "#FFF3CC" : palette.gold;
  ctx.stroke();

  // Inner engraved rings
  ctx.beginPath();
  ctx.arc(sx, sy, 57, 0, Math.PI * 2);
  ctx.strokeStyle = isComplete ? "rgba(255,248,220,0.8)" : "rgba(223,182,100,0.75)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sx, sy, 51, 0, Math.PI * 2);
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.setLineDash([]);

  // Small top & bottom stars inside seal
  drawCompassStar(ctx, sx, sy - 35, 5.5, 2.2, "#FFF8E4");
  drawCompassStar(ctx, sx, sy + 36, 5.5, 2.2, "#FFF8E4");

  // Seal text
  ctx.fillStyle = "#FFFDF6";
  ctx.font = "700 15px 'Plus Jakarta Sans', system-ui, sans-serif";
  drawTrackedText(ctx, label.toUpperCase(), sx, sy - 7, 3.2, "center");

  ctx.font = "700 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(scoreText, sx, sy + 22);

  ctx.restore();
}

function drawSignatureFlourish(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  // Stylized cartographer calligraphic stroke
  ctx.moveTo(cx - 88, y + 6);
  ctx.bezierCurveTo(cx - 72, y - 34, cx - 50, y - 30, cx - 54, y + 4);
  ctx.bezierCurveTo(cx - 58, y + 18, cx - 32, y - 24, cx - 22, y - 2);
  ctx.bezierCurveTo(cx - 14, y + 14, cx + 2, y - 22, cx + 14, y - 6);
  ctx.bezierCurveTo(cx + 26, y + 10, cx + 44, y - 16, cx + 56, y - 4);
  ctx.bezierCurveTo(cx + 68, y + 8, cx + 82, y - 8, cx + 96, y - 2);
  ctx.stroke();

  // Elegant underline flourish
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 64, y + 14);
  ctx.quadraticCurveTo(cx + 4, y + 6, cx + 76, y + 12);
  ctx.stroke();
  ctx.restore();
}

function addSubtlePaperGrain(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  alpha: number
) {
  // Deterministic lightweight speckled archival grain (zero external texture needed)
  ctx.save();
  ctx.fillStyle = `rgba(120, 96, 62, ${alpha})`;
  let seed = 1337;
  for (let i = 0; i < 3600; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = (seed % W);
    seed = (seed * 16807) % 2147483647;
    const y = (seed % H);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

export function CertificateModal({
  state,
  locale,
  onNameChange,
  onClose,
}: CertificateModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoRef = useRef<HTMLImageElement | null>(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [edition, setEdition] = useState<CertificateEdition>("ivory");
  const [draftName, setDraftName] = useState(state.explorerName);

  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";
  const stats = getPassportStats(state);
  const t = STRINGS[locale];

  const cleanedName = sanitizeExplorerName(draftName).trim();
  const holderName =
    cleanedName || (locale === "id" ? "Penjelajah Dunia" : "Global Explorer");

  // Preload brand emblem once for crisp canvas compositing
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      logoRef.current = img;
      setLogoLoaded(true);
    };
    img.src = "/logo.png";
  }, []);

  // Escape key close + background scroll lock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const handleNameInput = (raw: string) => {
    const next = sanitizeExplorerName(raw).slice(0, 44);
    setDraftName(next);
    onNameChange(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 2000;
    const H = 1414;
    canvas.width = W;
    canvas.height = H;

    const p = PALETTES[edition];

    // 1. Archival radial backdrop + fine cotton paper grain
    const bgGrad = ctx.createRadialGradient(W / 2, H * 0.42, 160, W / 2, H / 2, W * 0.72);
    bgGrad.addColorStop(0, p.bgCenter);
    bgGrad.addColorStop(1, p.bgEdge);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    addSubtlePaperGrain(ctx, W, H, p.grainAlpha);

    // 2. Cartographic rhumb-line & compass rose watermark
    drawCartographicWatermark(ctx, W, H, p.watermark);

    // 3. Multi-layered Expedition Security Frame
    ctx.strokeStyle = p.outerFrame;
    ctx.lineWidth = 28;
    ctx.strokeRect(34, 34, W - 68, H - 68);

    // Subtle guilloche dot stitch running along outer dark border
    ctx.strokeStyle = edition === "ivory" ? "rgba(230, 196, 122, 0.36)" : "rgba(223, 182, 100, 0.25)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 8]);
    ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.setLineDash([]);

    // Fine vermilion accent rule
    ctx.strokeStyle = p.accentRule;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // Double burnished gold inner frame
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(76, 76, W - 152, H - 152);

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(86, 86, W - 172, H - 172);

    // Corner filigree brackets + 4-point compass stars
    drawCornerFiligree(ctx, 98, 98, 1, 1, p.gold, p.accentRule);
    drawCornerFiligree(ctx, W - 98, 98, -1, 1, p.gold, p.accentRule);
    drawCornerFiligree(ctx, 98, H - 98, 1, -1, p.gold, p.accentRule);
    drawCornerFiligree(ctx, W - 98, H - 98, -1, -1, p.gold, p.accentRule);

    // 4. Top Brand Emblem & Tracked Kicker
    const logoY = 148;
    if (logoRef.current && logoRef.current.complete) {
      const size = 72;
      ctx.drawImage(logoRef.current, W / 2 - size / 2, logoY - size / 2, size, size);
    } else {
      drawCompassStar(ctx, W / 2, logoY, 26, 10, p.accentRule);
    }

    // Flanking gold lines beside emblem
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 280, logoY);
    ctx.lineTo(W / 2 - 64, logoY);
    ctx.moveTo(W / 2 + 64, logoY);
    ctx.lineTo(W / 2 + 280, logoY);
    ctx.stroke();

    ctx.fillStyle = p.accentRule;
    ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(ctx, "WORLDTOUR AR · GLOBAL EXPEDITION ATLAS", W / 2, 224, 6.5, "center");

    // 5. Monumental Certificate Heading
    ctx.fillStyle = p.inkPrimary;
    ctx.font = "700 76px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.fillText(t.certificate.title, W / 2, 314, 1520);

    // Ornamental divider with centered compass star
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, 346);
    ctx.lineTo(W / 2 - 24, 346);
    ctx.moveTo(W / 2 + 24, 346);
    ctx.lineTo(W / 2 + 240, 346);
    ctx.stroke();
    drawCompassStar(ctx, W / 2, 346, 11, 4, p.gold);

    // 6. Presentation Line + Auto-Sized Hero Custom Nameplate
    ctx.fillStyle = p.inkMuted;
    ctx.font = "500 24px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(
      ctx,
      (locale === "id" ? "DIBERIKAN DENGAN BANGGA KEPADA" : "PROUDLY PRESENTED TO"),
      W / 2,
      406,
      4.2,
      "center"
    );

    // Auto-scale name font cleanly between 54px and 92px so any custom name feels hand-set
    let nameFontSize = 90;
    ctx.font = `italic 700 ${nameFontSize}px Georgia, 'Times New Roman', serif`;
    while (ctx.measureText(holderName).width > 1380 && nameFontSize > 48) {
      nameFontSize -= 4;
      ctx.font = `italic 700 ${nameFontSize}px Georgia, 'Times New Roman', serif`;
    }
    ctx.fillStyle = p.inkPrimary;
    ctx.textAlign = "center";
    ctx.fillText(holderName, W / 2, 504, 1420);

    // Double gold rule beneath nameplate
    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 430, 534);
    ctx.lineTo(W / 2 + 430, 534);
    ctx.stroke();
    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 360, 542);
    ctx.lineTo(W / 2 + 360, 542);
    ctx.stroke();

    // Dynamic Explorer Rank Pill / Cartouche
    const rankLabel = getExplorerRank(stats.collected, stats.goldSeals, locale);
    ctx.fillStyle = p.gold;
    ctx.font = "700 18px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(ctx, `★  ${rankLabel}  ★`, W / 2, 582, 4.4, "center");

    // Achievement statement
    ctx.fillStyle = p.inkSecondary;
    ctx.font = "400 26px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    const desc =
      locale === "id"
        ? `Atas pencapaian menjelajahi ${stats.collected} dari 16 landmark bersejarah dunia melalui ekspedisi 3D & WebAR interaktif.`
        : `In recognition of exploring ${stats.collected} of 16 iconic world landmarks through the interactive 3D & WebAR expedition.`;
    ctx.fillText(desc, W / 2, 634, 1520);

    // 7. Editorial Expedition Ledger Strip (Hairline Architectural Rules — Zero Generic Boxes)
    const ledgerX = 190;
    const ledgerY = 678;
    const ledgerW = W - 380;
    const ledgerH = 128;

    ctx.fillStyle = p.ledgerBg;
    ctx.fillRect(ledgerX, ledgerY, ledgerW, ledgerH);

    ctx.strokeStyle = p.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ledgerX, ledgerY);
    ctx.lineTo(ledgerX + ledgerW, ledgerY);
    ctx.moveTo(ledgerX, ledgerY + ledgerH);
    ctx.lineTo(ledgerX + ledgerW, ledgerY + ledgerH);
    ctx.stroke();

    const metrics = [
      {
        label: locale === "id" ? "CAP NEGARA" : "COUNTRY STAMPS",
        value: `${stats.collected} / ${stats.total}`,
      },
      {
        label: locale === "id" ? "TERVERIFIKASI AR" : "AR VERIFIED",
        value: `${stats.arVerified}`,
      },
      {
        label: locale === "id" ? "CAP EMAS 3/3" : "GOLD SEALS",
        value: `${stats.goldSeals}`,
      },
      {
        label: locale === "id" ? "AKURASI TRIVIA" : "TRIVIA ACCURACY",
        value: `${stats.accuracyPercent}%`,
      },
    ];

    const colW = ledgerW / metrics.length;
    metrics.forEach((m, idx) => {
      const colCenter = ledgerX + colW * idx + colW / 2;
      if (idx > 0) {
        const divX = ledgerX + colW * idx;
        ctx.strokeStyle = p.hairline;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(divX, ledgerY + 22);
        ctx.lineTo(divX, ledgerY + ledgerH - 22);
        ctx.stroke();
      }
      ctx.fillStyle = p.inkPrimary;
      ctx.font = "700 44px Georgia, 'Times New Roman', serif";
      ctx.textAlign = "center";
      ctx.fillText(m.value, colCenter, ledgerY + 64);

      ctx.fillStyle = p.inkMuted;
      ctx.font = "700 15px 'Plus Jakarta Sans', system-ui, sans-serif";
      drawTrackedText(ctx, m.label, colCenter, ledgerY + 102, 2.6, "center");
    });

    // 8. 16-Country Passport Stamp Exhibition Atlas (2 neat rows × 8 collectible passport stamps)
    const atlasTitleY = 852;
    ctx.fillStyle = p.inkMuted;
    ctx.font = "700 15px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(
      ctx,
      locale === "id"
        ? "REKAM CAP PASPOR 16 LANDMARK DUNIA"
        : "16 WORLD LANDMARK PASSPORT STAMP LEDGER",
      W / 2,
      atlasTitleY,
      3.8,
      "center"
    );

    const cols = 8;
    const rowStartY = 922;
    const rowGap = 112;
    const gridMarginX = 250;
    const colStep = (W - gridMarginX * 2) / (cols - 1);

    LANDMARKS.forEach((lm, idx) => {
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const cx = gridMarginX + col * colStep;
      const cy = rowStartY + row * rowGap;
      const record = state.stamps[lm.slug];
      const stamped = Boolean(record);
      const isGold = Boolean(record?.goldSeal);

      ctx.save();
      ctx.translate(cx, cy);
      // Authentic slight passport-ink angle variation when stamped
      if (stamped) {
        const tilt = ((idx % 5) - 2) * 0.045;
        ctx.rotate(tilt);
      }

      const r = 40;
      const inkColor =
        edition === "midnight"
          ? isGold
            ? p.goldLight
            : "#6FD1DF"
          : lm.stampInkColor;

      // Outer passport stamp ring
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = stamped
        ? edition === "midnight"
          ? "rgba(223, 182, 100, 0.1)"
          : `${lm.stampInkColor}14`
        : p.stampLockedBg;
      ctx.fill();

      ctx.lineWidth = stamped ? 2.8 : 1.5;
      ctx.strokeStyle = stamped ? inkColor : p.stampLockedStroke;
      if (!stamped) ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner fine passport ring
      if (stamped) {
        ctx.beginPath();
        ctx.arc(0, 0, r - 6, 0, Math.PI * 2);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = isGold ? p.gold : inkColor;
        ctx.stroke();
      }

      // Landmark index micro-label
      ctx.fillStyle = stamped ? inkColor : p.stampLockedText;
      ctx.font = "700 11px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`#${String(lm.number).padStart(2, "0")}`, 0, -10);

      // Country ISO3 code
      ctx.font = "800 19px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText(lm.countryCode, 0, 12);

      // Tiny gold star badge on top-right when mastered 3/3 Gold Seal
      if (isGold) {
        ctx.beginPath();
        ctx.arc(r * 0.72, -r * 0.72, 11, 0, Math.PI * 2);
        ctx.fillStyle = p.gold;
        ctx.fill();
        drawCompassStar(ctx, r * 0.72, -r * 0.72, 6, 2.5, "#FFFDF5");
      }

      ctx.restore();
    });

    // 9. Footer Tri-Column Certification Block (Issue Metadata | Embossed Seal | Signature)
    const footerY = 1218;
    const dateStr = new Date(
      state.completedAt ?? new Date().toISOString()
    ).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const serial = buildSerialNumber(state, stats.collected, stats.goldSeals);

    // Left Column: Issue Date & Serial
    ctx.textAlign = "left";
    ctx.fillStyle = p.inkPrimary;
    ctx.font = "700 22px Georgia, 'Times New Roman', serif";
    ctx.fillText(dateStr, 175, footerY - 8);

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(175, footerY + 12);
    ctx.lineTo(540, footerY + 12);
    ctx.stroke();

    ctx.fillStyle = p.inkMuted;
    ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(
      ctx,
      `${locale === "id" ? "TANGGAL TERBIT" : "DATE ISSUED"}  ·  ${serial}`,
      175,
      footerY + 38,
      2.2,
      "left"
    );

    // Center Column: Embossed 24-Point Medallion Seal with Dual Ribbons
    drawEmbossedSeal(
      ctx,
      W / 2,
      footerY - 12,
      stats.isComplete,
      stats.isComplete ? t.certificate.officialSeal : t.certificate.progressSeal,
      `${stats.collected}/16`,
      p
    );

    // Right Column: Calligraphic Signature & Authority Title
    const sigCenterX = W - 360;
    drawSignatureFlourish(ctx, sigCenterX, footerY - 16, p.inkPrimary);

    ctx.strokeStyle = p.hairline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sigCenterX - 180, footerY + 12);
    ctx.lineTo(sigCenterX + 180, footerY + 12);
    ctx.stroke();

    ctx.fillStyle = p.inkMuted;
    ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
    drawTrackedText(
      ctx,
      "WORLDTOUR AR · EXPEDITION AUTHORITY",
      sigCenterX,
      footerY + 38,
      2.2,
      "center"
    );
  }, [edition, holderName, locale, logoLoaded, state, stats, t]);

  const safeSlugName = holderName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32) || "explorer";

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `WorldTour-AR-Certificate-${safeSlugName}-${stats.collected}of16.png`;
    link.href = url;
    link.click();
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.share) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (blob) {
        const file = new File(
          [blob],
          `WorldTour-AR-Certificate-${safeSlugName}.png`,
          { type: "image/png" }
        );
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "WorldTour AR — Global Explorer Certificate",
            text: `${holderName} collected ${stats.collected}/16 WorldTour AR country stamps!`,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: "WorldTour AR — Global Explorer",
        text: `${holderName} collected ${stats.collected}/16 WorldTour AR country stamps!`,
        url: window.location.href,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091C24]/75 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D8D3C8] bg-[#FAF7F0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Crisp Editorial Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#E4DEC9] bg-white px-5 py-4">
          <div>
            <h2
              id="cert-modal-title"
              className="font-display text-lg font-bold tracking-tight text-[#0E3A4A] sm:text-xl"
            >
              {t.certificate.title}
            </h2>
            <p className="text-xs text-[#546B73]">
              {stats.isComplete
                ? t.certificate.subtitle
                : t.certificate.incompleteNote(stats.collected)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.certificate.close}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DEC9] text-[#546B73] transition-colors hover:bg-[#F3EFE4] hover:text-[#0E3A4A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Personalization & Paper Edition Controls Bar */}
        <div className="flex shrink-0 flex-col gap-3 border-b border-[#E4DEC9] bg-[#FAF7F0] px-5 py-3.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 sm:max-w-md">
            <label
              htmlFor="certificate-holder-name"
              className="mb-1 flex items-center justify-between text-[11px] font-bold tracking-wider text-[#546B73] uppercase"
            >
              <span className="inline-flex items-center gap-1.5">
                <PenLine className="h-3.5 w-3.5 text-[#F04E23]" />
                {t.certificate.nameLabel}
              </span>
              <span className="font-mono text-[10px] font-medium text-[#7B8E96]">
                {draftName.length}/44
              </span>
            </label>
            <div className="relative">
              <input
                id="certificate-holder-name"
                type="text"
                value={draftName}
                maxLength={44}
                onChange={(e) => handleNameInput(e.target.value)}
                placeholder={t.certificate.namePlaceholder}
                className="w-full rounded-xl border border-[#D4CEBF] bg-white px-3.5 py-2 pr-8 text-sm font-semibold text-[#0E3A4A] placeholder:font-normal placeholder:text-[#90A0A6] focus:border-[#0E3A4A] focus:outline-none"
              />
              {draftName.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleNameInput("")}
                  aria-label="Clear name"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#7B8E96] hover:bg-[#F3EFE4] hover:text-[#0E3A4A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold tracking-wider text-[#546B73] uppercase">
              {t.certificate.editionLabel}
            </span>
            <div className="inline-flex rounded-xl border border-[#D4CEBF] bg-white p-1">
              <button
                type="button"
                onClick={() => setEdition("ivory")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  edition === "ivory"
                    ? "bg-[#0E3A4A] text-white"
                    : "text-[#546B73] hover:text-[#0E3A4A]"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-[#C6953B] bg-[#FAF5E9]" />
                {t.certificate.editionIvory}
              </button>
              <button
                type="button"
                onClick={() => setEdition("midnight")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  edition === "midnight"
                    ? "bg-[#0E3A4A] text-white"
                    : "text-[#546B73] hover:text-[#0E3A4A]"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-[#DFB664] bg-[#0B2533]" />
                {t.certificate.editionMidnight}
              </button>
            </div>
          </div>
        </div>

        {/* Live High-DPI Certificate Preview Stage */}
        <div className="flex-1 overflow-y-auto bg-[#EDE7D9] p-4 sm:p-6">
          <canvas
            ref={canvasRef}
            className="mx-auto w-full max-w-[820px] rounded-lg border border-[#CFC7B5]"
          />
        </div>

        {/* Clean Action Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E4DEC9] bg-white px-5 py-3.5">
          <span className="text-xs font-medium text-[#607780]">
            2000 × 1414 px · PNG
          </span>
          <div className="flex items-center gap-2.5">
            {canShare && (
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4CEBF] bg-white px-4 py-2.5 text-sm font-semibold text-[#0E3A4A] transition-colors hover:bg-[#F5F1E6]"
              >
                <Share2 className="h-4 w-4" />
                {t.certificate.share}
              </button>
            )}
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F04E23] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D53E16]"
            >
              <Download className="h-4 w-4" />
              {t.certificate.downloadPng}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
