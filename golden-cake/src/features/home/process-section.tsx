import { Reveal } from "@/components/motion/reveal";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";

const steps = [
  {
    title: "Choisissez",
    text: "Parcourez le catalogue ou la boutique 3D et sélectionnez la création qui vous inspire.",
  },
  {
    title: "Personnalisez",
    text: "Prénom, âge, couleurs, dimensions ou photo : composez une création à votre image.",
  },
  {
    title: "Commandez",
    text: "Validez votre panier sur le site ou envoyez votre commande directement sur WhatsApp.",
  },
];

export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="bg-rose/40 py-24 sm:py-28">
      <Container className="flex flex-col gap-14">
        <SectionHeading id="process-title" eyebrow="Simple & rapide" title="Comment commander ?" />
        <ol className="grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.12} className="flex flex-col items-center gap-4 text-center">
                <span className="flex size-16 items-center justify-center rounded-full border border-chocolate/20 bg-ivory font-display text-2xl italic shadow-soft">
                  {i + 1}
                </span>
                <h3 className="text-2xl">{step.title}</h3>
                <p className="max-w-xs text-sm leading-relaxed text-text-muted">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
