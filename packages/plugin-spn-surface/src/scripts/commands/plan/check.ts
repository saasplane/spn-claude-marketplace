// RESTATES: spn-foundation docs/04-capabilities/02-support/03-surface/01-standards/03-surface-catalogue/01-common/02-site-page-kinds.md § Page templates as data
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// `spn-surface plan check <plan.json>` — a page plan read against its page kind's template, before any code (RULE.SUPPORT.SURFACE.721).
//
//     spn-surface plan check <plan.json> [--templates <folder>] [--json]
//
// A plan is the page as product and UX decide it: its kind, then its sections in order, each with the part it is, the unit that draws
// it (an existing one it reuses, or a new one with the reason no existing one fits), how many items it holds, how many screens it is
// predicted to stand at 1440 px, the data it reads and the words of its content slots, and the head's predicted height at 1440 and 390 px:
//
//     { "kind": "MARKETING_HOME", "head": { "1440": 720, "390": 780 },
//       "sections": [ { "part": "hero", "unit": "DSFeature", "items": 0, "screens": 1,
//                       "reads": [], "slots": { "title": "Sell your courses" } },
//                     { "part": "faq", "unit": "DSFaqList", "items": 6, "screens": 1.1, "reads": ["questions"], "slots": {} } ] }
//
// `reads` names each thing the section reads, in lower camel case, and is `[]` where it reads nothing. `slots` holds each content
// slot's words, and is `{}` where the section holds none; a slot the template budgets under `text` stays within its `maxChars`.
// `plan write` generates the page from a plan that holds.
//
// The page's parts, their order and the budgets of items and screens are where a page of the kind starts, so what differs from
// them is advice, said on its own line and failing nothing (RULE.SUPPORT.SURFACE.754). A fault is what the plan leaves unsaid
// (a unit, why a new one, its screens, its data and words), words longer than their slot, and a head taller than the kind allows.
//
// The template is the kind's file of `refs/specs/surface/templates/`, the book's `docs/specs/surface/templates/` copied at every build;
// `--templates` names another folder. A fault is one line and the command exits 1 on any; with none it says
// `plan holds`, whatever it advises. It reads only.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { FLAG, UsageFault, VALUE, readWords } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { specsRoot } from "../catalogue/show.ts";

export const describe = "Read a page plan against its page kind's template: its units, data, words and head as faults; its parts, order and budgets as advice";
export const usage = "<plan.json> [--templates <folder>] [--json]";

/** One section of a template, as `docs/specs/surface/templates/` writes it. */
type TemplateSection = { part: string; container?: string; maxScreens: number | null; maxItems: number | null };
/** A page kind's template, the fields a plan is read against. */
export type Template = { kind: string; requiredParts: string[]; sections: TemplateSection[]; head?: { role?: string; maxHeight?: Record<string, number> };
  text?: Record<string, { maxChars?: number | null }> };
/** One section of a plan. */
export type PlanSection = { part?: unknown; unit?: unknown; isNew?: unknown; why?: unknown; items?: unknown; screens?: unknown; reads?: unknown; slots?: unknown };
/** A page plan. */
export type Plan = { kind?: unknown; head?: Record<string, unknown>; sections?: PlanSection[] };

/** The templates of a folder, by kind. A file that is no template is left out; the build validates the book's own. */
export function readTemplates(folder: string): Map<string, Template> {
  const out = new Map<string, Template>();
  if (!existsSync(folder)) return out;
  for (const name of readdirSync(folder).filter((one) => one.endsWith(".json")).sort()) {
    try {
      const held = JSON.parse(readFileSync(join(folder, name), "utf8")) as Template;
      if (typeof held.kind === "string" && Array.isArray(held.sections)) out.set(held.kind, held);
    } catch { /* not a template */ }
  }
  return out;
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** A name a section's `reads` or `slots` gives: lower camel case, since the generated page uses it as written. */
const NAME = /^[a-z][A-Za-z0-9]*$/;

/** The findings of one section's data and words. */
function contentFindings(section: PlanSection, where: string, text: Template["text"]): string[] {
  const out: string[] = [];
  if (!Array.isArray(section.reads)) out.push(`${where} names no \`reads\`: the data it reads, or [] for none`);
  else for (const read of section.reads)
    if (typeof read !== "string" || !NAME.test(read)) out.push(`${where} reads \`${String(read)}\`, which is no lower camel case name`);
  if (typeof section.slots !== "object" || section.slots === null || Array.isArray(section.slots))
    return [...out, `${where} names no \`slots\`: the words it holds, by slot, or {} for none`];
  for (const [slot, words] of Object.entries(section.slots)) {
    const max = text?.[slot]?.maxChars;
    if (!NAME.test(slot)) out.push(`${where} has the slot \`${slot}\`, which is no lower camel case name`);
    else if (typeof words !== "string" || !words.trim()) out.push(`${where} leaves the slot \`${slot}\` without words`);
    else if (isNumber(max) && words.length > max) out.push(`${where} writes ${words.length} characters in \`${slot}\`, and it holds at most ${max}`);
  }
  return out;
}

/** The faults of a plan against its template, one line each, in the plan's order; empty when the plan holds. What is only advice goes into `advice`. */
export function planFindings(plan: Plan, templates: Map<string, Template>, advice: string[] = []): string[] {
  const kind = typeof plan.kind === "string" ? plan.kind : "";
  if (!kind) return ["the plan names no `kind`: name the page kind its template is read for"];
  const template = templates.get(kind);
  if (!template) return [`no template holds the page kind \`${kind}\`: the kinds are ${[...templates.keys()].join(", ") || "none"}`];
  const sections = Array.isArray(plan.sections) ? plan.sections : [];
  if (!sections.length) return ["the plan holds no `sections`: a plan names each section, in order"];
  const out: string[] = [];
  const order = template.sections.map((one) => one.part);
  const parts = sections.map((one) => (typeof one.part === "string" ? one.part : ""));
  for (const part of template.requiredParts)
    if (!parts.includes(part)) advice.push(`the plan has no \`${part}\`, which a ${kind} page usually holds`);
  let last = -1;
  sections.forEach((section, at) => {
    const part = parts[at];
    const where = `section ${at + 1}${part ? ` (\`${part}\`)` : ""}`;
    if (!part) { out.push(`${where} names no \`part\``); return; }
    const place = order.indexOf(part);
    if (place < 0) advice.push(`${where} is no part of a ${kind} page's template: its parts are ${order.join(", ")}`);
    else if (place < last) advice.push(`${where} stands after \`${order[last]}\`, and the template puts it before`);
    last = Math.max(last, place);
    if (typeof section.unit !== "string" || !section.unit.trim()) out.push(`${where} names no \`unit\`: the unit it reuses, or the new one it needs`);
    else if (section.isNew === true && (typeof section.why !== "string" || !section.why.trim()))
      out.push(`${where} needs a new unit, \`${section.unit}\`, and gives no \`why\`: say why no unit of its layer fits`);
    const budget = template.sections[place] ?? { maxItems: null, maxScreens: null };
    if (isNumber(budget.maxItems) && isNumber(section.items) && section.items > budget.maxItems)
      advice.push(`${where} holds ${section.items} items, and a ${kind} page's ${part} holds at most ${budget.maxItems}`);
    if (isNumber(budget.maxScreens) && isNumber(section.screens) && section.screens > budget.maxScreens)
      advice.push(`${where} is predicted at ${section.screens} screens, and its budget is ${budget.maxScreens}`);
    if (isNumber(budget.maxScreens) && !isNumber(section.screens))
      out.push(`${where} predicts no \`screens\`: its budget is ${budget.maxScreens}, read from the units' size models`);
    out.push(...contentFindings(section, where, template.text));
  });
  for (const [width, max] of Object.entries(template.head?.maxHeight ?? {})) {
    const predicted = plan.head?.[width];
    if (isNumber(predicted) && predicted > max) out.push(`the head is predicted at ${predicted} px at ${width}, and a ${kind} head stands at most ${max}`);
  }
  return out;
}

export function run(args: string[]): number {
  const words = readWords(args, { templates: VALUE, json: FLAG });
  const [file, ...more] = words.paths;
  if (!file || more.length) throw new UsageFault(`takes one plan: \`spn-surface plan check ${usage}\`.`);
  let plan: Plan;
  try { plan = JSON.parse(readFileSync(resolve(process.cwd(), file), "utf8")) as Plan; }
  catch (thrown) { throw new UsageFault(`reads \`${file}\` as no JSON: ${(thrown as Error).message}.`); }
  const folder = resolve(process.cwd(), words.value("templates") ?? join(specsRoot(), "templates"));
  const advice: string[] = [];
  const findings = planFindings(plan, readTemplates(folder), advice);
  if (words.given("json")) console.log(JSON.stringify({ plan: file, templates: folder, findings, advice }, null, 2));
  else {
    for (const line of findings) console.log(line);
    for (const line of advice) console.log(`advice: ${line}`);
    if (findings.length) console.log(`${findings.length} finding${findings.length === 1 ? "" : "s"} · exit 1`);
    else console.log(`plan holds — ${file} against ${folder}`);
  }
  return findings.length ? 1 : 0;
}
