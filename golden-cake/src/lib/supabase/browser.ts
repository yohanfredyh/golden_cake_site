"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabasePublicKey, supabaseUrl } from "./env";

let client: ReturnType<typeof createBrowserClient<Database>> | null = null;

/** Client navigateur (session admin par cookies, ou dépôt via lien signé). */
export function getBrowserClient() {
  if (!supabaseUrl || !supabasePublicKey) return null;
  client ??= createBrowserClient<Database>(supabaseUrl, supabasePublicKey);
  return client;
}
