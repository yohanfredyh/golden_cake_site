import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "dark" | "ghost";
type ButtonSize = "sm" | "md" | "lg" | "icon";

type VariantProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium tracking-wide " +
  "transition-[background-color,color,box-shadow,transform,border-color] duration-300 ease-luxe " +
  "disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] select-none whitespace-nowrap";

const variants: Record<ButtonVariant, string> = {
  // Bouton principal : doré + texte chocolat (contraste 5.9:1). Survol : inversion chocolat/ivory.
  primary:
    "bg-gold text-chocolate shadow-soft hover:bg-chocolate hover:text-ivory hover:shadow-lift",
  secondary:
    "border border-chocolate/30 bg-ivory/60 text-chocolate backdrop-blur hover:border-chocolate hover:bg-ivory",
  dark: "bg-chocolate text-ivory shadow-soft hover:bg-chocolate/90 hover:shadow-lift",
  ghost: "text-chocolate hover:bg-rose/60",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-base",
  icon: "size-11",
};

export function buttonVariants({ variant = "primary", size = "md" }: VariantProps = {}): string {
  return cn(base, variants[variant], sizes[size]);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

/** Lien stylé comme un bouton (navigation interne via next/link). */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & VariantProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
