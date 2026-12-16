import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { AdminPageHeader, Notice } from "@/features/admin/components/page-header";
import { formatDateTimeFr } from "@/features/admin/format";
import { formatXOF } from "@/lib/format";

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin();
  const head = { count: "exact", head: true } as const;

  const [newOrders, inProgress, toCollect, products, unavailable, testimonials, gallery, latest] = await Promise.all([
    supabase.from("orders").select("id", head).eq("status", "nouvelle"),
    supabase.from("orders").select("id", head).in("status", ["confirmee", "en-preparation", "prete"]),
    supabase.from("orders").select("id", head).in("payment_status", ["a-recevoir", "acompte"]).neq("status", "annulee"),
    supabase.from("products").select("id", head).eq("published", true),
    supabase.from("products").select("id", head).eq("published", true).eq("available", false),
    supabase.from("testimonials").select("id", head).eq("published", true),
    supabase.from("gallery_items").select("id", head).eq("published", true),
    supabase
      .from("orders")
      .select("id, reference, customer_name, total, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const stats = [
    { label: "Nouvelles commandes", value: newOrders.count, href: "/admin/commandes?statut=nouvelle" },
    { label: "Commandes en cours", value: inProgress.count, href: "/admin/commandes" },
    { label: "Paiements à recevoir", value: toCollect.count, href: "/admin/commandes" },
    { label: "Produits en ligne", value: products.count, href: "/admin/produits" },
    { label: "Produits indisponibles", value: unavailable.count, href: "/admin/produits" },
    { label: "Témoignages publiés", value: testimonials.count, href: "/admin/temoignages" },
    { label: "Photos en galerie", value: gallery.count, href: "/admin/galerie" },
  ];

  return (
    <>
      <AdminPageHeader title="Tableau de bord" description="Vue d'ensemble de la boutique." />
      <Notice tone="warning">
        Paiement en ligne non connecté : les règlements se confirment sur WhatsApp et se notent dans chaque commande.{" "}
        <Link href="/admin/paiement" className="underline underline-offset-4">En savoir plus</Link>
      </Notice>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-card border border-sand/70 bg-ivory p-5 shadow-soft hover:shadow-lift">
            <p className="font-display text-3xl">{s.value ?? "—"}</p>
            <p className="mt-1 text-sm text-text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <Card>
        <CardBody className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">Dernières commandes</h2>
            <ButtonLink href="/admin/commandes" variant="secondary" size="sm">
              Toutes les commandes
            </ButtonLink>
          </div>
          {latest.error ? (
            <p className="text-sm text-red-800">Chargement impossible : {latest.error.message}</p>
          ) : latest.data.length === 0 ? (
            <p className="text-sm text-text-muted">Aucune commande pour l&apos;instant.</p>
          ) : (
            <ul className="divide-y divide-sand">
              {latest.data.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/commandes/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-rose/30">
                    <span className="font-medium">{o.reference}</span>
                    <span className="flex-1 text-sm">{o.customer_name}</span>
                    <span className="text-sm">{formatXOF(o.total)}</span>
                    <OrderStatusBadge status={o.status} />
                    <span className="w-full text-xs text-text-muted sm:w-auto">{formatDateTimeFr(o.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  );
}
