"use client";

import {
  getImageProps,
  type ImageLoader,
  type StaticImageData,
} from "next/image";

const SANITY_CDN = "https://cdn.sanity.io/";

/**
 * The widest a full-screen photograph is ever asked for (1 December 2026):
 * a 1440 screen at 2× wanted 3840, the next size up, for nothing the eye
 * sees on a photo. The same for every hero.
 */
const MAX_WIDTH = 2560;
const QUALITY = 70;

/**
 * The shape the photograph is cut to, on Sanity's side, by orientation:
 * a little taller than the screens it covers (heroes sit in a frame 130%
 * tall). Without it, a portrait photo full width came down whole — the
 * events page's 3213 × 5712 at 3840 × 6826, 1.2 MB — to show a strip.
 */
const LANDSCAPE = 0.8;
const PORTRAIT = 2.4;

function sanityLoader(ratio: number): ImageLoader {
  return ({ src, width }) => {
    const w = Math.min(width, MAX_WIDTH);
    const url = new URL(src);
    url.searchParams.set("w", String(w));
    url.searchParams.set("h", String(Math.round(w * ratio)));
    url.searchParams.set("fit", "crop");
    if (!url.searchParams.has("crop")) url.searchParams.set("crop", "center");
    url.searchParams.set("q", String(QUALITY));
    url.searchParams.set("auto", "format");
    return url.toString();
  };
}

/**
 * A hero's full-screen photograph, as fast as it can be (1 December 2026,
 * Ononto: the heroes were slow to appear).
 *
 *   - a Studio photo comes cropped to the screen's shape — a landscape set
 *     for computers, a portrait one for phones, in a <picture> — at most
 *     2560 wide, quality 70, in AVIF or WebP; the crop follows the photo's
 *     focal point (heroPhotoUrl, lib/sanity/image)
 *   - fetched first: high priority, never lazy
 *   - a blurred preview at once (the Studio's lqip, or the build's for a
 *     bundled photo) while the full one comes
 *
 * Fills its parent (absolute, cover).
 */
export function HeroPhoto({
  src,
  blurDataURL,
  alt = "",
  className = "object-cover",
}: {
  src: string | StaticImageData;
  blurDataURL?: string;
  alt?: string;
  className?: string;
}) {
  const fromSanity = typeof src === "string" && src.startsWith(SANITY_CDN);
  const common = {
    src,
    alt,
    fill: true,
    sizes: "100vw",
    fetchPriority: "high" as const,
    loading: "eager" as const,
    placeholder: (typeof src !== "string" || blurDataURL ? "blur" : "empty") as
      "blur" | "empty",
    blurDataURL,
    className,
  };

  if (!fromSanity) {
    const { props } = getImageProps(common);
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- getImageProps' own output, alt in props
    return <img {...props} />;
  }

  const {
    props: { srcSet: landscape, ...rest },
  } = getImageProps({ ...common, loader: sanityLoader(LANDSCAPE) });
  const {
    props: { srcSet: portrait },
  } = getImageProps({ ...common, loader: sanityLoader(PORTRAIT) });

  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={portrait} sizes="100vw" />
      <source
        media="(orientation: landscape)"
        srcSet={landscape}
        sizes="100vw"
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- getImageProps' art direction, alt in rest */}
      <img {...rest} />
    </picture>
  );
}
