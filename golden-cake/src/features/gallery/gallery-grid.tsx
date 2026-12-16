import { Reveal } from "@/components/motion/reveal";
import { occasionLabels } from "@/features/catalog/constants";
import type { GalleryItem } from "@/services/site-content";

/** Mosaïque des vraies réalisations publiées depuis l'administration. */
export function GalleryGrid({ items, sizes }: { items: GalleryItem[]; sizes: string }) {
  return (
    <ul className="columns-2 gap-4 md:columns-3 [&>li]:mb-4">
      {items.map((item, i) => (
        <li key={item.id} className="break-inside-avoid">
          <Reveal delay={(i % 3) * 0.08}>
            <figure className="group relative overflow-hidden rounded-card bg-sand/40 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.title}
                width={item.width}
                height={item.height}
                sizes={sizes}
                loading="lazy"
                decoding="async"
                className="h-auto w-full transition-transform duration-700 ease-luxe group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-chocolate/80 to-transparent px-4 pt-10 pb-3 text-sm text-ivory">
                {item.title}
                {item.occasion && <span className="block text-xs text-ivory/80">{occasionLabels[item.occasion]}</span>}
              </figcaption>
            </figure>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
