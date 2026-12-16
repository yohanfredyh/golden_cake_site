import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/**
 * Logo GOLDEN CAKE.
 * - Si le logo officiel est fourni (public/logo/logo.svg + NEXT_PUBLIC_LOGO_AVAILABLE=true) : on l'affiche.
 * - Sinon : logo TEXTUEL PROVISOIRE (pas un faux logo graphique).
 */
export function Logo({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label={`${siteConfig.name} — Accueil`}
      className={cn("inline-flex items-center", className)}
    >
      {siteConfig.logo.available ? (
        <Image
          src={siteConfig.logo.path}
          alt={siteConfig.name}
          width={160}
          height={48}
          priority
          className="h-10 w-auto"
        />
      ) : (
        <span className="flex flex-col items-center leading-none" aria-hidden="true">
          <span className="font-display text-xl font-semibold tracking-[0.18em] text-chocolate sm:text-2xl">
            GOLDEN
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[0.6rem] font-medium tracking-[0.5em] text-chocolate/80">
            <span className="h-px w-3 bg-deep-gold" />
            CAKE
            <span className="h-px w-3 bg-deep-gold" />
          </span>
        </span>
      )}
    </Link>
  );
}
