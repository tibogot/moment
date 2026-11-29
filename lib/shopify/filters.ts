import type { ShopifyProduct } from "@/lib/shopify/queries";

/**
 * Customer-facing shop filters.
 *
 * Occasion, type and diet are the three groups worth exposing. Diet and
 * occasion are product tags; type is the product's Shopify type — its family,
 * one per product (29 November 2026: the type-tags "salade", "jus"… doubled
 * the types and drifted from them), slugged by `typeKey`, in the menu's order.
 * A type not listed here gets no chip. Temperature
 * (froid, frais, cold-brew) and internal tags (artisanal, traiteur, …) stay
 * in Shopify for SEO / ops and never appear here.
 *
 * Matching is normalised (case, accents, spaces) so `Végétarien` and
 * `vegetarien` hit the same chip.
 */
export const FILTER_GROUPS = {
  type: [
    "jus-presses-a-froid",
    "boissons",
    "petit-dejeuner",
    "salades",
    "dips",
    "bagels-sandwiches",
    "toasts",
    "cookies",
    "cakes",
    "desserts-sweets",
    "healthy-snacks",
    "epicerie",
  ],
  diet: ["vegan", "vegetarien", "sans-gluten"],
  occasion: ["maison", "bureau", "evenements"],
} as const;

export type FilterGroup = keyof typeof FILTER_GROUPS;
export type FilterTag<G extends FilterGroup = FilterGroup> =
  (typeof FILTER_GROUPS)[G][number];

export type SelectedFilters = {
  [G in FilterGroup]: FilterTag<G>[];
};

export const EMPTY_FILTERS: SelectedFilters = {
  type: [],
  diet: [],
  occasion: [],
};

export function normalizeTag(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "-");
}

/** A product type as a filter key: "Bagels & Sandwiches" → "bagels-sandwiches". */
export function typeKey(productType: string): string {
  return normalizeTag(productType.replace(/&/g, " "))
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function productTagSet(product: ShopifyProduct): Set<string> {
  return new Set(product.tags.map(normalizeTag));
}

/** The values a product has in a group: its type, or its tags. */
function groupValues(product: ShopifyProduct, group: FilterGroup): string[] {
  return group === "type"
    ? [typeKey(product.productType)]
    : product.tags.map(normalizeTag);
}

/** Values from the catalogue that actually exist, so empty chips never render. */
export function presentTags<G extends FilterGroup>(
  products: ShopifyProduct[],
  group: G,
): FilterTag<G>[] {
  const present = new Set<string>();
  for (const product of products) {
    for (const value of groupValues(product, group)) present.add(value);
  }
  return FILTER_GROUPS[group].filter((tag) => present.has(tag));
}

function foldText(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

/**
 * The search box's matching, shared by the live results in the search panel
 * and the shop page it submits to — so pressing Enter shows the same products
 * the panel was already showing.
 *
 * Accent-blind as well as case-blind: the catalogue is written in French, and
 * someone typing "cafe" on a phone keyboard means "Café".
 */
export function matchesSearch(product: ShopifyProduct, query: string) {
  const q = foldText(query.trim());
  if (!q) return true;

  return (
    foldText(product.title).includes(q) ||
    foldText(product.productType).includes(q) ||
    product.tags.some((tag) => foldText(tag).includes(q)) ||
    foldText(product.description).includes(q)
  );
}

export function hasActiveFilters(selected: SelectedFilters): boolean {
  return (
    selected.type.length > 0 ||
    selected.diet.length > 0 ||
    selected.occasion.length > 0
  );
}

/**
 * Type and occasion are OR within the group (salades or toasts). Diet is AND
 * (vegan and sans-gluten) — a plate has to satisfy every diet chip.
 */
export function filterProducts(
  products: ShopifyProduct[],
  selected: SelectedFilters,
): ShopifyProduct[] {
  if (!hasActiveFilters(selected)) return products;

  return products.filter((product) => {
    const tags = productTagSet(product);

    if (
      selected.type.length > 0 &&
      !selected.type.some((key) => key === typeKey(product.productType))
    ) {
      return false;
    }

    if (
      selected.occasion.length > 0 &&
      !selected.occasion.some((tag) => tags.has(tag))
    ) {
      return false;
    }

    if (selected.diet.some((tag) => !tags.has(tag))) return false;

    return true;
  });
}
