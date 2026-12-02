#!/usr/bin/env node
/**
 * The spacing scale's guard (2 December 2026, step 4): lists every
 * section-sized vertical spacing typed by hand that applies on a phone, in
 * the files the site actually renders, instead of the scale's tokens in
 * app/globals.css (--space-section, --space-head, --space-block,
 * --space-tight).
 *
 * "Section-sized": a padding, margin or row gap of 8svh or more, or of a
 * whole row (var(--s-cell-h)), with no breakpoint prefix — so it is what a
 * phone gets. The same value behind `md:` or `lg:` is fine: from a tablet up
 * the desktop keeps its spacing on purpose. Smaller steps (a few svh between
 * a title and its text) are left alone for now.
 *
 * "Actually renders": as scripts/check-type.mjs, it starts from the routes
 * (pages, layouts, error and not-found files under app/, except the /v1 and
 * /v2 test benches and the Studio) and follows their imports.
 *
 * An exception goes in ALLOWED with its reason. Run with
 * `npm run space-scale`. Exits 1 when it finds anything not allowed.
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

/** File name → the hand-typed spacings it may keep on a phone, and why. */
const ALLOWED = {
  "components/v2/CalendarCells.tsx": {
    "py-[calc(var(--s-cell-h)/2)]":
      "half a row everywhere: already the phone's section spacing",
  },
  "components/v2/IntroCells.tsx": {
    "pt-[calc(var(--s-cell-h)/2)]":
      "half a row everywhere: already the phone's section spacing",
    "gap-y-[calc(var(--s-cell-h)/2)]":
      "half a row everywhere: already the phone's section spacing",
  },
  "components/v2/AboutCells.tsx": {
    "gap-(--s-cell-h)": "the second column of cards, shown from a desktop only (hidden lg:flex)",
  },
  "components/v2/PageIntroGrid.tsx": {
    "pt-[8svh]": "the page title's air under the bar, the same on every page (106px on a phone, 113 on a desktop)",
  },
  "components/SearchPanel.tsx": {
    "pb-[8svh]": "the search panel, hidden for now (SHOW_SEARCH = false)",
  },
};

/** pt-[10svh], py-[12svh], mt-[8svh], gap-y-[9svh], pb-(--s-cell-h)… */
const SPACING =
  /(?<![\w:-])(?:p[tby]|m[tby]|gap-y|gap)-(?:\[(\d[\d.]*)svh\]|\((--s-cell-h)\)|\[calc\(var\(--s-cell-h\)[^\]]*\])/g;

const ROUTE_FILE = /^(page|layout|template|error|not-found|global-error|global-not-found|loading|default)\.tsx$/;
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
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      for (const match of line.matchAll(SPACING)) {
        const [token, svh] = match;
        if (svh !== undefined && Number(svh) < 8) continue;
        if (token in allowed) continue;
        findings.push(`${name}:${index + 1}  ${token}`);
      }
    });
}

if (findings.length) {
  console.error(
    `Spacing scale: ${findings.length} section-sized spacing(s) typed by hand on a phone — use --space-section, --space-head, --space-block or --space-tight (or put the desktop value behind md:):\n`,
  );
  for (const line of findings) console.error("  " + line);
  process.exit(1);
}
console.log(
  `Spacing scale: no hand-typed section spacing on a phone in the ${seen.size} files the site renders.`,
);
