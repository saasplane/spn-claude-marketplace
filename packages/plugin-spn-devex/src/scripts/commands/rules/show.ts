// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § How a row reads
//           docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds/README.md § A folder no row names
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex rules show --path <file> | --unknown [<repository>] | --map [--book <book>]
//
// What applies to one file: its kind, where files of the kind live, how they are named, its reader, where its facts are kept, what goes
// with it, its check groups and who owns it, what its header and comments hold, the template, and each rule's sentence read from the rule
// index. It writes nothing. A path no row names is told so in one line and exits 0, because nothing is wrong with a file the map does not
// hold. `--unknown` sweeps a repository, or every member of the workspace it is run in, and says for each how many files have a row of their
// own, a general row only and no row, and how many break their row's name pattern. `--map` prints the layout drawn from the rows.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { FLAG, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { chapterPages, kindOf, kindsIn, layoutTree, loadGroups, loadKinds, nameFault, neverReported, parseKinds, partnerRows, type FileKind } from "../../lib/file-kinds.ts";
import { refFile } from "../../lib/work-map.ts";
import { mapOf, rootOf } from "../../lib/workspace-places.ts";

export const describe = "the file kind of a path, the files no row names, and the layout map";
export const usage = "--path <file> | --unknown [<repository>] | --map [--book <book>]";

type RuleRow = { id: string; level: string; sentence: string | null; heading: string; chapter: string };

/** The rule index's rows by id; empty where the index cannot be read. */
function ruleIndex(): Map<string, RuleRow> {
  try { return new Map((JSON.parse(readFileSync(refFile("rules.json"), "utf8")) as { rules: RuleRow[] }).rules.map((row) => [row.id, row])); }
  catch { return new Map(); }
}

export function run(args: string[]): number {
  const words = readWords(args, { path: VALUE, unknown: FLAG, map: FLAG, book: VALUE });
  const root = rootOf(process.cwd());
  if (words.given("map")) {
    const book = words.value("book");
    console.log(layoutTree(book ? chapterPages(resolve(book)).flatMap(parseKinds) : loadKinds()));
    return 0;
  }
  const kinds = kindsIn(root) ?? loadKinds();
  for (const fault of partnerRows(root, loadKinds()).faults) console.log(fault);
  if (words.given("unknown")) return unknown(words.paths[0] ?? process.cwd(), kinds);
  const path = words.value("path") ?? words.paths[0];
  if (!path) throw new UsageFault("needs --path <file>, --unknown or --map.");
  const file = resolve(path);
  const kind = kindOf(file, kinds);
  if (!kind) {
    console.log(kinds.length ? `no file kind names ${path}; nothing is stated for it` : "this plugin carries no file-kind index; nothing is stated for any path");
    return 0;
  }
  console.log(`${kind.title} (${kind.id})${kind.work ? `, work: ${kind.work}` : ""}${kind.partner ? ", a row of your own" : ""}`);
  console.log(`family:   ${kind.family}${kind.command ? ` (written by \`${kind.command}\`)` : ""}${kind.card === "needs a card" ? " — its card is still owed" : ""}`);
  console.log(`lives:    ${kind.lives}`);
  console.log(`name:     ${kind.name.text || kind.name.pattern}${kind.name.pattern ? `   [${kind.name.pattern}]` : ""}`);
  const broken = nameFault(kind, file, textOf(file));
  if (broken) console.log(`          this name breaks it: ${broken}`);
  console.log(`header:   ${kind.header}`);
  console.log(`reader:   ${kind.reader || "not stated"}`);
  console.log(`facts:    ${kind.facts || "not stated"}`);
  console.log(`goes with: ${kind.goesWith || "nothing stated"}`);
  console.log(`owner:    ${kind.owner || "not stated"}`);
  if (kind.general) console.log("general:  this row carries the stack's general rules only");
  const groups = loadGroups();
  for (const id of kind.groups) console.log(`group:    ${id} — ${groups.find((one) => one.id === id)?.checks ?? ""}`);
  console.log(`template: ${kind.template || "none"}`);
  console.log(`checks:   ${kind.checks}`);
  const rules = ruleIndex();
  for (const id of kind.rules) {
    const row = rules.get(id);
    console.log(`  ${id}${row ? ` (${row.level})` : ""}: ${row ? row.sentence || row.heading : "not in this plugin's rule index"}`);
  }
  return 0;
}

/** The most of a file read to judge its name against its export. */
const READ_BYTES = 256 * 1024;
const textOf = (file: string): string | undefined => {
  try { return statSync(file).size <= READ_BYTES ? readFileSync(file, "utf8") : undefined; } catch { return undefined; }
};

/** The most groups and sample files a sweep lists for one repository, so a workspace answer stays readable. */
const GROUPS = 8;
const SAMPLES = 6;

/** A repository's tracked files sorted by how the map holds them; null where git cannot list it. */
export type Swept = { tracked: number; own: number; general: number; loose: string[]; misnamed: string[]; left: number };
export function sweep(repo: string, kinds: readonly FileKind[]): Swept | null {
  let files: string[] = [];
  try { files = execFileSync("git", ["-C", repo, "ls-files", "-z"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean); }
  catch { return null; }
  const out: Swept = { tracked: files.length, own: 0, general: 0, loose: [], misnamed: [], left: 0 };
  for (const file of files) {
    const kind = kindOf(`/${basename(repo)}/${file}`, kinds);
    // Written by a command, built, never touched or never reported: nobody writes it by hand, so it is in none of the numbers.
    if ((kind && kind.family !== "hand-written") || (!kind && neverReported(`/${basename(repo)}/${file}`))) { out.left += 1; continue; }
    if (!kind) { out.loose.push(file); continue; }
    out[kind.general ? "general" : "own"] += 1;
    if (nameFault(kind, file, kind.named ? textOf(join(repo, file)) : undefined)) out.misnamed.push(`${file} (${kind.id})`);
  }
  return out;
}

/** A file's group in a sweep: its first three folders and its extension, so a thousand loose files read as a handful of lines. */
const groupOf = (file: string): string => {
  const parts = file.split(" ")[0].split("/");
  const ext = /\.[A-Za-z0-9]+$/.exec(parts[parts.length - 1])?.[0] ?? "";
  return `${parts.slice(0, Math.min(3, parts.length - 1)).join("/") || "."}/*${ext}`;
};

/** Prints a list in groups, the largest first, with one example each. */
function listed(title: string, files: string[]): void {
  if (!files.length) return;
  console.log(`  ${title}:`);
  const groups = new Map<string, string[]>();
  for (const file of files) groups.set(groupOf(file), [...(groups.get(groupOf(file)) ?? []), file]);
  for (const [group, list] of [...groups].sort((a, b) => b[1].length - a[1].length).slice(0, GROUPS))
    console.log(`  ${String(list.length).padStart(5)}  ${group}   e.g. ${list[0]}`);
  if (groups.size > GROUPS) console.log(`        … and ${groups.size - GROUPS} more groups`);
}

/**
 * The sweep. It lists a repository's own files (`git ls-files`), so a generated or ignored one is not a finding. Given a repository it
 * prints its four numbers and the groups; given a workspace (a folder that holds repositories and is no repository itself) it prints one
 * block for each member the workspace map names. It writes nothing, renames nothing, and exits 1 where a file has no row.
 */
function unknown(path: string, kinds: readonly FileKind[]): number {
  const repo = resolve(path);
  const members = existsSync(join(repo, ".git")) ? [repo] : (() => {
    const root = rootOf(repo);
    return root ? mapOf(root).repos.map((one) => join(root, one.repo)).filter((dir) => existsSync(join(dir, ".git"))) : [];
  })();
  if (!members.length) { console.log(`${path} is no git repository and holds none; nothing to sweep`); return 0; }
  let total = 0;
  for (const dir of members) {
    const found = sweep(dir, kinds);
    if (!found) { console.log(`${basename(dir)}: git cannot list it; skipped`); continue; }
    total += found.loose.length;
    console.log(`${basename(dir)}: ${found.tracked} tracked · own row ${found.own} · general row ${found.general} · no row ${found.loose.length} · name breaks its row ${found.misnamed.length} · written by a command or never reported ${found.left}`);
    listed("no row names", found.loose);
    listed("the name breaks its row", found.misnamed);
    if (members.length === 1) for (const file of found.loose.slice(0, SAMPLES)) console.log(`  ${file}`);
  }
  console.log(`${total} files in ${members.length} ${members.length === 1 ? "repository" : "repositories"} that no kind names`);
  return total ? 1 : 0;
}
