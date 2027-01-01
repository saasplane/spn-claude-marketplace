#!/usr/bin/env node
// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/04-plugins/02-shape.md § The build
// a session commits. The chapter is the source of truth; a rule change is edited there first, then
// here, in the same change.
//
// The one command that bundles every entry of all four plugins — `N101` step 2.
//
//     node scripts/build-plugins.mjs            build once
//     node scripts/build-plugins.mjs --watch    rebuild on every source edit, and keep running
//
// FOR EACH PLUGIN: `src/scripts/cli.ts` → `src/dist/cli.mjs` (skipped where a plugin ships no
// `cli.ts` — spn-infra has none today), `src/scripts/checker.ts` → `src/dist/checker.mjs` where a plugin ships one, and every `src/scripts/events/*.ts` → `src/dist/events/*.mjs`
// — the files `hooks.json` names directly, which a hook reaches without going through the command
// dispatcher at all. Bundled with esbuild: `bundle: true`, `platform: 'node'`, `format: 'esm'`,
// `target: 'node22'`. A relative import of `plugin-support-lib` is a real file on disk, so esbuild
// follows it and inlines it the same way it inlines any other local module — the installed plugin's
// `src/dist/` therefore needs nothing outside its own `src/`.
//
// EACH BUNDLE'S BANNER CARRIES A HASH OF THE PLUGIN'S SOURCES (`scripts/lib/source-hash.mjs`) — its
// whole `src/scripts/` tree, plus whichever `plugin-support-lib/src/lib/*.ts` files that source
// actually imports. One hash per plugin, the same value in every bundle that plugin ships, because a
// source edit anywhere under a plugin's own `scripts/` is what the staleness case
// (`plugin-support-lib/tests/helpers/staleness.mjs`) must catch, not only an edit to the one file a
// particular bundle happened to import.
//
// DETERMINISTIC ON PURPOSE. No timestamp anywhere in a bundle's bytes — the banner carries a content
// hash and nothing else — so two builds of the same sources are byte-identical, which is the gate
// this arc names: `node scripts/build-plugins.mjs` run twice must not move a single byte.
//
// EVERY COMMAND SHIPS BUNDLED, ONE FILE PER COMMAND. A one-word command, a file directly under `commands/` (`check.ts`), → `dist/commands/check.mjs`, and `commands/<group>/<file>.ts` →
// `dist/commands/<group>/<file>.mjs`, and the bundled `cli.mjs` dispatches there. A command file
// imports `plugin-support-lib` by a path that exists only in this repository — five folders up — so
// the unbundled source reached the installed plugin with its imports pointing outside it, and every
// command failed with ERR_MODULE_NOT_FOUND in a fresh window (008 N119). One bundle per command
// keeps `cli.mjs` the size of the dispatcher, so a run pays for the one command it calls.
//
// IT RUNS ON THE ESBUILD THE LOCKFILE PINS, OR NOT AT ALL. Two checkouts holding two esbuild versions build
// two sets of bundles from the same sources, and a byte-for-byte comparison cannot say why. So the build
// reads the version `pnpm-lock.yaml` pins and stops, naming the install, when the one it imports differs.
//
// THE FILE-KIND INDEX (`refs/file-kinds.json`) IS WRITTEN BESIDE THE RULES INDEX, from the book's file-kinds chapter.
// THE RULES INDEX AND THE SKILL BLOCKS ARE WRITTEN HERE TOO. Once spn-devex is bundled, its restates bundle
// writes `refs/rules.json` and each skill step's rules block from the book beside this checkout, the way
// `refs/commands.md` is written from `cli.mjs`. With no book there, both stay as committed.
//
// SPNUTILS'S COMMANDS ARE SNAPSHOT HERE TOO: with `spnutils` on the PATH, `spnutils help --json` is read and `{cli, commands:[{command,
// signature}]}` is written to spn-devex's `refs/spnutils-commands.json`, which the shown-command check reads beside the plugin tables. With
// no `spnutils` on the PATH, or no output that reads, the committed file stays.
//
// THE TEMPLATES ARE COPIED HERE TOO (RULE.DEVEX.WORKSPACE.490): every file of the book's `04-docs/templates/` folder is copied, under a `spn:plugin` TEMPLATE head, into
// spn-devex's `refs/devex/workspace/docs/templates/`, subfolders kept, from the same book. A template is changed in the book and nowhere
// else; a file only the plugin holds is reported and never deleted, and with no book beside the checkout the plugin's copy stays as committed.
//
// THE RUNBOOKS ARE COPIED HERE TOO (07-operate.md § Runbooks): each `runbooks/*.md` page of the book goes, byte for byte, into the plugin its head's
// `owner` names, under `refs/runbooks/` (`scripts/lib/runbooks.mjs`). A trigger two runbooks claim stops the build, naming both.

import * as esbuild from "esbuild";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bannerFor, pluginSourceHash } from "./lib/source-hash.mjs";
import { copyRunbooks } from "./lib/runbooks.mjs";
import { pluginCopyOf } from "../packages/plugin-support-lib/src/lib/plugin-copy.ts";
import { seenHash } from "../packages/plugin-support-lib/src/lib/seen.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(HERE);

/** The esbuild version the lockfile pins for the root package, or null where the lockfile names none. */
function pinnedEsbuild() {
  const lock = readFileSync(join(ROOT, "pnpm-lock.yaml"), "utf8");
  const found = /\n      esbuild:\n        specifier: [^\n]+\n        version: ([^\s(]+)/.exec(lock);
  return found ? found[1] : null;
}
const PINNED = pinnedEsbuild();
if (PINNED !== esbuild.version) {
  console.error(`esbuild ${esbuild.version} is installed and the lockfile pins ${PINNED ?? "none"}: ` +
    `run \`pnpm install --frozen-lockfile\` in ${ROOT}, then build again`);
  process.exit(2);
}
const PACKAGES = join(ROOT, "packages");
const SUPPORT_LIB_DIR = join(PACKAGES, "plugin-support-lib");
const ALL_PLUGINS = ["plugin-spn-devex", "plugin-spn-product", "plugin-spn-surface", "plugin-spn-apps", "plugin-spn-infra"];
// Naming plugins on the command line builds only those, so a change to one plugin rebuilds (and
// cleans) that plugin's `dist/` alone, never a neighbour's that another run may be reading.
const named = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const unknown = named.filter((name) => !ALL_PLUGINS.includes(name));
if (unknown.length > 0) {
  console.error(`unknown plugin(s): ${unknown.join(", ")} — expected one of ${ALL_PLUGINS.join(", ")}`);
  process.exit(2);
}
const PLUGINS = named.length > 0 ? named : ALL_PLUGINS;

function isFile(path) { try { return statSync(path).isFile(); } catch { return false; } }
function isDir(path) { try { return statSync(path).isDirectory(); } catch { return false; } }

/** `{ outName: absoluteSourcePath }` — `cli` and `checker` (where the plugin ships one), every one-word `commands/<file>`, every `commands/<group>/<file>`, and every `events/<name>`. */
function entriesOf(pluginDir) {
  const scripts = join(pluginDir, "src", "scripts");
  const entries = {};
  const cli = join(scripts, "cli.ts");
  if (isFile(cli)) entries.cli = cli;
  // THE CHECKER is the door the verify step of spn-devex opens in a neighbour plugin: `scripts/checker.ts` ships as `dist/checker.mjs`.
  const checker = join(scripts, "checker.ts");
  if (isFile(checker)) entries.checker = checker;
  const commandsDir = join(scripts, "commands");
  if (isDir(commandsDir)) {
    // A ONE-WORD COMMAND is a file directly under `commands/` (`spn-devex check`): it ships as `dist/commands/<name>.mjs` beside the groups' folders.
    for (const file of readdirSync(commandsDir).sort()) {
      if (file.endsWith(".ts") && !file.startsWith("_") && isFile(join(commandsDir, file))) entries[`commands/${file.slice(0, -3)}`] = join(commandsDir, file);
    }
    for (const group of readdirSync(commandsDir).sort()) {
      if (group.startsWith("_") || !isDir(join(commandsDir, group))) continue;
      for (const file of readdirSync(join(commandsDir, group)).sort()) {
        if (!file.endsWith(".ts") || file.startsWith("_")) continue;
        entries[`commands/${group}/${file.slice(0, -3)}`] = join(commandsDir, group, file);
      }
    }
  }
  const eventsDir = join(scripts, "events");
  if (isDir(eventsDir)) {
    for (const file of readdirSync(eventsDir).sort()) {
      if (!file.endsWith(".ts")) continue;
      entries[`events/${file.slice(0, -3)}`] = join(eventsDir, file);
    }
  }
  return entries;
}

/** One plugin's esbuild options — shared by a one-shot build and a watch context. */
function buildOptionsFor(pluginName) {
  const pluginDir = join(PACKAGES, pluginName);
  const entryPoints = entriesOf(pluginDir);
  if (Object.keys(entryPoints).length === 0) return null;
  const sourceHash = pluginSourceHash(pluginDir, SUPPORT_LIB_DIR);
  return {
    pluginName,
    outdir: join(pluginDir, "src", "dist"),
    sourceHash,
    options: {
      entryPoints,
      outdir: join(pluginDir, "src", "dist"),
      outExtension: { ".js": ".mjs" },
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node22",
      logLevel: "silent",
      legalComments: "none",
      banner: { js: bannerFor(sourceHash) },
    },
  };
}

/**
 * `src/refs/commands.md`: the ref of the plugin's own commands, written from the bundled `cli.mjs` (its
 * `commandsRef()`, built from the same `commands/` tree as `help`). Importing the bundle does not run the CLI —
 * its entry fires only where the process was started as `cli.mjs`. Left as it is when the text is unchanged.
 */
async function writeCommandsRef(pluginName, outdir) {
  const bundle = join(outdir, "cli.mjs");
  if (!isFile(bundle)) return null;
  const { commandsRef } = await import(pathToFileURL(bundle).href);
  // The file is written from the plugin's own command line, so its head says which program at which version: a `program` stamp.
  const manifest = JSON.parse(readFileSync(join(PACKAGES, pluginName, "src", ".claude-plugin", "plugin.json"), "utf8"));
  const head = `<!-- spn:plugin\n${JSON.stringify({ type: "REFERENCE", restates: { docs: [], decisions: [], files: null, program: { name: manifest.name, version: manifest.version } } }, null, 2)}\n-->\n\n`;
  const text = head + (await commandsRef()).replace(/\n+$/, "") + "\n";
  const target = join(PACKAGES, pluginName, "src", "refs", "commands.md");
  mkdirSync(dirname(target), { recursive: true });
  const same = isFile(target) && readFileSync(target, "utf8") === text;
  if (!same) writeFileSync(target, text);
  return Buffer.byteLength(text);
}

/**
 * `spn-devex/src/refs/rules.json` and each skill step's rules block, written by the restates bundle from the book
 * the restates commands read from here. A rule whose parenthesis does not read is left out and counted, and
 * `release-plugins.mjs` refuses a book that has one.
 */
async function writeRules() {
  const bundle = join(PACKAGES, "plugin-spn-devex", "src", "dist", "commands", "restates", "check.mjs");
  if (!isFile(bundle)) return null;
  const { findBook, writeRulesIndex, writeFileKindsIndex } = await import(pathToFileURL(bundle).href);
  // SPN_BOOK names a book that is not the sibling `spn-foundation`, as a worktree set holds it beside its checkouts.
  const book = findBook(process.env.SPN_BOOK || undefined, ROOT);
  if (book === null) return { book: null };
  const result = writeRulesIndex(book, ROOT);
  // A book that gives no rules is the wrong book, never an empty rule set: what it wrote is put back from git and the
  // build stops, so a plugin never ships with an empty rules index (12-26: a book worktree read 0 rules and emptied it).
  if (result.rules === 0) {
    if (result.written.length) execFileSync("git", ["checkout", "--", ...result.written], { cwd: ROOT, stdio: "ignore" });
    throw new Error(`the book at ${book} gives 0 rules: build from the merged book beside this checkout, or point SPN_BOOK at one that reads`);
  }
  // THE FILE-KIND INDEX is written beside it, from the book's file-kinds chapter. A kind that names a work row the map does not hold stops the build.
  const kinds = writeFileKindsIndex(book, ROOT, result.commit);
  if (kinds.faults.length) throw new Error(`the file-kind index has faults:\n  ${kinds.faults.join("\n  ")}`);
  return { book, ...result, written: [...result.written, ...kinds.written], kinds: kinds.kinds };
}

/**
 * `spn-devex/src/refs/spnutils-commands.json`: the commands `spnutils help --json` lists, only each one's command and signature. Null where
 * `spnutils` is not on the PATH or its output does not read, and the committed file stays; false where the text is unchanged.
 */
function writeSpnutilsCommands() {
  let help;
  try { help = JSON.parse(execFileSync("spnutils", ["help", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 })); }
  catch { return null; }
  if (!help || typeof help.cli !== "string" || !Array.isArray(help.commands)) return null;
  const commands = help.commands.filter((one) => typeof one?.command === "string" && typeof one?.signature === "string")
    .map(({ command, signature }) => ({ command, signature }));
  if (!commands.length) return null;
  const text = JSON.stringify({ cli: help.cli, commands }, null, 2) + "\n";
  const target = join(PACKAGES, "plugin-spn-devex", "src", "refs", "spnutils-commands.json");
  mkdirSync(dirname(target), { recursive: true });
  const same = isFile(target) && readFileSync(target, "utf8") === text;
  if (!same) writeFileSync(target, text);
  return { commands: commands.length, changed: !same };
}

/** The book's templates folder, from the book's root. */
const BOOK_TEMPLATES = join("docs", "04-capabilities", "01-devex", "05-workspace", "04-docs", "templates");
/** Where spn-devex carries its copy. */
const PLUGIN_TEMPLATES = join(PACKAGES, "plugin-spn-devex", "src", "refs", "devex", "workspace", "docs", "templates");
/** The book's own index of its templates. It stays in the book, as `restates files` holds it (`bookOwn`), and the plugin keeps its own `README.md`. */
const BOOK_TEMPLATES_INDEX = "index.md";

/** Every file under a folder, as paths relative to it, sorted; nothing where the folder is absent. */
function filesUnder(folder) {
  const out = [];
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir).sort()) {
      if (name.startsWith(".")) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path); else out.push(relative(folder, path));
    }
  };
  walk(folder);
  return out;
}

/**
 * The book's templates copied into the plugin's folder, byte for byte, subfolders kept. Returns the files written and the files only the
 * plugin holds (reported, never deleted), or null where there is no book beside the checkout.
 */
function copyTemplates(book) {
  if (book === null) return null;
  const from = join(book, BOOK_TEMPLATES);
  const written = [];
  const copied = filesUnder(from).filter((file) => file !== BOOK_TEMPLATES_INDEX);
  for (const file of copied) {
    // A page template goes under its own `spn:plugin` TEMPLATE head, which holds the `files` stamp naming the book page and its hash.
    const original = readFileSync(join(from, file), "utf8");
    const source = Buffer.from((file.endsWith(".md") ? pluginCopyOf(original, `spn-foundation/${BOOK_TEMPLATES.split("\\").join("/")}/${file}`, seenHash(original), true) : null) ?? original);
    const target = join(PLUGIN_TEMPLATES, file);
    if (isFile(target) && readFileSync(target).equals(source)) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, source);
    written.push(join("packages", "plugin-spn-devex", "src", "refs", "devex", "workspace", "docs", "templates", file));
  }
  const held = new Set(copied);
  return { written, pluginOnly: filesUnder(PLUGIN_TEMPLATES).filter((file) => !held.has(file)) };
}

/**
 * The book's surface specs, and where spn-surface carries their exact copies (RULE.SUPPORT.SURFACE.601): the catalogue's folder, base's,
 * and the page templates (RULE.SUPPORT.SURFACE.719), which `spnutils apps surface review` reads where no checkout of the book stands.
 */
const BOOK_SPECS = join("docs", "specs", "surface");
const PLUGIN_SPECS = join(PACKAGES, "plugin-spn-surface", "src", "refs", "specs", "surface");
const SPEC_FOLDERS = ["catalogue", join("languages", "base"), "templates"];

/**
 * Each spec file against the contract's state for it, with the validators of @saasplane/support-contract-ts this build bundles,
 * so a spec the contract refuses fails the build and never reaches a plugin. Returns the problems, or null where the
 * contract is not installed beside the plugins (its pin is a step after each Support release).
 */
async function specProblems(folder, files) {
  let contract, support;
  try { contract = await import("@saasplane/support-contract-ts"); support = await import("@saasplane/support-ts"); } catch { return null; }
  const schemaOf = (file) => {
    const name = file.split("/").pop();
    if (file.startsWith("catalogue/")) return name === "spcatalogue.json" ? contract.SPSurfaceCatalogueSchema : contract.SPSurfaceCatalogueCategoryFileSchema;
    // A contract released before the templates has no schema for them: the file is copied, and read against the contract next release.
    if (file.startsWith("templates/")) return contract.SPSurfacePageTemplateSchema ?? null;
    if (name === "spdl.json") return contract.SPSurfaceLanguageSchema;
    if (name === "types.json") return contract.SPSurfaceDataTypesSchema;
    if (name === "samples.json") return contract.SPSurfaceSamplesSchema;
    if (name === "sources.json") return contract.SPSurfaceDataSourcesSchema;
    if (name === "index.json") return contract.SPSurfaceDataIndexSchema;
    return contract.SPSurfaceDataFileSchema;
  };
  const problems = [];
  for (const file of files.filter((one) => one.endsWith(".json"))) {
    const schema = schemaOf(file);
    if (schema === null) continue;
    const parsed = support.prepareZodDocument(JSON.parse(readFileSync(join(folder, file), "utf8")), schema);
    if (!parsed.success) problems.push(`${file}: ${parsed.error.issues.slice(0, 3).map((issue) => `${issue.path.join(".")} ${issue.message}`).join("; ")}`);
  }
  return problems;
}

/**
 * THE SPECS ARE COPIED HERE, byte for byte and subfolders kept, from the same book as the rules and the templates, once
 * each reads against the contract, so `spn-surface catalogue show` and `language resolve base` read the release's own
 * specs and nothing else. Returns the files written, or null where there is no book beside the checkout.
 */
async function copySpecs(book) {
  if (book === null || !existsSync(join(book, BOOK_SPECS, "catalogue"))) return null;
  const files = SPEC_FOLDERS.flatMap((folder) => (existsSync(join(book, BOOK_SPECS, folder)) ? filesUnder(join(book, BOOK_SPECS, folder)).map((file) => join(folder, file)) : []));
  const problems = await specProblems(join(book, BOOK_SPECS), files);
  if (problems === null) console.log("  note  the specs were copied unchecked: @saasplane/support-contract-ts is not installed beside the plugins");
  else if (problems.length) throw new Error(`the book's surface specs do not read against the contract:\n  ${problems.join("\n  ")}`);
  const written = [];
  for (const file of files) {
    // A Markdown page of a spec folder (a licence note) is the book's text without the book's `spn:doc` head: a doc head belongs to a repository's `docs/`, never to a plugin's file.
    const read = readFileSync(join(book, BOOK_SPECS, file));
    const source = file.endsWith(".md") ? Buffer.from(read.toString("utf8").replace(/^<!--\s*spn:doc[\s\S]*?-->\n\n?/, "")) : read;
    const target = join(PLUGIN_SPECS, file);
    if (isFile(target) && readFileSync(target).equals(source)) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, source);
    written.push(file);
  }
  return written;
}

/** The languages spn-surface can reach before any repository installs them, and the list the build writes of them (rule 640). */
const LANGUAGES_SOURCE = join("scripts", "surface-languages.json");
const LANGUAGES_LIST = join(PACKAGES, "plugin-spn-surface", "src", "languages.json");

/**
 * THE LANGUAGE LIST IS WRITTEN HERE, never by hand: base, which the plugin carries at refs/specs/surface/languages/base, and each
 * language a published package ships, as scripts/surface-languages.json names it ({ name, package, version }, the package an
 * `@scope/name` that `language resolve` fetches once at that version). It reads against the contract where it is installed.
 */
async function writeLanguages() {
  if (!existsSync(dirname(LANGUAGES_LIST))) return false;
  const listed = existsSync(LANGUAGES_SOURCE) ? JSON.parse(readFileSync(LANGUAGES_SOURCE, "utf8")).languages ?? [] : [];
  const list = { languages: [{ name: "base", package: "refs/specs/surface/languages/base", version: null }, ...listed] };
  const names = list.languages.map((one) => one.name);
  if (new Set(names).size !== names.length) throw new Error(`${LANGUAGES_SOURCE} names a language twice: ${names.join(", ")}`);
  try {
    const contract = await import("@saasplane/support-contract-ts");
    const support = await import("@saasplane/support-ts");
    const parsed = support.prepareZodDocument(list, contract.SPSurfaceLanguageListSchema);
    if (!parsed.success) throw new Error(`the language list does not read against the contract: ${parsed.error.issues.slice(0, 3).map((issue) => `${issue.path.join(".")} ${issue.message}`).join("; ")}`);
  } catch (error) {
    if (String(error).includes("does not read")) throw error;
  }
  const text = `${JSON.stringify(list, null, 2)}\n`;
  if (isFile(LANGUAGES_LIST) && readFileSync(LANGUAGES_LIST, "utf8") === text) return false;
  writeFileSync(LANGUAGES_LIST, text);
  return true;
}

/** `dist/` rebuilt from nothing every time, so a renamed or removed source leaves no orphan bundle. */
function cleanDist(outdir) {
  if (existsSync(outdir)) rmSync(outdir, { recursive: true, force: true });
  mkdirSync(outdir, { recursive: true });
}

async function buildOnce() {
  let builtAny = false;
  for (const pluginName of PLUGINS) {
    const plan = buildOptionsFor(pluginName);
    if (!plan) {
      console.log(`  skip  ${pluginName} — no cli.ts and no events/, nothing to bundle`);
      continue;
    }
    cleanDist(plan.outdir);
    const result = await esbuild.build({ ...plan.options, metafile: true });
    builtAny = true;
    // `metafile.outputs` keys are relative to esbuild's own working directory (this process's cwd),
    // never to `ROOT` — printed as-is rather than sliced against an assumption that does not hold
    // when the build is invoked from somewhere other than the checkout root.
    const built = Object.keys(result.metafile.outputs)
      .filter((f) => f.endsWith(".mjs")).sort();
    console.log(`  ok    ${pluginName}  (${built.length} bundle(s), source hash ${plan.sourceHash.slice(0, 12)})`);
    for (const file of built) console.log(`          ${file}`);
    const refBytes = await writeCommandsRef(pluginName, plan.outdir);
    if (refBytes !== null) console.log(`          src/refs/commands.md (${refBytes} bytes)`);
  }
  const rules = await writeRules();
  if (rules?.book === null) console.log("  keep  refs/rules.json and the skill blocks — no spn-foundation beside this checkout");
  else if (rules) {
    console.log(`  ok    rules index  (${rules.rules} rules, book at ${rules.commit}${rules.faults.length ? `, ${rules.faults.length} that do not read` : ""})`);
    for (const file of rules.written) console.log(`          ${file}`);
  }
  const utils = writeSpnutilsCommands();
  if (utils === null) console.log("  keep  refs/spnutils-commands.json — no spnutils on the PATH");
  else console.log(`  ok    spnutils commands  (${utils.commands} commands${utils.changed ? ", written" : ", unchanged"})`);
  const copied = copyTemplates(rules?.book ?? null);
  if (copied === null) console.log("  keep  refs/devex/workspace/docs/templates — no spn-foundation beside this checkout");
  else {
    console.log(`  ok    templates  (${copied.written.length} copied from the book)`);
    for (const file of copied.written) console.log(`          ${file}`);
    for (const file of copied.pluginOnly) console.log(`  note  ${file} is only in the plugin's templates, so it is kept`);
  }
  const runbooks = copyRunbooks(rules?.book ?? null, PACKAGES);
  if (runbooks === null) console.log("  keep  refs/runbooks — no book runbooks beside this checkout");
  else {
    console.log(`  ok    runbooks  (${runbooks.written.length} copied from the book)`);
    for (const file of runbooks.written) console.log(`          ${file}`);
    for (const file of runbooks.pluginOnly) console.log(`  note  ${file} is only in the plugin's runbooks, so it is kept`);
  }
  const specs = await copySpecs(rules?.book ?? null);
  if (specs === null) console.log("  keep  plugin-spn-surface refs/specs/surface — no book specs beside this checkout");
  else console.log(`  ok    surface specs  (${specs.length} file(s) copied from the book)`);
  if (existsSync(dirname(LANGUAGES_LIST))) console.log(`  ${(await writeLanguages()) ? "ok  " : "keep"}  plugin-spn-surface languages.json`);
  return builtAny;
}

async function watch() {
  const contexts = [];
  for (const pluginName of PLUGINS) {
    const plan = buildOptionsFor(pluginName);
    if (!plan) continue;
    cleanDist(plan.outdir);
    const ctx = await esbuild.context(plan.options);
    await ctx.watch();
    contexts.push(ctx);
    console.log(`  watching  ${pluginName}`);
  }
  console.log("\nbuild:plugins:watch running — Ctrl-C to stop");
  const stop = async () => { await Promise.all(contexts.map((c) => c.dispose())); process.exit(0); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
  // Keep the process alive; esbuild's watcher runs on its own timers.
  await new Promise(() => {});
}

const isWatch = process.argv.includes("--watch");
if (isWatch) {
  await watch();
} else {
  const builtAny = await buildOnce();
  process.exit(builtAny ? 0 : 1);
}
