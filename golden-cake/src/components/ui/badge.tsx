import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "pink" | "gold" | "outline" | "dark";

const variants: Record<BadgeVariant, string> = {
  pink: "bg-rose text-chocolate",
  gold: "bg-gold/35 text-chocolate",
  outline: "border border-chocolate/25 text-chocolate",
  dark: "bg-chocolate text-ivory",
};

export function Badge({
  variant = "pink",
  className,
  ...props
}: ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium tracking-wide",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
