// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/06-blocks.md
// The chapters are the source of truth; a rule change is edited there first, then here.
//
// The catalogue and a language as generated regions (`docs face write --block surface-catalogue|surface-design-language`):
// one reader, one resolver, one frame. Nothing is read or written here; `face` places the markers.

import { existsSync, readFileSync } from "node:fs";
import { keyInWords } from "./render.ts";
import { basename, dirname, join } from "node:path";
import { catalogueFolderOf, legacyCatalogue, readCatalogueFolder } from "../../../../plugin-support-lib/src/lib/surface-catalogue-folder.ts";

/** What a kind is in a language: the contract's `SPSurfaceItemStateType`. */
export type State = "PICKED" | "INHERITED" | "CUSTOMISED" | "NEW" | "NOT_USED";
export type Source = "OWN" | "INHERITED" | "NONE";
type Json = unknown;
type Obj = Record<string, Json>;

export type Kind = { code: string; title: string; description?: string; floor?: boolean; definedIn?: string; config?: Obj; guidance?: Obj; cases?: Json };
export type PartOutline = { code: string; title: string; description: string; holds: string; values: Record<string, string[]> };
export type GroupOutline = { code: string; title: string; description: string; parts: PartOutline[] };
export type CategoryOutline = { family: string; person: string; description: string };
export type Outline = { groups: GroupOutline[]; categories: Record<string, CategoryOutline>; partNotes: Record<string, Record<string, { none?: string }>> };
export type Catalogue = { version: string; outline: Outline; categories: Record<string, Record<string, Kind[]>> };

const isObj = (v: Json): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: Json): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** One line, as a catalog row carries it: runs of space are one, and a ` | ` would split the row. */
const clean = (s: Json): string => String(s).replace(/\s+/g, " ").replace(/ \| /g, " / ").trim();
const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);

// ---------------------------------------------------------------------------- the reader

/** The catalogue's folder, `docs/specs/surface/catalogue/` (or its `spcatalogue.json`), or the reasons it cannot be drawn. */
export function readCatalogue(path: string): { catalogue: Catalogue | null; problems: string[] } {
  const folder = catalogueFolderOf(path);
  if (!existsSync(folder)) return { catalogue: null, problems: [`${folder} does not exist`] };
  const read = readCatalogueFolder(folder);
  if (!read.catalogue) return { catalogue: null, problems: read.problems };
  return checkCatalogue(legacyCatalogue(read.catalogue));
}

export function checkCatalogue(raw: Json): { catalogue: Catalogue | null; problems: string[] } {
  const problems: string[] = [];
  if (!isObj(raw)) return { catalogue: null, problems: ["the catalogue is not an object"] };
  const outline = raw.outline;
  if (!isObj(outline) || !Array.isArray(outline.groups) || !isObj(outline.categories)) problems.push("`outline` is missing: it holds `groups`, `categories` and `partNotes`, the outline the contract states");
  if (!isObj(raw.categories)) problems.push("`categories` is missing");
  if (problems.length) return { catalogue: null, problems };
  const o = outline as unknown as Outline;
  const cats = raw.categories as Record<string, Record<string, Kind[]>>;
  const parts = o.groups.flatMap((g) => g.parts.map((p) => ({ group: g.code, ...p })));
  for (const [cat, byPart] of Object.entries(cats)) {
    if (!o.categories[cat]) problems.push(`category ${cat} has no entry in \`outline.categories\``);
    for (const p of parts.filter((p) => p.group !== "SHARED"))
      if (!Array.isArray(byPart[p.code])) problems.push(`${cat}.${p.code} is missing`);
  }
  for (const cat of Object.keys(o.categories)) if (!cats[cat]) problems.push(`\`outline.categories\` names ${cat}, which \`categories\` lacks`);
  for (const g of o.groups) for (const p of g.parts) if (!p.title || !p.description) problems.push(`outline part ${p.code} has no title or description`);
  if (problems.length) return { catalogue: null, problems };
  return { catalogue: { version: typeof raw.version === "string" ? raw.version : "", outline: o, categories: cats }, problems: [] };
}

// ---------------------------------------------------------------------------- a language, read as §5 states it

/** What a category's part takes of the catalogue's kinds: the three verbs and the left-out list (the book's `kinds`). */
export type Kinds = { isPickAll?: boolean; pick?: string[]; customize?: Array<{ code: string; change?: string; config?: Obj }>; add?: Array<{ to: string; case: Obj }>; notUsed?: string[] };
/** A part's decision: four keys, and `kinds` is null for a Shared part and for one that is INHERITED or NONE. */
export type Decision = { source?: Source; why?: string | null; values?: Obj | null; kinds?: Kinds | null };
export type Spec = {
  name: string; extends: string | null;
  domain: { product: string; records: string[]; reads: string };
  references: Array<Obj>;
  shared: Record<string, Decision>;
  categories: Record<string, Record<string, Decision> & { family?: string; person?: string; from?: string }>;
  gaps: Record<string, Json[] | { source?: Source; why?: string; cases?: Json[] }>;
};

/** A gap is a list of cases, or a part-shaped object holding them in `cases` with the why of an empty one. */
function gapCases(g: Json): Json[] | null {
  if (Array.isArray(g)) return g;
  return isObj(g) && Array.isArray(g.cases) ? g.cases : null;
}

const SPEC_TOP = ["name", "extends", "domain", "references", "shared", "categories", "gaps"];
/** A language may name the dataset its samples read (`"dataset": "atelier"`); a language that names none inherits its parent's. Its `flows`, and a category's, are data a site draws (RULE.SUPPORT.SURFACE.714): these pages draw none. */
const SPEC_OPTIONAL = ["dataset", "flows"];
const DECISION_KEYS = ["source", "why", "values", "kinds"];
const KINDS_KEYS = ["isPickAll", "pick", "customize", "add", "notUsed"];

/** A language file against §5's shape and nothing else: what the old shape (site, app, serves, lower-case parts) fails on is named line by line. */
export function checkSpec(raw: Json, outline: Outline): { spec: Spec | null; problems: string[] } {
  const problems: string[] = [];
  if (!isObj(raw)) return { spec: null, problems: ["the spec is not an object"] };
  // `version` is read and ignored for one release: a language only grows and carries none (RULE.SUPPORT.SURFACE.630).
  for (const k of Object.keys(raw)) if (!SPEC_TOP.includes(k) && !SPEC_OPTIONAL.includes(k) && k !== "version") problems.push(`\`${k}\` is not a key of a language (${[...SPEC_TOP, ...SPEC_OPTIONAL].join(", ")})`);
  if ("dataset" in raw && typeof raw.dataset !== "string") problems.push("`dataset` is the name of a dataset");
  for (const k of SPEC_TOP) if (!(k in raw)) problems.push(`\`${k}\` is missing`);
  if (typeof raw.name !== "string") problems.push("`name` is not a string");
  if (raw.extends !== null && typeof raw.extends !== "string") problems.push("`extends` is null or the parent's name");
  if (isObj(raw.domain)) {
    for (const k of Object.keys(raw.domain)) if (!["product", "records", "reads"].includes(k)) problems.push(`\`domain.${k}\` is not a key of a domain (product, records, reads)`);
    if (typeof raw.domain.product !== "string") problems.push("`domain.product` is not a string");
    if (!Array.isArray(raw.domain.records)) problems.push("`domain.records` is not a list");
    if (typeof raw.domain.reads !== "string") problems.push("`domain.reads` is not a string");
  } else if ("domain" in raw) problems.push("`domain` is not an object");
  if ("references" in raw && !Array.isArray(raw.references)) problems.push("`references` is not a list");
  const sharedParts = outline.groups.find((g) => g.code === "SHARED")?.parts.map((p) => p.code) ?? [];
  const decision = (where: string, d: Json, kindsAllowed: boolean): void => {
    if (!isObj(d)) { problems.push(`\`${where}\` is not a decision`); return; }
    for (const k of Object.keys(d)) if (!DECISION_KEYS.includes(k)) problems.push(`\`${where}.${k}\` is not a key of a decision (${DECISION_KEYS.join(", ")})`);
    if (d.source !== undefined && !["OWN", "INHERITED", "NONE"].includes(d.source as string)) problems.push(`\`${where}.source\` is OWN, INHERITED or NONE`);
    if (d.values !== undefined && !isObj(d.values)) problems.push(`\`${where}.values\` is not an object`);
    if (isObj(d.values) && typeof d.values.mtype !== "string") problems.push(`\`${where}.values.mtype\` names the part`);
    if (d.why !== undefined && d.why !== null && typeof d.why !== "string") problems.push(`\`${where}.why\` is a string or null`);
    if (d.values !== undefined && d.values !== null && !isObj(d.values)) problems.push(`\`${where}.values\` is not an object or null`);
    const ks = d.kinds;
    if (ks === undefined || ks === null) return;
    if (!kindsAllowed) { problems.push(`\`${where}.kinds\` is null in a Shared part, which has no kinds`); return; }
    if (!isObj(ks)) { problems.push(`\`${where}.kinds\` is null or an object`); return; }
    for (const k of Object.keys(ks)) if (!KINDS_KEYS.includes(k)) problems.push(`\`${where}.kinds.${k}\` is not a key of kinds (${KINDS_KEYS.join(", ")})`);
    if (ks.isPickAll !== undefined && typeof ks.isPickAll !== "boolean") problems.push(`\`${where}.kinds.isPickAll\` is true or false`);
    for (const k of ["pick", "notUsed"]) if (ks[k] !== undefined && !(Array.isArray(ks[k]) && (ks[k] as Json[]).every((c) => typeof c === "string"))) problems.push(`\`${where}.kinds.${k}\` is a list of codes`);
    if (ks.isPickAll === true && Array.isArray(ks.pick) && ks.pick.length) problems.push(`\`${where}.kinds.pick\` is empty where isPickAll is true`);
    for (const k of ["pick", "notUsed"]) for (const c of Array.isArray(ks[k]) ? (ks[k] as Json[]) : []) if (typeof c === "string" && c.split(".").length > 2) problems.push(`\`${where}.kinds.${k}\`: ${c} is more than KIND.CASE`);
    if (ks.customize !== undefined && !Array.isArray(ks.customize)) problems.push(`\`${where}.kinds.customize\` is a list`);
    for (const c of Array.isArray(ks.customize) ? ks.customize : []) {
      if (!isObj(c) || typeof c.code !== "string") problems.push(`\`${where}.kinds.customize\` entries hold a code, a change and a config`);
      else {
        for (const k of Object.keys(c)) if (!["code", "change", "config"].includes(k)) problems.push(`\`${where}.kinds.customize.${k}\` is not a key of a customisation (code, change, config)`);
        if (c.code.split(".").length > 2) problems.push(`\`${where}.kinds.customize\`: ${c.code} is more than KIND.CASE`);
      }
    }
    if (ks.add !== undefined && !Array.isArray(ks.add)) problems.push(`\`${where}.kinds.add\` is a list`);
    for (const a of Array.isArray(ks.add) ? ks.add : []) {
      if (!isObj(a) || typeof a.to !== "string" || !isObj(a.case)) problems.push(`\`${where}.kinds.add\` entries hold \`to\` (the kind) and \`case\` (the case whole)`);
      else for (const k of Object.keys(a)) if (!["to", "case"].includes(k)) problems.push(`\`${where}.kinds.add.${k}\` is not a key of an addition (to, case)`);
    }
  };
  if (isObj(raw.shared)) {
    for (const [k, d] of Object.entries(raw.shared)) {
      if (!sharedParts.includes(k)) problems.push(`\`shared.${k}\` is not a shared part (${sharedParts.join(", ")})`);
      else decision(`shared.${k}`, d, false);
    }
  } else if ("shared" in raw) problems.push("`shared` is not an object");
  const styled = outline.groups.filter((g) => g.code !== "SHARED").flatMap((g) => g.parts.map((p) => p.code));
  if (isObj(raw.categories)) {
    for (const [cat, byPart] of Object.entries(raw.categories)) {
      if (!isObj(byPart)) { problems.push(`\`categories.${cat}\` is not an object`); continue; }
      const fresh = !outline.categories[cat];
      if (fresh) for (const k of ["family", "person", "from"]) if (typeof byPart[k] !== "string") problems.push(`\`categories.${cat}.${k}\`: a category of its own names its family, person and from`);
      for (const [k, d] of Object.entries(byPart)) {
        if (fresh && ["family", "person", "from"].includes(k)) continue;
        if (k === "flows") continue;
        if (!styled.includes(k)) problems.push(`\`categories.${cat}.${k}\` is not a part (${styled.join(", ")})`);
        else decision(`categories.${cat}.${k}`, d, true);
      }
    }
  } else if ("categories" in raw) problems.push("`categories` is not an object");
  if (isObj(raw.gaps)) {
    for (const k of ["notInTheLanguage", "designSystemGaps", "whatTheAgentMustAsk"]) if (!gapCases(raw.gaps[k])) problems.push(`\`gaps.${k}\` is a list, or { source, why, cases[] }`);
  } else if ("gaps" in raw) problems.push("`gaps` is not an object");
  return problems.length ? { spec: null, problems } : { spec: raw as unknown as Spec, problems: [] };
}

/** `surface@1` → its name and major. */
export function parentRef(extendsRef: string): { name: string; major: string } | null {
  const m = /^([a-z][\w-]*)(?:@(\d+))?$/.exec(extendsRef);
  return m ? { name: m[1], major: m[2] ?? "" } : null;
}

/** The chain of languages, the root first, each read from its folder's `spdl.json` beside the spec's folder or in the languages folder. */
export function readChain(specFile: string, outline: Outline, otherFolders: string[]): { chain: Spec[]; problems: string[] } {
  const chain: Spec[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  let file = specFile;
  for (;;) {
    if (!existsSync(file)) { problems.push(`${file} does not exist`); break; }
    let raw: Json;
    try { raw = JSON.parse(readFileSync(file, "utf8")); } catch (e) { problems.push(`${file} is not JSON: ${(e as Error).message}`); break; }
    const { spec, problems: p } = checkSpec(raw, outline);
    if (!spec) { problems.push(...p.map((x) => `${basename(file)}: ${x}`)); break; }
    if (seen.has(spec.name)) { problems.push(`${spec.name} extends itself through a cycle`); break; }
    seen.add(spec.name);
    chain.unshift(spec);
    if (spec.extends === null) break;
    const ref = parentRef(spec.extends);
    if (!ref) { problems.push(`${spec.name}: \`extends\` "${spec.extends}" names no parent`); break; }
    // A language is a folder, `<name>/spdl.json`; the older `<name>/<name>.spdl.json` and flat `<name>.spdl.json` are read for one release.
    // Surface's own language was named `surface` and is now `base`: a child that still extends `surface` finds `base`.
    const names = ref.name === "surface" ? ["base", "surface"] : [ref.name];
    const next = [dirname(file), dirname(dirname(file)), ...otherFolders].flatMap((d) => names.flatMap((name) => [join(d, name, "spdl.json"), join(d, name, `${name}.spdl.json`), join(d, `${name}.spdl.json`)])).find(existsSync);
    if (!next) { problems.push(`${spec.name} extends ${spec.extends}, whose folder ${ref.name}/spdl.json is in none of: ${[dirname(dirname(file)), ...otherFolders].join(", ")}`); break; }
    file = next;
  }
  if (!problems.length && chain[0].extends !== null) problems.push("the chain does not end in a language that extends null");
  return { chain, problems };
}

// ---------------------------------------------------------------------------- the resolver

export type ResolvedKind = { kind: Kind; state: State; definedIn: string; change?: string; was?: State };
export type ResolvedValue = { key: string; value: Json; source: "OWN" | "INHERITED"; definedIn: string };
export type ResolvedPart = { code: string; title: string; source: Source; why?: string; kinds: ResolvedKind[]; values: ResolvedValue[] };
export type ResolvedCategory = { code: string; description: string; fresh: boolean; wholly: boolean; parts: ResolvedPart[] };
export type Resolved = { spec: Spec; parent: string | null; shared: ResolvedPart[]; categories: ResolvedCategory[]; problems: string[] };

const casesOf = (k: Kind): string[] => (Array.isArray(k.cases) ? (k.cases as Obj[]).map((c) => String(c.code)) : []);

type Entry = { kind: Kind; state: State; definedIn: string; change?: string };

/** A part's values merged key by key down the chain; the leaf's own keys are OWN, every other key INHERITED from the language that set it last. */
function mergeValues(decisions: Array<{ lang: string; d: Decision | undefined }>): { values: ResolvedValue[]; why?: string } {
  const merged = new Map<string, { value: Json; definedIn: string }>();
  let why: string | undefined;
  for (const { lang, d } of decisions) {
    if (!d) continue;
    if (d.why) why = d.why;
    for (const [k, v] of Object.entries(d.values ?? {})) if (k !== "mtype" && k !== "provenance") merged.set(k, { value: v, definedIn: lang });
  }
  const leaf = decisions[decisions.length - 1].lang;
  return { values: [...merged].map(([key, { value, definedIn }]) => ({ key, value, definedIn, source: definedIn === leaf ? "OWN" as const : "INHERITED" as const })), why };
}

/** catalogue → each parent in turn → the language: the one tree every reader takes (contract §6). */
export function resolve(catalogue: Catalogue, chain: Spec[]): Resolved {
  const problems: string[] = [];
  const leaf = chain[chain.length - 1];
  const outline = catalogue.outline;
  const sharedGroup = outline.groups.find((g) => g.code === "SHARED");
  const styled = outline.groups.filter((g) => g.code !== "SHARED").flatMap((g) => g.parts);

  const shared: ResolvedPart[] = (sharedGroup?.parts ?? []).map((p) => {
    const decisions = chain.map((spec) => ({ lang: spec.name, d: spec.shared[p.code] }));
    const { values, why } = mergeValues(decisions);
    const own = decisions[decisions.length - 1].d;
    const source: Source = own?.source ?? (chain.length === 1 ? "NONE" : "INHERITED");
    return { code: p.code, title: p.title, source, why, kinds: [], values };
  });

  const cats = [...Object.keys(catalogue.categories), ...[...new Set(chain.flatMap((s) => Object.keys(s.categories)))].filter((c) => !catalogue.categories[c])];
  const categories: ResolvedCategory[] = cats.map((cat) => {
    const fresh = !catalogue.categories[cat];
    const fromSpec = chain.map((s) => s.categories[cat]).find(Boolean);
    const description = fresh ? `${fromSpec?.family?.toLowerCase() ?? "?"} for ${cap(String(fromSpec?.person ?? "?").toLowerCase())}, from ${fromSpec?.from ?? "?"}` : catalogue.outline.categories[cat].description;
    const parts: ResolvedPart[] = styled.map((p) => {
      const entries = new Map<string, Entry>();
      const base = catalogue.categories[cat]?.[p.code] ?? [];
      const order: string[] = base.map((k) => k.code);
      chain.forEach((spec, i) => {
        let d = spec.categories[cat]?.[p.code] as Decision | undefined;
        const root = i === 0;
        const touch = (code: string, state: State, extra: Partial<Entry> = {}): void => {
          const had = entries.get(code);
          const kind = had?.kind ?? base.find((k) => k.code === code);
          if (!kind) { problems.push(`${spec.name}: ${cat}.${p.code} names ${code}, which the catalogue and its parents lack`); return; }
          entries.set(code, { kind, state, definedIn: spec.name, ...extra });
        };
        if (root) for (const k of base) entries.set(k.code, { kind: k, state: "PICKED", definedIn: spec.name });
        if (!d) return;
        if (d.source === "NONE") { for (const code of entries.keys()) touch(code, "NOT_USED"); return; }
        if (d.source === "INHERITED") return;
        const ks = d.kinds;
        if (!ks) return;
        // A name is a KIND or a KIND.CASE; a kind the part lacks, a case its kind lacks, or a path of more than two parts is a problem.
        const named = (code: string, verb: string): { kind: string; caseCode?: string } | null => {
          const bits = code.split(".");
          if (bits.length > 2) { problems.push(`${spec.name}: ${cat}.${p.code} ${verb} ${code}, which is more than KIND.CASE`); return null; }
          const kindCode = bits[0];
          const had = entries.get(kindCode);
          if (!had) { problems.push(`${spec.name}: ${cat}.${p.code} ${verb} ${code}, which the catalogue and its parents lack`); return null; }
          if (bits[1] !== undefined && !casesOf(had.kind).includes(bits[1])) { problems.push(`${spec.name}: ${cat}.${p.code} ${verb} ${code}, but ${kindCode} has no case ${bits[1]}`); return null; }
          return { kind: kindCode, caseCode: bits[1] };
        };
        if (ks.isPickAll === true) for (const code of [...entries.keys()]) touch(code, "PICKED");
        else if (Array.isArray(ks.pick) && ks.pick.length) {
          const picked = new Set<string>();
          for (const code of ks.pick) { const n = named(code, "picks"); if (n) picked.add(n.kind); }
          for (const code of [...entries.keys()]) touch(code, picked.has(code) ? "PICKED" : "NOT_USED");
        }
        for (const c of ks.customize ?? []) {
          const n = named(c.code, "customises");
          if (!n) continue;
          const had = entries.get(n.kind) as Entry;
          if (had.kind.floor) problems.push(`${spec.name}: ${cat}.${p.code} customises ${c.code}, a floor kind`);
          const kind: Kind = { ...had.kind, config: { ...(had.kind.config ?? {}), ...(c.config ?? {}) } };
          entries.set(n.kind, { kind, state: "CUSTOMISED", definedIn: spec.name, change: c.change });
        }
        for (const a of ks.add ?? []) {
          const caseCode = typeof a.case?.code === "string" ? a.case.code : "";
          const had = entries.get(a.to);
          if (had) {
            if (casesOf(had.kind).includes(caseCode)) { problems.push(`${spec.name}: ${cat}.${p.code} adds ${a.to}.${caseCode}, which already exists`); continue; }
            const kind: Kind = { ...had.kind, cases: [...(Array.isArray(had.kind.cases) ? had.kind.cases : []), a.case] };
            entries.set(a.to, { kind, state: had.state === "PICKED" || had.state === "INHERITED" ? "CUSTOMISED" : had.state, definedIn: spec.name, change: `adds the case ${caseCode}` });
          } else {
            // The book states `to` as the kind an entry joins; a kind the chain lacks is a new kind of that code, holding the case.
            entries.set(a.to, { kind: { code: a.to, title: cap(a.to.toLowerCase().replace(/_/g, " ")), cases: [a.case] }, state: "NEW", definedIn: spec.name });
            order.push(a.to);
          }
        }
        for (const code of ks.notUsed ?? []) {
          const n = named(code, "leaves out");
          if (!n) continue;
          if (n.caseCode === undefined) touch(n.kind, "NOT_USED");
          else {
            const had = entries.get(n.kind) as Entry;
            const kind: Kind = { ...had.kind, cases: (had.kind.cases as Obj[]).filter((c) => c.code !== n.caseCode) };
            entries.set(n.kind, { kind, state: had.state === "PICKED" || had.state === "INHERITED" ? "CUSTOMISED" : had.state, definedIn: spec.name, change: `leaves out the case ${n.caseCode}` });
          }
        }
      });
      const kinds: ResolvedKind[] = order.filter((c) => entries.has(c)).map((code) => {
        const e = entries.get(code) as Entry;
        // A kind this language says nothing about is INHERITED, and says what the parent made of it.
        return e.definedIn === leaf.name ? { kind: e.kind, state: e.state, definedIn: e.definedIn, change: e.change } : { kind: e.kind, state: "INHERITED" as State, definedIn: e.definedIn, was: e.state, change: e.change };
      });
      const decisions = chain.map((spec) => ({ lang: spec.name, d: spec.categories[cat]?.[p.code] as Decision | undefined }));
      const { values, why } = mergeValues(decisions);
      const own = decisions[decisions.length - 1].d;
      const source: Source = own?.source ?? (chain.length === 1 ? "OWN" : "INHERITED");
      return { code: p.code, title: p.title, source, why, kinds, values };
    });
    const wholly = chain.length > 1 && !fresh && !chain[chain.length - 1].categories[cat];
    return { code: cat, description, fresh, wholly, parts };
  });
  return { spec: leaf, parent: leaf.extends, shared, categories, problems };
}

// ---------------------------------------------------------------------------- the frame, one for both blocks

/** The facts a kind's config puts on its row, in the order the stand-in wrote them. */
function configFacts(part: string, kind: Kind): Array<[string, string]> {
  const c = (kind.config ?? {}) as Obj;
  const out: Array<[string, string]> = [["Code", `[${kind.code}]` + (kind.floor ? " [FLOOR]" : "")]];
  const text = (v: Json): string => (Array.isArray(v) ? v.join(", ") : String(v));
  if (part === "PAGES") {
    if ("level" in c) out.push(["Level", text(c.level)]);
    if (Array.isArray(c.sections) && c.sections.length) out.push(["Sections", c.sections.join(" → ")]);
    else if (c.tree) out.push(["Sections", "Tree"]);
  } else if (part === "CONTAINERS") {
    for (const k of ["unit", "size", "color"]) if (k in c) out.push([cap(k), text(c[k])]);
  } else if (part === "LAYOUTS") {
    if ("unit" in c) out.push(["Unit", text(c.unit)]);
  } else if (part === "MEDIA") {
    if ("framing" in c) out.push(["Framing", text(c.framing)]);
  }
  return out;
}

/** The detail lines a row opens to: For, Choose when, Not when (a case each, condition → instead), Rules. */
function guidanceLines(kind: Kind): Array<[string, string]> {
  const g = (kind.guidance ?? {}) as Obj;
  const out: Array<[string, string]> = [];
  const persons = isObj(g.for) ? strings(g.for.persons) : [];
  if (persons.length) out.push(["For", persons.map(cap).map((x) => x.toLowerCase()).map(cap).join(" · ")]);
  if (g.chooseWhen) out.push(["Choose when", clean(g.chooseWhen as string)]);
  for (const c of (Array.isArray(g.notWhen) ? g.notWhen : []) as Obj[])
    out.push(["Not when", clean(c.condition as string) + (c.instead ? ` → ${clean(c.instead as string)}` : "")]);
  const rules = strings(g.rules);
  if (rules.length) out.push(["Rules", rules.join(" ")]);
  return out;
}

/** A title that opens with a digit reads as a condition (rule 549): use the code's own words. */
function kindName(kind: Kind): string {
  if (!/^\d/.test(kind.title)) return kind.title;
  return kind.code === "THREE_D" ? "Three-dimensional" : cap(kind.code.replace(/_/g, " ").toLowerCase());
}

function kindLine(kind: Kind): string {
  const g = (kind.guidance ?? {}) as Obj;
  return clean(kind.description || (g.chooseWhen as string) || "");
}

const ITEMS = ":::items{view=rows}";
const END = ":::";

/** One record of a list: its name in bold, and its line after a dash where it has one. */
const record = (title: string, line?: string): string => `- **${title}**${line ? ` — ${line}` : ""}`;

/** One fact under a record. */
const fact = (key: string, value: string): string => `  - ${key}: ${value}`;

/** A block's attribute in the quotes its value leaves free. */
const quoted = (value: string): string => (value.includes('"') ? `'${value.replace(/'/g, "’")}'` : `"${value}"`);

/** A code in words: `CHILD_SECTION_WITH_POINTS` is "child section with points". */
const inWords = (code: string): string => code.replace(/_/g, " ").toLowerCase();

/**
 * The rest of a kind's entry in the catalogue, drawn once, in the kind's own place: its units, placement and style as JSON facts (each opens as the tree chip and its
 * dialog), its default case, level and order in words, and one line for each case with its `when` and, where PLANNED, the unit it needs.
 */
function entryLines(kind: Obj): string[] {
  const out: string[] = [];
  const empty = (v: Json): boolean => v === undefined || v === null || v === "" || (isObj(v) && !Object.keys(v).length) || (Array.isArray(v) && !v.length);
  const placement = isObj(kind.placement) ? kind.placement : {};
  for (const [key, value] of [["Units", kind.units], ["Placement", kind.placement], ["Style", kind.style]] as Array<[string, Json]>) if (!empty(value)) out.push(fact(key, `\`${compact(value)}\``));
  if (typeof kind.defaultCase === "string") out.push(fact("Default case", inWords(kind.defaultCase)));
  else if (Array.isArray(kind.cases) && kind.cases.length) out.push(fact("Default case", "the kind's own arrangement"));
  if (typeof placement.level === "string" || typeof placement.level === "number") out.push(fact("At level", `${typeof placement.level === "string" ? inWords(placement.level) : placement.level}`));
  if (Array.isArray(kind.order) && kind.order.length)
    out.push(fact("Order", kind.order.map((e) => (typeof e === "string" ? cap(inWords(e)) : isObj(e) ? `${cap(inWords(String(e.kind)))} (${inWords(String(e.case))})` : "")).join(" → ")));
  for (const c of (Array.isArray(kind.cases) ? kind.cases : []) as Obj[]) {
    const needs = c.status === "PLANNED" && c.missing ? ` Planned: needs ${clean(c.missing as string)}.` : "";
    out.push(fact("Case", `${cap(inWords(String(c.code)))} | ${clean(c.when ?? "")}${needs}`));
  }
  return out;
}

/** A tab's list of kinds. `resolved` carries a language's states; the catalogue passes none and the rows are the stand-in's. */
function kindList(part: string, kinds: Array<{ kind: Kind; state?: State; definedIn?: string; change?: string; was?: State }>, anchors?: { category: string; seen: Set<string> }): string {
  const rows = [ITEMS];
  // The keys count across the whole list, one column each (RULE.DEVEX.WORKSPACE.576): where any row carries From or Change, every
  // row's config stands as one Config fact, so the list names three keys at most.
  const anyOwn = kinds.some(({ state, definedIn, change }) => (state === "INHERITED" && definedIn) || change);
  for (const { kind, state, definedIn, change, was } of kinds) {
    const line = kindLine(kind);
    const whole = kind as unknown as Obj;
    const planned = anchors && whole.status === "PLANNED";
    const needs = anchors && whole.missing ? ` Planned: needs ${clean(whole.missing as string)}.` : "";
    rows.push(record(kindName(kind), `${line}${needs}`.trim()));
    // The catalogue gives each kind's entry an anchor, `<category>-<kind>` in lower case with hyphens, which a sample's note links to; a kind that stands in a second part of a category keeps the first part's.
    const anchor = anchors ? `${anchors.category}-${kind.code}`.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "";
    if (anchor && !anchors!.seen.has(anchor)) { anchors!.seen.add(anchor); rows.push(fact("Anchor", anchor)); }
    const facts = configFacts(part, kind);
    // The first fact that is only tags is the row's badge, so the state stands in it beside the code.
    rows.push(fact(facts[0][0], `${facts[0][1]}${state ? ` [${state}]` : ""}${planned ? " [PLANNED]" : ""}`));
    // A LIST HOLDS UP TO THREE FACTS BESIDE ITS BADGE (RULE.DEVEX.WORKSPACE.576): with From or Change on the row, the config stands as one fact.
    const own: Array<[string, string]> = [];
    if (state === "INHERITED" && definedIn) own.push(["From", `${definedIn}${was && was !== "PICKED" ? ` (${was.toLowerCase().replace("_", " ")})` : ""}`]);
    if (change) own.push(["Change", clean(change)]);
    const config = facts.slice(1);
    const merged: Array<[string, string]> = anyOwn && config.length ? [["Config", config.map(([k, v]) => `${k} ${v}`).join(" · ")]] : config;
    for (const [k, v] of [...own, ...merged]) rows.push(fact(k, v));
    for (const [k, v] of guidanceLines(kind)) rows.push(fact(k, v));
    if (anchors) rows.push(...entryLines(whole));
  }
  rows.push(END);
  return rows.join("\n");
}

/** An empty part is one row of the list: "None defined yet" and, after it, the part's own reason. */
function emptyList(none: string | undefined): string {
  const [head, ...rest] = (none ?? "none defined yet").split(": ");
  return [ITEMS, record(cap(head), rest.join(": ")), END].join("\n");
}

/** A value on one line, with a space after each comma outside a string so a long one can wrap. */
const compact = (v: Json): string => (typeof v === "string" ? v : JSON.stringify(v)).replace(/`/g, "'").replace(/("(?:[^"\\]|\\.)*")|,/g, (m, str) => (str ? m : ", "));

/** A part's values under its list: one row a key, tagged OWN or INHERITED; the part's why stands once, in its source line. */
function valueList(values: ResolvedValue[]): string {
  const rows = [ITEMS];
  for (const v of values) {
    rows.push(record(keyInWords(v.key)));
    rows.push(fact("Source", `[${v.source}]`));
    if (v.source === "INHERITED") rows.push(fact("From", `${v.definedIn}`));
    rows.push(fact("Value", `\`${clean(compact(v.value))}\``));
  }
  rows.push(END);
  return rows.join("\n");
}

/** A group is one panel: its name and one line, holding one tabs block, a tab to a part. */
function groupPanel(name: string, description: string, tabs: Array<{ label: string; body: string }>): string {
  const body = tabs.map((t) => `::::tab[${t.label}]\n${t.body}\n::::`).join("\n");
  return `::::::panel[${name}]{description=${quoted(description)}}\n:::::tabs{look=line}\n${body}\n:::::\n::::::`;
}

/** The Shared panel of the catalogue: a tab for each part, with the value keys a language sets it under. */
function catalogueShared(outline: Outline): string {
  const group = outline.groups.find((g) => g.code === "SHARED") as GroupOutline;
  const tabs = group.parts.map((p) => {
    const seen: string[] = [];
    for (const keys of Object.values(p.values)) for (const k of keys) if (!seen.includes(k)) seen.push(k);
    return { label: p.title, body: [ITEMS, record(p.title, `${cap(p.description)}. Values only, set by each language`), fact("Value keys", seen.map((k) => `\`${k}\``).join(" ")), END].join("\n") };
  });
  return groupPanel("Shared", clean(group.description), tabs);
}

/** The Shared panel of a language: a tab for each part holding the values tagged OWN or INHERITED. */
function languageShared(outline: Outline, shared: ResolvedPart[]): string {
  const group = outline.groups.find((g) => g.code === "SHARED") as GroupOutline;
  const tabs = shared.map((p) => ({ label: p.title, body: `${sourceLine(p)}\n\n${p.values.length ? valueList(p.values) : emptyList(p.source === "NONE" ? `none used${p.why ? `: ${p.why}` : ""}` : "inherited whole: nothing differs")}` }));
  return groupPanel("Shared", clean(group.description), tabs);
}

/** Who fills a part, as a one-row list: the source as a tag and the part's why as its words. */
function sourceLine(p: ResolvedPart): string {
  return [ITEMS, record("Source of this part", p.why ? clean(p.why) : ""), fact("Filled by", `[${p.source}]`), END].join("\n");
}

/** The catalogue: Shared, then each category's heading with its Structure and Style panels, then the JSON in a fold. */
export function renderCatalogue(catalogue: Catalogue, jsonPath: string): string {
  const { outline } = catalogue;
  const out: string[] = [catalogueShared(outline), ""];
  for (const [cat, byPart] of Object.entries(catalogue.categories)) {
    const seen = new Set<string>();
    out.push(`### ${cat}`, "", `${cap(clean(outline.categories[cat].description.split(", who")[0]))}.`, "");
    for (const g of outline.groups.filter((g) => g.code !== "SHARED")) {
      const tabs = g.parts.map((p) => {
        const kinds = byPart[p.code];
        return { label: p.title, body: kinds.length ? kindList(p.code, kinds.map((kind) => ({ kind })), { category: cat, seen }) : emptyList(outline.partNotes[cat]?.[p.code]?.none) };
      });
      out.push(groupPanel(g.title, clean(g.description), tabs) + "\n");
    }
  }
  out.push(`\`\`\`json file=${jsonPath} fold`, "```");
  return out.join("\n");
}

/** A language: its panel, Shared, each category in the catalogue's frame with the states, the gaps and the spec in a fold. */
export function renderLanguage(catalogue: Catalogue, resolved: Resolved, opts: { specPath: string; parentPage?: string }): string {
  const { outline } = catalogue;
  const { spec } = resolved;
  const out: string[] = [];
  const parent = spec.extends === null ? "none, this language is a root" : opts.parentPage ? `[${spec.extends}](${opts.parentPage})` : spec.extends;
  const refs = spec.references.map((r) => clean((r.name ?? r.url ?? JSON.stringify(r)) as string));
  // The panel's title carries the language's name and its line who reads the product (RULE.DEVEX.WORKSPACE.576).
  const product = clean(spec.domain.product) + (spec.domain.reads ? `, read by ${clean(spec.domain.reads)}` : "");
  const panel = [ITEMS, record(spec.name, product), fact("Extends", parent),
    fact("Records", spec.domain.records.map(clean).join(", ") || "none"), fact("References", refs.join(", ") || "none"), END].join("\n");
  out.push(`::::panel[Language]{description=${quoted(clean(spec.name))}}\n${panel}\n::::`, "", languageShared(outline, resolved.shared), "");
  for (const cat of resolved.categories) {
    out.push(`### ${cat.code}`, "", `${cap(clean(cat.description.split(", who")[0]))}.${cat.fresh ? " It is a category of its own." : ""}`, "");
    if (cat.wholly) { out.push(`Inherited whole from ${spec.extends}: this language says nothing here.`, ""); continue; }
    for (const g of outline.groups.filter((g) => g.code !== "SHARED")) {
      const tabs = g.parts.map((p) => {
        const r = cat.parts.find((x) => x.code === p.code) as ResolvedPart;
        const list = r.kinds.length ? kindList(p.code, r.kinds) : emptyList(outline.partNotes[cat.code]?.[p.code]?.none);
        return { label: p.title, body: `${sourceLine(r)}\n\n${list}${r.values.length ? `\n\n${valueList(r.values)}` : ""}` };
      });
      out.push(groupPanel(g.title, clean(g.description), tabs) + "\n");
    }
  }
  const gaps = Object.entries({ notInTheLanguage: "Not in the language", designSystemGaps: "Design system gaps", whatTheAgentMustAsk: "Questions to ask" })
    .map(([key, label]) => {
      const cases = gapCases(spec.gaps[key]) ?? [];
      const g = spec.gaps[key];
      const why = isObj(g) && typeof g.why === "string" ? clean(g.why) : "";
      const rows = cases.map((c) => {
        const [title, ...rest] = clean(typeof c === "string" ? c : JSON.stringify(c)).split(" | ");
        return record(title, rest.join(" | "));
      });
      return { label, body: [ITEMS, ...(rows.length ? rows : [record("None", why)]), END].join("\n") };
    });
  out.push(groupPanel("Gaps", "what the language leaves to a person, the design system or the agent", gaps) + "\n");
  out.push(`\`\`\`json file=docs/${opts.specPath} fold`, "```");
  return out.join("\n");
}
