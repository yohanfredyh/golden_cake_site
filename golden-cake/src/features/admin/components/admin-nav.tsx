"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const adminLinks = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/supplements", label: "Suppléments" },
  { href: "/admin/paiement", label: "Paiement" },
  { href: "/admin/temoignages", label: "Témoignages" },
  { href: "/admin/galerie", label: "Galerie" },
  { href: "/admin/parametres", label: "Coordonnées" },
  { href: "/admin/compte", label: "Mon compte" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administration" className="flex gap-1 overflow-x-auto lg:flex-col">
      {adminLinks.map((link) => {
        const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2 text-sm transition-colors",
              active ? "bg-chocolate text-ivory" : "text-chocolate hover:bg-rose/70",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
