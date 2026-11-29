"use client";

import { CdnImage as Image } from "@/components/CdnImage";
import { useState } from "react";
import { useDictionary } from "@/components/LocaleProvider";
import { interpolate } from "@/lib/i18n/dictionaries";
import type { ShopifyProductImage } from "@/lib/shopify/queries";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: ShopifyProductImage[];
  title: string;
};

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const viewImage = useDictionary().product.viewImage;
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return <div className="aspect-3/4 w-full bg-sky/20" aria-hidden />;
  }

  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-w-0 gap-2 md:gap-3">
        <ul className="hidden w-16 shrink-0 flex-col gap-2 md:flex lg:w-18">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                disabled={images.length === 1}
                aria-label={interpolate(viewImage, {
                  index: index + 1,
                  total: images.length,
                })}
                aria-current={index === activeIndex ? "true" : undefined}
                className={cn(
                  "relative aspect-3/4 w-full overflow-hidden border-2 transition-colors duration-500",
                  index === activeIndex
                    ? "border-sky"
                    : "border-cream hover:border-sky/50",
                  images.length === 1 && "cursor-default",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="relative aspect-3/4 min-w-0 flex-1 overflow-hidden bg-sky/20">
          <Image
            key={activeImage.url}
            src={activeImage.url}
            alt={activeImage.altText || title}
            fill
            preload
            // The page's largest paint: fetched first (29 November 2026,
            // Lighthouse — it waited a second behind scripts and fonts).
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto md:hidden">
          {images.map((image, index) => (
            <li key={`${image.url}-mobile-${index}`} className="shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={interpolate(viewImage, {
                  index: index + 1,
                  total: images.length,
                })}
                aria-current={index === activeIndex ? "true" : undefined}
                className={cn(
                  "relative aspect-3/4 w-16 overflow-hidden border-2 transition-colors duration-500",
                  index === activeIndex
                    ? "border-sky"
                    : "border-cream hover:border-sky/50",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
