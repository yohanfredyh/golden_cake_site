import Image from "next/image";
import { illustrations, type IllustrationKey } from "@/lib/illustrations";
import { cn } from "@/lib/utils";

type Props = {
  name: IllustrationKey;
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  /** Affiche la mention « Image d'illustration » (par défaut : oui si l'image est provisoire). */
  showNotice?: boolean;
};

/**
 * Image remplissant son conteneur (le parent doit avoir une taille ou un ratio).
 * Les images provisoires portent une mention discrète pour ne pas être
 * confondues avec de vraies réalisations Golden Cake.
 */
export function IllustrationImage({
  name,
  sizes,
  className,
  imageClassName,
  priority,
  showNotice,
}: Props) {
  const image = illustrations[name];
  const notice = showNotice ?? image.provisional;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        className={cn("object-cover", imageClassName)}
      />
      {notice && (
        <span
          className="absolute bottom-2 left-2 rounded-full bg-ivory/85 px-2 py-0.5 text-[0.65rem] text-chocolate backdrop-blur"
          title={`Photo : ${image.credit.author} (Unsplash)`}
        >
          Image d&apos;illustration
        </span>
      )}
    </div>
  );
}
