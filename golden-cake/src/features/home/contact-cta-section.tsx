import { Mail, MessageCircle } from "lucide-react";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { Container, GoldDivider } from "@/components/ui/layout-primitives";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function ContactCtaSection() {
  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.contact.whatsapp,
    "Bonjour Golden Cake, j'aimerais discuter d'une création personnalisée pour mon événement.",
  );

  return (
    <section aria-labelledby="contact-cta-title" className="pb-24 sm:pb-32">
      <Container>
        <div className="bg-luxe-gradient relative overflow-hidden rounded-[2rem] border border-sand bg-ivory px-6 py-16 text-center shadow-soft sm:px-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6">
            <p className="text-xs font-medium tracking-[0.3em] text-text-muted uppercase">Parlons de votre projet</p>
            <h2 id="contact-cta-title" className="font-display text-4xl leading-tight sm:text-5xl">
              Une idée, une date, une envie ?
            </h2>
            <GoldDivider />
            <p className="leading-relaxed text-text-muted">
              Décrivez-nous votre événement : nous vous aidons à imaginer la création parfaite et vous
              répondons rapidement.
            </p>
            <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "dark", size: "lg" })}
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Écrire sur WhatsApp
                </a>
              )}
              <ButtonLink href="/contact" variant="secondary" size="lg">
                <Mail className="size-4" aria-hidden="true" />
                Formulaire de contact
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
