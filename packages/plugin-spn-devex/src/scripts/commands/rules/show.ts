// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/03-file-kinds.md § How an entry reads
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
//   spn-devex rules show --path <file>
//
// What applies to one file: its kind, where files of the kind live, how they are named, what their header and comments hold,
// the template, and each rule's sentence read from the rule index. It writes nothing. A path no kind names is told so in one line
// and exits 0, because nothing is wrong with a file the index does not cover.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FLAG, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { kindOf, loadKinds } from "../../lib/file-kinds.ts";
import { refFile } from "../../lib/work-map.ts";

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

/**
 * The sweep: every tracked file of a repository that no kind names, as a finding. It lists a repository's own files (`git ls-files`), so a
 * generated or ignored one is not a finding. It writes nothing and exits 1 where it finds any, which is a finding in the builders' workspace
 * and nothing a partner hears at a write.
 */
function unknown(repo: string, kinds: ReturnType<typeof loadKinds>): number {
  let files: string[] = [];
  try { files = execFileSync("git", ["-C", repo, "ls-files"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).split("\n").filter(Boolean); }
  catch { console.log(`${repo} is no git repository; nothing to sweep`); return 0; }
  const loose = files.filter((file) => !kindOf(`/${file}`, kinds));
  console.log(`${files.length} tracked files, ${loose.length} that no kind names`);
  for (const file of loose.slice(0, 60)) console.log(`  ${file}`);
  if (loose.length > 60) console.log(`  … and ${loose.length - 60} more`);
  return loose.length ? 1 : 0;
}
