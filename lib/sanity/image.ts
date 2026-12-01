import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { sanityDataset, sanityProjectId } from "./env";

/**
 * Built from the project id and dataset, not from `sanityClient`.
 *
 * An image URL needs nothing else, and this module is imported by client
 * components (the home page's flip panels). Built on the client, it pulled the
 * whole of `next-sanity`'s client — about 109 KB — into the browser bundle to
 * format a URL.
 */
const builder = createImageUrlBuilder({
  projectId: sanityProjectId,
  dataset: sanityDataset,
});

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}

/**
 * A hero photograph's base URL: the image in its best format, with its
 * focal point from the Studio (the hotspot), so the crops HeroPhoto asks for
 * keep what matters in view. Width and height are HeroPhoto's.
 */
export function heroPhotoUrl(
  image: SanityImageSource & { hotspot?: { x?: number; y?: number } | null },
) {
  const url = new URL(builder.image(image).auto("format").url());
  const hotspot = image.hotspot;
  if (
    hotspot &&
    typeof hotspot.x === "number" &&
    typeof hotspot.y === "number"
  ) {
    url.searchParams.set("crop", "focalpoint");
    url.searchParams.set("fp-x", hotspot.x.toFixed(3));
    url.searchParams.set("fp-y", hotspot.y.toFixed(3));
  }
  return url.toString();
}
