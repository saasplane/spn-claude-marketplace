// A workstream kept as data, on disk in a throwaway workspace: an approach page in the template's
// shape (What holding the arc's entry, N001-what, which links the preview, Plan with the arc's row and the progress block, Open as the open
// block), one arc's `state.json` with its name file, its preview and its plan. Each case starts whole
// and breaks one thing.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { workspace } from "./fixture.mjs";
import { PLUGIN } from "./harness.mjs";

export const CLI = resolve(PLUGIN, "src", "scripts", "cli.ts");

/** The approach page. A Plan row keeps no stamp (f9ad155ff, RULE.DEVEX.WORKSPACE.698); `stamp` is for migrations 001, 002 and 005, whose pages were written with one. */
export function approachPage(stamp = "") {
  return [
    `<meta charset="utf-8">`,
    `<link rel="stylesheet" href="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.5.0/sds-docs.css">`,
    `<div class="sds-page"><div class="sds-wrap">`,
    `<header class="sds-masthead"><div class="sds-eyebrow"><span class="sds-line"><span class="sds-state"><span class="sds-label">Status:</span> <span class="sds-badge sds-status sds-planning">&#x1F52E; PLANNING</span></span></span></div><h1>031 - Probe</h1></header>`,
    `<section id="s2" data-block="reasons">`,
    `  <div class="sds-section-head"><h2>What</h2></div>`,
    `  <h4 id="N001-what">The probe</h4>`,
    `  <p>Read the preview &rarr; <a href="notes/N001/preview.html">the probe</a></p>`,
    `</section>`,
    `<section id="s3" data-block="sequence">`,
    `  <div class="sds-section-head"><h2>How</h2></div>`,
    `</section>`,
    `<section id="arcs" data-block="sequence">`,
    `  <div class="sds-section-head"><h2>Plan</h2></div>`,
    `  <div class="sds-scroll"><table>`,
    `    <thead><tr><th>Arc</th><th class="sds-status-col">Status</th></tr></thead>`,
    `    <tbody>`,
    `      <tr id="N001" data-arc="arcs/N001/state.json"${stamp ? ` data-arc-stamp="${stamp}"` : ""}><td><p><strong>N001 &mdash; the probe arc</strong></p><p>what it decides</p><span class="sds-small">Preview: <a href="notes/N001/preview.html">preview.html</a></span></td><td><span class="sds-badge sds-status sds-decided">DECIDED</span></td></tr>`,
    `    </tbody>`,
    `  </table></div>`,
    `  <!-- spn:region {"type":"GENERATED","kind":"progress","by":"workstream progress write"} -->`,
    `  <p>old</p>`,
    `  <!-- /spn:region -->`,
    `</section>`,
    `<section id="s4" data-block="reasons">`,
    `  <!-- spn:region {"type":"GENERATED","kind":"open","by":"workstream question"} -->`,
    `  <div class="sds-section-head"><h2>Open &mdash; no card is open</h2></div>`,
    `  <!-- /spn:region -->`,
    `</section>`,
    `</div></div>`,
    ``,
  ].join("\n");
}

/**
 * The approach page told the way the template tells it (order T): What by domain and construct with no entry for an arc, Plan between
 * What and How, How as a catalog of repositories, the arc's address its Plan row alone.
 */
export function shapedApproachPage(stamp = "") {
  const old = approachPage(stamp);
  const row = /    <tr id="N001"[^\n]*\n/.exec(old.replace(/^\s+<tr/m, "    <tr")) ?? /      <tr id="N001"[^\n]*\n/.exec(old);
  const plan = old.slice(old.indexOf('<section id="arcs"'), old.indexOf('<section id="s4"'));
  return old.slice(0, old.indexOf('<section id="s2"')) + [
    `<section id="s2" data-block="reasons">`,
    `  <div class="sds-section-head"><h2>What</h2></div>`,
    `  <p class="sds-standfirst">The probe is answered.</p>`,
    `  <h3 id="d1">DevEx &middot; Workspace</h3>`,
    `  <p class="sds-standfirst">The probe changes how a page is told.</p>`,
    `  <h4 id="c1">Docs &middot; Templates</h4>`,
    `  <p>The probe changes one template.</p>`,
    `  <p><span class="sds-small">Arcs: <a href="notes/N001/preview.html">N001</a></span></p>`,
    `  <p>Read the arc page &rarr; <a href="notes/N001/preview.html">the probe</a></p>`,
    `</section>`,
    plan.trimEnd(),
    `<section id="s3" data-block="sequence">`,
    `  <div class="sds-section-head"><h2>How</h2></div>`,
    `  <p class="sds-standfirst">The book releases first.</p>`,
    `  <div class="sds-tiles" data-layout="LIST">`,
    `    <div class="sds-tile">`,
    `      <div class="sds-tile-body"><h4 id="h1">spn-x</h4><p>The probe changes the <a href="#c1">template</a>.</p>`,
    `      <dl class="sds-tile-facts"><div><dt>Ships</dt><dd>a minor release</dd></div><div><dt>After</dt><dd>nothing</dd></div><div><dt>Arcs</dt><dd>N001</dd></div></dl></div></div>`,
    `  </div>`,
    `</section>`,
  ].join("\n") + "\n" + old.slice(old.indexOf('<section id="s4"'));
}

export const PREVIEW = `<meta charset="utf-8">\n<div class="sds-wrap">\n<section id="s1"><h2>Overview</h2><p>the probe</p></section>\n</div>\n`;

/** The arc's data: decided, two rows, the second waiting on the first. */
export function arcData(rows) {
  return {
    schemaVersion: 2, arc: "N001", subject: "probe", title: "the probe arc", goal: "the probe is answered", status: "DECIDED", reason: null,
    decides: "what it decides", repos: ["spn-x"], cycle: "a plugin release", follows: null, model: "Opus 5.5", preview: "preview.html",
    rows: rows ?? [
      { id: "1", parent: "N001", title: "write the book", kind: "change", repo: "spn-x", work: "DOCS", blockedBy: [], touches: ["foundation:a"], state: "waiting" },
      { id: "2", parent: "N001", title: "build it", kind: "change", repo: "spn-x", work: "CODE", blockedBy: ["1"], touches: ["marketplace:b"], state: "waiting" },
    ],
  };
}

/**
 * Writes the two role arcs every workstream has, `ideate` first and `follow-ups` last, under the workstream folder `ws`:
 * no number, no stored kind, no rows. The ideate arc starts DECIDED and the follow-up arc PROPOSED, as `workstream open` writes them.
 */
export function writeRoleArcs(ws, { subject = "probe", title = "the probe", ideate = {}, followUps = {} } = {}) {
  const arcs = {
    ideate: { arc: "ideate", title, subject, goal: title, status: "DECIDED", ...ideate },
    "follow-ups": {
      arc: "follow-ups", title: "Follow-ups", subject: "follow-ups", status: "PROPOSED",
      goal: "The workstream's one follow-up arc: it collects what the other arcs do not need, is reviewed once they have all landed, and builds what is kept.", ...followUps,
    },
  };
  for (const [name, head] of Object.entries(arcs)) {
    const data = { schemaVersion: 2, reason: null, decides: null, repos: [], cycle: null, follows: null, preview: "preview.html", ...head, rows: [] };
    mkdirSync(join(ws, "arcs", name), { recursive: true });
    writeFileSync(join(ws, "arcs", name, "state.json"), `${JSON.stringify(data, null, 2)}\n`);
  }
  return Object.keys(arcs);
}

/**
 * Gives the role arcs (or any arc folders already written under `ws`) their place on the approach page: a Plan row carrying
 * `data-arc` and `id` (no stamp, RULE.DEVEX.WORKSPACE.698), and a What entry, `<arc>-what`, linking the arc's own preview.
 */
export async function writeRolePageParts(ws, arcs = ["ideate", "follow-ups"]) {
  const page = join(ws, "approach.html");
  let text = readFileSync(page, "utf8");
  for (const arc of arcs) {
    const data = JSON.parse(readFileSync(join(ws, "arcs", arc, "state.json"), "utf8"));
    const row = `      <tr id="${arc}" data-arc="arcs/${arc}/state.json"><td><p><strong>${arc} &mdash; ${data.title}</strong></p><span class="sds-small">Preview: <a href="notes/${arc}/preview.html">preview.html</a></span></td><td><span class="sds-badge sds-status sds-${String(data.status).toLowerCase()}">${data.status}</span></td></tr>\n`;
    const what = `  <h4 id="${arc}-what">The ${arc} arc</h4>\n  <p>Read the preview &rarr; <a href="notes/${arc}/preview.html">the ${arc}</a></p>\n`;
    // `arc edit` already writes the What entry of an arc it opened, so each part is added only where the page lacks it
    if (!text.includes(`data-arc="arcs/${arc}/state.json"`)) text = text.replace("    </tbody>", `${row}    </tbody>`);
    if (!text.includes(`id="${arc}-what"`)) text = text.replace('</section>\n<section id="s3"', `${what}</section>\n<section id="s3"`);
  }
  writeFileSync(page, text);
}

/** A card a `question raise` takes, whole. */
export const CARD = {
  title: "Which way the `probe` goes", why: "It blocks row 2.", what: "The file is `a.ts:12`.", viewsLead: "One view.",
  views: [{ lens: "Architect", text: "Keep it in one place.", made: "SPOKEN" }],
  options: [{ key: "A", does: "one way", costs: "little", leaveIt: true }, { key: "B", does: "the other", costs: "more" }],
  recommended: { key: "A", reason: "It costs less.", scope: "CORE" },
  nearest: "spn-x", signs: [], others: "A third way, set aside: it costs more than B.",
  settled: { answered: "The lookup found nothing that settles it.", premise: "The need is real: a.ts:12 holds it today.", changes: "TRADE_OFF" },
};

/**
 * A workspace holding one open workstream, `031-probe`, kept as data and whole, and a git checkout
 * `spn-x` beside it. The page carries no stamp unless `stamp` gives one (migrations 001, 002 and 005 read pages written with it).
 */
/** `placed` puts spn-x on the workspace map as a GENERAL repository (spn.devex.repo.json, package.json): `go write` refuses a repository it cannot place (MKT.SCRIPTS.566). */
export async function dataWorkspace(name, { stamp = null, rows = undefined, placed = false } = {}) {
  const { writeNameFile } = await import(resolve(PLUGIN, "src", "scripts", "lib", "workstream.ts"));
  const data = arcData(rows);
  const ws = `.spndevex/workstreams/open/031-probe`;
  const root = workspace(name, {
    [`${ws}/approach.html`]: approachPage(stamp ?? ""),
    [`${ws}/arcs/N001/state.json`]: `${JSON.stringify(data, null, 2)}\n`,
    [`${ws}/notes/N001/preview.html`]: PREVIEW,
    [`${ws}/notes/N001/plan.md`]: "# N001 plan\n",
    "spn-x/a.ts": "export const a = 1;\n",
    ...(placed ? { "spn-x/spn.devex.repo.json": JSON.stringify({ type: "GENERAL", config: {} }), "spn-x/package.json": JSON.stringify({ name: "spn-x" }) } : {}),
  });
  writeNameFile(join(root, ws), data);
  const repo = join(root, "spn-x");
  const git = (args) => execFileSync("git", args, { cwd: repo, stdio: ["ignore", "pipe", "ignore"], encoding: "utf8" }).trim();
  git(["init", "-q"]);
  git(["add", "-A"]);
  git(["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "first"]);
  return { root, ws: join(root, ws), repo, git };
}

/**
 * Runs the plugin's command line in a workspace: its exit code and everything it printed. `GH_CONFIG_DIR` points the GitHub CLI at the workspace's own empty folder, so the
 * machine's GitHub sign-in never becomes the fixture's login: the person is the fixture's Git email unless a case passes a handle of its own. `spnutils` is the
 * stand-in in `helpers/bin/`, which writes a record the way the dataset command lays it out, so a case never reaches the machine's own `spnutils`.
 */
export const STAND_IN_BIN = resolve(import.meta.dirname, "bin");
export function cli(root, args, env = {}) {
  try {
    const out = execFileSync(process.execPath, [CLI, ...args], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, PATH: `${STAND_IN_BIN}:${process.env.PATH ?? ""}`, SPN_TELEMETRY: "off", SPN_WORKSPACE: root, CLAUDE_CODE_SESSION_ID: "", GH_CONFIG_DIR: join(root, ".no-gh"), ...env } });
    return { code: 0, out };
  } catch (error) {
    return { code: error.status ?? 1, out: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

/** Writes a file under the workspace, folders made as needed. */
export function put(root, path, body) {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), body, "utf8");
}

/** The closing block a closed approach page carries, in the shape closed pages hold (RULE.DEVEX.WORKSPACE.206). */
export const CLOSING_BLOCK = `<div class="sds-note">
  <p>&#x1F680; <strong>031 Probe has shipped.</strong> One arc, two steps.</p>
  <p>&nbsp;</p>
  <p><strong>&#x1F4E6; What we delivered</strong></p>
  <ul><li>the probe</li></ul>
  <p>&nbsp;</p>
  <p><strong>&#x1F9E0; What we learned</strong></p>
  <ul><li>it works</li></ul>
  <p>&nbsp;</p>
  <p><strong>Thank you &#x1F44D;</strong></p>
  <p>Done.</p>
</div>
`;

/** Writes the closing block into a workstream's approach page, under the masthead (or at the end where the page has none). */
export function writeClosingBlock(ws) {
  const page = join(ws, "approach.html");
  const text = readFileSync(page, "utf8");
  writeFileSync(page, text.includes("</header>") ? text.replace("</header>", `</header>\n${CLOSING_BLOCK}`) : `${text}\n${CLOSING_BLOCK}`);
}

/**
 * A plugin's tests read the plugin's own refs, never the copy installed on the machine: its full run comes before its install.
 * Points CLAUDE_CONFIG_DIR at a temporary folder whose plugins/installed_plugins.json lists the devex, apps, infra and surface plugins
 * with their installPath at this repository's own packages/plugin-spn-<name>/src, the shape `refRoots` reads. Returns the function
 * that puts the variable back and removes the folder.
 */
export function ownPlugins() {
  const before = process.env.CLAUDE_CONFIG_DIR;
  const dir = mkdtempSync(join(tmpdir(), "spn-config-"));
  const plugins = {};
  for (const name of ["devex", "apps", "infra", "surface"])
    plugins[`spn-${name}@spn-claude-marketplace`] = [{ scope: "user", installPath: resolve(PLUGIN, "..", `plugin-spn-${name}`, "src"), version: "0.0.0" }];
  mkdirSync(join(dir, "plugins"), { recursive: true });
  writeFileSync(join(dir, "plugins", "installed_plugins.json"), JSON.stringify({ version: 2, plugins }, null, 2));
  process.env.CLAUDE_CONFIG_DIR = dir;
  return () => {
    if (before === undefined) delete process.env.CLAUDE_CONFIG_DIR; else process.env.CLAUDE_CONFIG_DIR = before;
    rmSync(dir, { recursive: true, force: true });
  };
}

/**
 * The workspace's KPI catalogue as the reader reads it: the dataset folder `spn-ws/data/<org>-workspace/` with `dataset.json`, `definitions.json` (the real
 * workspace's, copied from `fixtures/workspace-dataset-definitions.json`) and the two record files a KPI code stands on, `catalogue-metric-field` (the field of an
 * organization measure, its `code`) and `product-catalogue-metric` (a product's measure, its `field.code`). `kpis` is `{ code, retired?, product? }`: a `product`
 * one is a product-catalogue record, the others are fields; `retired` sets `isActive: false`. Only the fixture's own records are written, and the three parents the
 * provider's reference check refuses the dataset without (`catalogue`, `catalogue-metric` and `product-catalogue`, one record each).
 */
let catalogues = 0;
export function writeCatalogue(root, kpis, { org = `fixture${catalogues += 1}` } = {}) {
  // A catalogue is read once for a dataset (the reader memoizes by repository and dataset code), so each write takes a dataset of its own and replaces the last.
  const repo = join(root, "spn-ws");
  rmSync(join(repo, "data"), { recursive: true, force: true });
  const dir = join(repo, "data", `${org}-workspace`);
  mkdirSync(join(dir, "records"), { recursive: true });
  writeFileSync(join(repo, "spn.devex.repo.json"), JSON.stringify({ type: "WORKSPACE" }));
  writeFileSync(join(dir, "dataset.json"), `${JSON.stringify({ code: `${org}-workspace`, name: "Fixture workspace", description: "The fixture's KPI catalogue.", referenceDate: null, privateOnly: true, isActive: true }, null, 2)}\n`);
  writeFileSync(join(dir, "definitions.json"), readFileSync(join(import.meta.dirname, "..", "fixtures", "workspace-dataset-definitions.json"), "utf8"));
  const words = (code) => code.split(".").pop().toLowerCase();
  const fields = kpis.filter((one) => !one.product).map((one, at) => ({
    id: `FX-${String(at + 1).padStart(2, "0")}`, isActive: !one.retired, catalogueMetricId: "FX-01", mtype: "NUMBER", code: one.code, label: words(one.code), description: `The fixture's ${words(one.code)}.` }));
  const products = kpis.filter((one) => one.product).map((one, at) => ({
    id: `FXP-${String(at + 1).padStart(2, "0")}`, isActive: !one.retired, productCatalogueId: "FXP", position: at + 1, type: "VALUE",
    field: { mtype: "NUMBER", code: one.code, label: words(one.code), description: `The fixture's ${words(one.code)}.`, display: "TEXT" },
    better: "UP", aggregation: "COUNT_DISTINCT", aggregations: [], dimensionCodes: [], reaches: [], groupCode: "FXP", isAdvanced: false }));
  const one = (name, record) => writeFileSync(join(dir, "records", `${name}.json`), `${JSON.stringify([record], null, 2)}\n`);
  one("catalogue", { id: "FX", isActive: true, title: "Fixture measures", groups: [{ code: "FX", title: "Fixture" }] });
  one("catalogue-metric", { id: "FX-01", isActive: true, catalogueId: "FX", position: 1, type: "VALUE", better: "UP", aggregation: "SUM", aggregations: [], dimensionCodes: [], reaches: [], groupCode: "FX", isAdvanced: false });
  one("product-catalogue", { id: "FXP", isActive: true, title: "Fixture product measures", groups: [{ code: "FXP", title: "Fixture product" }], dimensions: [] });
  writeFileSync(join(dir, "records", "catalogue-metric-field.json"), `${JSON.stringify(fields, null, 2)}\n`);
  writeFileSync(join(dir, "records", "product-catalogue-metric.json"), `${JSON.stringify(products, null, 2)}\n`);
  return dir;
}
