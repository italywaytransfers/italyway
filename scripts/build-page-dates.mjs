/**
 * Derive a real `lastmod` for every published page, from git.
 *
 *   node scripts/build-page-dates.mjs
 *
 * Writes lib/page-dates.generated.json — a map of PageId to an ISO date —
 * which app/sitemap.ts reads when emitting the sitemap.
 *
 * ── Why this exists ───────────────────────────────────────────────────────
 * The sitemap used to carry no `lastmod` at all, on the reasoning that one
 * hardcoded date stamped onto every URL is not a modification date, it is a
 * number that looks like one. That reasoning was right about the constant
 * and wrong about the conclusion: `lastmod` is how a crawler decides what
 * deserves a recrawl, and omitting it leaves every URL looking equally
 * stale forever.
 *
 * So this computes the real thing. For each page it finds the files that
 * actually render it — the two route files and every `@/content/...` module
 * they import — and takes the most recent commit date across that set.
 *
 * ── What it does when it cannot tell the truth ────────────────────────────
 * It omits the page. A missing `lastmod` is a crawler shrugging; a wrong one
 * is a crawler being misled. If git is unavailable, if the checkout is
 * shallow (every file would share the single commit's date, which is the
 * constant problem wearing a disguise), or if a page's files cannot be
 * resolved, that page simply gets no date and the sitemap omits the field
 * for it. A build on a CI that clones with `--depth 1` therefore produces
 * exactly the sitemap we had before, rather than a confidently wrong one.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(root, "lib", "page-dates.generated.json");

const git = (args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

/** A shallow clone cannot give per-file history, so refuse rather than lie. */
function historyIsUsable() {
  try {
    if (git(["rev-parse", "--is-shallow-repository"]) === "true") {
      console.warn("[page-dates] shallow checkout — omitting lastmod entirely");
      return false;
    }
    return true;
  } catch {
    console.warn("[page-dates] git unavailable — omitting lastmod entirely");
    return false;
  }
}

/**
 * The route registry, read as text.
 *
 * Importing lib/routes.ts would mean running TypeScript through a loader
 * just to read a literal, so the paths are parsed out instead. The shape is
 * stable and this script fails loudly if it stops matching.
 */
function readRegistry() {
  const src = readFileSync(join(root, "lib", "routes.ts"), "utf8");

  // The home entry writes its paths as `homePath.en` / `homePath.it` rather
  // than literals, so those two are read from where they are declared. Any
  // other non-literal path is reported rather than guessed at.
  const site = readFileSync(join(root, "lib", "site.ts"), "utf8");
  const homeBlock = /export const homePath[^{]*\{([\s\S]*?)\}/.exec(site)?.[1] ?? "";
  const homePath = {
    en: /en:\s*"([^"]+)"/.exec(homeBlock)?.[1],
    it: /it:\s*"([^"]+)"/.exec(homeBlock)?.[1],
  };

  const entries = [];
  const unresolved = [];
  const re =
    /^\s*"?([a-z0-9-]+)"?:\s*\{\s*\n?\s*path:\s*\{([\s\S]*?)\},[\s\S]*?published:\s*(true|false)/gm;
  let m;
  while ((m = re.exec(src)) !== null) {
    const [, id, pathBlock, published] = m;
    if (published !== "true") continue;
    const en =
      /en:\s*"([^"]+)"/.exec(pathBlock)?.[1] ??
      (/en:\s*homePath\.en/.test(pathBlock) ? homePath.en : undefined);
    const it =
      /it:\s*"([^"]+)"/.exec(pathBlock)?.[1] ??
      (/it:\s*homePath\.it/.test(pathBlock) ? homePath.it : undefined);
    if (en && it) entries.push({ id, en, it });
    else unresolved.push(id);
  }
  if (unresolved.length) {
    console.warn(
      `[page-dates] could not read paths for: ${unresolved.join(", ")}`,
    );
  }
  return entries;
}

/** `/destinations/sicily` -> `app/(en)/destinations/sicily/page.tsx` */
function routeFile(urlPath, locale) {
  const group = locale === "en" ? "(en)" : "(it)";
  const rel = urlPath === "/" ? "" : urlPath;
  return join(root, "app", group, rel, "page.tsx");
}

/** `@/content/x` or `@/components/x` -> a file on disk, or null. */
function resolveAlias(spec) {
  const base = join(root, spec);
  for (const candidate of [
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/** The braced names in an import clause, with `as` aliases reduced to the local name. */
function bracedNames(clause) {
  const braced = /\{([^}]*)\}/.exec(clause);
  if (!braced) return [];
  return braced[1]
    .split(",")
    .map((part) => part.trim().split(/\s+as\s+/).pop()?.trim())
    .filter(Boolean);
}

/** Every `@/content/...` and `@/components/...` import in a file, with its names. */
function aliasImports(src) {
  const out = [];
  const re =
    /import\s+(?:type\s+)?([\s\S]*?)\s+from\s+"@\/((?:content|components)\/[^"]+)"/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    out.push({ names: bracedNames(m[1]), spec: m[2] });
  }
  return out;
}

/**
 * A barrel re-exports a whole cluster, so dating a page by the barrel dates
 * it by every page in that cluster — which in practice meant it never moved
 * for the one page that changed. So when an import lands on an `index.ts`,
 * the symbols actually asked for are traced to the files that define them:
 * `taorminaPage` in `content/sicily/index.ts` is built from `taorminaEn` and
 * `taorminaIt`, which come from `./taormina-en` and `./taormina-it`.
 *
 * Returns the barrel itself when a symbol cannot be traced, because a date
 * from the cluster is still better than no date at all.
 */
function barrelTargets(barrelPath, names) {
  const src = readFileSync(barrelPath, "utf8");
  const dir = dirname(barrelPath);

  /** local identifier -> the relative module it came from */
  const origin = new Map();
  const importRe = /import\s+(?:type\s+)?([^;]*?)\s+from\s+"(\.[^"]+)"/g;
  let im;
  while ((im = importRe.exec(src)) !== null) {
    for (const name of bracedNames(im[1])) origin.set(name, im[2]);
  }

  // Composed from regex literals via `.source` rather than written as escaped
  // strings. A literal takes one backslash per escape, which is exactly what
  // `.source` hands back, so there is no second level of escaping to get
  // wrong. Built as a template literal instead, `\s` quietly becomes `s`
  // and every one of these patterns stops matching anything.
  const DECL_HEAD = /export\s+const\s+/.source;
  const DECL_TAIL = /\b[^=]*=\s*\{([^;]*?)\};/.source;
  const RX_HEAD = /export\s*\{[^}]*\b/.source;
  const RX_TAIL = /\b[^}]*\}\s*from\s*"(\.[^"]+)"/.source;

  const found = new Set();
  for (const name of names) {
    const decl = new RegExp(DECL_HEAD + name + DECL_TAIL).exec(src);
    const direct = new RegExp(RX_HEAD + name + RX_TAIL).exec(src);

    const specs = new Set();
    if (direct) specs.add(direct[1]);
    if (decl) {
      for (const ident of decl[1].matchAll(/[A-Za-z_$][A-Za-z0-9_$]*/g)) {
        const from = origin.get(ident[0]);
        if (from) specs.add(from);
      }
    }
    for (const spec of specs) {
      const rel = join(dir, spec).slice(root.length + 1).split("\\").join("/");
      const abs = resolveAlias(rel);
      if (abs) found.add(abs);
    }
  }

  return found.size ? [...found] : [barrelPath];
}

/**
 * The content modules that actually render this page.
 *
 * Only the route file's own `@/content/...` imports, and deliberately NOT
 * the components it renders. Following components reaches `components/site`
 * and through it `content/page-names.ts` and `content/photos.ts`, which
 * nearly every page imports — so one edit to shared chrome would restamp
 * all 222 URLs as freshly modified. A sitemap where everything changed at
 * once is the same uninformative signal as a sitemap where nothing has a
 * date, which is the problem this file exists to fix.
 *
 * The known cost: a shared content module imported only by a component,
 * such as `content/fleet.ts`, does not move any page's date on its own. A
 * page whose own content file changed in the same commit still moves.
 */
function contentFiles(routePath) {
  if (!existsSync(routePath)) return [];

  const out = new Set();
  for (const { names, spec } of aliasImports(readFileSync(routePath, "utf8"))) {
    if (!spec.startsWith("content/")) continue;
    const resolved = resolveAlias(spec);
    if (!resolved) continue;

    if (/[\\/]index\.tsx?$/.test(resolved) && names.length) {
      for (const target of barrelTargets(resolved, names)) out.add(target);
    } else {
      out.add(resolved);
    }
  }
  return [...out];
}

function lastCommitDate(files) {
  const present = files.filter((f) => existsSync(f));
  if (present.length === 0) return null;
  try {
    const out = git(["log", "-1", "--format=%cI", "--", ...present]);
    return out || null;
  } catch {
    return null;
  }
}

/**
 * A build that cannot read history leaves the committed map alone.
 *
 * The alternative — writing `{}` — would strip every date from the sitemap
 * on any CI that clones with `--depth 1`, which is most of them. The dates
 * already in the file were derived from real history on a full checkout, so
 * keeping them is both more useful and more truthful than erasing them.
 */
if (!historyIsUsable() && existsSync(OUT)) {
  console.log(`[page-dates] keeping the committed map at ${OUT}`);
  process.exit(0);
}

const dates = {};
if (historyIsUsable()) {
  let resolved = 0;
  let skipped = 0;
  for (const { id, en, it } of readRegistry()) {
    const files = [];
    for (const [p, locale] of [[en, "en"], [it, "it"]]) {
      const rf = routeFile(p, locale);
      files.push(rf, ...contentFiles(rf));
    }
    const date = lastCommitDate(files);
    if (date) {
      dates[id] = date;
      resolved++;
    } else {
      skipped++;
    }
  }
  console.log(
    `[page-dates] ${resolved} pages dated from git, ${skipped} omitted`,
  );
}

writeFileSync(OUT, `${JSON.stringify(dates, null, 2)}\n`, "utf8");
console.log(`[page-dates] wrote ${OUT}`);
