#!/usr/bin/env node
// Refuse a write that breaks the enablement grammar, at the moment it is written.
//
// The construct: an enablement answers one question about one org category: what its orgs are offered.
// A permission answers what a PERSON may do. The full reasoning, the placement rule and the
// three traps this estate actually hit are named in the permission-versus-enablement rule
// plugin. This checks only the part a check CAN check.
//
// Four rules, each named in its own denial:
//
//   1 PREFIX    an enablement code starts with its OWNING module's prefix — `{MOD}_MANAGE_…`.
//               A code carrying another module's prefix collides in the shared catalog.
//   2 VERB      the code's second segment is `MANAGE` for an offer and `LIMIT` for a `NUMBER` definition.
//               At the gate site the same holds for a member name: `LIMIT_` passes where the module's
//               contributions define it as a `NUMBER`, or where no definition of it can be read.
//               That position is the whole discriminator: a permission is `{MOD}_{FAMILY}_{TIER}`,
//               so a new verb makes the two unreadable.
//   3 NOUN      a multi-value definition is named for its OPTIONS, never its area. Name it for the
//               area and the console shows "Customization" holding a list of entity types.
//   4 ORG TYPE  no hardcoded Set or array of `OrgType` values in a service. That is a product
//               decision written as code — the RULE.PLATFORM.CORE.033 shape — invisible to the console and
//               changeable only by a release.
//
// **Not checked here, on purpose.** *Every gated method is a write* needs the decorator-to-method
// map, which no single-file write-time hook can build. It belongs in the module's own
// `tests/unit/enablement/authz.spec.ts`, where the gate table and the methods are both in scope.
//
// Scope is by path, and the two halves differ because the shapes differ:
//
//   **/app/utils/authz.ts        rules 2 and 4 — the gate table names enum members, not codes
//   **/migrations/support/contributions.ts   rules 1, 2 and 3, and the ceiling — the contribution carries the code literals
//   **/app/services/*.ts         rule 4 only — a ceiling list in a MIGRATION is correct, and a
//                                hardcoded org-type set in a SERVICE is the trap
//
// It reads the file the write would PRODUCE, never the fragment alone: an Edit carries only its
// replacement, and scoring that fragment is how a hook reports green having checked nothing. It then
// denies only for a finding the write itself introduces, so a pre-existing violation elsewhere in
// the file does not block an unrelated edit.
//
//   hook :  enablement-grammar.ts --stdin       (PreToolUse JSON on stdin; denies with the rule named)
//   scan :  enablement-grammar.ts <path> …      (any folder or repo; prints every finding it can see)

import { basename, dirname, join, resolve } from "node:path";
import type { Payload, ToolInput, Verdict } from "../../../../../../../plugin-support-lib/src/lib/payload.ts";
import { emit, payload, runAlone } from "../../../../../../../plugin-support-lib/src/lib/payload.ts";
import { inComment, mask, read, resultingText } from "../../../../../../../plugin-support-lib/src/lib/source.ts";
import { filesUnder, introduced } from "../../../../../scripts/lib/source.ts";

const ORG_TYPES = new Set(["PLATFORM", "ENTERPRISE", "CONSUMER"]);

// A selection is named for what it offers. These five name the AREA instead, which is what the
// boolean form is for — so a multi-value definition ending in one of them is rule 3.
const GENERIC = new Set(["CUSTOMIZATION", "MANAGEMENT", "CONFIG", "SETTINGS", "OPTIONS"]);

const COMMENT = "\x01";

// NAME THE RULE, NEVER ANOTHER PLUGIN'S FILE. A path into a sibling plugin breaks the day either
// one is rearranged, and the agent has both loaded anyway — it needs the rule's name, not its
// address.
const REF = "A permission is what a caller may do; an enablement is what an organization has " +
  "turned on. A gate that reads an enablement to decide authority has confused the two " +
  "(rules RULE.PLATFORM.CORE.033 · RULE.PLATFORM.CORE.034).";

export type Region = [number, number];
export type Finding = { rule: string; region: Region; message: string };

/** The `{ … }` literal that directly contains `index`, or null. */
export function enclosingObject(masked: string, index: number): Region | null {
  let depth = 0;
  let start: number | null = null;
  for (let i = index - 1; i >= 0; i -= 1) {
    const char = masked[i];
    if (char === "}") depth += 1;
    else if (char === "{") {
      if (depth === 0) { start = i; break; }
      depth -= 1;
    }
  }
  if (start === null) return null;
  depth = 0;
  for (let i = start; i < masked.length; i += 1) {
    const char = masked[i];
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return [start, i + 1];
    }
  }
  return null;
}

/** The region from `start` (which holds `opener`) to its matching `closer`, or null. */
export function balanced(masked: string, start: number, opener: string, closer: string): Region | null {
  let depth = 0;
  for (let i = start; i < masked.length; i += 1) {
    const char = masked[i];
    if (char === opener) depth += 1;
    else if (char === closer) {
      depth -= 1;
      if (depth === 0) return [start, i + 1];
    }
  }
  return null;
}

// ---------------------------------------------------------------- path scope

const slashed = (path: string) => path.split("\\").join("/");

export const isAuthz = (path: string) => slashed(path).endsWith("/app/utils/authz.ts");

export function isSeed(path: string): boolean {
  return slashed(path).endsWith("src/migrations/support/contributions.ts");
}

export function isService(path: string): boolean {
  const p = slashed(path);
  return p.includes("/app/services/") && p.endsWith(".ts");
}

export const watched = (path: string) => isAuthz(path) || isSeed(path) || isService(path);

const MODULE_FROM_SOURCE = [
  /\bexport\s+const\s+([A-Z][A-Z0-9]*)_AUTHZ\b/,
  /\b([A-Z][A-Z0-9]*)_ENABLEMENT_(?:SEED|DEFINITION_IDS)\b/,
  /\b([A-Z][A-Z0-9]{1,7})EnablementType\b/,
];

/**
 * The module a file belongs to, by its own evidence first.
 *
 * The folder is the least reliable witness: the sample module lives in `src/modules/workspace/` and
 * its codes are prefixed `WSP`. So the file's own symbols are read first, then the
 * package folder.
 */
export function moduleOf(path: string, source: string): string | null {
  for (const pattern of MODULE_FROM_SOURCE) {
    const found = pattern.exec(source);
    if (found) return found[1];
  }
  const folder = /\/module-server-([a-z][a-z0-9]{1,7})-[a-z]+\//.exec(slashed(path));
  if (folder) return folder[1].toUpperCase();
  return null;
}

// ---------------------------------------------------------------- the four rules

// A definition's code: a quoted literal, or a `<MOD>EnablementType` member as the contribution samples write it.
const CODE_DEFINITION = /\bcode\s*:\s*(?:['"]([A-Z][A-Z0-9_]*)['"]|([A-Z][A-Z0-9]{1,7})EnablementType\s*\.\s*([A-Z][A-Z0-9_]*)\b)/g;
const FIELD_MULTI = /\b(?:fieldType|mtype)\s*:\s*(?:['"]([A-Z_]*_MULTI)['"]|[A-Za-z]*EnablementFieldType\s*\.\s*(SELECT_MULTI|AUTOCOMPLETE_MULTI)\b)/;
const FIELD_NUMBER = /\bfieldType\s*:\s*(?:['"]NUMBER['"]|[A-Za-z]*EnablementFieldType\s*\.\s*NUMBER\b)/;
const ENABLEMENT_ALIAS = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*([A-Z][A-Z0-9]{1,7}EnablementType)\b/g;
const ENABLEMENT_TYPE = /\b([A-Z][A-Z0-9]{1,7}EnablementType)\b/g;
const ORG_MEMBER = /\bOrgType\s*\.\s*([A-Z_]+)\b/g;
const ORG_QUOTED = /['"](PLATFORM|ENTERPRISE|CONSUMER)['"]/g;
const CEILING = /\borgTypes\s*:\s*\[/g;
const CEILING_ENTRY = /\bOrgType\s*\.\s*([A-Z][A-Z0-9_]*)\b|['"]([A-Z][A-Z0-9_]*)['"]/g;

const finding = (rule: string, region: Region, message: string): Finding => ({ rule, region, message });

/** Python's `str.capitalize`: first character upper, every other one LOWER. */
const capitalize = (word: string) => word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase();

/**
 * Rules 1, 2 and 3 — over the enablement definitions a module's contributions carry.
 *
 * A definition is told from a permission row by its own shape: the object holding the `code` also
 * holds `orgTypes`, the ceiling. Nothing else in these migrations carries both.
 */
export function seedFindings(path: string, source: string, masked: string, module: string | null): Finding[] {
  const out: Finding[] = [];
  for (const match of source.matchAll(CODE_DEFINITION)) {
    if (inComment(masked, match.index)) continue;
    const obj = enclosingObject(masked, match.index);
    if (obj === null) continue;
    const body = source.slice(obj[0], obj[1]);
    const bodyMasked = masked.slice(obj[0], obj[1]);
    if (!/\borgTypes\s*:/.test(bodyMasked.split(COMMENT).join(" "))) continue;  // a permission row
    const member = match[1] === undefined;
    const code = match[1] ?? `${match[2]}EnablementType.${match[3]}`;
    // The segments after the module's prefix: a literal carries the prefix, a member's name does not.
    const tokens = member ? match[3].split("_") : match[1].split("_").slice(1);
    const region: Region = [match.index, match.index + match[0].length];
    const verb = FIELD_NUMBER.test(body) ? "LIMIT" : "MANAGE";
    const owner = member ? match[2] : module;

    if (module && (member ? match[2] !== module : !match[1].startsWith(`${module}_`))) {
      out.push(finding("PREFIX", region,
        `Enablement code \`${code}\` does not start with its own module's prefix \`${module}_\`. ` +
        "A code carries the prefix of the module that OWNS the question. A module that wants to offer an " +
        "option to another module's question adds a selection key in its own contribution — it " +
        "never mints a code under someone else's prefix."));
    } else if (tokens.length < 2 || tokens[0] !== verb) {
      out.push(finding("VERB", region,
        `Enablement code \`${code}\` does not read \`${owner ?? "{MOD}"}_${verb}_{NOUN}\`. ` +
        "The second segment is the whole discriminator: a permission is `{MOD}_{FAMILY}_{TIER}`, so a " +
        "new verb makes the two unreadable and fragments the vocabulary. An offer reads " +
        "`{MOD}_MANAGE_{NOUN}`, a limit is a `NUMBER` definition and reads `{MOD}_LIMIT_{NOUN}`."));
    }

    const multi = FIELD_MULTI.exec(body);
    if (multi && tokens.length && GENERIC.has(tokens[tokens.length - 1])) {
      out.push(finding("NOUN", region,
        `\`${code}\` is a multi-value definition (\`${multi[1] ?? multi[2]}\`) named after its AREA. ` +
        "A boolean names the area; a SELECTION names its options. Named this way the console " +
        `shows "${capitalize(tokens[tokens.length - 1])}" holding a list of options, and ` +
        "whoever flips the cell cannot tell what they are choosing. Name it for what it offers."));
    }
  }

  // A ceiling names org types only. A category code in it (`OrgType.CLINIC`, `'PATIENT'`) is refused
  // by name: a category is a cell's key, never a ceiling's.
  for (const match of masked.matchAll(CEILING)) {
    if (inComment(masked, match.index)) continue;
    const region = balanced(masked, match.index + match[0].length - 1, "[", "]");
    if (region === null) continue;
    for (const entry of source.slice(region[0], region[1]).matchAll(CEILING_ENTRY)) {
      const name = entry[1] ?? entry[2];
      if (ORG_TYPES.has(name)) continue;
      out.push(finding("ORG TYPE", [match.index, region[1]],
        `The ceiling names \`${name}\`, which is not an organization type (PLATFORM, ENTERPRISE, CONSUMER). ` +
        "A ceiling names org types; a category code belongs to a category cell, never to a ceiling. " +
        "A ceiling that must cover every org type is written `Record<OrgType, …>`, which is exhaustive and passes."));
    }
  }
  return out;
}

/**
 * Whether the module's own contributions define this member as something other than a `NUMBER`.
 *
 * The gate table cannot say a definition's field type, so it is read from the contributions file of the same
 * module. A definition that cannot be found there is not called wrong: a check that cannot tell allows.
 */
function definedWithoutNumber(path: string, member: string): boolean {
  const source = read(join(dirname(path), "../../migrations/support/contributions.ts"));
  if (source === null) return false;
  const masked = mask(source);
  for (const match of source.matchAll(CODE_DEFINITION)) {
    if (inComment(masked, match.index)) continue;
    if (match[1] === undefined ? match[3] !== member : !match[1].endsWith(`_${member}`)) continue;
    const obj = enclosingObject(masked, match.index);
    if (obj === null) continue;
    const body = source.slice(obj[0], obj[1]);
    if (/\borgTypes\s*:/.test(body)) return !FIELD_NUMBER.test(body);
  }
  return false;
}

/**
 * Rule 2 at the gate site — an enablement enum MEMBER begins `MANAGE_`, or `LIMIT_` for a `NUMBER` definition.
 *
 * The gate table names members through an alias (`const E = WSPEnablementType`), so the aliases are
 * resolved from the file rather than assumed.
 */
export function authzFindings(path: string, source: string, masked: string): Finding[] {
  const aliases = new Set<string>();
  for (const found of source.matchAll(ENABLEMENT_ALIAS)) { aliases.add(found[1]); aliases.add(found[2]); }
  for (const found of source.matchAll(ENABLEMENT_TYPE)) aliases.add(found[1]);
  if (!aliases.size) return [];
  const escaped = [...aliases].sort().map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`\\b(${escaped.join("|")})\\s*\\.\\s*([A-Za-z_][\\w]*)\\b`, "g");
  const out: Finding[] = [];
  for (const match of source.matchAll(pattern)) {
    if (inComment(masked, match.index)) continue;
    const member = match[2];
    if (member.startsWith("MANAGE_")) continue;
    const limit = member.startsWith("LIMIT_");
    if (limit && !definedWithoutNumber(path, member)) continue;
    out.push(finding("VERB", [match.index, match.index + match[0].length],
      (limit
        ? `Enablement member \`${match[1]}.${member}\` begins \`LIMIT_\`, and its definition is not a \`NUMBER\`. `
        : `Enablement member \`${match[1]}.${member}\` does not begin \`MANAGE_\` or \`LIMIT_\`. `) +
      "An offer reads `{MOD}_MANAGE_{NOUN}` and a `NUMBER` limit reads `{MOD}_LIMIT_{NOUN}`: the second " +
      "position is what tells an enablement from a permission (`{MOD}_{FAMILY}_{TIER}`). Rename the member " +
      "and its code together, and fold the rename into the seed migration rather than adding one."));
  }
  return out;
}

/**
 * Rule 4 — a hardcoded Set or array of `OrgType` values in a service or a gate table.
 *
 * Three shapes, all of them the same product decision written as code. Every list of types is a chosen
 * subset, the three together included. `Record<OrgType, …>` is left alone: it is exhaustive by the
 * type system rather than a subset somebody chose.
 */
export function orgTypeFindings(path: string, source: string, masked: string): Finding[] {
  const out: Finding[] = [];
  const seen = new Set<string>();

  const members = (region: Region) => new Set(
    [...source.slice(region[0], region[1]).matchAll(ORG_MEMBER)]
      .map((m) => m[1]).filter((m) => ORG_TYPES.has(m)));
  const quoted = (region: Region) => new Set(
    [...source.slice(region[0], region[1]).matchAll(ORG_QUOTED)]
      .map((m) => m[1]).filter((m) => ORG_TYPES.has(m)));
  const pick = (region: Region) => { const m = members(region); return m.size ? m : quoted(region); };

  const report = (region: Region, found: Set<string>, shape: string): void => {
    const key = `${region[0]}:${region[1]}`;
    if (seen.has(key) || !found.size) return;
    seen.add(key);
    const listed = [...found].sort().join(", ");
    out.push(finding("ORG TYPE", region,
      `A hardcoded ${shape} of organization types (${listed}) in ${basename(path)}. ` +
      "No module gates by organization type on its own authority (RULE.PLATFORM.CORE.033). Which types are " +
      "offered a capability is a PRODUCT decision, authored as an enablement cell the platform " +
      "console can show and change — not a literal a release has to move. Register a " +
      "`{MOD}_MANAGE_{NOUN}` definition and check it with `assertEnabled`, or `assertAllows` " +
      "where the answer is a value."));
  };

  // `new Set([...])` — the shape the estate actually hit, in IAMOrgService.updateOrgSubdomain.
  for (const match of masked.matchAll(/\bnew\s+Set\s*\(/g)) {
    if (inComment(masked, match.index)) continue;
    const region = balanced(masked, match.index + match[0].length - 1, "(", ")");
    if (region === null) continue;
    report([match.index, region[1]], pick(region), "Set");
  }

  // A const annotated with `OrgType` and initialized to a list. `Record<OrgType, …>` is exempt: an
  // exhaustive map keyed by the type is not a subset anyone chose.
  for (const match of masked.matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*:\s*([^=;\n]*OrgType[^=;\n]*)=\s*/g)) {
    if (inComment(masked, match.index) || match[2].includes("Record<")) continue;
    const after = match.index + match[0].length;
    if (source.slice(after, after + 1) !== "[") continue;
    const region = balanced(masked, after, "[", "]");
    if (region === null) continue;
    report([match.index, region[1]], pick(region), "array");
  }

  // An inline list asked for membership — `[OrgType.A, OrgType.B].includes(org.orgType)`.
  for (const match of masked.matchAll(/\[/g)) {
    if (inComment(masked, match.index)) continue;
    const region = balanced(masked, match.index, "[", "]");
    if (region === null) continue;
    const tail = masked.slice(region[1], region[1] + 12);
    if (!/^\s*\.\s*(includes|has)\s*\(/.test(tail)) continue;
    report(region, pick(region), "list");
  }

  return out;
}

/** Every finding a check can see in the text this file would hold. */
export function check(path: string, source: string): Finding[] {
  const masked = mask(source);
  const out: Finding[] = [];
  if (isSeed(path)) out.push(...seedFindings(path, source, masked, moduleOf(path, source)));
  if (isAuthz(path)) out.push(...authzFindings(path, source, masked));
  if (isAuthz(path) || isService(path)) out.push(...orgTypeFindings(path, source, masked));
  return out;
}

// ---------------------------------------------------------------- the hook

/** The verdict for one write, or null. Called alone and by the dispatcher. */
/** The verdict for one write, given text that has ALREADY been parsed by the subject's validator. */
export function verdict(path: string, source: string | null, added: string | null): Verdict {
  if (source === null) return null;
  let found: Finding[];
  try {
    found = check(path, source).filter((item) => introduced(source, item.region, added));
  } catch {
    return null;                     // a parse this check cannot do allows, never blocks
  }
  if (!found.length) return null;
  const lines = [`Denied — the enablement grammar. ${found.length} finding(s) in ${basename(path)}:`];
  for (const item of found) lines.push(`  [${item.rule}] ${item.message}`);
  lines.push(`  ${REF}`);
  return { deny: lines.join("\n") };
}

/** The verdict for one write, parsed here. Called alone; the dispatcher goes through a subject. */
export function run(input: ToolInput): Verdict {
  const path = input.file_path ?? "";
  if (!path.endsWith(".ts") || !watched(path)) return null;
  const [source, added] = resultingText(input, path);
  return verdict(path, source, added);
}

export function scan(paths: string[]): number {
  let total = 0;
  for (const target of filesUnder(paths)) {
    if (!target.endsWith(".ts") || !watched(target)) continue;
    const source = read(target);
    if (source === null) continue;
    for (const item of check(target, source)) {
      total += 1;
      console.log(`${target}: [${item.rule}] ${item.message}`);
    }
  }
  console.log(`\n${total} enablement-grammar finding(s)`);
  return total ? 1 : 0;
}

export const CHECK = { name: "enablement-grammar", run, watched };

if (runAlone("enablement-grammar.ts")) {
  const argv = process.argv.slice(2);
  if (argv.includes("--stdin")) {
    const event = (await payload()) as Payload | null;
    emit(event ? run(event.tool_input ?? {}) : null);
    process.exit(0);
  }
  const paths = argv.filter((a) => a !== "--stdin");
  process.exit(scan(paths.length ? paths : ["."]));
}
