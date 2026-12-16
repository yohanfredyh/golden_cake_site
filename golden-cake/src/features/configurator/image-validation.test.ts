import { describe, expect, it } from "vitest";
import {
  assessPrintQuality,
  checkImageFile,
  detectImageType,
  IMAGE_RULES,
  outputDimensions,
  readImageDimensions,
} from "./image-validation";

/* Fabrique des en-têtes binaires minimaux. */
function pngHeader(width: number, height: number): Uint8Array {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13], 0);
  b.set([..."IHDR"].map((c) => c.charCodeAt(0)), 12);
  new DataView(b.buffer).setUint32(16, width);
  new DataView(b.buffer).setUint32(20, height);
  return b;
}

function jpegHeader(width: number, height: number): Uint8Array {
  // SOI, APP1 (EXIF factice de 18 octets), SOF0 avec dimensions
  const app1 = [0xff, 0xe1, 0x00, 0x12, ...new Array(16).fill(0x45)];
  const sof0 = [0xff, 0xc0, 0x00, 0x11, 0x08, height >> 8, height & 0xff, width >> 8, width & 0xff, 0x03, ...new Array(9).fill(0)];
  return new Uint8Array([0xff, 0xd8, ...app1, ...sof0, 0xff, 0xda]);
}

function webpVp8xHeader(width: number, height: number): Uint8Array {
  const b = new Uint8Array(30);
  b.set([..."RIFF"].map((c) => c.charCodeAt(0)), 0);
  b.set([..."WEBP"].map((c) => c.charCodeAt(0)), 8);
  b.set([..."VP8X"].map((c) => c.charCodeAt(0)), 12);
  const w = width - 1;
  const h = height - 1;
  b.set([w & 0xff, (w >> 8) & 0xff, (w >> 16) & 0xff, h & 0xff, (h >> 8) & 0xff, (h >> 16) & 0xff], 24);
  return b;
}

const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

describe("détection du type réel", () => {
  it("reconnaît JPEG, PNG et WebP par leur signature", () => {
    expect(detectImageType(jpegHeader(800, 600))).toBe("image/jpeg");
    expect(detectImageType(pngHeader(800, 600))).toBe("image/png");
    expect(detectImageType(webpVp8xHeader(800, 600))).toBe("image/webp");
  });

  it("refuse un SVG ou un fichier déguisé, quel que soit son nom", () => {
    expect(detectImageType(svg)).toBeNull();
    const check = checkImageFile({ size: svg.length, name: "photo.jpg", header: svg });
    expect(check.ok).toBe(false);
  });

  it("explique quoi faire avec une photo HEIC d'iPhone", () => {
    const check = checkImageFile({ size: 1000, name: "IMG_0001.HEIC", header: new Uint8Array(16) });
    expect(check.ok === false && check.error).toMatch(/HEIC/);
  });
});

describe("lecture des dimensions sans décodage", () => {
  it("PNG, JPEG (après un bloc EXIF) et WebP", () => {
    expect(readImageDimensions(pngHeader(2480, 3508), "image/png")).toEqual({ width: 2480, height: 3508 });
    expect(readImageDimensions(jpegHeader(4032, 3024), "image/jpeg")).toEqual({ width: 4032, height: 3024 });
    expect(readImageDimensions(webpVp8xHeader(1600, 900), "image/webp")).toEqual({ width: 1600, height: 900 });
  });

  it("renvoie null pour un en-tête tronqué", () => {
    expect(readImageDimensions(jpegHeader(800, 600).subarray(0, 12), "image/jpeg")).toBeNull();
  });
});

describe("contrôles avant import", () => {
  const ok = (header: Uint8Array, size = 2_000_000) => checkImageFile({ size, name: "x", header });

  it("accepte une image normale", () => {
    expect(ok(jpegHeader(3000, 2000)).ok).toBe(true);
  });

  it("refuse un fichier vide ou trop lourd", () => {
    expect(ok(jpegHeader(3000, 2000), 0).ok).toBe(false);
    expect(ok(jpegHeader(3000, 2000), IMAGE_RULES.maxBytes + 1).ok).toBe(false);
  });

  it("refuse une image trop petite ou démesurée (bombe de décompression)", () => {
    expect(ok(pngHeader(200, 200)).ok).toBe(false);
    expect(ok(pngHeader(30000, 30000), 50_000).ok).toBe(false);
    expect(ok(pngHeader(8000, 8000), 50_000).ok).toBe(false); // 64 Mpx > 40 Mpx
  });
});

describe("préparation et qualité d'impression A4", () => {
  it("réduit au format A4 300 ppp sans jamais agrandir", () => {
    expect(outputDimensions({ width: 7016, height: 4960 })).toEqual({ width: 3508, height: 2480 });
    expect(outputDimensions({ width: 1200, height: 800 })).toEqual({ width: 1200, height: 800 });
  });

  it("une image A4 à 300 ppp est excellente", () => {
    expect(assessPrintQuality({ width: 2480, height: 3508 }, "portrait", "remplir").level).toBe("excellente");
  });

  it("remplir la feuille demande plus de pixels qu'adapter", () => {
    const square = { width: 1000, height: 1000 };
    const fill = assessPrintQuality(square, "portrait", "remplir");
    const fit = assessPrintQuality(square, "portrait", "adapter");
    expect(fill.dpi).toBe(86); // 1000 px sur 29,7 cm
    expect(fit.dpi).toBe(121); // 1000 px sur 21 cm
    expect(fill.level).toBe("faible");
  });

  it("signale une image insuffisante", () => {
    expect(assessPrintQuality({ width: 500, height: 400 }, "paysage", "remplir").level).toBe("insuffisante");
  });
});
