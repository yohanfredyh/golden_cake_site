import { cn } from "@/lib/utils";
import { orderStatusLabel } from "../format";

const tones: Record<string, string> = {
  nouvelle: "bg-pink text-chocolate",
  confirmee: "bg-gold/40 text-chocolate",
  "en-preparation": "bg-sand text-chocolate",
  prete: "bg-emerald-100 text-emerald-900",
  livree: "bg-chocolate text-ivory",
  annulee: "border border-chocolate/30 text-text-muted line-through",
};

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-medium", tones[status] ?? "bg-sand")}>
      {orderStatusLabel(status)}
    </span>
  );
}
