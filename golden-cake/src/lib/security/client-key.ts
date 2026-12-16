import { createHmac } from "node:crypto";

/**
 * Adresse IP du client d'après les en-têtes posés par l'hébergeur
 * (Vercel : x-forwarded-for / x-real-ip). Logique pure, testable.
 */
export function clientIpFromHeaders(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || headers.get("x-real-ip")?.trim() || "inconnue";
  return ip.slice(0, 64);
}

/** Empreinte salée (HMAC-SHA256, 64 caractères hexadécimaux) : l'adresse n'est jamais stockée. */
export function hashClientKey(ip: string, salt: string): string {
  return createHmac("sha256", salt).update(ip).digest("hex");
}
