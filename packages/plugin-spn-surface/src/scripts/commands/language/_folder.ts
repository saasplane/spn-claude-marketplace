// What the language commands share about a design language kept as a folder (RULE.SUPPORT.SURFACE.628 to 636): where a language is,
// how `extends` names its parent, and what the folder holds. A file whose name starts with `_` is a helper and is never dispatched.
//
//     docs/specs/surface/languages/<name>/spdl.json            the choices; its `name` is the folder's
//     docs/specs/surface/languages/<name>/types.json           each record type: file, medium, roles, required, derived, neededBy
//     docs/specs/surface/languages/<name>/assets/             the pictures and `sources.json`, where each picture comes from
//
// A language holds `spdl.json` and `assets/` only: no `samples.json`, and its records are a dataset's, named by a surface page's links. The
// older `types.json`, `data/` of a language are still read for one release by `language check` and the samples home.
//
// A language was once `<name>/<name>.spdl.json`, and before that one flat file; each is read for one release, and the reading says so.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const MEDIA = ["PICTURE", "LOGO", "AVATAR", "ICON", "NONE"] as const;
/** The roles a record type may name a field for. A role is only ever added. */
export const ROLES = ["title", "line", "picture", "price", "previousPrice", "owner", "ratingSource", "date", "state", "place"] as const;
/** A field that links by key, and the data file it links to. */
export const LINKS: Record<string, string> = {
  teacher: "people", person: "people", academy: "orgs", org: "orgs", parent: "orgs", subject: "subjects", item: "items", items: "items",
};
/** The tenancy's org types (02-organizations.md § The organization tree). */
export const ORG_TYPES = ["PLATFORM", "ENTERPRISE", "CONSUMER"] as const;
/** The record types a page kind needs before a sample of it can be drawn. A page kind that is not here needs none of the data. */
export const PAGE_NEEDS: Record<string, string[]> = {
  MARKET_HOME: ["Item", "Subject"], MARKET_CATEGORY: ["Subject", "Item"], MARKET_BRAND: ["Org", "Item"], MARKET_SELLER: ["Person", "Item"],
  MARKET_SEARCH: ["Item"], MARKET_ITEM: ["Item", "Review"], MARKET_COMPARE: ["Item"], MARKET_CART: ["Org", "Item"], MARKET_CHECKOUT: ["Org", "Item"],
  MARKET_CONFIRMATION: ["Org", "Item"], MARKET_PRICING: ["Plan"], MAIN_PRICING: ["Plan"],
};

type Json = unknown;
const isObj = (value: Json): value is Record<string, Json> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A parent named by a link: the language's name, and the link when it points at a file (`dataset:`/`site:` path or URL) and not at a bare name. */
export type ParentLink = { name: string; link: string | null };

/**
 * The parent a spec's `extends` names. Either a bare name: `base`; `base@1` and `surface` for one release more. Or a link, like a JSON Schema
 * `$ref`: the internal form `dataset:<code>/<path>/<name>/spdl.json` (or `site:<code>/<file>`, a file of a site; the site itself is
 * `site:<code>`), the dataset or site named by its code alone, or a full URL ending in `<name>/spdl.json`. A link carries no
 * version. Null for a language with no parent, and for text that is neither.
 */
export function parentOf(extendsRef: unknown): ParentLink | null {
  if (typeof extendsRef !== "string") return null;
  const linked = /^((?:site|dataset):[^\s]+|https?:\/\/[^\s]+)\/([a-z][a-z0-9-]*)\/spdl\.json$/.exec(extendsRef);
  if (linked) return { name: RENAMED[linked[2]] ?? linked[2], link: extendsRef };
  const found = /^([a-z][a-z0-9-]*)(?:@\d+)?$/.exec(extendsRef);
  return found ? { name: RENAMED[found[1]] ?? found[1], link: null } : null;
}

/** The name of the parent a spec's `extends` names, by a bare name or by a link. */
export function parentName(extendsRef: unknown): string | null {
  return parentOf(extendsRef)?.name ?? null;
}

/**
 * The folder of a dataset or a site by its code, in the repository named or any repository of the workspace beside it: `data/datasets/<code>/`
 * or `data/sites/<code>/` (a code is unique in the organization, so the first found is the one). Null where none holds it.
 */
export function datasetFolder(code: string, repository: string): string | null {
  const repo = resolve(repository);
  const workspace = dirname(repo);
  const repos = [repo, ...(existsSync(workspace) ? readdirSync(workspace, { withFileTypes: true }).filter((one) => one.isDirectory() && !one.name.startsWith(".")).map((one) => join(workspace, one.name)) : [])];
  for (const root of repos) {
    for (const kind of ["datasets", "sites"]) {
      const folder = join(root, "data", kind, code);
      if (existsSync(join(folder, "dataset.json"))) return folder;
    }
  }
  return null;
}

/**
 * The file an internal link points at: `dataset:<code>/<path>` (or `site:<code>/<file>`, a file of a site, whose reference alone is
 * `site:<code>`) is that path in the dataset's folder, found by its
 * code in the repository or the workspace beside it (`datasetFolder`). A URL is never fetched here, and a link whose file is not there is
 * null, so the name resolves the way a bare name does.
 */
export function linkedFile(link: string | null, book: string | null): string | null {
  const internal = link ? /^(?:site|dataset):([a-z0-9]+(?:-[a-z0-9]+)*)\/(.+)$/.exec(link) : null;
  if (!internal || !book) return null;
  const folder = datasetFolder(internal[1], book);
  if (folder === null) return null;
  const file = join(folder, ...internal[2].split("/"));
  return existsSync(file) ? file : null;
}

/**
 * The problems of a language's `flows`: a category's own flows (`categories.<CATEGORY>.flows`) and the journeys across categories (`flows`).
 * Each flow has a code, a title, a description and at least one step; each step names a `page` the catalogue holds, as a bare page kind in a
 * category's flow and as `CATEGORY.PAGE` in a journey, and says one line. A flow is never prose with directives.
 */
export function checkFlows(spec: Json, catalogue: Json): string[] {
  const problems: string[] = [];
  if (!isObj(spec)) return problems;
  const pagesOf = (category: string): Set<string> => {
    const pages = isObj(catalogue) && isObj(catalogue.categories) && isObj(catalogue.categories[category]) ? (catalogue.categories[category] as Record<string, Json>).PAGES : [];
    return new Set((Array.isArray(pages) ? pages : []).map((one) => (isObj(one) ? one.code : undefined)).filter((code): code is string => typeof code === "string"));
  };
  const flow = (where: string, one: Json, category: string | null): void => {
    if (!isObj(one)) { problems.push(`${where} is not a flow`); return; }
    const code = typeof one.code === "string" ? one.code : "";
    const name = `${where}${code ? ` ${code}` : ""}`;
    for (const field of ["code", "title", "description"]) if (typeof one[field] !== "string" || !one[field]) problems.push(`${name} has no \`${field}\``);
    if (!Array.isArray(one.steps) || !one.steps.length) { problems.push(`${name} has no steps`); return; }
    one.steps.forEach((step, at) => {
      if (!isObj(step) || typeof step.page !== "string" || !step.page) { problems.push(`${name} step ${at + 1} names no \`page\``); return; }
      if (typeof step.line !== "string" || !step.line) problems.push(`${name} step ${at + 1} says no \`line\``);
      const [from, page] = category ? [category, step.page] : step.page.includes(".") ? step.page.split(".") as [string, string] : ["", step.page];
      if (!from) problems.push(`${name} step ${at + 1}: a journey names its page as CATEGORY.PAGE, and \`${step.page}\` names no category`);
      else if (!pagesOf(from).has(page)) problems.push(`${name} step ${at + 1} names the page \`${step.page}\`, which the catalogue holds no ${category ? `page of ${category}` : "page"} of`);
    });
  };
  const categories = isObj(spec.categories) ? spec.categories : {};
  for (const [category, parts] of Object.entries(categories)) {
    if (!isObj(parts) || parts.flows === undefined) continue;
    if (!Array.isArray(parts.flows)) { problems.push(`categories.${category}.flows is not a list`); continue; }
    parts.flows.forEach((one, at) => flow(`categories.${category}.flows[${at}]`, one, category));
  }
  if (spec.flows !== undefined) {
    if (!Array.isArray(spec.flows)) problems.push("flows is not a list");
    else spec.flows.forEach((one, at) => flow(`flows[${at}]`, one, null));
  }
  return problems;
}

/** Where a language is kept: `docs/specs/surface/languages/<name>/`, and the older place a release still reads. */
export const LANGUAGES = join("docs", "specs", "surface", "languages");
const OLD_LANGUAGES = join("docs", "specs", "design-languages");
/** A language's spec, by its fixed name. */
export const SPEC_FILE = "spdl.json";

/** The repository that holds the language: the folder named, or the first of the working folder and its parents that is or holds one. */
export function bookFrom(start: string): string | null {
  for (let at = resolve(start), up = 0; up < 8; up++, at = dirname(at)) {
    for (const candidate of [at, join(at, "spn-foundation")]) if (existsSync(join(candidate, LANGUAGES)) || existsSync(join(candidate, OLD_LANGUAGES))) return candidate;
  }
  return null;
}

/** The names Surface's own language has gone by: it is `base` now, and `surface` is read as `base` for one release. */
const RENAMED: Record<string, string> = { surface: "base" };

export type Found = { spec: string; folder: string; name: string; notes: string[] };

/**
 * A language's spec: `docs/specs/surface/languages/<name>/spdl.json`. For one release it also reads `<name>/<name>.spdl.json`,
 * the older `docs/specs/design-languages/` folder and the flat `<name>.spdl.json`, and `surface` as `base`; each older reading says so.
 */
export function findLanguage(asked: string, book: string | null, spec: string | undefined): Found | null {
  const name = RENAMED[asked] ?? asked;
  const notes = name === asked ? [] : [`note: \`${asked}\` is now named \`${name}\`; read as \`${name}\`, which is the only name a later release reads`];
  if (spec) {
    const file = resolve(spec);
    return existsSync(file) ? { spec: file, folder: dirname(file), name, notes } : null;
  }
  if (!book) return null;
  for (const [base, older] of [[LANGUAGES, false], [OLD_LANGUAGES, true]] as const) {
    for (const candidate of name === asked ? [name] : [name, asked]) {
      const fixed = join(book, base, candidate, SPEC_FILE);
      const later = `a language is kept at ${join(book, LANGUAGES, candidate, SPEC_FILE)}, the only path a later release reads`;
      if (existsSync(fixed)) return { spec: fixed, folder: dirname(fixed), name: candidate, notes: older ? [...notes, `note: read ${fixed}, the old folder; ${later}`] : notes };
      const named = join(book, base, candidate, `${candidate}.spdl.json`);
      if (existsSync(named)) return { spec: named, folder: dirname(named), name: candidate, notes: [...notes, `note: read ${named}, the old file name; ${later}`] };
      const flat = join(book, base, `${candidate}.spdl.json`);
      if (existsSync(flat)) return { spec: flat, folder: dirname(flat), name: candidate, notes: [...notes, `note: read ${flat}, the old flat path; ${later}`] };
    }
  }
  return null;
}

export type RecordFile = { type?: unknown; records?: unknown; [field: string]: Json };
export type RecordType = { type: string; file: string; medium: string; roles: Record<string, string>; required: string[]; derived: string[]; neededBy: string[] };
export type LanguageData = {
  folder: string; index: Record<string, Json> | null; files: Record<string, RecordFile>; types: Record<string, RecordType>;
  assets: string | null; sources: Json | null;
};

/** The code of a record type in a file name: upper snake to lowercase-dash, the plural dropped (`ORG_CATEGORIES` is `org-category`). */
export const typeFileName = (code: string): string => code.toLowerCase().replace(/_/g, "-").replace(/ies$/, "y").replace(/(ss)es$/, "$1").replace(/([^s])s$/, "$1");
const UPPER_SNAKE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/;
const LOWER_DASH = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pascal = (code: string): string => code.toLowerCase().split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");

/**
 * What a language reads of its data when the folder holds a dataset in the fixed form: `dataset.json`, `definitions.json`,
 * `records/<type>/<id>.json` (or `records/<type>.json` for one file of a type), `assets.json` and `assets/`. A record type's code is upper snake
 * and its file name lowercase-dash with the plural dropped; every record carries `id` and `isActive`. The problems are what a language
 * refuses of that form before `spnutils data dataset check` reads the rest.
 */
export function loadDatasetForm(folder: string): { data: LanguageData; problems: string[] } {
  const problems: string[] = [];
  const data: LanguageData = { folder, index: null, files: {}, types: {}, assets: null, sources: null };
  const read = (file: string): Json => {
    try { return JSON.parse(readFileSync(join(folder, file), "utf8")); } catch (error) { problems.push(`${file} is not JSON: ${(error as Error).message}`); return null; }
  };
  const dataset = read("dataset.json");
  if (isObj(dataset)) {
    data.index = dataset;
    for (const field of ["code", "name", "description", "referenceDate", "privateOnly", "isActive"]) if (dataset[field] === undefined) problems.push(`dataset.json names no \`${field}\``);
  } else if (dataset !== null) problems.push("dataset.json is not an object");
  const definitions = existsSync(join(folder, "definitions.json")) ? read("definitions.json") : (problems.push("definitions.json is missing"), null);
  if (definitions !== null && !Array.isArray(definitions)) problems.push("definitions.json is not a list of record types");
  for (const one of Array.isArray(definitions) ? definitions : []) {
    if (!isObj(one) || typeof one.code !== "string") { problems.push("definitions.json holds a record type with no `code`"); continue; }
    if (!UPPER_SNAKE.test(one.code)) problems.push(`definitions.json: the record type code \`${one.code}\` is not upper snake`);
    const item = isObj(one.item) ? one.item : {};
    const roles: Record<string, string> = {};
    if (typeof item.titleFieldCode === "string") roles.title = item.titleFieldCode;
    if (typeof item.descriptionFieldCode === "string") roles.line = item.descriptionFieldCode;
    if (typeof item.mediaFieldCode === "string") roles.picture = item.mediaFieldCode;
    data.types[pascal(one.code)] = { type: pascal(one.code), file: typeFileName(one.code), medium: typeof item.mediaFieldCode === "string" ? "PICTURE" : "NONE", roles, required: [], derived: [], neededBy: [] };
  }
  const byFile = Object.fromEntries(Object.values(data.types).map((type) => [type.file, type.type]));
  const records = join(folder, "records");
  if (existsSync(records)) {
    for (const entry of readdirSync(records, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const name = entry.isDirectory() ? entry.name : entry.name.replace(/\.json$/, "");
      if (!LOWER_DASH.test(name)) { problems.push(`records/${entry.name}: a record type's file name is lowercase-dash with the plural dropped`); continue; }
      const type = byFile[name];
      if (!type) { problems.push(`records/${entry.name} holds a record type that definitions.json does not: ${name}`); continue; }
      const files = entry.isDirectory() ? readdirSync(join(records, entry.name)).filter((one) => one.endsWith(".json")).sort().map((one) => `records/${entry.name}/${one}`) : [`records/${entry.name}`];
      const list: Record<string, Json>[] = [];
      for (const file of files) {
        const value = read(file);
        for (const record of Array.isArray(value) ? value : [value]) {
          if (!isObj(record)) { if (value !== null) problems.push(`${file} is not a record`); continue; }
          if (typeof record.id !== "string" || !record.id) problems.push(`${file}: a record has no \`id\``);
          else if (entry.isDirectory() && file.endsWith(`/${record.id}.json`) === false) problems.push(`${file}: the file is named for its record, and the record's id is \`${record.id}\``);
          if (typeof record.isActive !== "boolean") problems.push(`${file}: record ${String(record.id)} has no \`isActive\``);
          list.push(record);
        }
      }
      data.files[name] = { type, records: list };
    }
  }
  const assets = join(folder, "assets");
  if (existsSync(assets)) data.assets = assets;
  if (existsSync(join(folder, "assets.json"))) data.sources = read("assets.json");
  return { data, problems };
}

/** What a language folder holds of data, and the problems found reading it (a file that is not there or not JSON). */
export function loadData(folder: string): { data: LanguageData; problems: string[] } {
  if (existsSync(join(folder, "dataset.json"))) return loadDatasetForm(folder);
  const dir = join(folder, "data");
  const problems: string[] = [];
  const read = (file: string, where = dir): Json => {
    try { return JSON.parse(readFileSync(join(where, file), "utf8")); } catch (error) { problems.push(`${file} is not JSON: ${(error as Error).message}`); return null; }
  };
  const data: LanguageData = { folder, index: null, files: {}, types: {}, assets: null, sources: null };
  if (existsSync(join(folder, "types.json"))) {
    const types = read("types.json", folder);
    if (isObj(types) && Array.isArray(types.types)) for (const one of types.types) if (isObj(one) && typeof one.type === "string") data.types[one.type] = one as unknown as RecordType;
    else if (types !== null && !(isObj(types) && Array.isArray(types.types))) problems.push("types.json holds no `types` list");
  }
  const assets = join(folder, "assets");
  if (existsSync(assets)) {
    data.assets = assets;
    if (!existsSync(join(assets, "sources.json"))) problems.push("assets/ holds no sources.json");
    else try { data.sources = JSON.parse(readFileSync(join(assets, "sources.json"), "utf8")); } catch (error) { problems.push(`assets/sources.json is not JSON: ${(error as Error).message}`); }
  }
  if (!existsSync(dir)) return { data, problems };
  if (!existsSync(join(dir, "index.json"))) problems.push("data/index.json is missing");
  else { const index = read("index.json"); if (isObj(index)) data.index = index; else if (index !== null) problems.push("data/index.json is not an object"); }
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json") && name !== "index.json").sort()) {
    const value = read(file);
    if (isObj(value)) data.files[file.replace(/\.json$/, "")] = value as RecordFile; else if (value !== null) problems.push(`data/${file} is not an object`);
  }
  return { data, problems };
}

/** The records of a file: its `records` list, the lists inside a `records` object, or the file itself where it is one record. */
export function recordsOf(file: RecordFile): Record<string, Json>[] {
  const records = file.records;
  if (Array.isArray(records)) return records.filter(isObj);
  if (isObj(records)) return Object.values(records).flatMap((list) => (Array.isArray(list) ? list.filter(isObj) : isObj(list) ? [list] : []));
  return [file as Record<string, Json>];
}

/** A dotted path read from a record: `record.name`. */
function atPath(record: Json, path: string): Json {
  return path.split(".").reduce<Json>((at, part) => (isObj(at) ? at[part] : undefined), record);
}

/** The names a stored number may never carry, because the data can derive it: a count, an average, a total. */
const DERIVED = /^(count|total|subtotal|average|avg|mean|sum)$|(Count|Total|Average|Avg)$/;

/** Every object property of a value, deep, with the property's name and value. */
function walk(value: Json, visit: (name: string, value: Json) => void): void {
  if (Array.isArray(value)) { for (const one of value) walk(one, visit); return; }
  if (!isObj(value)) return;
  for (const [name, inner] of Object.entries(value)) { visit(name, inner); walk(inner, visit); }
}

/** The page kinds a spec picks in a category: `kinds.isPickAll` is every page kind of the catalogue, else the codes `kinds.pick` names (a part with no `kinds`, which an inherited part is, takes all), with the kinds it adds, and `kinds.notUsed` leaves some out. */
export function pickedPages(spec: Json, category: string, catalogue: Json): string[] {
  const decision = isObj(spec) && isObj(spec.categories) && isObj(spec.categories[category]) ? (spec.categories[category] as Record<string, Json>).PAGES : undefined;
  if (!isObj(decision)) return [];
  const kinds: Record<string, Json> = isObj(decision.kinds) ? decision.kinds : { isPickAll: true };
  const base = isObj(catalogue) && isObj(catalogue.categories) && isObj(catalogue.categories[category]) ? ((catalogue.categories[category] as Record<string, Json>).PAGES as Json) : [];
  const all = (Array.isArray(base) ? base : []).filter(isObj).map((kind) => String(kind.code));
  const codeOf = (one: Json): string => String(isObj(one) ? one.code : one).split(".")[0];
  const named = kinds.isPickAll === true ? all : (Array.isArray(kinds.pick) ? kinds.pick : []).map(codeOf);
  const added = (Array.isArray(kinds.add) ? kinds.add : []).filter(isObj).map((kind) => String(kind.code));
  const left = new Set((Array.isArray(kinds.notUsed) ? kinds.notUsed : []).map(codeOf));
  return [...new Set([...named, ...added])].filter((code) => !left.has(code));
}

/** The icon names the design system holds, from the file this plugin carries (`refs/support/surface/icons.json`, the values of DSIconType), or null where it is not there. */
export function iconsFrom(file: string): string[] | null {
  if (!existsSync(file)) return null;
  const list = (JSON.parse(readFileSync(file, "utf8")) as { icons?: unknown }).icons;
  return Array.isArray(list) ? list.map(String) : null;
}

/** The keys of a data file's records: `key`, or a category's `code`. */
const keysOf = (data: LanguageData, file: string): Set<string> =>
  new Set((data.files[file] ? recordsOf(data.files[file]) : []).map((one) => one.id ?? one.key ?? one.code).filter((key): key is string => typeof key === "string"));

/** The problems of a language's data, each one sentence naming the file: what `language check` refuses of it. */
export function checkData(data: LanguageData, spec: Json, catalogue: Json, icons: string[] | null = null): string[] {
  const problems: string[] = [];
  const index = data.index;
  if (index) {
    for (const key of ["domain", "today", "currency", "files"]) if (index[key] === undefined) problems.push(`data/index.json names no \`${key}\``);
    const listed = Array.isArray(index.files) ? index.files.map(String) : [];
    for (const name of listed) if (!data.files[name]) problems.push(`data/index.json lists \`${name}\`, and data/${name}.json is not there`);
    for (const name of Object.keys(data.files)) if (!listed.includes(name)) problems.push(`data/${name}.json is not listed in data/index.json`);
  }
  // Every data file names a type types.json holds; each type has a medium, roles whose fields exist, and no stored number the data can derive.
  for (const [name, file] of Object.entries(data.files)) {
    const where = `data/${name}.json`;
    if (typeof file.type !== "string" || !file.type) { problems.push(`${where} has no \`type\``); continue; }
    const type = data.types[file.type];
    if (!type) { problems.push(`${where} holds the type ${file.type}, which types.json does not hold`); continue; }
    if (type.file !== name) problems.push(`types.json gives ${file.type} the file ${type.file}, and data/${name}.json holds it`);
    if (!(MEDIA as readonly string[]).includes(String(type.medium))) problems.push(`types.json: ${file.type} has no medium, which is one of ${MEDIA.join(", ")}`);
    const records = recordsOf(file);
    if (!isObj(type.roles) || Object.keys(type.roles).length === 0) problems.push(`types.json: ${file.type} has no roles: it names no field for any role`);
    else for (const [role, field] of Object.entries(type.roles)) {
      if (!(ROLES as readonly string[]).includes(role)) { problems.push(`types.json: ${file.type}: \`${role}\` is not a role (${ROLES.join(", ")})`); continue; }
      const source = String(field);
      const other = role === "ratingSource" && source.includes(".") ? data.files[source.split(".")[0]] : undefined;
      const found = other ? recordsOf(other).some((record) => atPath(record, source.split(".").slice(1).join(".")) !== undefined) : records.some((record) => atPath(record, source) !== undefined);
      if (!found) problems.push(`types.json: the role \`${role}\` of ${file.type} names \`${source}\`, which no record of ${where} holds`);
    }
    for (const field of Array.isArray(type.required) ? type.required : []) for (const record of records) if (record[field] === undefined) problems.push(`${where}: ${String(record.key ?? record.code)} has no \`${field}\`, which ${file.type} requires`);
    const ratingHere = isObj(type.roles) && type.roles.ratingSource === "rating";
    walk(file.records ?? file, (field, value) => {
      if (field === "icon" && icons && typeof value === "string" && !icons.includes(value)) problems.push(`${where}: the icon ${value} is not one of the design system's DSIconType`);
      if (DERIVED.test(field)) problems.push(`${where}: \`${field}\` is a number the data can derive, so it is worked out where it is drawn and never stored`);
      else if (field === "rating" && !ratingHere) problems.push(`${where}: \`rating\` is stored outside the reviews; a rating is averaged from the reviews where it is drawn`);
    });
  }
  // Records link by key: each link names a record that is there.
  for (const [name, file] of Object.entries(data.files)) {
    const unresolved = new Set<string>();
    walk(file.records ?? file, (field, value) => {
      const target = LINKS[field];
      if (!target || !data.files[target] || target === name && field !== "parent") return;
      for (const link of Array.isArray(value) ? value : [value]) if (typeof link === "string" && !keysOf(data, target).has(link)) unresolved.add(`${field} "${link}"`);
    });
    for (const link of unresolved) problems.push(`data/${name}.json: ${link} resolves to no record of data/${LINKS[link.split(" ")[0]]}.json`);
  }
  for (const record of data.files.items ? recordsOf(data.files.items) : []) {
    const subject = (data.files.subjects ? recordsOf(data.files.subjects) : []).find((one) => one.key === record.subject);
    if (subject && typeof record.sub === "string" && !((subject.subs as Json[]) ?? []).some((sub) => isObj(sub) && sub.key === record.sub)) problems.push(`data/items.json: ${String(record.key)} names the sub-subject "${record.sub}", which the subject "${String(record.subject)}" lacks`);
  }
  checkTenancy(data, problems);
  checkAssets(data, problems);
  return problems;
}

/**
 * The tenancy a language's samples show (RULE.SUPPORT.SURFACE.636): `categories.json` holds the org categories with their
 * `code`, `label`, `pluralLabel`, `orgType` and `parentOrgCategoryCode`; each org of `orgs.json` names its `category` and
 * its `parent`, the parent of the category its own category names; each member of `members.json` names a person, an org
 * and a role.
 */
function checkTenancy(data: LanguageData, problems: string[]): void {
  const categories = data.files.categories, orgs = data.files.orgs, members = data.files.members;
  const byCode = new Map<string, Record<string, Json>>();
  if (categories) {
    for (const record of recordsOf(categories)) {
      const code = String(record.code);
      byCode.set(code, record);
      for (const field of ["code", "label", "pluralLabel", "orgType"]) if (typeof record[field] !== "string" || !record[field]) problems.push(`data/categories.json: ${code} has no \`${field}\``);
      if (!(ORG_TYPES as readonly string[]).includes(String(record.orgType))) problems.push(`data/categories.json: ${code} has the org type ${String(record.orgType)}, which is one of ${ORG_TYPES.join(", ")}`);
    }
    for (const [code, record] of byCode) {
      const parent = record.parentOrgCategoryCode;
      if (parent !== null && parent !== undefined && !byCode.has(String(parent))) problems.push(`data/categories.json: ${code} has the parent category ${String(parent)}, which the file does not hold`);
    }
    if ([...byCode.values()].filter((one) => one.orgType === "PLATFORM").length !== 1) problems.push("data/categories.json holds exactly one category of the org type PLATFORM");
  }
  if (orgs) {
    const records = recordsOf(orgs);
    const orgByKey = new Map(records.map((one) => [String(one.key), one]));
    for (const record of records) {
      const name = String(record.key);
      const category = byCode.get(String(record.category));
      if (!category) { problems.push(`data/orgs.json: ${name} has the category ${String(record.category)}, which data/categories.json does not hold`); continue; }
      const parentCode = category.parentOrgCategoryCode;
      if (parentCode === null || parentCode === undefined) { if (record.parent !== null && record.parent !== undefined) problems.push(`data/orgs.json: ${name} is the platform and has a parent`); continue; }
      const parent = orgByKey.get(String(record.parent));
      if (!parent) problems.push(`data/orgs.json: ${name} has the parent "${String(record.parent)}", which resolves to no org`);
      else if (String(parent.category) !== String(parentCode)) problems.push(`data/orgs.json: ${name} is a ${String(record.category)}, whose parent is a ${String(parentCode)}, and its parent ${String(record.parent)} is a ${String(parent.category)}`);
    }
  }
  if (members) {
    const people = keysOf(data, "people"), orgKeys = keysOf(data, "orgs");
    for (const record of recordsOf(members)) {
      const name = String(record.key ?? record.person);
      if (!people.has(String(record.person))) problems.push(`data/members.json: ${name} has the person "${String(record.person)}", which resolves to no record of data/people.json`);
      if (!orgKeys.has(String(record.org))) problems.push(`data/members.json: ${name} has the org "${String(record.org)}", which resolves to no record of data/orgs.json`);
      if (typeof record.role !== "string" || !record.role) problems.push(`data/members.json: ${name} has no role`);
    }
  }
}

/** A `<file>/<key>` a record names, as a problem where it does not resolve, or null. */
function recordProblem(data: LanguageData, ref: Json, what: string): string | null {
  if (ref === null || ref === undefined) return null;
  const [file, key] = String(ref).split("/");
  if (!file) return `${what} \`${String(ref)}\` is not \`<file>\` or \`<file>/<key>\``;
  if (!data.files[file]) return `${what} ${String(ref)} names ${file}, and data/${file}.json is not there`;
  if (key !== undefined && !keysOf(data, file).has(key)) return `${what} ${String(ref)} resolves to no record of data/${file}.json`;
  return null;
}

/** A picture field's `asset` is a path under `assets/` and the file stands there; each picture `sources.json` lists names a record that is there. */
function checkAssets(data: LanguageData, problems: string[]): void {
  for (const [name, file] of Object.entries(data.files)) {
    walk(file.records ?? file, (field, asset) => {
      if (field !== "asset" || typeof asset !== "string") return;
      if (!data.assets) problems.push(`data/${name}.json: the asset ${asset} is named, and the language has no assets/ folder`);
      else if (!existsSync(join(data.assets, asset))) problems.push(`data/${name}.json: the asset ${asset} is not under assets/`);
    });
  }
  const pictures = isObj(data.sources) && Array.isArray(data.sources.pictures) ? data.sources.pictures.filter(isObj) : [];
  for (const picture of pictures) {
    const refused = recordProblem(data, picture.record, "record");
    if (refused) problems.push(`assets/sources.json: ${refused}`);
    if (picture.file !== null && picture.file !== undefined && data.assets && !existsSync(join(data.assets, String(picture.file)))) problems.push(`assets/sources.json: ${String(picture.file)} is not under assets/`);
  }
}

/** A node `spnutils apps installed --json` lists. */
export type InstalledNode = { name: string; version: string | null; kind: string | null; code: string | null; root: string; own: boolean; language: string | null };

/**
 * A type a module's state defines, `IAM.Principal`, is held to that state: the node whose code is `IAM` and whose
 * `generated/spn.apps.symbols.json` holds the state `Principal`. One no node holds reads *awaiting contract*; a local module
 * whose symbols are not generated reads *not built*.
 */
export function checkTypesAgainstStates(data: LanguageData, nodes: InstalledNode[]): string[] {
  const problems: string[] = [];
  for (const type of Object.keys(data.types)) {
    const at = type.indexOf(".");
    if (at < 0) continue;
    const code = type.slice(0, at), state = type.slice(at + 1);
    const node = nodes.find((one) => one.code === code && (one.kind ?? "").startsWith("MODULE"));
    if (!node) { problems.push(`types.json: ${type} is awaiting contract: no node of the code ${code} is installed`); continue; }
    const symbols = [join(node.root, "generated", "spn.apps.symbols.json"), join(node.root, "dist", "generated", "spn.apps.symbols.json")].find(existsSync);
    if (!symbols) { problems.push(`types.json: ${type}: the module ${node.name} is not built, so its states cannot be read`); continue; }
    const text = readFileSync(symbols, "utf8");
    if (!new RegExp(`"(name|symbol)"\\s*:\\s*"${state}"`).test(text)) problems.push(`types.json: ${type} is awaiting contract: ${node.name} holds no state ${state}`);
  }
  return problems;
}
