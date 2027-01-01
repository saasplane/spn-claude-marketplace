#!/usr/bin/env node
// `spn-surface language samples site`: the drawings of a language's own Surface site, written as the contract's trees and listed as its assets.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SAMPLES = join(PLUGIN, "src/scripts/commands/language/samples.ts");
const BASE = join(PLUGIN, "src/refs/specs/surface/languages/base");
const SOURCE = "spn-surface language samples site";

let failed = 0;
let total = 0;
const ok = (id, label, held) => { total += 1; if (!held) failed += 1; console.log(`  ${held ? "PASS" : "FAIL"}  [${id}] ${label}`); };

const root = mkdtempSync(join(tmpdir(), "site-trees-"));
try {
  const site = join(root, "data/sites/sample-language");
  const read = (path) => readFileSync(join(site, path), "utf8");
  mkdirSync(site, { recursive: true });
  writeFileSync(join(site, "assets.json"), JSON.stringify([{ id: "own-picture", path: "assets/pictures/own.svg", source: "drawn here", licence: null, caption: "Ours", isActive: true }]));
  const stale = join(site, "assets/trees/catalogue/marketing/pages/gone/01-default.tree.json");
  mkdirSync(dirname(stale), { recursive: true });
  writeFileSync(stale, "{}");
  // A render that can read no version, as before a release: the drawings are written all the same.
  const bin = join(root, "spnutils");
  writeFileSync(bin, "#!/bin/sh\nif [ \"$1\" = --version ]; then echo 'spnutils 34.0.0'; exit 0; fi\necho 'surface render: the design system 34.0.0 cannot be read from the registry.' >&2\nexit 1\n", { mode: 0o755 });
  const code = `const { actions } = await import(${JSON.stringify(SAMPLES)}); process.exitCode = actions.site.run(["base", "--site", ${JSON.stringify(site)}, "--spec", ${JSON.stringify(join(BASE, "spdl.json"))}, "--quiet"]);`;
  const run = () => spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, SPN_SURFACE_SPNUTILS: bin } });

  console.log("\n=== language samples site");
  const first = run();
  ok("MKT.SCRIPTS.800", "it exits 0, prints the counts, and says the drawings were not tried where the version is not in the registry", first.status === 0 && /^OK .*: \d+ drawings, \d+ pictures, \d+ not drawn$/m.test(first.stdout) && /were not tried/.test(first.stdout));
  const text = read("assets.json");
  const list = JSON.parse(text);
  const made = list.filter((one) => one.source === SOURCE);
  ok("MKT.SCRIPTS.800", "every drawing and picture is a file listed once in assets.json, and the site's own assets stay", list[0].id === "own-picture" && made.length > 100 && new Set(list.map((one) => one.id)).size === list.length && made.every((one) => existsSync(join(site, one.path))));
  ok("MKT.SCRIPTS.800", "the pictures the drawings name are copied and listed with them", made.some((one) => !one.path.endsWith(".tree.json")));
  ok("MKT.SCRIPTS.800", "a drawing no kind names any more is removed", !existsSync(stale));

  const faults = [];
  const walk = (node, where) => {
    if (typeof node === "string") { faults.push(`${where}: words that are no TEXT node`); return; }
    if (typeof node.unit !== "string" || !Array.isArray(node.children)) { faults.push(`${where}: a node without its unit or children`); return; }
    node.children.forEach((one) => walk(one, where));
  };
  const trees = made.filter((one) => one.path.endsWith(".tree.json"));
  for (const one of trees) {
    const tree = JSON.parse(read(one.path));
    if (!tree.category || !tree.sections.length) faults.push(`${one.path}: no category or section`);
    tree.sections.forEach((node) => walk(node, one.path));
  }
  ok("MKT.SCRIPTS.801", `each drawing is the contract's tree: units with children, and words as TEXT nodes${faults.length ? ` (${faults[0]})` : ""}`, faults.length === 0);
  const layout = JSON.parse(read("assets/trees/catalogue/marketing/layouts/topnav/01-default.tree.json")).sections[0];
  ok("MKT.SCRIPTS.801", "a layout's navigation entries name their kind as the design system reads it", layout.props.config.nav.length > 0 && layout.props.config.nav.every((one) => one.mtype === "ITEM"));

  const second = run();
  ok("MKT.SCRIPTS.800", "a second run writes the same list", second.status === 0 && read("assets.json") === text);
} finally {
  rmSync(root, { recursive: true, force: true });
}
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log(failed ? `\n  ${failed} of ${total} FAILED` : `\n  all ${total} passed`);
