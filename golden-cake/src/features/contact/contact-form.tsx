"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import { buildContactMessage, contactSchema, contactSubjects, type ContactValues } from "./contact";

export function ContactForm() {
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", subject: "question", reference: "", message: "" },
    mode: "onTouched",
  });
  const subject = useWatch({ control, name: "subject" });

  const onSubmit = handleSubmit((values) => {
    const url = buildWhatsAppUrl(siteConfig.contact.whatsapp, buildContactMessage(values));
    if (!url) return;
    setFallbackUrl(openWhatsApp(url) ? null : url);
    setSent(true);
  });

  if (!siteConfig.contact.whatsapp) {
    return <p className="text-sm text-text-muted">Le formulaire sera disponible dès que le numéro WhatsApp sera configuré.</p>;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="Nom et prénom" required error={errors.name?.message}>
        {(a11y) => <Input {...a11y} {...register("name")} autoComplete="name" maxLength={80} />}
      </Field>
      <Field label="Téléphone (facultatif)" error={errors.phone?.message}>
        {(a11y) => <Input {...a11y} {...register("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="+221 …" maxLength={20} />}
      </Field>
      <Field label="Sujet" required error={errors.subject?.message} className={subject === "commande" ? undefined : "sm:col-span-2"}>
        {(a11y) => (
          <Select {...a11y} {...register("subject")}>
            {Object.entries(contactSubjects).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {subject === "commande" && (
        <Field label="Référence de commande (facultatif)" hint="Ex. GC-261216-AB23" error={errors.reference?.message}>
          {(a11y) => <Input {...a11y} {...register("reference")} autoComplete="off" maxLength={30} />}
        </Field>
      )}
      <Field label="Votre message" required error={errors.message?.message} className="sm:col-span-2">
        {(a11y) => <Textarea {...a11y} {...register("message")} maxLength={1000} rows={6} />}
      </Field>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Button type="submit" variant="dark" size="lg" className="sm:w-fit">
          <MessageCircle className="size-4" aria-hidden="true" /> Envoyer sur WhatsApp
        </Button>
        <p className="text-xs text-text-muted">
          Le message s&apos;ouvre dans WhatsApp : il n&apos;est transmis qu&apos;au moment où vous appuyez sur Envoyer.
        </p>
        {sent && !fallbackUrl && (
          <p role="status" className="text-sm">
            WhatsApp s&apos;est ouvert dans un nouvel onglet avec votre message.
          </p>
        )}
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
