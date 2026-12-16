import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/features/admin/auth";
import { AdminNav } from "@/features/admin/components/admin-nav";
import { signOut } from "@/features/admin/session-actions";

/** Pages réservées aux administrateurs (rôle revérifié côté serveur). */
export default async function AdminSpaceLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await requireAdmin();
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-10">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-8 lg:h-fit lg:w-56 lg:shrink-0 lg:self-start">
        <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start">
          <div>
            <p className="font-display text-xl">Golden Cake</p>
            <p className="text-xs text-text-muted">Administration</p>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <SignOutButton />
          </div>
        </div>
        <AdminNav />
        <div className="hidden flex-col gap-2 border-t border-sand pt-4 text-xs text-text-muted lg:flex">
          <p className="truncate" title={user.email}>
            Connecté : {user.email}
          </p>
          <Link href="/" className="underline underline-offset-4 hover:text-chocolate">
            Voir le site public
          </Link>
          <SignOutButton />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
    </div>
  );
}

function SignOutButton() {
  return (
    <form action={signOut}>
      <Button type="submit" variant="secondary" size="sm">
        Se déconnecter
      </Button>
    </form>
  );
}
