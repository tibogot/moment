import type { Metadata } from "next";
import { defineQuery } from "next-sanity";
import { Footer } from "@/components/Footer";
import { GalleryCells, type GalleryPhoto } from "@/components/v2/GalleryCells";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { sanityCache, sanityClient } from "@/lib/sanity/client";

/**
 * Test bench (2 December 2026): the gallery, with the photographs Moment has
 * already put in the Studio — their camera's (DSCF…) and phone's (IMG_…)
 * files, read straight from the media library. Once the design is settled
 * the gallery gets its own Studio document (the photos in the owners' order);
 * this query goes then. Not linked, not indexed.
 */
export const metadata: Metadata = {
  title: "v2 — gallery",
  robots: { index: false, follow: false },
};

const MOMENT_PHOTOS = defineQuery(`*[_type == "sanity.imageAsset"
  && (originalFilename match "DSCF*" || originalFilename match "IMG_*")]
  | order(originalFilename asc) {
    url,
    "width": metadata.dimensions.width,
    "height": metadata.dimensions.height,
    "lqip": metadata.lqip
  }`);

export default async function GalleryBench({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const [dict, photos] = await Promise.all([
    getDictionary(locale),
    sanityClient
      .fetch<GalleryPhoto[]>(MOMENT_PHOTOS, {}, sanityCache())
      .catch(() => [] as GalleryPhoto[]),
  ]);

  return (
    <>
      <div className="v2">
        <GalleryCells
          label={dict.gallery.label}
          title={dict.gallery.title}
          body={dict.gallery.body}
          photos={photos}
        />
      </div>
      <Footer />
    </>
  );
}
