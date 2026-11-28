"use client";

import type { Landmark, StampRecord } from "@/types/worldtour";

interface CountryStampSvgProps {
  landmark: Landmark;
  record?: StampRecord;
  size?: number;
  animate?: boolean;
}

export function formatStampDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "VERIFIED";
  const day = String(d.getDate()).padStart(2, "0");
  const mon = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
  const yr = String(d.getFullYear()).slice(-2);
  return `${day} ${mon} ${yr}`;
}

export function CountryStampSvg({
  landmark,
  record,
  size = 112,
  animate = false,
}: CountryStampSvgProps) {
  const unlocked = Boolean(record);
  const gold = Boolean(record?.goldSeal);
  const ink = unlocked ? landmark.stampInkColor : "#94A3B8";
  const ringStroke = gold ? "#C6932B" : ink;
  const tiltDeg = ((landmark.number * 7) % 13) - 6;
  const isDiamond = landmark.stampShape === "diamond";

  const bottomText =
    unlocked && record
      ? formatStampDate(record.unlockedAt)
      : landmark.stampTagline;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${
        animate ? "animate-stamp-slam" : ""
      }`}
      style={{
        width: size,
        height: size,
        transform: unlocked && !animate ? `rotate(${tiltDeg}deg)` : undefined,
        opacity: unlocked ? 1 : 0.45,
      }}
      aria-label={
        unlocked
          ? `${landmark.countryCode} stamp unlocked`
          : `${landmark.countryCode} stamp locked`
      }
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="overflow-visible"
      >
        {landmark.stampShape === "circle" && (
          <>
            <circle
              cx="60"
              cy="60"
              r="53"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? undefined : "5 4"}
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
          </>
        )}

        {landmark.stampShape === "oval" && (
          <>
            <ellipse
              cx="60"
              cy="60"
              rx="55"
              ry="44"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? undefined : "5 4"}
            />
            <ellipse
              cx="60"
              cy="60"
              rx="48"
              ry="37"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.2"
            />
          </>
        )}

        {landmark.stampShape === "octagon" && (
          <>
            <polygon
              points="36,10 84,10 110,36 110,84 84,110 36,110 10,84 10,36"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? undefined : "5 4"}
            />
            <polygon
              points="39,17 81,17 103,39 103,81 81,103 39,103 17,81 17,39"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.1"
            />
          </>
        )}

        {landmark.stampShape === "rectangle" && (
          <>
            <rect
              x="8"
              y="18"
              width="104"
              height="84"
              rx="8"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? undefined : "5 4"}
            />
            <rect
              x="14"
              y="24"
              width="92"
              height="72"
              rx="5"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.1"
            />
          </>
        )}

        {landmark.stampShape === "postage" && (
          <>
            <rect
              x="12"
              y="12"
              width="96"
              height="96"
              rx="6"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? "6 3" : "4 4"}
            />
            <rect
              x="19"
              y="19"
              width="82"
              height="82"
              rx="3"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.3"
            />
          </>
        )}

        {isDiamond && (
          <>
            <polygon
              points="60,5 115,60 60,115 5,60"
              fill={unlocked ? `${ink}12` : "none"}
              stroke={ringStroke}
              strokeWidth={gold ? "3.2" : "2.6"}
              strokeDasharray={unlocked ? undefined : "5 4"}
            />
            <polygon
              points="60,13 107,60 60,107 13,60"
              fill="none"
              stroke={ringStroke}
              strokeWidth="1.1"
            />
          </>
        )}

        {/* Top micro country badge (tighter inside angled diamond corners) */}
        <text
          x="60"
          y={isDiamond ? "44" : "39"}
          textAnchor="middle"
          fill={ink}
          fontSize={isDiamond ? "7.8" : "8.6"}
          fontWeight="700"
          letterSpacing={isDiamond ? "1" : "1.4"}
        >
          {`#${String(landmark.number).padStart(2, "0")} · ${landmark.countryCode}`}
        </text>

        {/* Bold center country stamp code */}
        <text
          x="60"
          y={isDiamond ? "64" : "65"}
          textAnchor="middle"
          fill={ink}
          fontSize={isDiamond ? "18" : "22"}
          fontWeight="800"
          letterSpacing="1.8"
        >
          {landmark.countryCode}
        </text>

        {/* Horizontal ink rule */}
        <line
          x1={isDiamond ? "38" : "28"}
          y1={isDiamond ? "70" : "73"}
          x2={isDiamond ? "82" : "92"}
          y2={isDiamond ? "70" : "73"}
          stroke={ink}
          strokeWidth="1.2"
          opacity="0.7"
        />

        {/* Crisp non-truncated Tagline or Date */}
        <text
          x="60"
          y={isDiamond ? "81" : "85"}
          textAnchor="middle"
          fill={ink}
          fontSize={isDiamond ? "6.6" : "7.4"}
          fontWeight="700"
          letterSpacing="0.6"
        >
          {bottomText}
        </text>

        {/* Gold star seal crown when 3/3 mastered */}
        {gold && (
          <g transform="translate(88, 12)">
            <circle cx="11" cy="11" r="11" fill="#D4A853" stroke="#FFFFFF" strokeWidth="1.5" />
            <path
              d="M11 4.5l1.9 3.9 4.3.6-3.1 3 .7 4.3L11 14.3 7.2 16.3l.7-4.3-3.1-3 4.3-.6L11 4.5z"
              fill="#FFFFFF"
            />
          </g>
        )}

        {/* AR Verified micro-pill */}
        {record?.arVerified && (
          <g transform="translate(32, 93)">
            <rect width="56" height="14" rx="7" fill="#2A7B88" />
            <text
              x="28"
              y="9.8"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7"
              fontWeight="700"
              letterSpacing="0.6"
            >
              AR SCANNED
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
