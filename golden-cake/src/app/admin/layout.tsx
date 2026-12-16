import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s | Administration Golden Cake" },
  robots: { index: false, follow: false },
};

/**
 * Espace d'administration. L'attribut `data-admin` masque l'en-tête et le pied
 * de page du site public (voir globals.css).
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div data-admin="" className="flex min-h-screen flex-1 flex-col bg-cream">
      {isSupabaseConfigured ? (
        <Suspense fallback={<p className="p-8 text-sm text-text-muted">Chargement…</p>}>{children}</Suspense>
      ) : (
        <NotConfigured />
      )}
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="mx-auto flex max-w-xl flex-1 flex-col justify-center gap-4 px-4 py-16">
      <h1 className="font-display text-3xl">Administration</h1>
      <p className="rounded-card border border-sand bg-ivory p-6 text-sm leading-relaxed">
        Le backend n&apos;est pas encore connecté : renseignez les variables Supabase
        (<code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> et{" "}
        <code>SUPABASE_SECRET_KEY</code>) puis redémarrez le site. En attendant, le site public
        fonctionne avec le catalogue provisoire.
      </p>
      <Link href="/" className="text-sm font-medium underline underline-offset-4">
        Retour au site
      </Link>
    </div>
  );
}
