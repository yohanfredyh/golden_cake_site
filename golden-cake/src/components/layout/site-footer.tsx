import Link from "next/link";
import { Container, GoldDivider } from "@/components/ui/layout-primitives";
import { footerNav } from "@/lib/navigation";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { getContactInfo } from "@/services/site-content";
import { Logo } from "./logo";

function Pending() {
  return <span className="italic text-ivory/60">À configurer</span>;
}

export async function SiteFooter() {
  const contact = await getContactInfo();
  const { social } = contact;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  const socialLinks = [
    { label: "Instagram", href: social.instagram },
    { label: "Facebook", href: social.facebook },
    { label: "TikTok", href: social.tiktok },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer data-site-footer="" className="mt-auto bg-chocolate text-ivory">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <div className="w-fit rounded-2xl bg-cream px-5 py-3">
            <Logo />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ivory/80">
            Cake toppers personnalisés et impression comestible, créés avec soin au{" "}
            {siteConfig.country} pour sublimer vos plus beaux moments.
          </p>
        </div>

        {footerNav.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-4 font-display text-lg text-ivory">{group.title}</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-ivory/80 transition-colors hover:text-pink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-4 font-display text-lg text-ivory">Nous contacter</h2>
          <dl className="flex flex-col gap-2.5 text-sm text-ivory/80">
            <div>
              <dt className="sr-only">WhatsApp</dt>
              <dd>
                WhatsApp :{" "}
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-pink/60 underline-offset-4 hover:text-pink"
                  >
                    Discuter avec nous
                  </a>
                ) : (
                  <Pending />
                )}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Téléphone</dt>
              <dd>
                Tél. :{" "}
                {contact.phone ? (
                  <a href={`tel:+${contact.phone.replace(/\D/g, "")}`} className="hover:text-pink">
                    {contact.phone}
                  </a>
                ) : (
                  <Pending />
                )}
              </dd>
            </div>
            <div>
              <dt className="sr-only">E-mail</dt>
              <dd>
                E-mail :{" "}
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className="hover:text-pink">
                    {contact.email}
                  </a>
                ) : (
                  <Pending />
                )}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Adresse</dt>
              <dd>
                {[contact.address, contact.city].filter(Boolean).join(", ") || <Pending />},{" "}
                {siteConfig.country}
              </dd>
            </div>
            <div>
              <dt className="sr-only">Horaires</dt>
              <dd>Horaires : {contact.openingHours ?? <Pending />}</dd>
            </div>
          </dl>
          {socialLinks.length > 0 && (
            <ul className="mt-5 flex gap-4 text-sm">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-pink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <div className="border-t border-ivory/10">
        <Container className="flex flex-col items-center gap-3 py-6 text-xs text-ivory/70 sm:flex-row sm:justify-between">
          <p>
            © {siteConfig.name} — {siteConfig.country}. Tous droits réservés.
          </p>
          <GoldDivider className="hidden sm:flex" />
          <p>Paiement en FCFA (XOF)</p>
        </Container>
      </div>
    </footer>
  );
}
