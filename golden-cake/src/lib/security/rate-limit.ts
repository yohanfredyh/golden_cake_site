import "server-only";
import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";
import { clientIpFromHeaders, hashClientKey } from "./client-key";

export type RateLimitRule = { bucket: string; windowSeconds: number; max: number };

/** Commandes : 5 par 10 minutes et 20 par jour, par adresse. */
export const ORDER_LIMITS: RateLimitRule[] = [
  { bucket: "commande-10min", windowSeconds: 600, max: 5 },
  { bucket: "commande-jour", windowSeconds: 86_400, max: 20 },
];

/**
 * Vrai si l'action est autorisée pour ce client. En cas de panne du compteur,
 * l'action reste autorisée (on ne bloque pas un vrai client) et l'erreur est journalisée.
 */
export async function consumeRateLimit(rules: RateLimitRule[]): Promise<boolean> {
  const supabase = createServiceClient();
  if (!supabase) return true;
  const salt = process.env.RATE_LIMIT_SALT?.trim() || process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const keyHash = hashClientKey(clientIpFromHeaders(await headers()), salt);
  for (const rule of rules) {
    const { data, error } = await supabase.rpc("consume_rate_limit", {
      p_bucket: rule.bucket,
      p_key_hash: keyHash,
      p_window_seconds: rule.windowSeconds,
      p_max: rule.max,
    });
    if (error) {
      console.error("Limitation indisponible :", error.message);
      return true;
    }
    if (data === false) return false;
  }
  return true;
}
