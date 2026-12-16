import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { formatDateTimeFr, formatIsoDateFr, isOrderStatus, parsePage, paymentStatusLabel } from "@/features/admin/format";
import { ORDER_STATUSES } from "@/features/admin/schemas";
import { deliveryModes } from "@/features/checkout/checkout";
import { formatXOF } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Commandes" };

const PAGE_SIZE = 30;

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const status = isOrderStatus(params.statut) ? params.statut : null;
  const page = parsePage(params.page);
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("orders")
    .select("id, reference, customer_name, customer_phone, delivery, desired_date, total, price_is_provisional, status, payment_status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, error, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const filterHref = (s: string | null) => (s ? `/admin/commandes?statut=${s}` : "/admin/commandes");
  const pageHref = (p: number) => `/admin/commandes?${new URLSearchParams({ ...(status ? { statut: status } : {}), page: String(p) })}`;

  return (
    <>
      <AdminPageHeader
        title="Commandes"
        description="Commandes enregistrées depuis le site. Aucun paiement n'est encaissé en ligne : le règlement se confirme avec le client."
      />
      <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
        {[null, ...Object.keys(ORDER_STATUSES)].map((s) => (
          <Link
            key={s ?? "toutes"}
            href={filterHref(s)}
            aria-current={s === status ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs",
              s === status ? "border-chocolate bg-chocolate text-ivory" : "border-sand bg-ivory hover:border-chocolate",
            )}
          >
            {s ? ORDER_STATUSES[s as keyof typeof ORDER_STATUSES] : "Toutes"}
          </Link>
        ))}
      </nav>

      <Card className="overflow-hidden">
        {error ? (
          <p className="p-6 text-sm text-red-800">Chargement impossible : {error.message}</p>
        ) : data.length === 0 ? (
          <p className="p-6 text-sm text-text-muted">Aucune commande{status ? " avec ce statut" : ""}.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-sand bg-rose/40 text-xs uppercase tracking-wide text-text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Pour le</th>
                  <th className="px-4 py-3 font-medium">Mode</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Reçue le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {data.map((o) => (
                  <tr key={o.id} className="hover:bg-rose/20">
                    <td className="px-4 py-3">
                      <Link href={`/admin/commandes/${o.id}`} className="font-medium underline underline-offset-4">
                        {o.reference}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {o.customer_name}
                      <span className="block text-xs text-text-muted">{o.customer_phone}</span>
                    </td>
                    <td className="px-4 py-3">{formatIsoDateFr(o.desired_date)}</td>
                    <td className="px-4 py-3">{deliveryModes[o.delivery as keyof typeof deliveryModes] ?? o.delivery}</td>
                    <td className="px-4 py-3">
                      {formatXOF(o.total)}
                      <span className={o.payment_status === "recu" ? "block text-xs text-emerald-800" : "block text-xs text-text-muted"}>
                        {paymentStatusLabel(o.payment_status)}
                        {o.price_is_provisional && " · prix provisoire"}
                      </span>
                    </td>
                    <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                    <td className="px-4 py-3 text-xs text-text-muted">{formatDateTimeFr(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-4 text-sm">
          {page > 1 && <Link href={pageHref(page - 1)} className="underline underline-offset-4">← Précédentes</Link>}
          <span className="text-text-muted">Page {page} / {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="underline underline-offset-4">Suivantes →</Link>}
        </nav>
      )}
    </>
  );
}
