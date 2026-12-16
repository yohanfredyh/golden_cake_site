import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { OrderForm } from "@/features/admin/components/order-form";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { AdminPageHeader, Notice } from "@/features/admin/components/page-header";
import {
  customerWhatsAppUrl,
  formatDateTimeFr,
  formatIsoDateFr,
  readImageInfo,
  readOptionsText,
} from "@/features/admin/format";
import { deliveryModes, paymentMethods } from "@/features/checkout/checkout";
import { formatXOF } from "@/lib/format";
import { buckets } from "@/lib/supabase/env";

/** Page privée, toujours rendue à la demande (pas de pré-rendu). */
export const instant = false;

export const metadata: Metadata = { title: "Commande" };

const SIGNED_URL_SECONDS = 15 * 60;

export default async function AdminOrderPage({ params }: PageProps<"/admin/commandes/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdmin();

  const { data: order, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .order("position", { referencedTable: "order_items" })
    .maybeSingle();
  if (error) throw new Error(`Chargement de la commande impossible : ${error.message}`);
  if (!order) notFound();

  // Liens temporaires (15 min) vers les images privées des clients.
  const imagePaths = order.order_items.filter((i) => i.image_path && i.image_uploaded).map((i) => i.image_path!);
  const viewUrls = new Map<string, string>();
  const downloadUrls = new Map<string, string>();
  if (imagePaths.length) {
    const storage = supabase.storage.from(buckets.orderImages);
    const [view, download] = await Promise.all([
      storage.createSignedUrls(imagePaths, SIGNED_URL_SECONDS),
      storage.createSignedUrls(imagePaths, SIGNED_URL_SECONDS, { download: true }),
    ]);
    for (const s of view.data ?? []) if (s.path && s.signedUrl) viewUrls.set(s.path, s.signedUrl);
    for (const s of download.data ?? []) if (s.path && s.signedUrl) downloadUrls.set(s.path, s.signedUrl);
  }

  const whatsapp = customerWhatsAppUrl(order.customer_phone, order.customer_name, order.reference);

  return (
    <>
      <Link href="/admin/commandes" className="text-sm underline underline-offset-4">← Toutes les commandes</Link>
      <AdminPageHeader
        title={`Commande ${order.reference}`}
        description={`Reçue le ${formatDateTimeFr(order.created_at)}`}
        actions={<OrderStatusBadge status={order.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardBody className="flex flex-col gap-4">
              <h2 className="font-display text-xl">Créations commandées</h2>
              <ol className="flex flex-col divide-y divide-sand">
                {order.order_items.map((item) => {
                  const options = readOptionsText(item.options_text);
                  const info = readImageInfo(item.image_info);
                  const view = item.image_path ? viewUrls.get(item.image_path) : undefined;
                  const download = item.image_path ? downloadUrls.get(item.image_path) : undefined;
                  return (
                    <li key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row">
                      <div className="flex-1">
                        <p className="font-medium">
                          {item.position}. {item.product_name} × {item.quantity}
                        </p>
                        <p className="text-sm text-text-muted">
                          {formatXOF(item.unit_price)} l&apos;unité — {formatXOF(item.unit_price * item.quantity)}
                        </p>
                        {options.length > 0 && (
                          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                            {options.map(([label, value]) => (
                              <div key={label} className="contents">
                                <dt className="text-text-muted">{label}</dt>
                                <dd className="break-words">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                      {item.image_path && (
                        <div className="flex w-full flex-col gap-2 sm:w-44">
                          {view ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element -- lien signé temporaire */}
                              <img src={view} alt={`Image fournie pour ${item.product_name}`} className="w-full rounded-xl border border-sand bg-ivory object-contain" />
                              {info && <p className="text-xs text-text-muted">{info.width} × {info.height} px</p>}
                              {download && (
                                <a href={download} className="text-xs font-medium underline underline-offset-4">
                                  Télécharger l&apos;image
                                </a>
                              )}
                            </>
                          ) : (
                            <p className="rounded-xl border border-dashed border-deep-gold/50 p-3 text-xs">
                              Image non reçue sur le site : le client doit l&apos;envoyer par WhatsApp.
                            </p>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <p className="flex justify-between border-t border-sand pt-4 font-medium">
                <span>Total</span>
                <span>{formatXOF(order.total)}</span>
              </p>
              {order.price_is_provisional && (
                <Notice tone="warning">Total calculé avec des prix provisoires : à confirmer avec le client.</Notice>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardBody className="flex flex-col gap-3 text-sm">
              <h2 className="font-display text-xl">Client</h2>
              <p className="font-medium">{order.customer_name}</p>
              <p>{order.customer_phone}</p>
              {order.customer_email && <p className="break-all">{order.customer_email}</p>}
              {whatsapp ? (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
                  Écrire au client sur WhatsApp
                </a>
              ) : (
                <p className="text-xs text-text-muted">Numéro non reconnu pour WhatsApp.</p>
              )}
              <dl className="mt-2 grid gap-2 border-t border-sand pt-3">
                <div>
                  <dt className="text-text-muted">Date souhaitée</dt>
                  <dd>{formatIsoDateFr(order.desired_date)}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Réception</dt>
                  <dd>{deliveryModes[order.delivery as keyof typeof deliveryModes] ?? order.delivery}</dd>
                </div>
                {order.delivery === "livraison" && (
                  <div>
                    <dt className="text-text-muted">Adresse</dt>
                    <dd>{[order.address, order.city].filter(Boolean).join(", ") || "—"}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-text-muted">Moyen de paiement choisi</dt>
                  <dd>{paymentMethods[order.payment_method as keyof typeof paymentMethods] ?? order.payment_method}</dd>
                </div>
                {order.notes && (
                  <div>
                    <dt className="text-text-muted">Précisions du client</dt>
                    <dd className="whitespace-pre-line">{order.notes}</dd>
                  </div>
                )}
              </dl>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="flex flex-col gap-3">
              <h2 className="font-display text-xl">Suivi</h2>
              {order.paid_at && (
                <p className="text-sm text-emerald-800">Payée le {formatDateTimeFr(order.paid_at)}</p>
              )}
              <OrderForm
                id={order.id}
                status={order.status}
                paymentStatus={order.payment_status}
                paymentReference={order.payment_reference}
                adminNote={order.admin_note}
              />
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
