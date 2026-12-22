// RESTATES: nothing. This carries no rule of its own: it copies the book's runbook pages into the plugin that owns each
// (spn-foundation docs/02-constructs/01-devex/01-lifecycle/07-operate.md § Runbooks), the way the templates are copied.
//
// A runbook is one Markdown page in a `runbooks/` folder of the book, led by a JSON head inside `<!-- spn:runbook … -->`. The head's
// `owner` names the plugin that carries the page, and the page is copied there byte for byte under `refs/runbooks/`. Nothing is
// stamped inside a copy. A runbook is changed in the book and nowhere else.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

/** The head of a runbook page: the JSON between `<!-- spn:runbook` and `-->`, or null where the page has none that reads. */
export function runbookHead(text) {
  const found = /^<!-- spn:runbook\s*\n([\s\S]*?)\n-->/.exec(text);
  if (!found) return null;
  try { return JSON.parse(found[1]); } catch { return null; }
}

/** Every `runbooks/*.md` page under the book's `docs/`: { file, name, head } with the head null where the page has none that reads. */
export function runbookPages(book) {
  const out = [];
  const walk = (dir) => {
    let names;
    try { names = readdirSync(dir).sort(); } catch { return; }
    for (const name of names) {
      if (name.startsWith(".") || name === "node_modules") continue;
      const path = join(dir, name);
      let stat;
      try { stat = statSync(path); } catch { continue; }
      if (!stat.isDirectory()) continue;
      if (name === "runbooks") {
        for (const file of readdirSync(path).sort().filter((one) => one.endsWith(".md")))
          out.push({ file: join(path, file), name: file, head: runbookHead(readFileSync(join(path, file), "utf8")) });
      } else walk(path);
    }
  };
  walk(join(book, "docs"));
  return out;
}

/**
 * The problems that stop the copy: a page with no head that reads, a head without an id, an owner or triggers, an id two pages
 * share, and a trigger two runbooks claim. Empty where the pages merge.
 */
export function runbookProblems(pages) {
  const problems = [];
  const ids = new Map();
  const triggers = new Map();
  for (const page of pages) {
    const head = page.head;
    if (!head) { problems.push(`${page.name}: no spn:runbook head that reads`); continue; }
    if (typeof head.id !== "string" || typeof head.owner !== "string" || !Array.isArray(head.triggers) || !head.triggers.length) {
      problems.push(`${page.name}: the head needs an id, an owner and triggers`);
      continue;
    }
    if (ids.has(head.id)) problems.push(`${page.name}: the id ${head.id} is also ${ids.get(head.id)}'s`);
    else ids.set(head.id, page.name);
    for (const trigger of head.triggers) {
      const key = String(trigger).trim().toLowerCase();
      if (triggers.has(key) && triggers.get(key) !== head.id) problems.push(`${page.name}: the trigger "${trigger}" is also claimed by ${triggers.get(key)}`);
      else triggers.set(key, head.id);
    }
  }
  return problems;
}

/**
 * The book's runbooks copied byte for byte into `<packages>/plugin-<owner>/src/refs/runbooks/`. Throws, naming each problem and writing
 * nothing, where the pages do not merge or an owner has no plugin. Returns { written, pluginOnly }, or null where the book holds no runbooks.
 */
export function copyRunbooks(book, packages) {
  if (book === null) return null;
  const pages = runbookPages(book);
  if (!pages.length) return null;
  const problems = runbookProblems(pages);
  for (const page of pages) if (page.head?.owner && !existsSync(join(packages, `plugin-${page.head.owner}`, "src")))
    problems.push(`${page.name}: its owner ${page.head.owner} has no plugin here`);
  if (problems.length) throw new Error(`the book's runbooks do not merge:\n  ${problems.join("\n  ")}`);
  const written = [];
  const held = new Map();
  for (const page of pages) {
    const folder = join(packages, `plugin-${page.head.owner}`, "src", "refs", "runbooks");
    held.set(folder, [...(held.get(folder) ?? []), page.name]);
    const source = readFileSync(page.file);
    const target = join(folder, page.name);
    if (existsSync(target) && readFileSync(target).equals(source)) continue;
    mkdirSync(folder, { recursive: true });
    writeFileSync(target, source);
    written.push(join("packages", basename(join(folder, "..", "..", "..")), "src", "refs", "runbooks", page.name));
  }
  const pluginOnly = [];
  for (const [folder, names] of held) for (const file of readdirSync(folder)) if (!names.includes(file)) pluginOnly.push(join(folder, file));
  return { written, pluginOnly };
}
