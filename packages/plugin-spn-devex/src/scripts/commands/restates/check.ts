// RESTATES: RULE.DEVEX.WORKSPACE.118, and `docs/04-capabilities/01-devex/05-workspace/04-docs/04-discipline.md` § Restatement discipline, which makes
// it a MUST in both directions.
//
// Do the plugins still say what the book says? All four `spn:restates` kinds at once — `restates
// docs`, `restates files`, `restates commands` and `restates decisions` each read one kind alone, so
// a drift names its owed act; this reads every kind, which is what a release gate needs.
//
// `coherence.ts` cannot take this question. Its contract is *run in any repo*, and all of its
// questions compare documents inside ONE repo. NO REPO HOLDS BOTH TREES — there is no book in the
// marketplace and no plugins in the foundation. So this crosses the boundary, and it is the only
// action here that does.
//
// A PARTNER NEVER RUNS THIS, AND THAT IS CORRECT. They hold the plugins and not the book. What the
// Foundation publishes is the corrected restatement, never the checker. You run it here, before you
// publish — so with no book to compare against it prints one line and exits clean, the property
// `plugin partner check` tests.
//
//     spn-devex restates check [<book>]
//
// AN ACTION OF ITS GROUP. Its one path is the book's folder; given none, it reads `spn-foundation` in
// the workspace it runs in (RULE.DEVEX.WORKSPACE.229). It exits 1 where it reports a finding.

import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { UsageFault, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { isDir, isFile, read, workspaceRoot } from "../../lib/payload.ts";
import { capabilitiesDir, decisionsRegister, docsOf } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { type Block, check, declaresASource, isEmptyStamp, headerSources, nameIndex, namedSources, parenFindings, parse, resolveSource, ruleMarks, doubledRules, undeclared,
  writeRulesIndex } from "../../lib/restates.ts";

/** The build writes the rules index through this bundle, as it writes `refs/commands.md` through `cli.mjs`. */
export { writeRulesIndex };
/** And the file-kind index, from the book's file-kinds chapter, beside the rules index. */
export { writeFileKindsIndex } from "../../lib/file-kinds.ts";

const SKIP = new Set(["node_modules", ".git", "dist", "build", ".nx", "coverage", "__pycache__"]);

/**
 * The real folder holding every plugin's files, under one candidate repository root — `packages/`,
 * each entry a `plugin-<name>/` folder.
 *
 * Returns null where the candidate holds none — the test this function's callers use to decide
 * whether they have found the marketplace or have to look further.
 */
function pluginsFolder(candidate: string): string | null {
  const packages = join(candidate, "packages");
  return isDir(packages) && readdirSync(packages).some((e) => e.startsWith("plugin-") && isDir(join(packages, e)))
    ? packages : null;
}

/**
 * Where the marketplace repository actually is, whether `root` is that repository itself or the
 * WORKSPACE it sits in — the same two shapes `pluginDocuments` below already has to answer for.
 *
 * A CALLER THAT KEEPS RE-GUESSING GETS A DIFFERENT ANSWER FROM A DIFFERENT DIRECTORY. `strayStamps`
 * used to build its own "is this inside the plugins" prefix from `root` directly, which is the
 * marketplace only when the tool happens to be run from inside it — run from the workspace instead,
 * `root` names the workspace, no file could ever start with that prefix, and every real plugin
 * document was misread as sitting outside one. Resolving it once, the same way document discovery
 * already does, is what makes the two directories agree.
 */
export function marketplaceOf(root: string): string | null {
  if (pluginsFolder(root)) return root;
  let siblings: string[];
  try { siblings = readdirSync(root).sort(); } catch { return null; }
  for (const entry of siblings) {
    if (SKIP.has(entry)) continue;
    const sibling = join(root, entry);
    try { if (!statSync(sibling).isDirectory()) continue; } catch { continue; }
    if (pluginsFolder(sibling)) return sibling;
  }
  return null;
}

/**
 * What is wrong with a stamp's `program`: the version it names is not the version of the plugin's own command line it was written from.
 * Only a plugin's own program is read here (`spn-devex` for the `spn-devex` plugin); a name no plugin here answers to is reported.
 */
export function programFindings(shown: string, path: string, block: Block): string[] {
  const program = block.program;
  if (!program) return [];
  const own = /(^|\/)packages\/(plugin-[^/]+)\/src\//.exec(path.split("\\").join("/"));
  if (!own) return [`${shown}: a program stamp sits outside a plugin's source`];
  const manifest = join(path.slice(0, path.indexOf(own[0]) + own[0].length), ".claude-plugin", "plugin.json");
  let name = "", version = "";
  try { const one = JSON.parse(readFileSync(manifest, "utf8")) as { name?: string; version?: string }; name = one.name ?? ""; version = one.version ?? ""; } catch { return [`${shown}: its plugin has no manifest to read the program's version from`]; }
  if (program.name !== name) return [`${shown}: the program stamp names \`${program.name}\`, and the plugin's own command line is \`${name}\``];
  return program.version === version ? [] : [`${shown}: written at ${name} ${program.version}, and the plugin is at ${version} — run the build, which writes the file`];
}

/** Every markdown file under the plugins, sorted, relative to where the tool was run. */
export function pluginDocuments(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch { return; }
    for (const entry of entries) {
      const full = join(dir, entry);
      let stat;
      try { stat = statSync(full); } catch { continue; }
      if (stat.isDirectory()) { if (!SKIP.has(entry)) walk(full); }
      else if (entry.endsWith(".md")) out.push(full);
    }
  };
  const here = pluginsFolder(root);
  if (here) walk(here);
  if (out.length) return out.sort();
  // A WORKSPACE IS NOT A REPOSITORY, AND THIS IS RUN FROM THE WORKSPACE. The plugins exist in the
  // marketplace checkout and nowhere else, so run from the folder the sibling checkouts sit in —
  // which is where every other tool here is run from — this found nothing, printed "no plugins
  // here" and RETURNED 0. A record then carried `restate-drift 0` that had compared nothing at all.
  // So a root holding no plugins of its own looks one level down for the sibling that has some.
  let siblings: string[];
  try { siblings = readdirSync(root).sort(); } catch { return []; }
  for (const entry of siblings) {
    if (SKIP.has(entry)) continue;
    const sibling = join(root, entry);
    try { if (!statSync(sibling).isDirectory()) continue; } catch { continue; }
    const found = pluginsFolder(sibling);
    if (found) walk(found);
    if (out.length) return out.sort();
  }
  return out.sort();
}

/** Every source file under the plugins whose comments could carry a `RESTATES:` header. */
function pluginSources(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch { return; }
    for (const entry of entries) {
      const full = join(dir, entry);
      let stat;
      try { stat = statSync(full); } catch { continue; }
      if (stat.isDirectory()) { if (!SKIP.has(entry)) walk(full); }
      else if (/\.(ts|mjs|py)$/.test(entry)) out.push(full);
    }
  };
  const here = pluginsFolder(root);
  if (here) walk(here);
  if (out.length) return out.sort();
  // The same blindness as `pluginDocuments` above, and the same fix. Run from the workspace this
  // found no sources and the summary read `0 broken header(s)` having opened none of them.
  let siblings: string[];
  try { siblings = readdirSync(root).sort(); } catch { return []; }
  for (const entry of siblings) {
    if (SKIP.has(entry)) continue;
    const sibling = join(root, entry);
    try { if (!statSync(sibling).isDirectory()) continue; } catch { continue; }
    const found = pluginsFolder(sibling);
    if (found) walk(found);
    if (out.length) return out.sort();
  }
  return out.sort();
}

/**
 * Headers whose named source resolves nowhere on disk.
 *
 * A HEADER IS A CLAIM ABOUT ANOTHER FILE, and a claim naming a path that does not exist is worse
 * than no claim: a reader follows it, finds nothing, and cannot tell a moved chapter from a typo.
 */
function headerFindings(root: string, book: string): string[] {
  const out: string[] = [];
  // ONE INDEX FOR THE WHOLE WORKSPACE, built once and only because a bare name needs it. The CLI
  // that owns a rule is a different repository from the plugins restating it, so `contract-purity.ts`
  // is a true claim about a file two repositories away.
  const workspace = dirname(root);
  let index: Map<string, string[]> | null = null;
  const byName = (name: string): string[] => {
    index ??= nameIndex(workspace, SKIP);
    return index.get(name) ?? [];
  };
  const marketRoot = marketplaceOf(root) ?? root;
  const foundPlugins = pluginsFolder(marketRoot);
  for (const path of pluginSources(root)) {
    // A SOURCE FILE IS FOUND UNDER `packages/plugin-<name>/`, where a plugin's files live.
    const plugin = /(.*\/packages\/plugin-[^/]+)\//.exec(path)?.[1] ?? root;
    let carried = "";
    for (const header of headerSources(readFileSync(path, "utf8"))) {
      for (const token of header.cited) {
        const where = resolveSource(token, [
          carried, book, docsOf(book), capabilitiesDir(docsOf(book)),
          // `dirname(plugin)` is the plugins root the file was actually found under, and it is
          // what makes the answer the same from the workspace as from the marketplace.
          root, foundPlugins ?? marketRoot, dirname(plugin), plugin, dirname(path),
        ]);
        if (where !== null) { carried = dirname(where); continue; }
        const at = token.includes("/") ? [] : byName(token);
        if (at.length) continue;
        // A PATH THAT IS WRONG IS TOLD WHERE THE FILE WENT, because the fix is the rename and a
        // finding that names it costs the reader nothing to act on.
        const moved = token.includes("/") ? byName(token.split("/").pop() as string) : [];
        const hint = moved.length === 1 ? ` — that name is at \`${relative(workspace, moved[0])}\`` : "";
        out.push(`${relative(root, path)}:${header.line}: names \`${token}\`, which resolves to no file${hint}`);
      }
    }
  }
  return out;
}

/**
 * The one book a restates command reads: the path it is given, else the `spn-foundation` of the nearest
 * folder up from where it runs that holds one with a decisions register, and null where none does.
 *
 * THE NEAREST BOOK UP IS THE ONE BESIDE THE CHECKOUT. A worktree set holds its own checkouts side by side,
 * `.worktrees/<set>/spn-foundation` beside `.worktrees/<set>/spn-claude-marketplace`, so a run from the set meets
 * the set's book before the workspace's main checkout, and a run from the workspace meets the main one. The book is
 * found by where the run stands, never by the order of a directory listing (RULE.DEVEX.WORKSPACE.229).
 */
export function findBook(argument: string | undefined, root: string): string | null {
  if (argument) {
    const given = resolve(argument);
    return isFile(decisionsRegister(docsOf(given))) ? given : null;
  }
  for (let folder = resolve(root); ; folder = dirname(folder)) {
    const book = join(folder, "spn-foundation");
    if (isFile(decisionsRegister(docsOf(book)))) return book;
    if (dirname(folder) === folder) return null;
  }
}

/** Why no book was found, naming the folder the walk started from. */
export function noBookReason(root: string): string {
  return `no folder at or above ${resolve(root)} holds an spn-foundation with a decisions register`;
}

/**
 * The first line of every restates command: which book it read, at which commit, and whether the path
 * was given or the workspace's own. The path is shown from the folder that owns `.spndevex`, so a
 * worktree set's foundation reads as `.worktrees/<set>/spn-foundation` and not as a bare name.
 */
export function bookLine(book: string, given: boolean, root: string): string {
  const workspace = workspaceRoot(root);
  let base = workspace;
  if (workspace !== null) {
    try { base = dirname(realpathSync(join(workspace, ".spndevex"))); } catch { base = workspace; }
  }
  let commit = "no commit";
  try { commit = execFileSync("git", ["-C", book, "rev-parse", "--short", "HEAD"], { encoding: "utf8", stdio: "pipe" }).trim() || commit; } catch { /* not a git checkout */ }
  const shown = base === null ? book : (relative(base, book) || ".");
  return `book  ${shown}  at ${commit}  (${given ? "given" : "this workspace's"})`;
}

/** A folder is a marketplace when it holds `.claude-plugin/marketplace.json`, whatever it is called. */
export function isMarketplace(dir: string): boolean {
  return isFile(join(dir, ".claude-plugin", "marketplace.json"));
}

/** The repository's own name — the last part of its `origin` remote, else its folder name. */
export function repoName(dir: string): string {
  try {
    const url = execFileSync("git", ["-C", dir, "config", "--get", "remote.origin.url"], { encoding: "utf8", stdio: "pipe" }).trim();
    const name = url.replace(/\/+$/, "").split(/[/:]/).pop()?.replace(/\.git$/, "");
    if (name) return name;
  } catch { /* no remote */ }
  return basename(resolve(dir));
}

/**
 * A `spn:plugin` head anywhere but a marketplace plugin, and any citation pointing at the
 * plugin's own repository (`RULE.DEVEX.AGENT.073`).
 *
 * `marketplaceRoot` IS THE MARKETPLACE REPOSITORY ITSELF, and every real plugin file sits under
 * `packages/plugin-<name>/` beneath it or beneath any other marketplace checkout in the workspace —
 * the prefixes `insideAPlugin` below tests against. Found
 * running this command for real, not by a case: a wrong prefix here read every real ref, skill and
 * agent brief in this very plugin as a stray stamp, over a hundred false findings from one run.
 */
function strayStamps(workspace: string, marketplaceRoot: string): string[] {
  const out: string[] = [];
  // EVERY MARKETPLACE CHECKOUT IN THE WORKSPACE IS A MARKETPLACE, whatever its folder is called and
  // however deep it sits (a hotfix pair holds its checkouts one folder down): a second checkout of
  // the same repository holds plugins too, and reading its stamps as misplaced made a clean tree
  // report findings from the checkout it was not run in.
  // Only a real `packages/plugin-<name>/` folder counts as "inside a plugin"; `packages/` itself,
  // and a non-plugin entry beside it such as `plugin-support-lib/`, are still walked.
  const insideAPlugin = (full: string): boolean => {
    const parts = full.split("/");
    for (let i = 1; i + 1 < parts.length; i += 1) {
      if (parts[i] !== "packages" || !parts[i + 1].startsWith("plugin-")) continue;
      const base = parts.slice(0, i).join("/");
      if (base === marketplaceRoot || isMarketplace(base)) return true;
    }
    return false;
  };
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      if (entry === "node_modules" || entry === ".git" || entry.startsWith(".")) continue;
      const full = join(dir, entry);
      // A SYMBOLIC LINK IS NEVER WALKED. Its target is real content sitting at its own real path,
      // walked from there; entering it a second time through a link would visit the same files
      // twice, once correctly and once under whatever name the link happens to carry.
      let stat;
      try { stat = lstatSync(full); } catch { continue; }
      if (stat.isSymbolicLink()) continue;
      if (isDir(full)) { if (!insideAPlugin(full)) walk(full); continue; }
      if (!/\.(md|html)$/.test(entry)) continue;
      let fence = false;
      let pre = false;
      let line = 0;
      for (const text of readFileSync(full, "utf8").split("\n")) {
        line += 1;
        if (text.trim().startsWith("```")) { fence = !fence; continue; }
        if (text.includes("<pre")) pre = true;
        if (text.includes("</pre>")) { pre = false; continue; }
        if (!fence && !pre && /^[ \t]*<!-- spn:plugin/.test(text))
          out.push(`${relative(workspace, full)}:${line}: a spn:plugin head outside the plugins — ` +
            `a restatement measures the distance between two repositories, and this one has none`);
        if (!fence && !pre && /^[ \t]*<!-- spn:restates/.test(text))
          out.push(`${relative(workspace, full)}:${line}: a spn:restates comment is refused — the stamp is the \`restates\` of the file's \`spn:plugin\` head`);
      }
    }
  };
  for (const repo of readdirSync(workspace)) {
    const full = join(workspace, repo);
    if (repo.startsWith(".") || !isDir(full)) continue;
    walk(full);
  }
  return out;
}

/**
 * A citation naming the repository the citing file already lives in.
 *
 * THE OWNER IS THE REPOSITORY, NOT THE PATH'S FIRST SEGMENT. A document's shown path is relative to
 * its own repository, so it begins `plugins/…` — while a citation begins with a repository name.
 */
function selfCitations(owner: string, shownPath: string, block: { docs?: { path?: string }[]; files?: { path?: string }[] }): string[] {
  const cited = [...(block.docs ?? []), ...(block.files ?? [])];
  return cited
    .map((c) => c.path ?? "")
    .filter((p) => p && p.split("/")[0] === owner)
    .map((p) => `${shownPath}: cites \`${p}\` in its own repository — a restatement cites another repository, never itself`);
}

export function main(argv: string[], root: string): number {
  const documents = pluginDocuments(root);
  const shown = (path: string) => relative(root, path);
  if (!documents.length) {
    console.log("no plugins here — nothing restates the book in this repo");
    return 0;
  }

  const given = argv.find((a) => !a.startsWith("-"));
  const book = findBook(given, root);
  if (book === null) {
    console.log(`${documents.length} plugin document(s) · no foundation book to compare against — quiet`);
    console.log(given ? `  ${resolve(given)} is not a book: it carries no decisions register.` : `  ${noBookReason(root)}.`);
    console.log("  A partner holds the plugins and not the book, so this check is a builder's gate.");
    console.log("  Pass the book's path to run it: restates check path/to/spn-foundation");
    return 0;
  }
  console.log(bookLine(book, Boolean(given), root));

  const findings: string[] = [];
  const omissions: string[] = [];
  const unstamped: string[] = [];
  const unclassified = new Set<string>();
  let stamped = 0;

  for (const path of documents) {
    const [block, broken] = parse(path);
    if (broken) { findings.push(`${shown(path)}: ${broken}`); continue; }
    if (block === null) {
      if (declaresASource(path)) unstamped.push(path);
      continue;
    }
    stamped += 1;
    if (isEmptyStamp(block)) { findings.push(`${shown(path)}: the stamp is empty — a plugin that names the book as its source of truth names what each file restates, and a file that restates nothing carries no \`spn:plugin\` head`); continue; }
    findings.push(...programFindings(shown(path), path, block));
    // A citation names its repository, so it resolves from the WORKSPACE — the folder the
    // sibling checkouts sit in, which is the book's parent (RULE.DEVEX.AGENT.072).
    findings.push(...check(shown(path), dirname(book), block));
    omissions.push(...undeclared(path, block)
      .map((name) => `${shown(path)}: restates \`${name}\` and does not declare it`));
    for (const name of namedSources(path)[2]) unclassified.add(name);
  }

  for (const finding of findings) console.log(`DRIFT       ${finding}`);
  if (omissions.length) {
    console.log();
    console.log(`UNDECLARED  ${omissions.length} source(s) a block leaves out. The file restates them`);
    console.log("            and nothing watches them, so a moved chapter reaches nobody:");
    for (const omission of omissions) console.log(`              ${omission}`);
  }
  if (unstamped.length) {
    console.log();
    console.log(`UNSTAMPED   ${unstamped.length} file(s) say what they restate in prose and carry no block.`);
    console.log("            The sentence is not machine-readable, so no run can name them when a chapter moves:");
    for (const path of unstamped.slice(0, 10)) console.log(`              ${shown(path)}`);
    if (unstamped.length > 10) console.log(`              … and ${unstamped.length - 10} more`);
  }
  if (unclassified.size) {
    console.log();
    console.log(`UNREAD      ${unclassified.size} name(s) in a declaration that no rule here can`);
    console.log("            resolve to a document, so nothing compares them. This check");
    console.log("            under-reports by exactly this much, and says so rather than hiding it:");
    console.log("              " + [...unclassified].sort().slice(0, 12).join(" · "));
  }

  // THE PARENTHESES, FIELD BY FIELD. A stamp says a cited section moved. This says a line restates a rule at a level,
  // or with a holder, that the book does not give it, which no hash of the book can see (RULE.DEVEX.AGENT.117).
  const stated = ruleMarks(dirname(book));
  const parens = documents.flatMap((path) => parenFindings(shown(path), read(path), stated));
  if (parens.length) {
    console.log();
    console.log(`LEVEL       ${parens.length} parenthes(es) restate a rule other than as the book states it, field by field:`);
    for (const finding of parens) console.log(`              ${finding}`);
  }

  // AN ID GIVEN TO TWO RULES. Reported and not yet counted: the book holds some today, and counting them would refuse every release until each is renumbered.
  const doubled = doubledRules(dirname(book));
  if (doubled.length) {
    console.log();
    console.log(`DOUBLED     ${doubled.length} second statement(s) give one rule id to another rule; only the first is read (SOFT):`);
    for (const finding of doubled) console.log(`              ${finding}`);
  }

  // THE CODE'S OWN HEADERS, which no run had ever read. Reported apart from a document's drift,
  // because a broken header is a claim pointing at nothing rather than a chapter that moved.
  const strays = strayStamps(dirname(book), marketplaceOf(root) ?? root);
  const owner = repoName(marketplaceOf(root) ?? root);
  const selves = documents.flatMap((path) => {
    const [block] = parse(path);
    return block ? selfCitations(owner, shown(path), block as never) : [];
  });
  if (strays.length || selves.length) {
    console.log();
    console.log(`PLACEMENT   ${strays.length + selves.length} stamp(s) break RULE.DEVEX.AGENT.073 — a stamp lives only in a`);
    console.log("            marketplace plugin, and cites only another repository:");
    for (const finding of [...strays, ...selves]) console.log(`              ${finding}`);
  }

  const headers = headerFindings(root, book);
  if (headers.length) {
    console.log();
    console.log(`HEADER      ${headers.length} \`// RESTATES:\` header(s) in code name a file that is not there.`);
    console.log("            A reader follows the claim, finds nothing, and cannot tell a moved");
    console.log("            chapter from a typo:");
    for (const finding of headers) console.log(`              ${finding}`);
  }

  console.log();
  console.log(`${documents.length} plugin document(s) · ${stamped} carrying a restates stamp · ` +
    `${findings.length} drift · ${parens.length} level · ${omissions.length} undeclared · ${unstamped.length} unstamped · ` +
    `${unclassified.size} unread name(s) · ${headers.length} broken header(s) · ` +
    `${strays.length + selves.length} misplaced (SOFT) — book at ${book}`);
  return findings.length + parens.length + omissions.length + headers.length + strays.length + selves.length;
}

export const describe = "all four restates kinds at once, plugins against the book — the release gate";
export const usage = "[<book>]";

export function run(args: string[]): number {
  const { paths } = readWords(args);
  if (paths.length > 1) throw new UsageFault("takes one book.");
  return main(paths, process.cwd()) > 0 ? 1 : 0;
}
