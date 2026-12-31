// The workspace's KPI catalogue, as a workstream's value names its KPIs from it (RULE.DEVEX.WORKSPACE.623).
//
// The catalogue is read from the dataset of the workspace repository (the one whose `spn.devex.repo.json` says `WORKSPACE`) that defines `WORKSPACE_KPI`, `spn-org` in SaaS Plane's,
// through Support's file provider (`SPDatasetProviderFile` of `@saasplane/support-server-ts`, 27.1.0 and after), never by a path into its files. A KPI is one `WORKSPACE_KPI`
// record and its id is its code, `<PRODUCT>.<WORD>` (RULE.SUPPORT.PRODUCT.055), an organization's and a product's alike. A record out of use (`isActive: false`) is retired.
// Where no workspace dataset is there, no provider of 27.1.0 is installed or the read fails, there is no catalogue: a check that needs one says so and never refuses, and
// `kpiCatalogueFault` says which of them it was, so a writer that does refuse names the cause.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { delimiter, dirname, join } from "node:path";

const json = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch { return null; } };

/** The repository inside (or at) the root whose `spn.devex.repo.json` declares the type, such as `WORKSPACE` or `DEVEX`. Null where none. */
export function repoOfType(root: string, type: string): string | null {
  const names = (() => { try { return readdirSync(root); } catch { return []; } })();
  for (const dir of [root, ...names.map((name) => join(root, name))])
    if (json(join(dir, "spn.devex.repo.json"))?.type === type) return dir;
  return null;
}

/** The workspace repository: the folder whose `spn.devex.repo.json` says `WORKSPACE`. */
export const workspaceRepoOf = (root: string): string | null => repoOfType(root, "WORKSPACE");

/** The devex repository (`<org>-devex`): the folder whose `spn.devex.repo.json` says `DEVEX`; it holds the workstream records and the review site's. */
export const devexRepoOf = (root: string): string | null => repoOfType(root, "DEVEX");

export type Catalogue = Map<string, { retired: boolean }>;

/** The Support version that ships the dataset provider. */
const PROVIDER_FROM = [27, 1, 0] as const;
const PROVIDER_PACKAGE = join("node_modules", "@saasplane", "support-server-ts");

const versionAtLeast = (version: unknown): boolean => {
  const parts = String(version).split(/[.-]/).slice(0, 3).map(Number);
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return false;
  for (let i = 0; i < 3; i++) if (parts[i] !== PROVIDER_FROM[i]) return parts[i] > PROVIDER_FROM[i];
  return true;
};

/** The installed `@saasplane/support-server-ts` of 27.1.0 or after: the workspace's own, then the one the `spnutils` on the path carries. Null where none. */
export function providerPackage(workspaceRepo: string, root: string): string | null {
  const places = [join(workspaceRepo, PROVIDER_PACKAGE), join(root, PROVIDER_PACKAGE)];
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    if (!dir || !existsSync(join(dir, "spnutils"))) continue;
    try {
      let at = dirname(realpathSync(join(dir, "spnutils")));
      for (let hops = 0; hops < 8; hops++, at = dirname(at)) {
        places.push(join(at, PROVIDER_PACKAGE), join(at, "node_modules", "@saasplane", "utility-ts", PROVIDER_PACKAGE));
        if (dirname(at) === at) break;
      }
    } catch { /* an unreadable link is no place */ }
  }
  for (const place of places) if (existsSync(join(place, "package.json")) && versionAtLeast(json(join(place, "package.json"))?.version)) return place;
  return null;
}

/** What runs in a child process: the provider of the installed package reads the `WORKSPACE_KPI` records and prints each one's id, which is its code, with whether it is in use. Synchronous callers wait on it. */
const READER = `
const { createRequire } = require("node:module");
const [pkg, data, dataset] = process.argv.slice(1);
const { SPDatasetProviderFile } = createRequire(pkg + "/package.json")("./index.cjs");
const provider = new SPDatasetProviderFile({ root: data });
(async () => {
  const out = [];
  for (const one of await provider.getDatasetRawRecords({ dataset, recordType: "WORKSPACE_KPI" }))
    if (typeof one.id === "string") out.push({ code: one.id, retired: one.isActive === false });
  process.stdout.write(JSON.stringify(out));
})().catch((fault) => { process.stderr.write(String(fault && fault.message || fault)); process.exit(1); });
`;

const memo = new Map<string, Catalogue | null>();
/** Why the last read of a dataset gave no catalogue, by the same key as `memo`. */
const faults = new Map<string, string>();

/** The folder that holds a repository's dataset folders: `data/datasets/`, and the earlier `data/` of a repository not yet moved. */
export const datasetsRootOf = (repo: string): string => existsSync(join(repo, "data", "datasets")) ? join(repo, "data", "datasets") : join(repo, "data");

/**
 * The dataset folder of `root` that defines a record type: a code leads with its level and names its purpose
 * (`spn-org`, `spn-metrics`), so a dataset is found by what it holds first. Where none defines it, a folder is found by
 * the suffix codes carried before codes by level (`<org>-workspace`, `<org>-insights`).
 */
export const datasetDefining = (root: string, recordType: string, suffix: string | null): string | null => {
  const names = (() => { try { return readdirSync(root).sort(); } catch { return []; } })();
  const defines = (name: string): boolean => {
    try {
      const definitions = JSON.parse(readFileSync(join(root, name, "definitions.json"), "utf8"));
      return Array.isArray(definitions) && definitions.some((one) => one?.code === recordType);
    } catch {
      return false;
    }
  };
  return names.find((name) => existsSync(join(root, name, "dataset.json")) && defines(name))
    ?? (suffix === null ? undefined : names.find((name) => name.endsWith(suffix) && (existsSync(join(root, name, "dataset.json")) || existsSync(join(root, name, "records")))))
    ?? null;
};

/** The workspace's dataset folder: the one of the workspace repository that defines `WORKSPACE_KPI` (`spn-org`). Null where there is none. */
export const workspaceDataset = (repo: string): string | null => datasetDefining(datasetsRootOf(repo), "WORKSPACE_KPI", "-workspace");

/** Every KPI the catalogue holds, by code, one for each `WORKSPACE_KPI` record, read from the workspace's dataset through `SPDatasetProviderFile`; null where the workspace has no dataset or Support 27.1.0 is not installed. */
export function kpiCatalogue(root: string): Catalogue | null {
  const repo = workspaceRepoOf(root);
  if (!repo) return null;
  const dataset = workspaceDataset(repo);
  if (!dataset) return null;
  const key = `${repo}\n${dataset}`;
  if (memo.has(key)) return memo.get(key) ?? null;
  const pkg = providerPackage(repo, root);
  let out: Catalogue | null = null;
  if (pkg) {
    try {
      const text = execFileSync(process.execPath, ["-e", READER, pkg, datasetsRootOf(repo), dataset], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 });
      out = new Map();
      for (const one of JSON.parse(text) as Array<{ code: string; retired: boolean }>) out.set(one.code, { retired: one.retired });
    } catch (fault) {
      out = null;
      faults.set(key, String((fault as { stderr?: unknown }).stderr || (fault as Error).message).trim().split("\n")[0]);
    }
  }
  memo.set(key, out);
  return out;
}

/** Why the workspace gives no KPI catalogue, in words; null where it gives one. */
export function kpiCatalogueFault(root: string): string | null {
  if (kpiCatalogue(root)) return null;
  const repo = workspaceRepoOf(root);
  if (!repo) return "no repository of the workspace says `WORKSPACE` in its `spn.devex.repo.json`";
  const dataset = workspaceDataset(repo);
  if (!dataset) return "no dataset of the workspace repository defines `WORKSPACE_KPI`";
  const read = faults.get(`${repo}\n${dataset}`);
  return read ? `the dataset \`${dataset}\` could not be read: ${read}` : "no `spnutils` of Support 27.1.0 or after is installed to read it";
}

/** What runs in a child process: the provider of the installed package reads one record type's records and prints them as the files hold them. */
const RECORDS_READER = `
const { createRequire } = require("node:module");
const [pkg, data, dataset, recordType] = process.argv.slice(1);
const { SPDatasetProviderFile } = createRequire(pkg + "/package.json")("./index.cjs");
const provider = new SPDatasetProviderFile({ root: data });
(async () => { process.stdout.write(JSON.stringify(await provider.getDatasetRawRecords({ dataset, recordType }))); })()
  .catch((fault) => { process.stderr.write(String(fault && fault.message || fault)); process.exit(1); });
`;

/**
 * The records in use of one record type, from the dataset of the workspace repository `repo` that defines it, read through
 * `SPDatasetProviderFile`; `root` is the folder above the repository. Null where no dataset defines the record type, Support
 * 27.1.0 is not installed, or the read fails.
 */
export function workspaceRecords(repo: string, root: string, recordType: string): any[] | null {
  const dataset = datasetDefining(datasetsRootOf(repo), recordType, null);
  if (!dataset) return null;
  const pkg = providerPackage(repo, root);
  if (!pkg) return null;
  try {
    const text = execFileSync(process.execPath, ["-e", RECORDS_READER, pkg, datasetsRootOf(repo), dataset, recordType], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000, maxBuffer: 64 * 1024 * 1024 });
    return (JSON.parse(text) as any[]).filter((one) => one?.isActive !== false);
  } catch { return null; }
}

/** What a reading takes from its KPI's catalogue entry, by KPI code: the `source` its collector reads and the `audience` its readings carry, null where the entry names none. */
export type KpiCollectors = Map<string, { source: string | null; audience: string | null }>;

/** What runs in a child process: the provider of the installed package reads the `WORKSPACE_KPI` records as the files hold them and prints each one's code, source and audience. */
const COLLECTOR_READER = `
const { createRequire } = require("node:module");
const [pkg, data, dataset] = process.argv.slice(1);
const { SPDatasetProviderFile } = createRequire(pkg + "/package.json")("./index.cjs");
const provider = new SPDatasetProviderFile({ root: data });
(async () => {
  const out = [];
  for (const one of await provider.getDatasetRawRecords({ dataset, recordType: "WORKSPACE_KPI" }))
    if (typeof one.id === "string") out.push({ code: one.id, source: typeof one.source === "string" && one.source ? one.source : null, audience: typeof one.audience === "string" ? one.audience : null });
  process.stdout.write(JSON.stringify(out));
})().catch((fault) => { process.stderr.write(String(fault && fault.message || fault)); process.exit(1); });
`;

/**
 * Every KPI's collector facts, `WORKSPACE_KPI` of the workspace repository's dataset (`spn-org`) read through `SPDatasetProviderFile`
 * (RULE.SUPPORT.ANALYTICS.042: a catalogue entry names its collector, its `source` and its `audience`). `repo` is the workspace
 * repository and `root` the folder above it. Null where the workspace has no dataset, Support 27.1.0 is not installed, or the read fails;
 * a reading then carries no audience, never a guessed one.
 */
export function kpiCollectors(repo: string, root: string): KpiCollectors | null {
  const dataset = workspaceDataset(repo);
  if (!dataset) return null;
  const pkg = providerPackage(repo, root);
  if (!pkg) return null;
  try {
    const text = execFileSync(process.execPath, ["-e", COLLECTOR_READER, pkg, datasetsRootOf(repo), dataset], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 });
    const out: KpiCollectors = new Map();
    for (const one of JSON.parse(text) as Array<{ code: string; source: string | null; audience: string | null }>) out.set(one.code, { source: one.source, audience: one.audience });
    return out;
  } catch { return null; }
}

/**
 * The audience a reading of a source carries: the one every KPI naming that source gives (`DVX.DELIVERY` is read for
 * `KPI.RELEASES` and its kin). Null where no KPI names the source, where they name none, or where they disagree, so a reading is
 * never shown as the experience of an audience its catalogue does not name.
 */
export function audienceOfSource(collectors: KpiCollectors | null, source: string): string | null {
  const named = new Set([...(collectors?.values() ?? [])].filter((one) => one.source === source).map((one) => one.audience));
  return named.size === 1 ? ([...named][0] ?? null) : null;
}

/** The edit distance between two words. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The live code nearest to a word, by edit distance on the upper-cased words; null where the catalogue holds none. */
export function nearestCode(word: string, catalogue: Catalogue): string | null {
  let best: string | null = null, at = Infinity;
  for (const [code, held] of catalogue) {
    if (held.retired) continue;
    const far = distance(word.toUpperCase(), code.toUpperCase());
    if (far < at) { at = far; best = code; }
  }
  return best;
}

/** What is wrong with each code against the catalogue, one line a code: unknown or retired, and the nearest live code. Empty where all stand. */
export function codeFaults(codes: readonly string[], catalogue: Catalogue): string[] {
  const out: string[] = [];
  for (const code of codes) {
    const held = catalogue.get(code);
    if (held && !held.retired) continue;
    const near = nearestCode(code, catalogue);
    out.push(`the KPI \`${code}\` ${held ? "is retired" : "is not in the catalogue"}${near && near !== code ? `; the nearest is \`${near}\`` : ""}`);
  }
  return out;
}
