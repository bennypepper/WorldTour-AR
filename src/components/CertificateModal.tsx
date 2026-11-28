"use client";

import { useEffect, useRef } from "react";
import { Download, Share2, X } from "lucide-react";
import { LANDMARKS } from "@/data/landmarks";
import { getPassportStats, sanitizeExplorerName } from "@/lib/passport";
import { STRINGS } from "@/lib/i18n";
import type { Locale, PassportState } from "@/types/worldtour";

interface CertificateModalProps {
  state: PassportState;
  locale: Locale;
  onClose: () => void;
}

export function CertificateModal({
  state,
  locale,
  onClose,
}: CertificateModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";
  const stats = getPassportStats(state);
  const t = STRINGS[locale];

  const holderName =
    sanitizeExplorerName(state.explorerName).trim() ||
    (locale === "id" ? "Penjelajah Dunia" : "Global Explorer");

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1600;
    const H = 1130;
    canvas.width = W;
    canvas.height = H;

    // Warm crisp parchment backdrop
    ctx.fillStyle = "#FAF8F2";
    ctx.fillRect(0, 0, W, H);

    // Outer navy passport frame
    ctx.strokeStyle = "#162C46";
    ctx.lineWidth = 22;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Inner foil-gold border
    ctx.strokeStyle = "#D4A853";
    ctx.lineWidth = 4;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // Corner compass ornaments
    const corners = [
      [84, 84],
      [W - 84, 84],
      [84, H - 84],
      [W - 84, H - 84],
    ];
    ctx.fillStyle = "#D4A853";
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top brand header
    ctx.fillStyle = "#EE4D2D";
    ctx.font = "700 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WORLDTOUR AR · GLOBAL EXPEDITION", W / 2, 155);

    // Certificate Title
    ctx.fillStyle = "#162C46";
    ctx.font = "700 68px Georgia, serif";
    ctx.fillText(t.certificate.title, W / 2, 245, 1300);

    // Divider line
    ctx.strokeStyle = "#D4A853";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, 282);
    ctx.lineTo(W / 2 + 220, 282);
    ctx.stroke();

    // Presentation line
    ctx.fillStyle = "#52656D";
    ctx.font = "500 26px sans-serif";
    ctx.fillText(
      locale === "id"
        ? "Diberikan dengan bangga kepada"
        : "Proudly presented to",
      W / 2,
      348
    );

    // Explorer Name (clamped via maxWidth so long names never overflow borders)
    ctx.fillStyle = "#18292F";
    ctx.font = "700 70px Georgia, serif";
    ctx.fillText(holderName, W / 2, 444, 1140);

    // Name underline
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 360, 472);
    ctx.lineTo(W / 2 + 360, 472);
    ctx.stroke();

    // Achievement paragraph
    ctx.fillStyle = "#3E525A";
    ctx.font = "400 25px sans-serif";
    const desc =
      locale === "id"
        ? `Atas keberhasilan menjelajahi ${stats.collected} dari 16 landmark bersejarah dunia dalam pengalaman Augmented Reality interaktif.`
        : `For exploring ${stats.collected} of 16 iconic world landmarks in the interactive WorldTour AR experience.`;
    ctx.fillText(desc, W / 2, 535, 1280);

    // 4 Stat Pills Row
    const metrics = [
      {
        label: locale === "id" ? "Cap Negara" : "Country Stamps",
        value: `${stats.collected} / ${stats.total}`,
      },
      {
        label: locale === "id" ? "Terverifikasi AR" : "AR Verified",
        value: `${stats.arVerified}`,
      },
      {
        label: locale === "id" ? "Cap Emas" : "Gold Seals",
        value: `${stats.goldSeals}`,
      },
      {
        label: locale === "id" ? "Akurasi Trivia" : "Trivia Accuracy",
        value: `${stats.accuracyPercent}%`,
      },
    ];

    const boxW = 280;
    const gap = 28;
    const startX = (W - (boxW * 4 + gap * 3)) / 2;
    metrics.forEach((m, idx) => {
      const bx = startX + idx * (boxW + gap);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#DCE3E6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, 595, boxW, 128, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#162C46";
      ctx.font = "700 42px Georgia, serif";
      ctx.fillText(m.value, bx + boxW / 2, 658);

      ctx.fillStyle = "#52656D";
      ctx.font = "600 18px sans-serif";
      ctx.fillText(m.label, bx + boxW / 2, 696);
    });

    // 16 Country Stamp Medallions Strip
    const stripY = 825;
    const stepX = (W - 280) / 15;
    LANDMARKS.forEach((lm, idx) => {
      const cx = 140 + idx * stepX;
      const stamped = Boolean(state.stamps[lm.slug]);
      ctx.beginPath();
      ctx.arc(cx, stripY, 32, 0, Math.PI * 2);
      ctx.fillStyle = stamped ? `${lm.stampInkColor}1F` : "#F1F5F9";
      ctx.fill();
      ctx.lineWidth = stamped ? 3 : 1.5;
      ctx.strokeStyle = stamped ? lm.stampInkColor : "#CBD5E1";
      ctx.stroke();

      ctx.fillStyle = stamped ? lm.stampInkColor : "#94A3B8";
      ctx.font = "700 15px sans-serif";
      ctx.fillText(lm.countryCode, cx, stripY + 5);
    });

    // Footer Date & Seal
    const dateStr = new Date(
      state.completedAt ?? new Date().toISOString()
    ).toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    ctx.textAlign = "left";
    ctx.fillStyle = "#52656D";
    ctx.font = "600 20px sans-serif";
    ctx.fillText(
      `${locale === "id" ? "Tanggal Terbit" : "Issued"}: ${dateStr}`,
      120,
      985
    );
    ctx.fillText("WorldTour AR v2 · Scan. Explore. Discover the World.", 120, 1020);

    // Localized Official Circular Seal
    const sx = W - 210;
    const sy = 975;
    ctx.beginPath();
    ctx.arc(sx, sy, 62, 0, Math.PI * 2);
    ctx.fillStyle = stats.isComplete ? "#D4A853" : "#2A7B88";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 17px sans-serif";
    ctx.fillText(
      stats.isComplete ? t.certificate.officialSeal : t.certificate.progressSeal,
      sx,
      sy - 6
    );
    ctx.font = "700 22px Georgia, serif";
    ctx.fillText(`${stats.collected}/16`, sx, sy + 22);
  }, [holderName, locale, state, stats, t]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `WorldTour-AR-Certificate-${stats.collected}of16.png`;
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
        const file = new File([blob], "WorldTour-AR-Certificate.png", {
          type: "image/png",
        });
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101E28]/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2
              id="cert-modal-title"
              className="font-display text-xl font-bold text-[var(--ink)]"
            >
              {t.certificate.title}
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              {stats.isComplete
                ? t.certificate.subtitle
                : t.certificate.incompleteNote(stats.collected)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.certificate.close}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-tint)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[var(--surface-tint)] p-4 sm:p-6">
          <canvas
            ref={canvasRef}
            className="mx-auto w-full max-w-3xl rounded-lg shadow-md"
          />
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border)] px-5 py-4">
          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)]"
            >
              <Share2 className="h-4 w-4" />
              {t.certificate.share}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-vermilion-dark)]"
          >
            <Download className="h-4 w-4" />
            {t.certificate.downloadPng}
          </button>
        </div>
      </div>
    </div>
  );
}
