import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Carte de contenu : fond Ivory White (règle 2 de la charte). */
export function Card({
  className,
  interactive = false,
  ...props
}: ComponentProps<"div"> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-card border border-sand/70 bg-ivory shadow-soft",
        interactive &&
          "transition-[transform,box-shadow] duration-500 ease-luxe hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-6", className)} {...props} />;
}
