#!/usr/bin/env node
// RESTATES: RULE.DEVEX.WORKSPACE.118, and `docs/04-capabilities/01-devex/05-workspace/04-docs/04-discipline.md` § Restatement discipline, which makes
// it a MUST in both directions.
//
// The `spn:restates` block: how it is written, and what a hash covers.
//
// Two checks read this block and they must read it identically. `coherence.ts` compares the
// foundation's own provider restatements against its chapters, inside one repo. `restate-drift.ts`
// compares the marketplace's plugin restatements against a book it is handed. Writing the parser
// twice would be the defect this construct exists to stop — the same rule stated twice, drifting,
// with nothing comparing them.
//
// THE BLOCK
//
//     <!-- spn:restates
//     {
//       "docs": [
//         { "path": "CONCEPT.md", "section": "Kind Tests", "seen": "3f9c1e7a" },
//         { "path": "docs/04-capabilities/02-support/04-apps/06-tests/README.md", "seen": "b204d81c" }
//       ],
//       "decisions": ["RULE.SUPPORT.APPS.086"]
//     }
//     -->
//
// A CITATION IS AN OBJECT, and it carries its own `seen` (a question answered A).
// `section` is optional: name one and the hash covers that heading's own text, leave it out and the
// hash covers the whole file. So a citation is exactly as precise as the sentence it replaces.
//
// WHY NOT ONE `seen` FOR THE BLOCK. `CONCEPT.md` is over seven thousand lines and eight restatements
// cite it. The QA lens cites one section of about a hundred lines. A hash over the whole file
// re-stamps that lens every time anything else in the file moves — measured at roughly 176 re-stamps
// in sixty days, almost all of them on content nobody cited. A finding that is usually wrong teaches
// people to stop reading the run.
//
// A BLOCK USED TO GET CREDIT FOR WHAT IT LEFT OUT (fixed 2026-09-08). `check()`
// walked `docs` and `decisions` and nothing else, so it could only ever validate what a file DECLARED.
// A source the file named in its own prose and omitted from the block was unreachable rather than
// unstamped, and both gates printed green over it. Two design lenses found that by reading, and no
// run could have.
//
// So `check()` now reads the file's own `Source of truth:` line and compares it against the block.
// THE COMPARISON IS LOOSE IN ONE DIRECTION ONLY. Prose says `05-docs/01-corpus` where the block says
// `docs/04-capabilities/01-foundation/02-docs/01-corpus.md`, so a prose name counts as declared when some declared
// path contains it. WHAT IT CANNOT CLASSIFY IT REPORTS RATHER THAN DROPS — see `namedSources`,
// because an under-report here is the very defect this change closes.
//
// PORTED FROM `hooks/scripts/restates.py`. A hash is a promise: every `seen` already stamped across
// the plugins must still read the same, so the port's test hashes the whole corpus with both.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, join as joinPath, resolve as resolvePath } from "node:path";
import { isFile, read } from "./payload.ts";
import { decisionsRegister, docsOf } from "../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { type RuleEntry, type RuleMark, type RulesIndex, classOf, compareMarks, formatMark, holderFaults, readMarks }
  from "../../../../plugin-support-lib/src/lib/rule-mark.ts";

/**
 * THE HEAD A STAMP LIVES IN: the plugin file's one `spn:plugin` head, `{ "type": …, "restates": { docs, decisions, files } }`. A
 * `SKILL.md` and an agent definition keep Claude Code's frontmatter first, and the head follows it. The old `spn:restates` comment is
 * no tag any more; `OLD_BLOCK` finds one only so a check can refuse it.
 */
const BLOCK = /<!--\s*spn:plugin\s*(\{[\s\S]*?\})\s*-->/;
/** The whole `spn:plugin` comment, for a writer that replaces it with a re-serialized head. */
export const BLOCK_COMMENT = BLOCK;
/** The retired `spn:restates` comment: found only to be reported as refused. */
export const OLD_BLOCK = /<!--\s*spn:restates\b/;
/** A plugin file's head parsed, or null where it has none or it is not strict JSON. */
export function readPluginHead(text: string): Record<string, unknown> | null {
  const found = BLOCK.exec(text);
  if (found === null) return null;
  try { const head = JSON.parse(found[1]); return head !== null && typeof head === "object" && !Array.isArray(head) ? head : null; }
  catch { return null; }
}
/** The stamp of a file's text, or null where the file has no head, or the head carries none that parses. */
export function readStampText(text: string): Block | null {
  const head = readPluginHead(text);
  const restates = head?.restates;
  return restates !== null && typeof restates === "object" && !Array.isArray(restates) ? restates as Block : null;
}
/** The text with its head's `restates` replaced by `block`, the head's other fields kept. A file with no head is returned unchanged. */
export function replaceStamp(text: string, block: Block): string {
  const head = readPluginHead(text);
  if (head === null) return text;
  return text.replace(BLOCK, () => `<!-- spn:plugin\n${JSON.stringify({ ...head, restates: block }, null, 2)}\n-->`);
}
// The DECLARATION form, which carries a colon. Bare prose does not declare anything, and one skill
// says *a node that restates what its kind already implies has introduced a second source of truth*
// — a sentence about the defect, matched as a declaration by a looser rule.
const SOURCE_LINE = /^.*Source of truth\s*:?\*{0,2}\s*:.*$|^.*\*\*Source of truth:\*\*.*$/gim;
/**
 * An id's grammar: `RULE.<AREA>.<DOMAIN>.<NNN>` or `DEC.<AREA>.<DOMAIN>.<NNN>` — a kind, the place the
 * thing lives (the area and the domain in the book, the domain a repository declares and its group elsewhere,
 * either may carry an underscore), then a three-digit number it keeps. A `RULE.` id sits on its
 * sentence in a chapter; a `DEC.` id is a register row's first cell. Exported so the other sites that
 * parse an id — `coherence.ts` and the two `restates/*` commands — read the same grammar rather than
 * a second copy that drifts.
 */
export const ID_SRC = "(?:RULE|DEC)\\.[A-Z_]+\\.[A-Z_]+\\.\\d{3}";
/** A rule's id: read in its chapter. */
export const RULE_ID_SRC = "RULE\\.[A-Z_]+\\.[A-Z_]+\\.\\d{3}";
/** A decision's id: read in the register, as a row's first cell. */
export const DEC_ID_SRC = "DEC\\.[A-Z_]+\\.[A-Z_]+\\.\\d{3}";
const IS_ROW_ID = new RegExp(`^${ID_SRC}$`);
const IS_DEC_ANYWHERE = new RegExp(`\\b${DEC_ID_SRC}\\b`, "g");
const IS_RULE_ID = new RegExp(`^${RULE_ID_SRC}$`);
const HEADING = /^(#{1,6})[ \t]+(.+?)[ \t]*$/gm;

export type Citation = { path?: string; section?: string; seen?: string };
/**
 * A `decisions` citation. `repo` names a workspace member by its folder — never `spn-foundation`
 * alone by assumption, because a citation is not always the foundation's own register — and the
 * register it carries is always at the fixed `<repo>/docs/registers/decisions.md`; the check
 * resolves that path itself, so a repo with no register there is a broken citation, never skipped.
 * `row` is the decision id; `seen` is the hash of that row's own line in the register, never of the
 * whole file — a register accumulates rows nobody's ref cites, and hashing the file would re-stamp
 * every citing ref on every unrelated row.
 */
export type DecisionCitation = { repo?: string; row?: string; seen?: string };
/**
 * What a ref stands on. **Three kinds, because each names a different obligation** — a moved `docs`
 * entry means somebody rewrites a paragraph, `files` means somebody copies a file again, and
 * `decisions` moves when a row is rewritten. One list would report that something changed and not
 * what you owe (RULE.DEVEX.AGENT.072).
 *
 * A FOURTH KIND, `commands`, WAS TRIED AND DROPPED (2026-09-28). The command surface has one
 * source — the book — and a ref restates it the same way it restates anything else the book states:
 * through `docs`, rewritten in the ref's own words. A generator that rendered a CLI's `help --json`
 * straight into a region added a second source of truth for no reader the `docs` kind did not
 * already serve.
 */
export type Block = {
  docs?: Citation[];               // rewritten in the ref's own words
  files?: Citation[] | null;       // copied rather than rewritten; a path may name a folder
  decisions?: DecisionCitation[];  // a register row, named by the register it lives in and its id
  program?: ProgramCitation | null; // the command-line tool a generated file lists, at the version it was written at
};
/** The program a generated file was written from: `commands.md` names the plugin's own command line and its version. */
export type ProgramCitation = { name?: string; version?: string };
/** Whether a stamp names nothing at all: no doc, decision, file or program. An empty stamp is refused, since it restates nothing and stamps nothing. */
export const isEmptyStamp = (block: Block): boolean =>
  !(block.docs?.length || block.decisions?.length || block.files?.length || block.program);

/** Every citation kind whose entries are objects carrying a `path` and a `seen`. */
export const PATH_KINDS = ["docs", "files"] as const;

/** What a hash is taken over, and the hash itself: one implementation, shared with the build (`plugin-support-lib/src/lib/seen.ts`). */
export { normalize, seenHash } from "../../../../plugin-support-lib/src/lib/seen.ts";
import { normalize, seenHash } from "../../../../plugin-support-lib/src/lib/seen.ts";

/**
 * A WHOLE FOLDER's hash — every file's path and every file's content, in one stamp.
 *
 * **A citation per file cannot see a file that was added.** A set of seventeen stamps reports an
 * edit to any of the seventeen and says nothing at all about an eighteenth, because a file nobody
 * cited has nothing to compare against. The same hole swallows a deletion: the citation fails to
 * resolve, which reads as a broken reference rather than as *the book dropped this*.
 *
 * **So a folder is the honest unit wherever the SET is what is being restated**, which is exactly
 * the case for the templates a partner copies from: what they need is every shape the book has, not
 * a list somebody remembered to extend.
 *
 * THE PATH IS PART OF THE HASH, and that is not incidental. A template renamed is a template a
 * reader cannot find by its old name, so a rename must move the stamp exactly as an edit does.
 * Paths are sorted so the hash is the folder's contents rather than the order a filesystem
 * happened to hand them over.
 */
export function treeHash(dir: string): string {
  const files: string[] = [];
  const walk = (at: string, prefix: string): void => {
    for (const entry of readdirSync(at).sort()) {
      const full = joinPath(at, entry);
      const rel = prefix ? `${prefix}/${entry}` : entry;
      if (statSync(full).isDirectory()) walk(full, rel);
      else files.push(rel);
    }
  };
  walk(dir, "");
  const body = files.map((rel) => `${rel}\n${normalize(read(joinPath(dir, rel)))}`).join("\n\u0000\n");
  return createHash("sha256").update(body, "utf8").digest("hex").slice(0, 8);
}

/** Whether a cited path is a folder rather than a file. */
export function isDir(path: string): boolean {
  try { return statSync(path).isDirectory(); } catch { return false; }
}

/**
 * One heading's own text, to the next heading at the same level or above.
 *
 * Returns null where no heading matches, which is itself the finding: a section that was renamed
 * reads as absent, and a restatement citing it is pointing at nothing.
 */
export function sectionText(document: string, section: string): string | null {
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  const wanted = plain(section.trim());
  const matches = [...document.matchAll(HEADING)];
  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    // Compared with the heading's own decoration removed, so `## *Kind Tests*` and a citation of
    // `Kind Tests` are the same section. A citation names the words.
    if (plain(match[2].trim()) !== wanted) continue;
    const depth = match[1].length;
    let end = document.length;
    for (const later of matches.slice(index + 1))
      if (later[1].length <= depth) { end = later.index!; break; }
    return document.slice(match.index! + match[0].length, end);
  }
  return null;
}

/** The block in one file. Returns [block, error] — exactly one of them is null. */
export function parse(path: string): [Block | null, string | null] {
  const text = read(path);
  const found = BLOCK.exec(text);
  if (found === null) return [null, OLD_BLOCK.test(text) ? "a `spn:restates` comment is refused: the stamp is the `restates` of the file's `spn:plugin` head" : null];
  let head: Record<string, unknown>;
  try { head = JSON.parse(found[1]); }
  catch (broken) { return [null, `spn:plugin is not valid JSON — ${(broken as Error).message}`]; }
  if (head === null || typeof head !== "object" || Array.isArray(head)) return [null, "spn:plugin is not a JSON object"];
  if (head.restates === undefined) return [null, "spn:plugin carries no `restates`"];
  const block = head.restates as Block;
  if (block === null || typeof block !== "object" || Array.isArray(block)) return [null, "spn:plugin `restates` is not an object"];
  for (const kind of PATH_KINDS)
    if (block[kind] !== undefined && block[kind] !== null && !Array.isArray(block[kind]))
      return [null, `spn:plugin restates \`${kind}\` must be a list of citations`];
  if (block.decisions !== undefined) {
    if (!Array.isArray(block.decisions))
      return [null, "spn:plugin restates `decisions` must be a list of citations"];
    // NO BARE-STRING FORM IS ACCEPTED. A citation naming only an id has no register to check it
    // against, so a moved row is invisible to this file for as long as it stays that way.
    for (const citation of block.decisions)
      if (typeof citation !== "object" || citation === null || Array.isArray(citation))
        return [null, "spn:plugin restates `decisions` entries must be objects with `repo`, `row` and `seen` — not a bare id"];
  }
  return [block, null];
}

/**
 * A file that says what it restates in PROSE, whether or not it carries the block.
 *
 * Metadata is stripped first. `spn:doc` carries a `summary` field, and a summary describing a
 * standard can hold the words *source of truth* without the file declaring anything — one provider
 * guideline does exactly that. Reading it as a declaration reports a file as unstamped that never
 * claimed a source at all.
 */
export function declaresASource(path: string): boolean {
  const text = read(path).replace(/<!--[\s\S]*?-->/g, "");
  SOURCE_LINE.lastIndex = 0;
  return SOURCE_LINE.test(text);
}

// A prose citation names a chapter the way a person would. A token counts as naming a document when
// it carries a path separator or a markdown extension.
const PROSE_PATH = /`([^`]+)`/g;
// Names that appear inside a declaration and are NOT documents: the repository holding the book, and
// the concept's own product name. Listing them beats a rule that silently drops anything odd.
const NOT_A_DOCUMENT = new Set(["spn-foundation", "saasplane-concept", "spnutils"]);
// A seat named without a path — `01-saas`, `02-repo`, `03-module`. The corpus numbers its seats, so
// the shape is what tells a seat from an ordinary word. A declaration line also carries example
// values and plain nouns, and calling those unresolved sources would overstate the gap as badly as
// hiding it understates it.
const SEAT = /^(?:\d{2}-[a-z0-9-]+|README|CONCEPT|#{2,6} .+)$/;

/**
 * A markdown file, or a path carrying one of the corpus's numbered seats.
 *
 * THE CORPUS NUMBERS ITS SEATS, so `02-apps/03-module/01-server/contract/01-states` reads as a path
 * and `application/json` does not. Two earlier rules were wrong in the same direction: *contains a
 * slash* claimed the MIME type, and *two named segments* claimed it too. `ui/` is a taxonomy folder
 * inside a seat already declared, and it fails both halves.
 */
export function looksLikeADocument(token: string): boolean {
  if (token.toLowerCase().endsWith(".md")) return true;
  return token.split("/").some((segment) => /^\d{2}-[a-z0-9-]+$/.test(segment));
}

/**
 * What a file's own prose says it restates — `[documents, rows, unclassified]`.
 *
 * The declaration line is the only place read. A path elsewhere in the file is an example or a
 * cross-reference, and reading those would report a file for every path it mentions.
 *
 * `unclassified` IS RETURNED RATHER THAN DROPPED. A declaration naming `03-behaviors` names a real
 * seat and carries no path, so nothing here can resolve it to a file. Reporting those keeps the limit
 * visible: this check under-reports by exactly that list, and silently under-reporting is the defect
 * it exists to close.
 */
export function namedSources(path: string): [Set<string>, Set<string>, Set<string>] {
  const text = read(path).replace(/<!--[\s\S]*?-->/g, "");
  const documents = new Set<string>();
  const rows = new Set<string>();
  const unclassified = new Set<string>();
  SOURCE_LINE.lastIndex = 0;
  for (const line of text.match(SOURCE_LINE) ?? []) {
    for (const row of line.match(IS_DEC_ANYWHERE) ?? []) rows.add(row);
    for (const found of line.matchAll(PROSE_PATH)) {
      const token = found[1].trim();
      if (!token || NOT_A_DOCUMENT.has(token) || IS_ROW_ID.test(token)) continue;
      if (looksLikeADocument(token)) documents.add(token);
      else if (SEAT.test(token)) unclassified.add(token);
    }
  }
  return [documents, rows, unclassified];
}

/**
 * One decision row's own line in a register, or null where the register carries no such row.
 *
 * A LINE, NEVER THE WHOLE FILE. A register accumulates rows nobody's ref cites, so hashing the file
 * would re-stamp every citing ref the moment an unrelated row landed — the same reasoning a `docs`
 * citation's `section` already carries, read here for a table row instead of a heading.
 */
export function rowText(register: string, row: string): string | null {
  // ANCHORED TO THE ROW'S OWN FIRST CELL, never a bare search over every line. A register row
  // routinely cross-references another row inside its own prose — `RULE.DEVEX.WORKSPACE.096`'s row cites
  // `RULE.DEVEX.WORKSPACE.106` in its own text, earlier in the file than `RULE.DEVEX.WORKSPACE.106`'s own row — so a search
  // for "does this line mention the id anywhere" returns the wrong row's text, and two different
  // citations can silently hash to the same line.
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- pattern built from this script's own constants and escaped text, never outside input
  const pattern = new RegExp(`^\\|\\s*${row.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\|`);
  for (const line of read(register).split("\n"))
    if (pattern.test(line.trim())) return line;
  return null;
}

/** The hash a `decisions` citation's `seen` stands against — of the row's own line, not the file. */
export function rowHash(register: string, row: string): string | null {
  const line = rowText(register, row);
  return line === null ? null : seenHash(line);
}

/**
 * The chapter and section a rule sits in, as `<path> § <heading>`, read from the repository's docs by
 * the rule's parenthesis, with the one parser. Null where no chapter carries it.
 */
function ruleSection(repository: string, rule: string): string | null {
  const name = repository.split("/").pop();
  const walk = (dir: string): string | null => {
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch { return null; }
    for (const entry of entries) {
      const full = join(dir, entry);
      let stat;
      try { stat = statSync(full); } catch { continue; }
      if (stat.isDirectory()) {
        const found = walk(full);
        if (found) return found;
      } else if (entry.endsWith(".md")) {
        const found = readMarks(read(full), "book").marks.find((mark) => mark.id === rule);
        if (!found) continue;
        return `${name}/${full.slice(repository.length + 1)}${found.heading ? ` § ${found.heading}` : ""}`;
      }
    }
    return null;
  };
  return walk(join(repository, "docs"));
}

/** Where a `decisions` citation's register lives — fixed, because every register sits at this path. */
export function registerPath(workspace: string, repo: string): string {
  return decisionsRegister(docsOf(join(workspace, repo)));
}

/**
 * Sources the file's prose names that its block does not declare — NOT DRIFT.
 *
 * Until 2026-09-08 nothing asked this, so a block got credit for what it left out. An omitted source
 * is unreachable rather than unstamped: no run could name it when its chapter moved, and both gates
 * printed green.
 *
 * A prose name matches loosely and in one direction: `05-docs/01-corpus` is covered by a declared
 * `docs/04-capabilities/01-foundation/02-docs/01-corpus.md`, and never the other way round.
 */
export function undeclared(path: string, block: Block): string[] {
  const [documents, rows] = namedSources(path);
  const declared = PATH_KINDS.flatMap((kind) => block[kind] ?? [])
    .filter((c) => c && typeof c === "object")
    .map((c) => String(c.path ?? "").toLowerCase());
  const missing = [...documents].sort().filter((name) =>
    !declared.some((one) => one.includes(name.toLowerCase().replace(/^\/+|\/+$/g, ""))));
  const declaredRows = new Set((block.decisions ?? []).map((c) => c?.row).filter(Boolean));
  missing.push(...[...rows].sort().filter((row) => !declaredRows.has(row)));
  return missing;
}

/**
 * Every DRIFT finding one restatement's block earns. Empty where it is current.
 *
 * THIS ASKS ONLY WHETHER WHAT THE FILE DECLARED IS STILL TRUE. Whether the file declared everything
 * it restates is `undeclared`, a separate question with a separate answer — an omission is not drift,
 * and reporting them as one hides which of the two you are looking at.
 *
 * `workspace` is the folder the sibling checkouts sit in, because a citation names its repository.
 *
 * `only` narrows the citation kinds read — a caller that owns one kind (`restates docs`, `restates
 * decisions`) passes it so a drift names its owed act; omitted, every kind is read, which is what
 * the combined `restates check` needs.
 */
export function check(
  path: string, workspace: string, block: Block,
  only?: ReadonlyArray<"docs" | "files" | "decisions">,
): string[] {
  const kinds = only ? PATH_KINDS.filter((kind) => only.includes(kind)) : PATH_KINDS;
  const findings: string[] = [];
  for (const citation of kinds.flatMap((kind) => block[kind] ?? [])) {
    if (!citation || typeof citation !== "object" || citation.path === undefined) {
      findings.push(`${path}: a citation must be an object with a \`path\``);
      continue;
    }
    // A CITATION STARTS AT THE REPOSITORY, so it resolves from the WORKSPACE rather than from
    // whichever checkout the reader happens to be standing in (RULE.DEVEX.AGENT.072). That is what lets one
    // ref cite the book, the CLI's own source and a blueprint in three different repositories
    // without the checker needing to be told which tree each lives in.
    const cited = join(workspace, citation.path);
    // A FOLDER IS A CITATION TOO, and it answers a question a file cannot: whether the SET moved.
    // A stamp per file reports every edit and misses every addition, because a file nobody cited
    // has nothing to compare against. Where what is restated is *all of them* — the templates a
    // partner copies from — the folder is the unit.
    if (isDir(cited)) {
      if (citation.section) {
        findings.push(`${path}: cites \`${citation.path} \u00a7 ${citation.section}\` \u2014 a folder has no sections`);
        continue;
      }
      const now = treeHash(cited);
      if (citation.seen === undefined)
        findings.push(`${path}: cites \`${citation.path}\` with no \`seen\` — nothing to compare`);
      else if (citation.seen !== now)
        findings.push(`${path}: \`${citation.path}\` has moved since this file restated it — a file was added, removed or edited. seen ${citation.seen}, now ${now}`);
      continue;
    }
    if (!isFile(cited)) {
      findings.push(`${path}: cites \`${citation.path}\`, which does not resolve`);
      continue;
    }
    let document: string | null = read(cited);
    let where = citation.path;
    if (citation.section) {
      document = sectionText(document, citation.section);
      where = `${citation.path} § ${citation.section}`;
      if (document === null) {
        findings.push(`${path}: cites \`${where}\`, and no such heading exists`);
        continue;
      }
    }
    const current = seenHash(document);
    const stamped = citation.seen;
    if (stamped === undefined) findings.push(`${path}: cites \`${where}\` with no \`seen\` — nothing to compare`);
    else if (stamped !== current)
      findings.push(`${path}: \`${where}\` has moved since this file restated it — seen ${stamped}, now ${current}`);
  }
  if (!only || only.includes("decisions"))
    for (const citation of block.decisions ?? []) {
      if (!citation || typeof citation !== "object" || !citation.repo || !citation.row) {
        findings.push(`${path}: a decisions citation must be an object with a \`repo\` and a \`row\``);
        continue;
      }
      // A `decisions` CITATION HOLDS A `DEC.` ID ONLY. A rule is read in its chapter and the register
      // carries no row for it, so the citation is a `docs` one on the section the rule sits in.
      if (IS_RULE_ID.test(citation.row)) {
        const where = ruleSection(join(workspace, citation.repo), citation.row);
        findings.push(`${path}: cites \`${citation.row}\` as a decision, and a rule is not a register row — cite ${where ? `\`${where}\`` : "the section the rule sits in"} as a \`docs\` citation`);
        continue;
      }
      const register = registerPath(workspace, citation.repo);
      // A REGISTER PATH THAT RESOLVES TO NOTHING IS A BROKEN CITATION, NEVER SKIPPED — the same
      // rule a `docs`/`files` citation already follows, read here for the repo naming the register
      // rather than the row naming the file.
      if (!isFile(register)) {
        findings.push(`${path}: cites \`${citation.row}\` in \`${citation.repo}\`, whose register does not resolve`);
        continue;
      }
      const current = rowHash(register, citation.row);
      if (current === null) {
        findings.push(`${path}: cites \`${citation.row}\`, which \`${citation.repo}\`'s register does not carry`);
        continue;
      }
      if (citation.seen === undefined)
        findings.push(`${path}: cites \`${citation.row}\` with no \`seen\` — nothing to compare`);
      else if (citation.seen !== current)
        findings.push(`${path}: \`${citation.row}\` has moved since this file restated it — re-read the row, update the ref, then restamp. seen ${citation.seen}, now ${current}`);
    }
  return findings;
}

/** Every decision id the register declares. Empty where there is no register to read. */
export function registerRows(register: string): Set<string> {
  if (!isFile(register)) return new Set();
  return new Set(read(register).match(IS_DEC_ANYWHERE) ?? []);
}

// ---------------------------------------------------------------- a code file's own header
//
// A SOURCE FILE SAYS WHAT IT RESTATES IN A COMMENT, AND NOTHING READ IT. `restate-drift` reads a
// DOCUMENT's `spn:restates` block, so a `// RESTATES:` header is outside its set — and ten hook
// sources sat behind a green light naming a folder that no longer exists. A header is the same
// promise a block makes, in the one place a reader of the code will see it, so it earns the same
// check (N15 step 2, 2026-09-22).

/** A `// RESTATES:` header: the line it starts on, and every source it names. */
export type Header = { line: number; cited: string[] };

/**
 * Every `// RESTATES:` header in a source file, with the sources each names.
 *
 * THE LINE MUST OPEN WITH THE MARKER, which is what tells a claim from a mention. A fixture string
 * inside a test carries `<!-- RESTATES: a chapter` mid-line, and reading that would report the test
 * for the document it invents. A header continues onto following `//` lines, the way every one of
 * them is written today.
 */
export function headerSources(text: string): Header[] {
  const out: Header[] = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\/\/\s*RESTATES:/.test(lines[i])) continue;
    const body: string[] = [lines[i].replace(/^\s*\/\/\s*RESTATES:/, "")];
    // A HEADER RUNS TO THE FIRST BARE `//`, and that is read from the corpus rather than assumed.
    // The first rule here wanted an indent of two, because `split-plan.ts` writes its second line
    // as `//           docs/…`. Six headers wrap at ONE space — `doc-check.ts` names four chapters
    // that way — so the rule read line two of those headers and silently dropped the rest, which is
    // the under-report this check exists to end. An empty comment line ends the claim; the prose
    // after it is the file explaining itself.
    for (let n = i + 1; n < lines.length; n++) {
      const m = /^\s*\/\/(?!\/)[ \t]*(\S.*)$/.exec(lines[n]);
      if (!m) break;
      body.push(m[1]);
      i = n;
    }
    const cited: string[] = [];
    for (const token of body.join(" ").split(/[\s`,;()]+/)) {
      const clean = token.replace(/^[·—–*“"']+|[.,:;·—–*”"']+$/g, "");
      if (!clean || NOT_A_DOCUMENT.has(clean) || IS_ROW_ID.test(clean)) continue;
      if (/\.(md|py|ts|mjs|sql|json)$/i.test(clean) && !clean.includes("*")) cited.push(clean);
    }
    out.push({ line: i + 1, cited });
  }
  return out;
}

/**
 * Where a header's source resolves, or null.
 *
 * A HEADER NAMES A SIBLING BARE. `03-tree.md · 05-pages.md · 02-document.md` is three chapters of
 * one folder, and only the first carries a path — so the folder of the last source that resolved is
 * a root for the next one. That is how these headers are written, and a resolver that missed it
 * would report two thirds of a correct header as broken.
 */
export function resolveSource(token: string, roots: string[]): string | null {
  for (const root of roots) {
    if (!root) continue;
    const full = resolvePath(root, token);
    if (isFile(full)) return full;
  }
  return null;
}

/**
 * Every file under a tree, indexed by its bare name.
 *
 * A PATH AND A BARE NAME ARE DIFFERENT CLAIMS, and one test cannot judge both. `docs/…/05-pages.md`
 * claims a LOCATION, so it is wrong the moment the folder is renamed — which is exactly the defect
 * nine headers carried. A bare `09-registers.md` claims only that the file EXISTS, and a reader finds
 * it; demanding a path there would report six correct headers as broken and push every one of them
 * into a verbose rewrite. So a bare name is looked up by name, across the whole workspace, because
 * the CLI that owns a rule is a different repository from the plugins that restate it.
 */
export function nameIndex(root: string, skip: Set<string>): Map<string, string[]> {
  const index = new Map<string, string[]>();
  const walk = (dir: string): void => {
    let entries: string[];
    try { entries = readdirSync(dir); } catch { return; }
    for (const entry of entries) {
      if (skip.has(entry) || entry.startsWith(".")) continue;
      const full = joinPath(dir, entry);
      let stat;
      try { stat = statSync(full); } catch { continue; }
      if (stat.isDirectory()) walk(full);
      else { const at = index.get(entry) ?? []; at.push(full); index.set(entry, at); }
    }
  };
  walk(root);
  return index;
}

// ---------------------------------------------------------------- the parentheses, field by field
//
// A REF RESTATES THE BOOK'S PARENTHESIS, AND THE COMPARISON IS FIELD BY FIELD (RULE.DEVEX.AGENT.117). A `seen` stamp
// says that a cited section moved. It cannot say that a ref restates a rule at another level, because the ref's own
// line is outside the hash. The level and the holder are compared here, one finding per field.

/** A book rule as the workspace states it: its parenthesis, the chapter it sits in, and the repository that holds it. */
export type StatedRule = RuleMark & { chapter: string; repository: string };

/** Every rule the workspace's members state, by id: each `docs/` tree beside the book, read with the one parser. */
export function ruleMarks(workspace: string): Map<string, StatedRule> {
  const out = new Map<string, StatedRule>();
  for (const repository of readdirSync(workspace).sort()) {
    const docs = join(workspace, repository, "docs");
    if (!isDir(docs)) continue;
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir).sort()) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) { walk(full); continue; }
        if (!entry.endsWith(".md")) continue;
        for (const mark of readMarks(read(full), "book").marks)
          if (!out.has(mark.id)) out.set(mark.id, { ...mark, chapter: full.slice(docs.length + 1), repository });
      }
    };
    walk(docs);
  }
  return out;
}

/**
 * ONE ID, ONE RULE. `ruleMarks` keeps the first statement of an id, so a second rule given the same id is otherwise dropped in silence. A STATEMENT is a bold sentence with the
 * full parenthesis behind it, its level included. A parenthesis with no level or no bold sentence is a CITATION. A construct and a capability both stating a rule is how the
 * book is written, and the same sentence twice is one rule, so two statements are one id given twice only where they sit in one repository's one seat and say different things.
 * One line for each second statement, naming both places.
 */
export function doubledRules(workspace: string): string[] {
  const first = new Map<string, Map<string, string>>();
  const out: string[] = [];
  const words = (sentence: string): string => sentence.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  for (const repository of readdirSync(workspace).sort()) {
    const docs = join(workspace, repository, "docs");
    if (!isDir(docs)) continue;
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir).sort()) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) { walk(full); continue; }
        if (!entry.endsWith(".md")) continue;
        const path = full.slice(docs.length + 1);
        for (const mark of readMarks(read(full), "book").marks) {
          if (mark.level === null || !mark.sentence) continue;
          const seat = `${repository}/${path.split("/")[0]}`;
          const held = first.get(`${seat} ${mark.id}`) ?? new Map<string, string>();
          first.set(`${seat} ${mark.id}`, held);
          const said = words(mark.sentence);
          if (held.has(said)) continue;
          const at = `${repository}/docs/${path}:${mark.line}`;
          if (held.size) out.push(`\`${mark.id}\` — stated at ${[...held.values()][0]} and again, as another rule, at ${at}`);
          held.set(said, at);
        }
      }
    };
    walk(docs);
  }
  return out;
}

/** Each parenthesis in one plugin file that the book does not state, or states with another level or holder. */
export function parenFindings(shown: string, text: string, stated: Map<string, StatedRule>): string[] {
  const { marks, faults } = readMarks(text, "ref");
  const out = faults.map((one) => `${shown}:${one.line}: ${one.raw} — ${one.fault}`);
  for (const mark of marks) {
    const rule = stated.get(mark.id);
    if (!rule) { out.push(`${shown}:${mark.line}: \`${mark.id}\` — no member of the workspace states this rule`); continue; }
    for (const field of compareMarks(rule, mark)) out.push(`${shown}:${mark.line}: \`${mark.id}\` — ${field}`);
  }
  return out;
}

// ---------------------------------------------------------------- the rules index and the skill blocks
//
// THE INDEX IS GENERATED FROM THE PARENTHESES, NEVER TYPED (RULE.DEVEX.AGENT.118). The plugins build writes it to
// `spn-devex/src/refs/rules.json` from the book the restates commands read, so a partner's agent knows every rule's
// level with no book checkout. The same pass writes each skill step's block of the rules it holds.

const BLOCK_HEADING = "## The rules this step holds";
const BLOCK_NOTE = "<!-- Generated by the plugins build from `spn-devex/src/refs/rules.json`. Change the book, never these lines. -->";

/** Every markdown file a plugin ships, as `[plugin folder, path from its src/]`. */
function pluginFiles(marketplace: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const packages = join(marketplace, "packages");
  for (const plugin of readdirSync(packages).sort()) {
    const src = join(packages, plugin, "src");
    if (!plugin.startsWith("plugin-spn-") || !isDir(src)) continue;
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir).sort()) {
        const full = join(dir, entry);
        if (entry === "dist" || entry === "node_modules") continue;
        if (statSync(full).isDirectory()) walk(full);
        else if (entry.endsWith(".md")) out.push([plugin, full.slice(src.length + 1)]);
      }
    };
    walk(src);
  }
  return out;
}

/** The index of the book's rules: each one that reads, with its class, its chapter, its register row and its restatements. */
export function rulesIndex(book: string, marketplace: string, commit: string): { index: RulesIndex; faults: string[] } {
  const docs = docsOf(book);
  const rows = registerRows(decisionsRegister(docs));
  const restated = new Map<string, RuleEntry["restated"]>();
  const lines = new Map<string, NonNullable<RuleEntry["line"]>>();
  for (const [plugin, path] of pluginFiles(marketplace)) {
    for (const mark of readMarks(read(join(marketplace, "packages", plugin, "src", path)), "ref").marks) {
      const at = restated.get(mark.id) ?? [];
      at.push({ plugin: plugin.replace(/^plugin-/, ""), path, heading: mark.heading });
      restated.set(mark.id, at);
      if (plugin === "plugin-spn-devex" && path.startsWith("refs/") && mark.sentence && !lines.has(mark.id))
        lines.set(mark.id, { text: `${mark.sentence.replace(/[.]$/, "")}.`, ref: path, heading: mark.heading });
    }
  }
  const faults: string[] = [];
  const rules: RuleEntry[] = [];
  for (const rule of ruleMarks(dirname(book)).values()) {
    if (rule.repository !== basename(book)) continue;
    const kind = classOf(rule.level, rule.params);
    if (rule.level === null || kind === null) { faults.push(`${rule.chapter}:${rule.line}: ${rule.id} — ${holderFaults(rule.level, rule.params).join("; ")}`); continue; }
    const decision = `DEC.${rule.id.slice("RULE.".length)}`;
    rules.push({
      id: rule.id, level: rule.level, params: rule.params, class: kind, sentence: rule.sentence,
      chapter: rule.chapter, heading: rule.heading, decision: rows.has(decision) ? decision : null,
      restated: restated.get(rule.id) ?? [],
      ...(rule.params.short && lines.has(rule.id) ? { line: lines.get(rule.id) } : {}),
    });
  }
  rules.sort((one, two) => (one.id < two.id ? -1 : one.id > two.id ? 1 : 0));
  return { index: { schemaVersion: 1, book: { repository: "spn-foundation", commit }, rules }, faults };
}

/**
 * The step of a skill that holds each `skill:` rule: the step whose `spn:restates` block cites the chapter the rule
 * sits in, and the skill's `SKILL.md` where no step does, so no rule of a skill is left without a place.
 */
export function skillBlocks(index: RulesIndex, marketplace: string): Map<string, RuleEntry[]> {
  const places = new Map<string, RuleEntry[]>();
  for (const rule of index.rules) {
    if (!rule.params.skill) continue;
    const [plugin, skill] = rule.params.skill.split("/");
    const src = join(marketplace, "packages", `plugin-${plugin}`, "src");
    const steps = pluginFiles(marketplace)
      .filter(([folder, path]) => folder === `plugin-${plugin}` && new RegExp(`(^|/)skills/${skill}/steps/[^/]+\\.md$`).test(path))
      .map(([, path]) => join(src, path));
    const cites = (path: string): boolean => {
      const [block] = parse(path);
      return (block?.docs ?? []).some((citation) => (citation.path ?? "").endsWith(rule.chapter));
    };
    const place = steps.find(cites) ?? join(src, "skills", skill, "SKILL.md");
    places.set(place, [...(places.get(place) ?? []), rule]);
  }
  return places;
}

/** Whether a rule has words to show: a sentence that is more than its own id. An id-only line tells the agent nothing. */
export const hasWords = (rule: Pick<RuleEntry, "id" | "sentence">): boolean => {
  const sentence = (rule.sentence ?? "").trim();
  return sentence.length > 0 && sentence !== rule.id && !/^RULE\.[A-Z_]+\.[A-Z_]+\.\d+$/.test(sentence);
};

/** The text without its rules block: from the block's heading to the end of its list. */
function withoutBlock(text: string): string {
  const at = text.indexOf(`${BLOCK_HEADING}\n`);
  if (at < 0) return text;
  const rest = text.slice(at).split("\n");
  let end = 1;
  while (end < rest.length && (rest[end] === "" || rest[end] === BLOCK_NOTE)) end += 1;
  while (end < rest.length && rest[end].startsWith("- ")) end += 1;
  return text.slice(0, at) + rest.slice(end).join("\n").replace(/^\n+/, "");
}

/**
 * One file's text with its block written. A rule is written only when it has words, and a file with no such rule holds no block.
 * The block of a skill's `SKILL.md` follows the last step (`atEnd`); a step's block sits under the step's title, or replaces the block it already holds.
 */
export function withRulesBlock(text: string, rules: RuleEntry[], atEnd = false): string {
  const shown = rules.filter(hasWords);
  const lines = shown.map((rule) => `- **${rule.sentence}** ${formatMark(rule.id, rule.level, rule.params, "ref")}`);
  const block = [BLOCK_HEADING, "", BLOCK_NOTE, "", ...lines, ""].join("\n");
  const at = text.indexOf(`${BLOCK_HEADING}\n`);
  if (!shown.length) return withoutBlock(text);
  if (atEnd) return `${withoutBlock(text).replace(/\s+$/, "")}\n\n${block}`;
  if (at >= 0) {
    // The block runs from its heading to the end of its list, and the step's own text resumes after it.
    const rest = text.slice(at).split("\n");
    let end = 1;
    while (end < rest.length && (rest[end] === "" || rest[end] === BLOCK_NOTE)) end += 1;
    while (end < rest.length && rest[end].startsWith("- ")) end += 1;
    return text.slice(0, at) + block + rest.slice(end).join("\n");
  }
  // Under the title; with no title, under the front matter a skill opens with; with neither, first.
  const title = /^# .+\n/m.exec(text) ?? /^---\n[\s\S]*?\n---\n/.exec(text);
  if (!title) return `${block}\n${text}`;
  const after = title.index + title[0].length;
  return `${text.slice(0, after)}\n${block}${text.slice(after)}`;
}

/**
 * Write `refs/rules.json` and every skill step's block from the book. A rule whose parenthesis does not read is
 * left out and named, and a release refuses a book that has one. A file whose text is unchanged is not rewritten.
 */
export function writeRulesIndex(book: string, marketplace: string): { commit: string; rules: number; faults: string[]; written: string[] } {
  let commit = "no commit";
  try { commit = execFileSync("git", ["-C", book, "rev-parse", "--short=8", "HEAD"], { encoding: "utf8", stdio: "pipe" }).trim() || commit; } catch { /* not a git checkout */ }
  const { index, faults } = rulesIndex(book, marketplace, commit);
  const written: string[] = [];
  const put = (path: string, text: string): void => {
    if (isFile(path) && read(path) === text) return;
    writeFileSync(path, text);
    written.push(path.slice(marketplace.length + 1));
  };
  put(join(marketplace, "packages", "plugin-spn-devex", "src", "refs", "rules.json"), JSON.stringify(index, null, 2) + "\n");
  // A rule the book still tags to a skill this marketplace no longer ships (the removed Surface library skill) has no file to carry its block.
  for (const [path, rules] of skillBlocks(index, marketplace)) if (isFile(path)) put(path, withRulesBlock(read(path), rules, path.endsWith("/SKILL.md")));
  return { commit, rules: index.rules.length, faults, written };
}
