// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § How an entry reads
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex rules show --path <file>
//
// What applies to one file: its kind, where files of the kind live, how they are named, what their header and comments hold,
// the template, and each rule's sentence read from the rule index. It writes nothing. A path no kind names is told so in one line
// and exits 0, because nothing is wrong with a file the index does not cover. `--unknown` sweeps a repository, or every member of the
// workspace it is run in, for tracked files no kind names.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { FLAG, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { kindOf, loadKinds } from "../../lib/file-kinds.ts";
import { refFile } from "../../lib/work-map.ts";
import { mapOf, rootOf } from "../../lib/workspace-places.ts";

export const describe = "the file kind of a path: its place, name, header, template and rules, with each rule's sentence";
export const usage = "--path <file> | --unknown [<repository>]";

type RuleRow = { id: string; level: string; sentence: string | null; heading: string; chapter: string };

/** The rule index's rows by id; empty where the index cannot be read. */
function ruleIndex(): Map<string, RuleRow> {
  try { return new Map((JSON.parse(readFileSync(refFile("rules.json"), "utf8")) as { rules: RuleRow[] }).rules.map((row) => [row.id, row])); }
  catch { return new Map(); }
}

export function run(args: string[]): number {
  const words = readWords(args, { path: VALUE, unknown: FLAG });
  const kinds = loadKinds();
  if (words.given("unknown")) return unknown(words.paths[0] ?? process.cwd(), kinds);
  const path = words.value("path") ?? words.paths[0];
  if (!path) throw new UsageFault("needs --path <file> or --unknown.");
  const kind = kindOf(resolve(path), kinds);
  if (!kind) {
    console.log(kinds.length ? `no file kind names ${path}; nothing is stated for it` : "this plugin carries no file-kind index; nothing is stated for any path");
    return 0;
  }
  console.log(`${kind.title} (${kind.id})${kind.work ? `, work: ${kind.work}` : ""}`);
  console.log(`family:   ${kind.family}${kind.command ? ` (written by \`${kind.command}\`)` : ""}${kind.card === "needs a card" ? " — its card is still owed" : ""}`);
  console.log(`lives:    ${kind.lives}`);
  console.log(`name:     ${kind.name.text || kind.name.pattern}   [${kind.name.pattern}]`);
  console.log(`header:   ${kind.header}`);
  console.log(`template: ${kind.template || "none"}`);
  console.log(`checks:   ${kind.checks}`);
  const rules = ruleIndex();
  for (const id of kind.rules) {
    const row = rules.get(id);
    console.log(`  ${id}${row ? ` (${row.level})` : ""}: ${row ? row.sentence || row.heading : "not in this plugin's rule index"}`);
  }
  return 0;
}

/** The most groups and sample files a sweep lists for one repository, so a workspace answer stays readable. */
const GROUPS = 8;
const SAMPLES = 6;

/** The tracked files of a repository that no kind names. A repository that git cannot list has none and is said to be no repository. */
function looseFiles(repo: string, kinds: ReturnType<typeof loadKinds>): { tracked: number; loose: string[] } | null {
  let files: string[] = [];
  try { files = execFileSync("git", ["-C", repo, "ls-files"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean); }
  catch { return null; }
  return { tracked: files.length, loose: files.filter((file) => !kindOf(`/${file}`, kinds)) };
}

/** A file's group in a sweep: its first three folders and its extension, so a thousand loose files read as a handful of lines. */
const groupOf = (file: string): string => {
  const parts = file.split("/");
  const ext = /\.[A-Za-z0-9]+$/.exec(parts[parts.length - 1])?.[0] ?? "";
  return `${parts.slice(0, Math.min(3, parts.length - 1)).join("/") || "."}/*${ext}`;
};

/**
 * The sweep: every tracked file of a repository that no kind names, as a finding. It lists a repository's own files (`git ls-files`), so a
 * generated or ignored one is not a finding. Given a repository it lists the groups and some files; given a workspace (a folder that holds
 * repositories and is no repository itself) it sweeps each member the workspace map names and prints one block each. It writes nothing and
 * exits 1 where it finds any, which is a finding in the builders' workspace and nothing a partner hears at a write.
 */
function unknown(path: string, kinds: ReturnType<typeof loadKinds>): number {
  const repo = resolve(path);
  const members = existsSync(join(repo, ".git")) ? [repo] : (() => {
    const root = rootOf(repo);
    return root ? mapOf(root).repos.map((one) => join(root, one.repo)).filter((dir) => existsSync(join(dir, ".git"))) : [];
  })();
  if (!members.length) { console.log(`${path} is no git repository and holds none; nothing to sweep`); return 0; }
  let total = 0;
  for (const dir of members) {
    const found = looseFiles(dir, kinds);
    if (!found) { console.log(`${basename(dir)}: git cannot list it; skipped`); continue; }
    total += found.loose.length;
    console.log(`${basename(dir)}: ${found.tracked} tracked files, ${found.loose.length} that no kind names`);
    const groups = new Map<string, string[]>();
    for (const file of found.loose) groups.set(groupOf(file), [...(groups.get(groupOf(file)) ?? []), file]);
    for (const [group, list] of [...groups].sort((a, b) => b[1].length - a[1].length).slice(0, GROUPS))
      console.log(`  ${String(list.length).padStart(5)}  ${group}   e.g. ${list.slice(0, 1)[0]}`);
    if (groups.size > GROUPS) console.log(`        … and ${groups.size - GROUPS} more groups`);
    if (members.length === 1) for (const file of found.loose.slice(0, SAMPLES)) console.log(`  ${file}`);
  }
  console.log(`${total} files in ${members.length} ${members.length === 1 ? "repository" : "repositories"} that no kind names`);
  return total ? 1 : 0;
}
