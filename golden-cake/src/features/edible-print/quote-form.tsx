"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import {
  buildQuoteMessage,
  printSubjects,
  quoteSchema,
  type QuoteInput,
  type QuoteValues,
} from "./quote-schema";

/**
 * Demande de devis : les informations sont validées puis transmises dans un
 * message WhatsApp pré-rempli. Rien n'est stocké côté serveur à ce stade
 * (enregistrement en base prévu en Phase 10).
 */
export function QuoteForm() {
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuoteInput, unknown, QuoteValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { name: "", phone: "", subject: undefined, sheets: 1, eventDate: "", message: "" },
    mode: "onTouched",
  });

  if (!siteConfig.contact.whatsapp) {
    return (
      <p className="rounded-2xl border border-dashed border-sand p-6 text-sm text-text-muted">
        La demande de devis sera disponible dès que le numéro WhatsApp sera configuré.
      </p>
    );
  }

  const onSubmit = handleSubmit((values) => {
    const url = buildWhatsAppUrl(siteConfig.contact.whatsapp, buildQuoteMessage(values));
    if (!url) return;
    setFallbackUrl(openWhatsApp(url) ? null : url);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="Nom" required error={errors.name?.message}>
        {(a) => <Input {...a} {...register("name")} autoComplete="name" />}
      </Field>
      <Field label="Téléphone" required error={errors.phone?.message} hint="Ex. +221 77 000 00 00">
        {(a) => <Input {...a} {...register("phone")} type="tel" autoComplete="tel" inputMode="tel" />}
      </Field>
      <Field label="Type d'impression" required error={errors.subject?.message}>
        {(a) => (
          <Select {...a} {...register("subject")} defaultValue="">
            <option value="" disabled>
              Choisir…
            </option>
            {Object.entries(printSubjects).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Nombre de feuilles A4" required error={errors.sheets?.message}>
        {(a) => <Input {...a} {...register("sheets")} type="number" min={1} max={50} inputMode="numeric" />}
      </Field>
      <Field label="Date de l'événement" error={errors.eventDate?.message} className="sm:col-span-2">
        {(a) => <Input {...a} {...register("eventDate")} type="date" />}
      </Field>
      <Field
        label="Précisions"
        error={errors.message?.message}
        hint="Texte à ajouter, couleurs, taille souhaitée sur la feuille…"
        className="sm:col-span-2"
      >
        {(a) => <Textarea {...a} {...register("message")} maxLength={600} />}
      </Field>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Button type="submit" variant="dark" size="lg" disabled={isSubmitting} className="sm:w-fit">
          <MessageCircle className="size-4" aria-hidden="true" />
          Envoyer ma demande sur WhatsApp
        </Button>
        <p className="text-xs text-text-muted">
          Votre demande s&apos;ouvre dans WhatsApp : vous pourrez y joindre votre image avant
          d&apos;envoyer.
        </p>
        {fallbackUrl && (
          <p role="status" className="text-sm">
            Votre navigateur a bloqué l&apos;ouverture.{" "}
            <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="underline">
              Ouvrir WhatsApp
            </a>
          </p>
        )}
      </div>
    </form>
  );
}
