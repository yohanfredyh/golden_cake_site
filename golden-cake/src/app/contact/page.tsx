import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { ContactForm } from "@/features/contact/contact-form";
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site-config";
import { getContactInfo } from "@/services/site-content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Écrivez à Golden Cake sur WhatsApp ou appelez-nous : cake toppers et impression comestible au Sénégal.",
};

function InfoCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-card border border-sand bg-ivory p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose" aria-hidden="true">
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">{title}</h3>
        <div className="text-sm text-text-muted">{children}</div>
      </div>
    </li>
  );
}

export default async function ContactPage() {
  const contact = await getContactInfo();
  const whatsappUrl = buildWhatsAppUrl(contact.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  const phoneDigits = contact.phone?.replace(/\D/g, "");
  const address = [contact.address, contact.city].filter(Boolean).join(", ");

  return (
    <>
      <section className="bg-luxe-gradient py-14 sm:py-16">
        <Container>
          <SectionHeading
            as="h1"
            eyebrow="Contact"
            title="Parlons de votre création"
            description="Une question, une idée, un devis ? Écrivez-nous sur WhatsApp : nous vous répondons pendant nos horaires d'ouverture."
          />
        </Container>
      </section>

      <Container className="grid gap-12 py-14 sm:py-16 lg:grid-cols-[22rem_1fr] lg:gap-16">
        <ul className="flex flex-col gap-4">
          {whatsappUrl && (
            <InfoCard icon={<MessageCircle className="size-5" strokeWidth={1.6} />} title="WhatsApp">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-chocolate underline decoration-gold underline-offset-4">
                Discuter avec nous
              </a>
            </InfoCard>
          )}
          {contact.phone && phoneDigits && (
            <InfoCard icon={<Phone className="size-5" strokeWidth={1.6} />} title="Téléphone">
              <a href={`tel:+${phoneDigits}`} className="font-medium text-chocolate underline decoration-gold underline-offset-4">
                {contact.phone}
              </a>
            </InfoCard>
          )}
          {contact.openingHours && (
            <InfoCard icon={<Clock className="size-5" strokeWidth={1.6} />} title="Horaires">
              {contact.openingHours}
            </InfoCard>
          )}
          {contact.email && (
            <InfoCard icon={<Mail className="size-5" strokeWidth={1.6} />} title="E-mail">
              <a href={`mailto:${contact.email}`} className="font-medium text-chocolate underline decoration-gold underline-offset-4">
                {contact.email}
              </a>
            </InfoCard>
          )}
          {address && (
            <InfoCard icon={<MapPin className="size-5" strokeWidth={1.6} />} title="Adresse">
              {address}, {siteConfig.country}
            </InfoCard>
          )}
        </ul>

        <section aria-labelledby="contact-form-title" className="flex flex-col gap-6 rounded-card border border-sand bg-ivory p-6 sm:p-8">
          <h2 id="contact-form-title" className="font-display text-3xl">
            Écrivez-nous
          </h2>
          <ContactForm />
        </section>
      </Container>
    </>
  );
}
