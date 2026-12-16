import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

/** Petit filet doré décoratif (Deep Gold : élément premium, jamais du texte). */
export function GoldDivider({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-center gap-2", className)}>
      <span className="h-px w-8 bg-deep-gold/60" />
      <span className="size-1.5 rotate-45 bg-gold" />
      <span className="h-px w-8 bg-deep-gold/60" />
    </span>
  );
}

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  id?: string;
  className?: string;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "center",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("flex flex-col gap-4", centered && "items-center text-center", className)}>
      {eyebrow && (
        <p className="text-xs font-medium tracking-[0.3em] text-text-muted uppercase">{eyebrow}</p>
      )}
      <Heading
        id={id}
        className={cn(
          "font-display leading-tight",
          Heading === "h1" ? "text-4xl sm:text-5xl lg:text-6xl" : "text-3xl sm:text-4xl",
        )}
      >
        {title}
      </Heading>
      <GoldDivider />
      {description && (
        <p className={cn("max-w-2xl text-base leading-relaxed text-text-muted", centered && "mx-auto")}>
          {description}
        </p>
      )}
    </div>
  );
}
