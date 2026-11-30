"use client";

import { useDictionary } from "@/components/LocaleProvider";
import { interpolate } from "@/lib/i18n/dictionaries";

import { LocaleLink as Link } from "@/components/LocaleLink";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGSAP } from "@gsap/react";
import { ProductCell } from "@/components/v2/ProductCell";
import { ProductRow } from "@/components/v2/ProductRow";
import { DIET_CODES } from "@/components/DietCode";
import { gsap } from "@/lib/gsap";
import { loadFlip, type FlipType } from "@/lib/gsap/flip";
import { routes } from "@/lib/routes";
import {
  EMPTY_FILTERS,
  filterProducts,
  hasActiveFilters,
  matchesSearch,
  presentTags,
  type FilterGroup,
  type FilterTag,
  type SelectedFilters,
} from "@/lib/shopify/filters";
import type { ShopifyCollection, ShopifyProduct } from "@/lib/shopify/queries";
import { cn } from "@/lib/utils";

type AccordionId = FilterGroup | "sort";
type View = "grid" | "index";
type Sort = "featured" | "priceAsc" | "priceDesc" | "titleAsc";

const sorts = [
  "featured",
  "priceAsc",
  "priceDesc",
  "titleAsc",
] as const satisfies readonly Sort[];

function sortProducts(
  products: ShopifyProduct[],
  sort: Sort,
): ShopifyProduct[] {
  if (sort === "featured") return products;

  return [...products].sort((a, b) => {
    if (sort === "titleAsc") {
      return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
    }

    const delta = Number(a.priceAmount) - Number(b.priceAmount);
    return sort === "priceAsc" ? delta : -delta;
  });
}

const views = [
  { id: "grid", cells: 2 },
  { id: "index", cells: 3 },
] as const satisfies readonly { id: View; cells: number }[];

/**
 * On the page's 16 / 12 / 4 cells (28 November 2026): a card is 4 cells wide
 * in the grid view — four across a desktop, three on a tablet — so every
 * card edge is a grid line. A phone shows two cards of 2 cells (one per row
 * made a full screen per product) and hides the switch. The height is whole
 * rows (.product-list, globals.css).
 *
 * The other view is a list since 30 November 2026 (ProductRow): a line per
 * product, one row high — photo, name and code, its Accroche, price — like a
 * menu. It was the same cards at 2 cells: tall boxes, mostly empty.
 */
const GRID_COLUMNS = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

/** The list's names, a notch under the grid cards' — a row is one cell. */
const ROW_TITLE = "max(15px, calc(var(--s-cell-h) * 0.15))";

const DURATION = 0.75;
const EASE = "power3.inOut";

/** The card metrics that differ between the two views — see globals.css. */
const CARD_VARS = [
  "--card-pad",
  "--card-gutter",
  "--card-type",
  "--card-price",
  "--card-title",
] as const;

type CardVars = Record<(typeof CARD_VARS)[number], string>;

/**
 * Because the properties are registered as `<length>`, the computed value is
 * resolved to px — so `max(0.75rem, 3.5vw)` reads back as something tweenable.
 * Anything else means `@property` isn't supported here; the caller then leaves
 * the metrics to switch on their own rather than animating garbage.
 */
function readCardVars(element: Element): CardVars | null {
  const styles = getComputedStyle(element);
  const vars = {} as CardVars;

  for (const name of CARD_VARS) {
    const value = styles.getPropertyValue(name).trim();
    if (!/^-?[\d.]+px$/.test(value)) return null;
    vars[name] = value;
  }

  return vars;
}

type ProductGridProps = {
  products: ShopifyProduct[];
  emptyMessage?: string;
  /**
   * Rendered as filter links to the left of the view toggle. Passed as data
   * rather than markup: an element handed across the server/client boundary
   * loses the validation React uses to know it isn't an unkeyed list item.
   */
  collections?: ShopifyCollection[];
  /** What was typed in the search panel, from `?q=` — see `ShopSearchGrid`. */
  query?: string;
};

/**
 * Product catalogue on a ruled grid — same border logic as the calendar and
 * collections sections so the sky lines run edge to edge. The view toggle
 * re-columns the list and Flip tweens every card from its old cell to its new
 * one, so the grid visibly redraws itself rather than snapping.
 */
export function ProductGrid({
  products,
  emptyMessage,
  collections = [],
  query = "",
}: ProductGridProps) {
  const dict = useDictionary();
  // Falls back to the dictionary rather than defaulting in the signature: a
  // default parameter cannot read a hook.
  const emptyText = emptyMessage ?? dict.shop.unavailable;
  /* The diet filter gives the key to the cards' codes: "Vegan (vg)". */
  const dietFilterLabels: Record<string, string> = {
    ...dict.shop.filters.tags,
    ...Object.fromEntries(
      Object.entries(DIET_CODES).map(([tag, code]) => [
        tag,
        `${dict.shop.filters.tags[tag as keyof typeof DIET_CODES]} (${code})`,
      ]),
    ),
  };
  const [view, setView] = useState<View>("grid");
  const [sort, setSort] = useState<Sort>("featured");
  const [filters, setFilters] = useState<SelectedFilters>(EMPTY_FILTERS);
  const [openGroups, setOpenGroups] = useState<AccordionId[]>([]);
  const searchQuery = query.trim();
  const visibleProducts = useMemo(
    () =>
      sortProducts(
        filterProducts(
          products.filter((product) => matchesSearch(product, searchQuery)),
          filters,
        ),
        sort,
      ),
    [products, searchQuery, filters, sort],
  );
  const filterKey = [
    searchQuery,
    filters.type.join(","),
    filters.diet.join(","),
  ].join("|");
  const typeTags = useMemo(() => presentTags(products, "type"), [products]);
  const dietTags = useMemo(() => presentTags(products, "diet"), [products]);
  const listRef = useRef<HTMLUListElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  /** Captured in the click handler — Flip needs the layout before React re-renders. */
  const stateRef = useRef<ReturnType<(typeof FlipType)["getState"]> | null>(
    null,
  );
  const heightRef = useRef(0);
  const cardVarsRef = useRef<CardVars | null>(null);
  const flipRef = useRef<gsap.core.Timeline | null>(null);
  /*
   * The toggle captures state synchronously, before React re-renders, so Flip
   * has to already be here when it is clicked — it cannot be awaited at that
   * point. Fetched on mount rather than statically imported so it stays out of
   * the chunk every other route loads; this is the shop, where it is certain to
   * be wanted. See lib/gsapFlip.ts.
   */
  const flipModuleRef = useRef<typeof FlipType | null>(null);

  useEffect(() => {
    loadFlip().then((Flip) => {
      flipModuleRef.current = Flip;
    });
  }, []);

  const captureLayout = () => {
    const list = listRef.current;
    const wrapper = wrapperRef.current;
    const Flip = flipModuleRef.current;
    if (!list || !wrapper) return;

    stateRef.current = Flip ? Flip.getState(list.children) : null;
    heightRef.current = wrapper.offsetHeight;
    cardVarsRef.current = readCardVars(list);
  };

  /** Set when the view changes: the list fades in rather than flips. */
  const viewChangedRef = useRef(false);

  const selectView = (next: View) => {
    if (next === view) return;
    // Cards and lines share no shape for Flip to tween between.
    stateRef.current = null;
    cardVarsRef.current = null;
    viewChangedRef.current = true;
    setView(next);
  };

  const selectSort = (next: Sort) => {
    if (next === sort) return;
    captureLayout();
    setSort(next);
  };

  const toggleGroup = (group: AccordionId) => {
    setOpenGroups((current) =>
      current.includes(group)
        ? current.filter((item) => item !== group)
        : [...current, group],
    );
  };

  const toggleFilter = <G extends FilterGroup>(group: G, tag: FilterTag<G>) => {
    captureLayout();
    setFilters((current) => {
      const selected = current[group].includes(tag)
        ? current[group].filter((item) => item !== tag)
        : [...current[group], tag];
      return { ...current, [group]: selected };
    });
  };

  useGSAP(
    () => {
      const state = stateRef.current;
      const list = listRef.current;
      const wrapper = wrapperRef.current;
      const varsFrom = cardVarsRef.current;
      const Flip = flipModuleRef.current;
      stateRef.current = null;
      cardVarsRef.current = null;

      if (viewChangedRef.current) {
        viewChangedRef.current = false;
        if (
          list &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          gsap.fromTo(
            list.children,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              stagger: { amount: 0.3, from: "start" },
              clearProps: "opacity,transform",
            },
          );
        }
        return;
      }

      if (!state || !list || !wrapper || !Flip) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Everything is measured before a single tween starts, while the DOM is
      // sitting in its true destination layout — new columns, new card
      // metrics. Read it after animating and the numbers describe a layout
      // that is half way to somewhere else.
      const varsTo = readCardVars(list);
      const heightTo = wrapper.offsetHeight;
      const heightFrom = heightRef.current;

      // The captured state already holds the in-flight positions, so killing
      // the previous run here reads as continuous rather than as a snap.
      flipRef.current?.kill();

      flipRef.current = Flip.from(state, {
        duration: DURATION,
        ease: EASE,
        stagger: { amount: 0.2, from: "start" },
      });

      // Flip has its target now, so the card metrics can be sent back to where
      // they started and tweened forward alongside it. The cards are explicitly
      // sized for the length of the flip, so this only affects what's inside
      // them; it can't move the destination out from under the tween.
      if (varsFrom && varsTo) {
        gsap.fromTo(list, varsFrom, {
          ...varsTo,
          duration: DURATION,
          ease: EASE,
          overwrite: true,
          // Hand the properties back to the stylesheet, which holds the same
          // values — a breakpoint change would otherwise be stuck on the px
          // this run resolved.
          onComplete: () => {
            for (const name of CARD_VARS) list.style.removeProperty(name);
          },
        });
      }

      // The cards leave their old rows the moment React re-renders, so the
      // page below would jump a full grid height while they are still moving.
      // The wrapper carries that change at the same pace; overflow stays
      // visible so nothing clips while the list is taller than its box.
      if (heightFrom && heightTo && heightFrom !== heightTo) {
        gsap.fromTo(
          wrapper,
          { height: heightFrom },
          {
            height: heightTo,
            duration: DURATION,
            ease: EASE,
            clearProps: "height",
            overwrite: true,
          },
        );
      }
    },
    { dependencies: [view, sort, filterKey] },
  );

  if (products.length === 0) {
    return (
      <div className="col-[2/-2] px-(--v2-pad) py-[6svh]">
        <p className="text-body-small">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="col-[2/-2] min-w-0">
      <div className="flex flex-col gap-4 px-(--v2-pad) py-[4svh]">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="min-w-0 flex-1 md:max-w-md">
            <ul>
              <FilterAccordion
                group="type"
                label={dict.shop.filters.type}
                tags={typeTags}
                selected={filters.type}
                labels={dict.shop.filters.tags}
                open={openGroups.includes("type")}
                onToggleOpen={() => toggleGroup("type")}
                onToggleTag={(tag) => toggleFilter("type", tag)}
              />
              <FilterAccordion
                group="diet"
                label={dict.shop.filters.diet}
                tags={dietTags}
                selected={filters.diet}
                labels={dietFilterLabels}
                open={openGroups.includes("diet")}
                onToggleOpen={() => toggleGroup("diet")}
                onToggleTag={(tag) => toggleFilter("diet", tag)}
              />
            </ul>
            {collections.length > 0 &&
              typeTags.length === 0 &&
              dietTags.length === 0 && (
                <ul className="flex flex-wrap gap-x-4 gap-y-2">
                  {collections.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        href={routes.collection(collection.handle)}
                        className="text-label animated-underline"
                      >
                        {collection.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div className="flex w-full shrink-0 flex-col items-stretch sm:w-56">
            <ul>
              <li className="border-b border-sky">
                <button
                  type="button"
                  aria-expanded={openGroups.includes("sort")}
                  aria-controls="shop-filter-sort"
                  onClick={() => toggleGroup("sort")}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left"
                >
                  <span className="text-label">{dict.shop.sort.label}</span>
                  <span className="text-label shrink-0" aria-hidden>
                    {openGroups.includes("sort") ? "−" : "+"}
                  </span>
                </button>

                <div
                  id="shop-filter-sort"
                  className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
                  style={{
                    maxHeight: openGroups.includes("sort") ? "16rem" : "0",
                  }}
                >
                  <ul className="flex flex-col gap-y-2.5 pb-4">
                    {sorts.map((id) => {
                      const checked = sort === id;
                      return (
                        <li key={id}>
                          <label className="flex cursor-pointer items-center gap-2.5">
                            <input
                              type="radio"
                              name="shop-sort"
                              checked={checked}
                              onChange={() => selectSort(id)}
                              className="peer sr-only"
                            />
                            <span
                              aria-hidden
                              className={cn(
                                "size-3.5 shrink-0 border border-sky transition-colors duration-300",
                                checked && "bg-sky",
                              )}
                            />
                            <span className="text-label">
                              {dict.shop.sort[id]}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </li>
            </ul>

            <div
              role="group"
              aria-label={dict.shop.layout}
              className="mt-4 hidden self-end border border-sky bg-cream md:flex"
            >
              {views.map(({ id, cells }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={view === id}
                  onClick={() => selectView(id)}
                  className={cn(
                    "text-button flex items-center gap-2 border-r border-sky px-3 py-2.5 transition-colors duration-500 last:border-r-0",
                    view === id ? "bg-sky" : "hover:bg-sky/30",
                  )}
                >
                  <ViewGlyph cells={cells} />
                  {id === "grid" ? dict.shop.grid : dict.shop.index}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {searchQuery && (
        <p className="text-body-small flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-sky px-(--v2-pad) py-4">
          <span>
            {interpolate(dict.shop.searchResults, { query: searchQuery })}
          </span>
          <Link
            href={routes.shop}
            className="text-button underline underline-offset-4"
          >
            {dict.shop.clearSearch}
          </Link>
        </p>
      )}

      {visibleProducts.length === 0 ? (
        <p className="text-body-small border-t border-sky px-(--v2-pad) py-[6svh]">
          {hasActiveFilters(filters)
            ? dict.shop.filters.empty
            : searchQuery
              ? interpolate(dict.search.noResults, { query: searchQuery })
              : emptyText}
        </p>
      ) : (
        <div ref={wrapperRef} className="relative">
          {view === "index" ? (
            <ul
              ref={listRef}
              className="border-t border-sky"
              style={{ "--card-title": ROW_TITLE } as CSSProperties}
            >
              {visibleProducts.map((product) => (
                <li key={product.id} className="group relative">
                  <ProductRow
                    product={product}
                    soldOutLabel={dict.product.soldOut}
                    dietLabels={dict.shop.filters.tags}
                    juiceLabel={dict.product.juiceLabel}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <ul
              ref={listRef}
              data-view={view}
              // The cards are boxes inset in their cells (ProductCell): the
              // gaps between them are their padding, no grid gap needed.
              className={cn("product-list grid", GRID_COLUMNS)}
            >
              {visibleProducts.map((product) => (
                <li key={product.id} className="group relative">
                  <ProductCell
                    product={product}
                    soldOutLabel={dict.product.soldOut}
                    dietLabels={dict.shop.filters.tags}
                    juiceLabel={dict.product.juiceLabel}
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** A miniature of the grid the button switches to. */
function ViewGlyph({ cells }: { cells: number }) {
  return (
    <span
      aria-hidden
      className="grid size-2.75 gap-px"
      style={{ gridTemplateColumns: `repeat(${cells}, 1fr)` }}
    >
      {Array.from({ length: cells * cells }, (_, index) => (
        <span key={index} className="bg-black" />
      ))}
    </span>
  );
}

function FilterAccordion<G extends FilterGroup>({
  group,
  label,
  tags,
  selected,
  labels,
  open,
  onToggleOpen,
  onToggleTag,
}: {
  group: G;
  label: string;
  tags: FilterTag<G>[];
  selected: FilterTag<G>[];
  labels: Record<string, string>;
  open: boolean;
  onToggleOpen: () => void;
  onToggleTag: (tag: FilterTag<G>) => void;
}) {
  if (tags.length === 0) return null;

  const panelId = `shop-filter-${group}`;

  return (
    <li className="border-b border-sky">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggleOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left"
      >
        <span className="text-label">
          {label}
          {selected.length > 0 ? ` (${selected.length})` : ""}
        </span>
        <span className="text-label shrink-0" aria-hidden>
          {open ? "−" : "+"}
        </span>
      </button>

      <div
        id={panelId}
        className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
        style={{ maxHeight: open ? "24rem" : "0" }}
      >
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 pb-4">
          {tags.map((tag) => {
            const checked = selected.includes(tag);
            return (
              <li key={tag}>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleTag(tag)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "size-3.5 shrink-0 border border-sky transition-colors duration-300",
                      checked && "bg-sky",
                    )}
                  />
                  <span className="text-label">{labels[tag] ?? tag}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}
