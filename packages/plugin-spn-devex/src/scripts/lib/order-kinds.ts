// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Workstream record gates (RULE.DEVEX.AGENT.254)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// What an order knows about its files: the row of each file its entries name, the files that change with them and are not in the order,
// and the answers its REVIEW step owes for each file. Pure over the order and the kinds; it writes nothing.
//
//   called by: commands/workstream/order.ts, lib/record-lifecycle.ts (the brief), lib/order-records.ts (the REVIEW step)

import { kindOf, loadKinds, type FileKind } from "./file-kinds.ts";

/** An entry's file, as far as this needs it. */
export interface OrderFile { repo?: string; path?: string }

/** The questions a REVIEW step answers for each file, in the order they are asked. */
export const QUESTIONS = [
  ["place", "is the file in the right place, under the right name?"],
  ["rules", "does it keep its kind's rules?"],
  ["words", "do its words suit their reader?"],
  ["related", "did the files that change with it change?"],
] as const;

/** The files an order's entries name, as `<repo>:<path>`, each once, in the order they were named. */
export const filesOf = (entries: readonly OrderFile[] = []): string[] =>
  [...new Set(entries.flatMap((one) => (one.repo && one.path ? [`${one.repo}:${one.path}`] : [])))];

const kindFor = (file: string, kinds: readonly FileKind[]): FileKind | null => kindOf(`/${file.replace(":", "/")}`, kinds);

/** The kinds a row's *Goes with* names that no file of the order is. */
export function missingCompanions(file: string, files: readonly string[], kinds: readonly FileKind[] = loadKinds()): string[] {
  const kind = kindFor(file, kinds);
  if (!kind) return [];
  const held = new Set(files.map((one) => kindFor(one, kinds)?.id));
  const named = [...kind.goesWith.matchAll(/`([a-z][a-z-]*)`/g)].map((one) => one[1]);
  return [...new Set(named)].filter((id) => id !== kind.id && !held.has(id) && kinds.some((one) => one.id === id));
}

/** What `order entry add` prints of a file: its kind, its reader, and the companions the order does not hold yet. */
export function entryLines(file: string, files: readonly string[], kinds: readonly FileKind[] = loadKinds()): string[] {
  const kind = kindFor(file, kinds);
  if (!kind) return [`kind · no row names ${file} (\`spn-devex rules show --unknown\`)`];
  const missing = missingCompanions(file, files, kinds);
  return [
    `kind · ${kind.id}${kind.general ? ", general rules only" : ""} · checks: ${kind.groups.join(", ")} · reader: ${kind.reader}`,
    ...(missing.length ? [`goes with, not in this order: ${missing.join(", ")} (${kind.goesWith})`] : []),
  ];
}

/** The brief's part on its files: each file's row, then the questions the REVIEW step answers. Empty where no entry names a file. */
export function briefRows(files: readonly string[], kinds: readonly FileKind[] = loadKinds()): string[] {
  if (!files.length) return [];
  const rows = files.flatMap((file) => {
    const kind = kindFor(file, kinds);
    if (!kind) return [`- \`${file}\`: no row names this path; take the standard of its folder's neighbours and say so in the report.`];
    const missing = missingCompanions(file, files, kinds);
    return [
      `- \`${file}\`: ${kind.id}${kind.general ? ", general rules only" : ""}`,
      `  - Reader: ${kind.reader}`,
      `  - Facts: ${kind.facts}`,
      `  - Goes with: ${kind.goesWith}${missing.length ? ` — not in this order: ${missing.join(", ")}` : ""}`,
      `  - Checks: ${kind.groups.join(", ")}. Rules: ${kind.rules.join(" ") || "none named"}. Read \`spn-devex rules show --path ${file.split(":")[1]}\` before writing it.`,
    ];
  });
  return ["## Files and their rows", ...rows, "", "Before you hand back, ask of each file:", ...QUESTIONS.map(([name, asks]) => `- ${name}: ${asks}`), ""];
}

/** The form of the file `--review` reads, filled with the order's files. */
export const reviewForm = (files: readonly string[]): string =>
  files.map((file) => [`## ${file}`, ...QUESTIONS.map(([name]) => `- ${name}: ok`)].join("\n")).join("\n\n");

/**
 * The REVIEW step's answers against the order's files: what is missing, and the findings that carry an answer. An answer is `ok`, `n/a`,
 * or a finding followed by `→` (or `->`) and what was done about it.
 */
export function reviewAnswers(files: readonly string[], text: string): { faults: string[]; findings: string[] } {
  const sections = new Map<string, Map<string, string>>();
  let at: Map<string, string> | null = null;
  for (const line of text.split("\n")) {
    const head = /^##\s+`?([^`]+?)`?\s*$/.exec(line);
    if (head) { at = new Map(); sections.set(head[1], at); continue; }
    const answer = /^-\s+([a-z]+):\s*(.*?)\s*$/.exec(line);
    if (answer && at) at.set(answer[1], answer[2]);
  }
  const faults: string[] = [];
  const findings: string[] = [];
  for (const file of files) {
    const answers = sections.get(file);
    if (!answers) { faults.push(`${file} is not answered`); continue; }
    for (const [name] of QUESTIONS) {
      const answer = answers.get(name) ?? "";
      if (!answer) faults.push(`${file} has no answer for \`${name}\``);
      else if (answer === "ok" || answer === "n/a") continue;
      else if (!/(?:→|->)\s*\S/.test(answer)) faults.push(`${file} \`${name}\` has a finding with no answer: "${answer}"`);
      else findings.push(`${file} ${name}: ${answer}`);
    }
  }
  return { faults, findings };
}
