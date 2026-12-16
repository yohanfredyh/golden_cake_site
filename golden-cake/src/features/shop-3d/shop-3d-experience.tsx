"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/types/catalog";
import { assignProductsToSlots } from "./layout";
import { ProductSheet } from "./product-sheet";
import { SceneErrorBoundary } from "./scene-error-boundary";
import { Shop2D } from "./shop-2d";
import { ShopHud } from "./shop-hud";
import { ShopIntro } from "./shop-intro";
import { useShopStore } from "./store";
import { textureUrlFor } from "./textures";
import { detectWebGL, isLowPowerDevice } from "./webgl";

// Three.js / React Three Fiber ne sont téléchargés qu'ici, après l'affichage de la page.
const ShopScene = dynamic(() => import("@/components/3d/shop-scene"), { ssr: false });

export function Shop3DExperience({ products }: { products: Product[] }) {
  const mode = useShopStore((s) => s.mode);
  const reason = useShopStore((s) => s.fallbackReason);
  const setMode = useShopStore((s) => s.setMode);
  const reset = useShopStore((s) => s.reset);
  const init = useShopStore((s) => s.init);
  const webglSupported = useShopStore((s) => s.webglSupported);
  const lowPower = useShopStore((s) => s.lowPower);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const placements = useMemo(() => assignProductsToSlots(products), [products]);
  const textureUrls = useMemo(
    () => Object.fromEntries(placements.map(({ product }) => [product.slug, textureUrlFor(product)])),
    [placements],
  );

  // Détection au montage (côté client uniquement). État remis à zéro à chaque visite.
  useEffect(() => {
    const { supported, reason: why } = detectWebGL();
    init({ webgl: supported, lowPower: isLowPowerDevice(), reason: why });
    return () => reset();
  }, [init, reset]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  }, []);

  const onSceneError = useCallback((message: string) => setMode("2d", message), [setMode]);

  if (mode === "2d") {
    return (
      <Shop2D
        products={products}
        reason={reason}
        canRetry3D={webglSupported}
        onRetry3D={() => init({ webgl: webglSupported, lowPower })}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      data-shop-3d=""
      className="relative h-[calc(100svh-4.5rem)] min-h-[32rem] w-full overflow-hidden bg-cream select-none"
    >
      {mode === "3d" && (
        <SceneErrorBoundary onError={onSceneError}>
          <ShopScene placements={placements} textureUrls={textureUrls} lowPower={lowPower} />
        </SceneErrorBoundary>
      )}
      {mode === "3d" && <ShopHud onFullscreen={toggleFullscreen} isFullscreen={isFullscreen} />}
      <ShopIntro />
      <ProductSheet products={products} />
    </div>
  );
}
