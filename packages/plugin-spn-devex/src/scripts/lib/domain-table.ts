// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/03-lenses/01-lenses.md § Planning by domain (RULE.DEVEX.AGENT.257, RULE.DEVEX.AGENT.258)
// The chapter is the source of truth; a rule change is edited there first, then in the ref's table, in the same change.
//
// THE ONE TABLE, READ AND NEVER COPIED. The ref `refs/devex/agent/lenses.md` holds the table of domains and kinds of file, and this file reads it: which row each file of an
// order falls in, and which passes that row owes before the work is called ready. A pass is one `;` item of the row's *Owed before ready*, and each becomes a step
// of the order. No pass is named in this file, so a change to the table changes the steps.
//
// A backticked span of *Its files* that holds a `/` is a path, and any other is a file-kind work id. A path wins over a work id, whichever row it stands in,
// so a design system's unit and a website's page are read before the general web module row. A file that falls in no row owes no pass.
//
//   called by: commands/workstream/order.ts (the steps an entry adds), lib/record-lifecycle.ts (the brief)

import { readFileSync } from "node:fs";
import { kindOf, loadKinds, type FileKind } from "./file-kinds.ts";
import { globToRegExp, refFile, tableRowsOf } from "./work-map.ts";

export type DomainRow = { domain: string; subdomain: string; kind: string; paths: string[]; works: string[]; views: string; says: string; owed: string; passes: string[] };

const spans = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((one) => one[1]);
const plain = (cell: string): string => cell.replace(/\*\*/g, "").trim();
/** A folder holds what is under it; a path whose last part has a dot and no closing slash names that file. */
const asGlob = (path: string): string => (/\.[a-z0-9]+$/i.test(path) ? `**/${path}` : `**/${path.replace(/\/$/, "")}/**`);

/** The rows of the table in a ref's text. */
export function parseDomainTable(text: string): DomainRow[] {
  return tableRowsOf(text, "Domain").filter((row) => row.domain).map((row) => {
    const named = spans(row["its files"] ?? "");
    return {
      domain: plain(row.domain), subdomain: plain(row.subdomain ?? ""), kind: plain(row["kind of file"] ?? ""), paths: named.filter((one) => one.includes("/")), works: named.filter((one) => !one.includes("/")),
      views: row["views · skill"] ?? "", says: row["the plan says"] ?? "", owed: row["owed before ready"] ?? "",
      passes: (row["owed before ready"] ?? "").split(";").map((one) => one.trim()).filter(Boolean),
    };
  });
}

/** The table the plugin carries, or `[]` where it cannot be read. */
export function domainTable(): DomainRow[] {
  try { return parseDomainTable(readFileSync(refFile("devex/agent/lenses.md"), "utf8")); } catch { return []; }
}

/** A row as it is named to a person: its domain, its subdomain where it has one, and its kind of file. */
export const rowName = (row: Pick<DomainRow, "domain" | "subdomain" | "kind">): string => [row.domain, row.subdomain, row.kind].filter((one) => one && one !== "—").join(" · ");

/** The row a file of an order falls in (`<repo>:<path>`), or null where the table names none. */
export function rowOfFile(file: string, rows: readonly DomainRow[] = domainTable(), kinds: readonly FileKind[] = loadKinds()): DomainRow | null {
  const path = `/${file.replace(":", "/")}`;
  const byPath = rows.find((row) => row.paths.some((one) => globToRegExp(asGlob(one)).test(path)));
  if (byPath) return byPath;
  const work = kindOf(path, kinds)?.work;
  return work ? rows.find((row) => row.works.includes(work)) ?? null : null;
}

/** The rows an order's files fall in, each once, in the table's order. */
export function rowsOfFiles(files: readonly string[], rows: readonly DomainRow[] = domainTable(), kinds: readonly FileKind[] = loadKinds()): DomainRow[] {
  const held = new Set(files.map((file) => rowOfFile(file, rows, kinds)));
  return rows.filter((row) => held.has(row));
}

/** The words a pass step begins with, which mark it as one the row of a file owes. */
export const PASS_MARK = "pass · ";

/** The pass every row of code owes, in these words in the table: its step is read for the files its proof names. */
export const DOCS_PASS = "the docs that describe what changed brought up to date, or none, with the reason";
export const isDocsPass = (step: { text: string }): boolean => step.text.startsWith(`${PASS_MARK}${DOCS_PASS}`);

/**
 * The pass steps the areas owe, as their step texts, each pass once however many rows owe it. A pass that more than one row of the table owes names no row,
 * so an entry that brings a second row in adds it no second time.
 */
export function passTexts(owing: readonly DomainRow[], table: readonly DomainRow[] = domainTable()): string[] {
  const out = new Map<string, string>();
  for (const row of owing) {
    for (const pass of row.passes) {
      const shared = table.filter((one) => one.passes.includes(pass)).length > 1;
      if (!out.has(pass)) out.set(pass, shared ? `${PASS_MARK}${pass}` : `${PASS_MARK}${pass} (${row.kind})`);
    }
  }
  return [...out.values()];
}

/** The files a docs step's proof names, as paths of the order's repository; none where the proof opens with `none`. A file of another repository keeps its prefix. */
export function docsNamed(proof: string, repo: string): string[] {
  if (/^\s*none\b/i.test(proof)) return [];
  const found = proof.match(/[\w@.:/-]*[\w-]\.(?:md|mdx|json|html|yml|yaml|txt)\b/g) ?? [];
  return [...new Set(found.map((one) => one.replace(`${repo}:`, "").replace(/^\.\//, "")))];
}

/** What is wrong with a docs step's proof as words: it names files, or says `none` and why. */
export function docsProofFault(proof: string, repo: string): string | null {
  const none = /^\s*none\b[\s:,.\u2013\u2014-]*(.*)$/is.exec(proof);
  if (none) return /\S+\s+\S+/.test(none[1]) ? null : "`none` needs its reason: `none: <why no page describes this change>`.";
  return docsNamed(proof, repo).length ? null : "names the docs files it brought up to date (`docs/…/<page>.md`), or says `none: <why no page describes this change>`.";
}

/** What is wrong with the files a docs step names against the files the branch changed, or null. */
export function docsFault(named: readonly string[], changed: readonly string[]): string | null {
  const absent = named.filter((one) => !changed.includes(one));
  return absent.length ? `the docs step names ${absent.join(", ")}, which the branch does not change: commit the page on the branch, or say \`none: <reason>\`.` : null;
}

/** The brief's part on its domains: what each row's plan says and what it owes before ready. Empty where no file falls in a row. */
export function domainBriefRows(owing: readonly DomainRow[]): string[] {
  if (!owing.length) return [];
  return ["## By domain", ...owing.flatMap((row) => [`- ${rowName(row)} (${row.views})`, `  - The plan says: ${row.says}`, `  - Owed before ready: ${row.owed}`]), ""];
}
