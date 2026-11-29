#!/usr/bin/env node
/**
 * The type scale's guard (29 November 2026): lists every font size typed by
 * hand — `text-[14px]`, `md:text-[1.2rem]`, `text-[length:…]`,
 * `text-(length:…)`, `fontSize: 14` — in the files the site actually renders,
 * instead of one of the named styles in app/globals.css (text-display,
 * -headline, -title, -heading, -body, -body-small, -caption, -fine, -label,
 * -button, -badge, -card-title, -card-meta).
 *
 * "Actually renders": it starts from the routes (pages, layouts, error and
 * not-found files under app/, except the /v1 and /v2 test benches and the
 * Studio) and follows their imports, so old components nobody imports any
 * more don't count.
 *
 * A size that has to be computed — sized on a cell, for instance — goes in
 * ALLOWED below with its reason, so each exception is a decision, not a
 * leftover.
 *
 * Run with `npm run type-scale`. Exits 1 when it finds anything not allowed.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");

/** Route folders that are not the site: test benches and the Studio. */
const SKIPPED_ROUTES = [
  join("app", "[lang]", "v1"),
  join("app", "[lang]", "v2"),
  join("app", "studio"),
];

/** File name → the hand-typed sizes it may keep, and why. */
const ALLOWED = {
  "components/v2/CalendarCells.tsx": {
    "text-[length:42cqw]": "the month's title, sized on its cell",
    "text-[length:calc(var(--s-cell-h)*0.8)]": "the month's title, sized on the row",
    "text-[length:max(8px,11cqw)]": "the day numbers, sized on their cell",
    "text-[length:max(9px,16cqw)]": "the day numbers, sized on their cell",
    "text-[13vw]": "the month's title on a phone, sized on the screen",
  },
  "components/Navbar.tsx": {
    "text-[10px]": "the cart counter, a digit on the bag icon",
  },
  "components/MobileNavMenu.tsx": {
    "text-[10px]": "the cart counter, a digit on the bag icon",
    "text-[10vw]": "the phone menu's big links, sized on the screen",
  },
  "components/SearchPanel.tsx": {
    "text-[9vw]": "the search field, at display size (hidden for now)",
    "text-[min(4.5vw,4.5rem)]": "the search field, at display size",
  },
  "components/ProductCard.tsx": {
    "text-(length:--card-type)": "the search results' card (search hidden for now)",
    "text-(length:--card-price)": "the search results' card (search hidden for now)",
  },
  "components/v2/CellGrid.tsx": {
    "text-[10px]": "the grid's debug readout, never shown to visitors",
    "text-[12px]": "the grid's debug readout, never shown to visitors",
  },
  "components/v2/FaqAccordion.tsx": {
    "text-[5.5vw]": "the accordion's questions, between heading and body",
    "text-[clamp(18px,1.7vw,28px)]": "the accordion's questions, between heading and body",
  },
  "components/v2/NotFoundGrid.tsx": {
    "text-[min(calc(var(--v2-col)*1.5),22svh)]": "the giant 404, sized on the columns",
    "text-[min(calc(var(--v2-col)*1.9),26svh)]": "the giant 404, sized on the columns",
  },
  "components/v2/PageIntroGrid.tsx": {
    "text-[8vw]": "the intro's \"small\" title variant (unused today)",
    "text-[min(5.2vw,8svh)]": "the intro's \"small\" title variant (unused today)",
  },
  "components/v2/OfferCards.tsx": {
    "text-[length:max(20px,calc(var(--s-cell-h)*0.22))]":
      "the card's title, sized on the cell like the product cards",
  },
};

const ROUTE_FILE = /^(page|layout|template|error|not-found|global-error|global-not-found|loading|default)\.tsx$/;
const SIZE = [
  // text-[14px], md:text-[1.2rem], text-[length:…]
  /(?:[\w-]+:)*text-\[(?:length:[^\]]+|(?:min|max|clamp|calc)\([^\]]+|\d[\d.]*(?:px|rem|em|vw|svh|vh))\]/g,
  // text-(length:--var), except the scale's own tokens
  /(?:[\w-]+:)*text-\(length:(?!--body-text\)|--nav-text\))[^)]+\)/g,
  // style={{ fontSize: 14 }} / "14px" — a var() is fine
  /fontSize:\s*(?:\d[\d.]*|["'`]\d[^"'`]*["'`])/g,
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (SKIPPED_ROUTES.some((skip) => path === join(ROOT, skip))) continue;
    if (statSync(path).isDirectory()) walk(path, out);
    else if (ROUTE_FILE.test(name)) out.push(path);
  }
  return out;
}

const EXTENSIONS = [".tsx", ".ts", "/index.tsx", "/index.ts"];
function resolveImport(from, specifier) {
  let base;
  if (specifier.startsWith("@/")) base = join(ROOT, specifier.slice(2));
  else if (specifier.startsWith(".")) base = resolve(dirname(from), specifier);
  else return null;
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const ext of EXTENSIONS) {
    if (existsSync(base + ext)) return base + ext;
  }
  return null;
}

const IMPORT = /(?:import|export)\s(?!type\s)[^;]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

const seen = new Set();
const queue = walk(join(ROOT, "app"));
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(IMPORT)) {
    const target = resolveImport(file, match[1] ?? match[2]);
    if (target && /\.tsx?$/.test(target) && !target.includes("node_modules")) {
      queue.push(target);
    }
  }
}

const findings = [];
for (const file of [...seen].sort()) {
  if (!file.endsWith(".tsx")) continue;
  const name = relative(ROOT, file).replaceAll("\\", "/");
  const allowed = ALLOWED[name] ?? {};
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
    for (const pattern of SIZE) {
      for (const match of line.matchAll(pattern)) {
        const raw = match[0].replace(/^(?:[\w-]+:)*/, "");
        if (raw in allowed || match[0] in allowed) continue;
        findings.push(`${name}:${index + 1}  ${match[0]}`);
      }
    }
  });
}

if (findings.length === 0) {
  console.log(`Type scale: no hand-typed sizes in the ${seen.size} files the site renders.`);
} else {
  console.log(
    `Type scale: ${findings.length} hand-typed size(s) — use a named style (app/globals.css) or add it to ALLOWED in scripts/check-type.mjs with its reason:\n`,
  );
  for (const finding of findings) console.log(`  ${finding}`);
  process.exitCode = 1;
}
