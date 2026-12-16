import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabasePublicKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Espace d'administration : rafraîchit la session Supabase et redirige vers la
 * page de connexion si personne n'est connecté. Ce n'est qu'une vérification
 * rapide : chaque page et chaque action admin revérifie le rôle côté serveur.
 */
export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });
  if (!supabaseUrl || !supabasePublicKey) return response;

  let next = response;
  const supabase = createServerClient(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        next = NextResponse.next({ request });
        for (const { name, value, options } of toSet) next.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isLogin = request.nextUrl.pathname === "/admin/connexion";
  if (!data?.claims && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/connexion";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return next;
}

export const config = {
  matcher: ["/admin/:path*"],
};
