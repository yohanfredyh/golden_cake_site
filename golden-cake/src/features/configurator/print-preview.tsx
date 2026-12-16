"use client";

import { ImagePlus } from "lucide-react";
import { useId } from "react";
import { brandColors } from "@/styles/tokens";
import { previewFonts } from "./configurator-options";
import type { FitMode, Orientation } from "./image-validation";

const VIEW = 440;
const SHEET_LONG = 320;
const SHEET_SHORT = Math.round((SHEET_LONG * 210) / 297);
const MARGIN = 34;

/** Vue de dessus : feuille comestible A4 posée sur un gâteau rectangulaire. */
export function PrintPreview({
  imageUrl,
  orientation,
  fit,
  text,
}: {
  imageUrl: string | null;
  orientation: Orientation;
  fit: FitMode;
  text: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const w = orientation === "portrait" ? SHEET_SHORT : SHEET_LONG;
  const h = orientation === "portrait" ? SHEET_LONG : SHEET_SHORT;
  const x = (VIEW - w) / 2;
  const y = (VIEW - h) / 2;
  const cake = { x: x - MARGIN, y: y - MARGIN, w: w + MARGIN * 2, h: h + MARGIN * 2 };

  // Perles de décor le long du bord du gâteau
  const pearls: [number, number][] = [];
  const step = 15;
  for (let px = cake.x + 12; px <= cake.x + cake.w - 12; px += step) pearls.push([px, cake.y + 11], [px, cake.y + cake.h - 11]);
  for (let py = cake.y + 12 + step; py <= cake.y + cake.h - 12 - step; py += step) pearls.push([cake.x + 11, py], [cake.x + cake.w - 11, py]);

  const font = previewFonts.elegante;
  const trimmed = text.trim();
  const fontSize = Math.min(30, (w * 0.9) / Math.max(1, [...trimmed].length * font.widthFactor));
  const label = `Aperçu de l'impression A4 en ${orientation}${imageUrl ? "" : " (aucune image importée)"}${trimmed ? `, texte « ${trimmed} »` : ""}`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${VIEW} ${VIEW}`} role="img" aria-label={label} className="h-auto w-full">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor={brandColors.ivoryWhite} />
            <stop offset="100%" stopColor={brandColors.champagneRose} />
          </radialGradient>
          <clipPath id={`${uid}-sheet`}>
            <rect x={x} y={y} width={w} height={h} rx="3" />
          </clipPath>
          <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor={brandColors.chocolateBrown} floodOpacity="0.22" />
          </filter>
        </defs>

        <rect width={VIEW} height={VIEW} rx="24" fill={`url(#${uid}-bg)`} />
        {/* Gâteau vu de dessus */}
        <rect {...{ x: cake.x, y: cake.y, width: cake.w, height: cake.h }} rx="22" fill={brandColors.ivoryWhite} filter={`url(#${uid}-shadow)`} />
        <rect x={cake.x + 4} y={cake.y + 4} width={cake.w - 8} height={cake.h - 8} rx="19" fill="none" stroke="#EADFCF" strokeWidth="2" />
        {pearls.map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r="4.6" fill="#FFFFFF" stroke="#E4D6C4" strokeWidth="0.7" />
        ))}

        {/* Feuille A4 */}
        <rect x={x} y={y} width={w} height={h} rx="3" fill="#FFFFFF" />
        {imageUrl ? (
          <image
            href={imageUrl}
            x={x}
            y={y}
            width={w}
            height={h}
            preserveAspectRatio={fit === "remplir" ? "xMidYMid slice" : "xMidYMid meet"}
            clipPath={`url(#${uid}-sheet)`}
          />
        ) : (
          <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} rx="4" fill={brandColors.champagneRose} stroke={brandColors.nudePink} strokeDasharray="6 5" strokeWidth="1.5" />
        )}

        {trimmed && (
          <text
            x={VIEW / 2}
            y={y + h - 18}
            textAnchor="middle"
            fontSize={fontSize}
            fill={brandColors.chocolateBrown}
            stroke={brandColors.ivoryWhite}
            strokeWidth={fontSize * 0.16}
            strokeLinejoin="round"
            paintOrder="stroke"
            style={{ fontFamily: font.family, fontStyle: font.style, fontWeight: font.weight }}
          >
            {trimmed}
          </text>
        )}

        <text x={VIEW / 2} y={VIEW - 8} textAnchor="middle" fontSize="10.5" fill={brandColors.chocolateBrown} opacity="0.75" style={{ fontFamily: "var(--font-poppins), sans-serif" }}>
          Feuille A4 (21 × 29,7 cm) — {orientation}
        </text>
      </svg>

      {!imageUrl && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-sm text-chocolate">
          <ImagePlus className="size-8" strokeWidth={1.4} aria-hidden="true" />
          <p className="max-w-40">Votre image apparaîtra ici</p>
        </div>
      )}
    </div>
  );
}
