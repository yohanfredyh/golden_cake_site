"use client";

import { useId, useMemo } from "react";
import { brandColors } from "@/styles/tokens";
import type { ChoiceOption, OptionSelections, Product } from "@/types/catalog";
import { previewFonts, topperPreviewLines, topperWidthsCm, type PreviewLine } from "./configurator-options";

const VIEW = { w: 400, h: 460 };
/** Hauteur maximale du bloc de texte (le repère de largeur reste visible au-dessus). */
const MAX_TEXT_H = 165;
const PX_PER_CM = 11;
/** Gâteau de référence dessiné à l'échelle. */
const CAKE_CM = 22;
const TOPPER_BOTTOM = 252;
const LINE_BASE: Record<PreviewLine["size"], number> = { lg: 64, md: 40, sm: 24 };

function choiceOf(product: Product, id: string, value: string | undefined) {
  const option = product.options.find((o): o is ChoiceOption => o.id === id && o.kind === "choice");
  return option?.choices.find((c) => c.value === value);
}

/** Générateur pseudo-aléatoire déterministe (paillettes identiques serveur/client). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function MotifIcon({ motif, fill }: { motif: string; fill: string }) {
  switch (motif) {
    case "coeurs":
      return <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.6 1.2 4.6 2.7C12 6.2 13.5 5 15.6 5 19 5 21.1 8.4 19.6 11.8 17.5 16.4 12 21 12 21z" fill={fill} />;
    case "etoiles":
      return <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill={fill} />;
    case "fleurs":
      return (
        <g fill={fill}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={12 + 5.2 * Math.cos((a * Math.PI) / 180)} cy={12 + 5.2 * Math.sin((a * Math.PI) / 180)} r={4} />
          ))}
          <circle cx={12} cy={12} r={2.6} fill={brandColors.ivoryWhite} />
        </g>
      );
    case "papillons":
      return (
        <g fill={fill}>
          <ellipse cx={7.5} cy={9} rx={5} ry={6} transform="rotate(-20 7.5 9)" />
          <ellipse cx={16.5} cy={9} rx={5} ry={6} transform="rotate(20 16.5 9)" />
          <ellipse cx={8.5} cy={17} rx={3.4} ry={4} />
          <ellipse cx={15.5} cy={17} rx={3.4} ry={4} />
          <rect x={11.2} y={5} width={1.6} height={16} rx={0.8} fill={brandColors.chocolateBrown} />
        </g>
      );
    case "couronne":
      return <path d="M3 19h18l-1.4-11-4.6 4.2L12 5l-3 7.2L4.4 8z" fill={fill} />;
    case "ballons":
      return (
        <g>
          <ellipse cx={12} cy={9} rx={6.5} ry={7.5} fill={fill} />
          <path d="M12 16.5l-1.4 1.6h2.8z" fill={fill} />
          <path d="M12 18c-1.5 2 1.5 3 0 5" stroke={brandColors.chocolateBrown} strokeWidth={0.8} fill="none" />
        </g>
      );
    case "autre":
      return <path d="M12 1.5l2.2 7.3 7.3 2.2-7.3 2.2L12 20.5l-2.2-7.3L2.5 11l7.3-2.2z" fill={fill} />;
    default:
      return null;
  }
}

export function TopperPreview({ product, selections }: { product: Product; selections: OptionSelections }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { lines, isExample } = topperPreviewLines(product, selections);
  const font = previewFonts[selections.police] ?? previewFonts.calligraphie;
  const color = choiceOf(product, "couleur", selections.couleur);
  const material = choiceOf(product, "materiau", selections.materiau);
  const motif = selections.motif ?? "uni";
  const widthCm = topperWidthsCm[selections.dimension] ?? 15;
  const glitter = selections.materiau === "carton-paillete";

  const swatch = color?.swatch ?? brandColors.champagneGold;
  const multicolor = swatch.includes("gradient") && selections.couleur === "multicolore";
  const solid = swatch.startsWith("#") ? swatch : brandColors.champagneGold;
  const paint = multicolor ? `url(#${uid}-multi)` : solid;

  const topperW = widthCm * PX_PER_CM;
  const cakeW = CAKE_CM * PX_PER_CM;
  const cakeX = (VIEW.w - cakeW) / 2;

  // Mise en page des lignes : taille réduite si le texte est trop long pour la largeur.
  const layout = useMemo(() => {
    const sized = lines.map((line) => {
      const len = Math.max(1, [...line.text].length);
      const fit = (topperW * 0.96) / (len * font.widthFactor);
      return { ...line, fontSize: Math.max(12, Math.min(LINE_BASE[line.size] * (topperW / 165), fit)) };
    });
    const raw = sized.reduce((h, l) => h + l.fontSize * 1.02, 0);
    const k = raw > MAX_TEXT_H ? MAX_TEXT_H / raw : 1;
    for (const l of sized) l.fontSize *= k;
    const total = raw * k;
    const top = TOPPER_BOTTOM - total;
    const placed = sized.reduce<(typeof sized[number] & { baseline: number })[]>((acc, l) => {
      const prev = acc.at(-1);
      const start = prev ? prev.baseline + prev.fontSize * 0.16 : top;
      return [...acc, { ...l, baseline: start + l.fontSize * 0.86 }];
    }, []);
    return { placed, top };
  }, [lines, topperW, font.widthFactor]);

  const sparkles = useMemo(() => {
    const rand = seeded(42);
    return Array.from({ length: 26 }, () => ({ x: rand() * 30, y: rand() * 30, r: 0.5 + rand() * 1.1, o: 0.35 + rand() * 0.6 }));
  }, []);

  const iconSize = 34;
  const iconY = layout.top + (TOPPER_BOTTOM - layout.top) / 2 - iconSize / 2;
  const label = [
    `Aperçu du topper « ${lines.map((l) => l.text).join(" ")} »`,
    color?.label && `couleur ${color.label}`,
    material?.label,
    motif !== "uni" && `motif ${choiceOf(product, "motif", motif)?.label ?? motif}`,
    `${widthCm} cm de large`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={brandColors.ivoryWhite} />
          <stop offset="100%" stopColor={brandColors.champagneRose} />
        </radialGradient>
        <linearGradient id={`${uid}-multi`} x1="0" x2="1">
          {["#B71C1C", "#E67E22", "#F2C94C", "#2E7D32", "#1F4E9C", "#6A3D9A"].map((c, i) => (
            <stop key={c} offset={`${(i / 5) * 100}%`} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={`${uid}-tier`} x1="0" x2="1">
          <stop offset="0%" stopColor="#EFE2D3" />
          <stop offset="45%" stopColor={brandColors.ivoryWhite} />
          <stop offset="100%" stopColor="#E9DCCB" />
        </linearGradient>
        <pattern id={`${uid}-glitter`} width="30" height="30" patternUnits="userSpaceOnUse">
          {sparkles.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 3 === 0 ? brandColors.chocolateBrown : "#FFFFFF"} opacity={i % 3 === 0 ? s.o * 0.35 : s.o} />
          ))}
        </pattern>
        <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor={brandColors.chocolateBrown} floodOpacity="0.35" />
        </filter>
      </defs>

      <rect width={VIEW.w} height={VIEW.h} rx="24" fill={`url(#${uid}-bg)`} />

      {/* Repère de largeur */}
      <g stroke={brandColors.chocolateBrown} strokeOpacity="0.55" strokeWidth="1.2">
        <line x1={200 - topperW / 2} x2={200 + topperW / 2} y1={layout.top - 22} y2={layout.top - 22} />
        <line x1={200 - topperW / 2} x2={200 - topperW / 2} y1={layout.top - 28} y2={layout.top - 16} />
        <line x1={200 + topperW / 2} x2={200 + topperW / 2} y1={layout.top - 28} y2={layout.top - 16} />
      </g>
      <text x="200" y={layout.top - 30} textAnchor="middle" fontSize="13" fill={brandColors.chocolateBrown} style={{ fontFamily: "var(--font-poppins), sans-serif" }}>
        {widthCm} cm
      </text>

      {/* Gâteau de référence */}
      <ellipse cx="200" cy="420" rx={cakeW / 2 + 26} ry="14" fill={brandColors.deepGold} opacity="0.9" />
      <rect x={cakeX} y="318" width={cakeW} height="96" fill={`url(#${uid}-tier)`} />
      <ellipse cx="200" cy="414" rx={cakeW / 2} ry="12" fill="#E9DCCB" />
      <ellipse cx="200" cy="318" rx={cakeW / 2} ry="16" fill={brandColors.ivoryWhite} />
      <rect x={cakeX} y="356" width={cakeW} height="12" fill={brandColors.primaryPink} opacity="0.85" />
      {Array.from({ length: 15 }, (_, i) => (
        <circle key={i} cx={cakeX + 8 + (i * (cakeW - 16)) / 14} cy="410" r="4.2" fill="#FFFFFF" stroke="#E4D6C4" strokeWidth="0.6" />
      ))}

      {/* Piques */}
      {[-1, 1].map((side) => (
        <line key={side} x1={200 + side * topperW * 0.2} x2={200 + side * topperW * 0.2} y1={TOPPER_BOTTOM - 6} y2="326" stroke={paint} strokeWidth="4" strokeLinecap="round" />
      ))}

      {/* Motifs de part et d'autre */}
      {motif !== "uni" &&
        [-1, 1].map((side) => (
          <g
            key={side}
            filter={`url(#${uid}-shadow)`}
            transform={`translate(${200 + side * (topperW / 2 + 6) - (side < 0 ? iconSize : 0)} ${iconY}) scale(${iconSize / 24})`}
          >
            <MotifIcon motif={motif} fill={paint} />
          </g>
        ))}

      {/* Texte du topper */}
      <g
        opacity={isExample ? 0.55 : 1}
        filter={`url(#${uid}-shadow)`}
        style={{ fontFamily: font.family, fontStyle: font.style, fontWeight: font.weight }}
        textAnchor="middle"
      >
        {layout.placed.map((l, i) => (
          <text key={i} x="200" y={l.baseline} fontSize={l.fontSize} fill={paint} stroke={paint} strokeWidth={l.fontSize * 0.035} strokeLinejoin="round">
            {l.text}
          </text>
        ))}
        {glitter &&
          layout.placed.map((l, i) => (
            <text key={`g${i}`} x="200" y={l.baseline} fontSize={l.fontSize} fill={`url(#${uid}-glitter)`}>
              {l.text}
            </text>
          ))}
      </g>

      <text x="200" y="452" textAnchor="middle" fontSize="10.5" fill={brandColors.chocolateBrown} opacity="0.75" style={{ fontFamily: "var(--font-poppins), sans-serif" }}>
        Repère : gâteau de {CAKE_CM} cm de diamètre
      </text>
    </svg>
  );
}
