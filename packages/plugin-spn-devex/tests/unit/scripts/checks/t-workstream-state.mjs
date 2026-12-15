// `checks/workstream-state.ts` — `workstream state check` as a function. Each check is made to fail
// once on a fixture that breaks it, and to pass once the fixture is mended the way the agent would.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PREVIEW, arcData, cli, dataWorkspace, put, shapedApproachPage, writeRolePageParts } from "../../../helpers/workstream-fixture.mjs";
import { workspace } from "../../../helpers/fixture.mjs";

const { checkWorkstream, checkWorkspace, sectionText } = await import("../../../../src/scripts/checks/workstream-state.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const said = (findings) => findings.map((one) => `[${one.check}] ${one.message}`).join(" | ");
const has = (findings, check, pattern) => findings.some((one) => one.check === check && pattern.test(one.message));

console.log("=== a whole workstream");
{
  const { ws } = await dataWorkspace("state-whole");
  const findings = checkWorkstream(ws);
  ok("green: a workstream kept as data and whole has no finding", findings.length === 0, said(findings));
}

console.log("\n=== S7 — the stamp on each arc's Plan row: its goal, title and repositories");
{
  const { root, ws } = await dataWorkspace("state-stamp");
  const file = join(ws, "arcs", "N001", "state.json");
  const data = arcData();
  data.rows.push({ id: "3", parent: "N001", title: "a row the page has not taken in", kind: "change", repo: "spn-x", work: "CODE", state: "waiting" });
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: a row added inside the arc's repositories never puts the page behind", !has(checkWorkstream(ws), "stamp", /behind/), said(checkWorkstream(ws)));
  data.goal = "another outcome";
  writeFileSync(file, JSON.stringify(data, null, 2));
  const red = checkWorkstream(ws);
  ok("red: the goal changed with the page left behind fails", has(red, "stamp", /N001's part on the approach page is behind its goal, title or repositories/), said(red));
  ok("the finding names the command that restamps", has(red, "stamp", /workstream arc stamp write N001/));
  cli(root, ["docs", "cycles", "write", "031"]);
  const stamped = cli(root, ["workstream", "arc", "stamp", "write", "031/N001"]);
  ok("`arc stamp write` restamps the row", stamped.code === 0 && /N001 · stamped [0-9a-f]{12}/.test(stamped.out), stamped.out);
  ok("green: after the restamp the check passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  data.rows[0].state = "landed";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: a row's state moving leaves the stamp current", !has(checkWorkstream(ws), "stamp", /behind/));
  const page = join(ws, "approach.html");
  const text = readFileSync(page, "utf8");
  writeFileSync(page, text.replace(/<tr id="N001" data-arc="arcs\/N001\/state.json"[^>]*>/, "<tr>"));
  ok("red: an arc with no row in Cycles fails", has(checkWorkstream(ws), "stamp", /has no row in Plan/), said(checkWorkstream(ws)));
  writeFileSync(page, text.replace('<a href="notes/N001/preview.html">the probe</a>', "the probe"));
  ok("red: an arc whose preview its What entry does not link fails", has(checkWorkstream(ws), "stamp", /N001's preview is not linked from its What entry, `#N001-what`/), said(checkWorkstream(ws)));
  writeFileSync(page, text);
  // The row landed by hand moved the status the steps work out, so the page's views and the name file wait for their command.
  const apart = (findings) => findings.filter((one) => !["status", "views", "name"].includes(one.check));
  ok("green: the page put back passes", apart(checkWorkstream(ws)).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.273 — a view of an arc's status that disagrees with the arc is a finding");
{
  const { root, ws } = await dataWorkspace("state-views");
  const page = join(ws, "approach.html");
  const preview = join(ws, "notes", "N001", "preview.html");
  const original = readFileSync(page, "utf8");
  const badge = (word) => `<header class="sds-masthead"><div class="sds-eyebrow"><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Preview</span><span class="sds-separator">|</span><span class="sds-label">Arc:</span> <a class="sds-badge" href="../../approach.html#N001">N001</a><span class="sds-separator">|</span><span class="sds-label">Progress:</span> <span class="sds-progress sds-step-1"><span class="sds-chip-bar"><i style="--share:0%"></i></span> 0 of 2 landed</span><span class="sds-state"><span class="sds-label">Status:</span> <a class="sds-badge sds-status sds-${word.toLowerCase()}" href="../../approach.html#N001">${word}</a></span></span></div><h1>Probe</h1></header>\n<div class="sds-wrap"></div>\n`;
  writeFileSync(preview, badge("DECIDED"));
  ok("green: a preview badge that shows the arc's status passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  writeFileSync(preview, badge("LANDED"));
  const redBadge = checkWorkstream(ws);
  ok("red: a hand-edited preview badge fails, naming the arc, the view and the command", has(redBadge, "views", /N001's preview badge does not show DECIDED — `spn-devex docs cycles write 031`/), said(redBadge));
  const mended = cli(root, ["docs", "cycles", "write", "031"]);
  ok("`docs cycles write` mends it", mended.code === 0 && checkWorkstream(ws).length === 0, `${mended.out} ${said(checkWorkstream(ws))}`);
  writeFileSync(page, original.replace('sds-decided">DECIDED', 'sds-running">RUNNING'));
  const redRow = checkWorkstream(ws);
  ok("red: a Plan row showing another status fails", has(redRow, "views", /N001 reads RUNNING in the approach page's Plan table and its data reads DECIDED — `spn-devex docs cycles write 031`/), said(redRow));
  writeFileSync(page, original.replace('sds-planning">&#x1F52E; PLANNING', 'sds-implementing">&#x1F6A7; IMPLEMENTING'));
  const redCard = checkWorkstream(ws);
  ok("red: a status card that disagrees with the arcs fails", has(redCard, "views", /status card reads IMPLEMENTING and the arcs give PLANNING/), said(redCard));
  writeFileSync(page, original);
  ok("green: the page put back passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.263 — every arc has an address, its Plan row's id");
{
  const { root, ws } = await dataWorkspace("state-address");
  const page = join(ws, "approach.html");
  const text = readFileSync(page, "utf8");
  writeFileSync(page, text.replace('<tr id="N001" ', "<tr "));
  const red = checkWorkstream(ws);
  ok("red: a Plan row with no id fails, naming the address it leaves empty", has(red, "stamp", /carries no `id="N001"`, so `approach.html#N001` opens nothing/), said(red));
  const wrote = cli(root, ["docs", "cycles", "write", "031"]);
  ok("`docs cycles write` gives the row its id", wrote.code === 0 && readFileSync(page, "utf8").includes('<tr id="N001" data-arc="arcs/N001/state.json"'), wrote.out);
  ok("green: the row under its address passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.264 and .265 — the goal, the name file, a short subject");
{
  const { root, ws } = await dataWorkspace("state-name");
  const file = join(ws, "arcs", "N001", "state.json");
  const name = join(ws, "arcs", "N001", "probe.md");
  const data = arcData();
  writeFileSync(file, JSON.stringify({ ...data, goal: null }, null, 2));
  const noGoal = checkWorkstream(ws);
  ok("red: an arc with no goal is named, with the command that sets it", has(noGoal, "name", /N001 has no goal — `spn-devex workstream arc edit N001 --goal/), said(noGoal));
  const set = cli(root, ["workstream", "arc", "edit", "031/N001", "--goal", "the probe is answered"]);
  ok("green: `arc edit --goal` sets it and writes the name file with it", set.code === 0 && checkWorkstream(ws).length === 0 &&
    readFileSync(name, "utf8").includes("**Goal.** the probe is answered"), set.out + said(checkWorkstream(ws)));
  const good = readFileSync(name, "utf8");
  writeFileSync(name, good.replace("**Status.** DECIDED", "**Status.** LANDED"));
  ok("red: a hand edit of the name file is named", has(checkWorkstream(ws), "name", /`arcs\/N001\/probe.md` is not what the commands write/), said(checkWorkstream(ws)));
  writeFileSync(name, good);
  writeFileSync(join(ws, "arcs", "N001", "notes.md"), "# mine\n");
  ok("red: a second Markdown file in the data folder is named", has(checkWorkstream(ws), "name", /`arcs\/N001\/notes.md` is a second Markdown file/), said(checkWorkstream(ws)));
  rmSync(join(ws, "arcs", "N001", "notes.md"));
  rmSync(name);
  ok("red: a missing name file is named", has(checkWorkstream(ws), "name", /has no name file `arcs\/N001\/probe.md`/), said(checkWorkstream(ws)));
  cli(root, ["docs", "cycles", "write", "031"]);
  ok("green: `docs cycles write` writes it back", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  const long = cli(root, ["workstream", "arc", "edit", "031/N001", "--subject", "web-stack-and-partner-choices"]);
  ok("red: `arc edit --subject` refuses a subject of more than three words", long.code !== 0 && /is 5 words, and a subject is one to three/.test(long.out), long.out);
  writeFileSync(file, JSON.stringify({ ...data, subject: "the-probe-of-everything" }, null, 2));
  ok("red: the check names a long subject already in the data", has(checkWorkstream(ws), "name", /subject `the-probe-of-everything` is 4 words/), said(checkWorkstream(ws)));
  const short = cli(root, ["workstream", "arc", "edit", "031/N001", "--subject", "probe"]);
  ok("green: a short subject written, the file renamed with it", short.code === 0 && checkWorkstream(ws).length === 0, short.out + said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.262 — notes/ and arcs/ hold only arc folders");
{
  const { ws } = await dataWorkspace("state-levels");
  writeFileSync(join(ws, "notes", "ideation.md"), "# how the idea arrived\n");
  writeFileSync(join(ws, "notes", "N001-inventory.md"), "# what exists\n");
  mkdirSync(join(ws, "notes", "shots"), { recursive: true });
  const red = checkWorkstream(ws);
  ok("red: a note loose at notes/ goes to the first open arc's plan, since it names none",
    has(red, "notes", /`notes\/ideation.md` is not an arc's folder .* `notes\/N001\/plan.md`, the workstream's first open arc/), said(red));
  ok("red: a note naming its arc goes to that arc's plan", has(red, "notes", /`notes\/N001-inventory.md` .* `notes\/N001\/plan.md`, the arc it names/), said(red));
  ok("red: a folder loose at notes/ is named", has(red, "notes", /`notes\/shots\/` is not an arc's folder/), said(red));
  writeFileSync(join(ws, "arcs", "index.txt"), "x");
  ok("red: a file loose at arcs/ is named", has(checkWorkstream(ws), "notes", /`arcs\/index.txt` is not an arc's folder/), said(checkWorkstream(ws)));
  for (const one of ["notes/ideation.md", "notes/N001-inventory.md", "arcs/index.txt"]) rmSync(join(ws, one));
  rmSync(join(ws, "notes", "shots"), { recursive: true });
  writeFileSync(join(ws, "notes", ".DS_Store"), "");
  ok("green: folded away, and a dot-file is no one's", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== Q99 — one preview per arc, by its fixed name");
{
  const { ws } = await dataWorkspace("state-preview");
  const notes = join(ws, "notes", "N001");
  mkdirSync(join(notes, "previews"), { recursive: true });
  ok("red: a previews/ folder fails", has(checkWorkstream(ws), "preview", /keeps a `previews\/` folder/), said(checkWorkstream(ws)));
  rmSync(join(notes, "previews"), { recursive: true });
  writeFileSync(join(notes, "layout-preview.html"), "<p>a second</p>");
  ok("red: a second preview by another name fails", has(checkWorkstream(ws), "preview", /layout-preview\.html` is a second preview/), said(checkWorkstream(ws)));
  rmSync(join(notes, "layout-preview.html"));
  writeFileSync(join(notes, "home-preview.html"), '<!-- spn:doc\n{"id": "surface-page-preview-home", "variant": "surface-page-preview", "title": "Home"}\n-->\n<div class="sds-surface"></div>');
  ok("[MKT.HOOKS.523] green: a surface preview is never an arc's second preview", !has(checkWorkstream(ws), "preview", /home-preview\.html` is a second preview/), said(checkWorkstream(ws)));
  rmSync(join(notes, "home-preview.html"));
  mkdirSync(join(notes, "samples", "templates", "workstream"), { recursive: true });
  writeFileSync(join(notes, "samples", "templates", "workstream", "arc-template.html"), "<p>a template copy</p>");
  writeFileSync(join(notes, "samples", "layout-preview.html"), "<p>a sample</p>");
  ok("green: a file under samples/ is a sample, never an arc's second preview", !has(checkWorkstream(ws), "preview", /samples\//), said(checkWorkstream(ws)));
  writeFileSync(join(notes, "samples", "layout-preview.html"), "<p>a sample</p>");
  writeFileSync(join(notes, "layout-preview.html"), "<p>a second</p>");
  ok("red: a preview-named file beside preview.html still fails with samples/ present", has(checkWorkstream(ws), "preview", /notes\/N001\/layout-preview\.html` is a second preview/), said(checkWorkstream(ws)));
  rmSync(join(notes, "layout-preview.html"));
  rmSync(join(notes, "samples"), { recursive: true });
  // An arc's page is arc.html; preview.html is read where arc.html is absent, and neither is another's second preview.
  renameSync(join(notes, "preview.html"), join(notes, "arc.html"));
  ok("green: arc.html is the arc's page, never a second preview, and an arc holding it is not one with no page",
    !has(checkWorkstream(ws), "preview", /is a second preview/) && !has(checkWorkstream(ws), "preview", /has no preview/), said(checkWorkstream(ws)));
  writeFileSync(join(notes, "layout-preview.html"), "<p>a second</p>");
  ok("red: a preview-named file beside arc.html fails as a second preview, naming arc.html", has(checkWorkstream(ws), "preview", /layout-preview\.html` is a second preview — an arc has at most one page, `notes\/N001\/arc\.html`/), said(checkWorkstream(ws)));
  rmSync(join(notes, "layout-preview.html"));
  renameSync(join(notes, "arc.html"), join(notes, "preview.html"));
  ok("green: preview.html, the name before arc.html, is read where arc.html is absent", !has(checkWorkstream(ws), "preview", /has no preview|is a second preview/), said(checkWorkstream(ws)));
  renameSync(join(notes, "preview.html"), join(notes, "draft.html"));
  const page = join(ws, "approach.html");
  const text = readFileSync(page, "utf8");
  writeFileSync(page, text.replace('<a href="notes/N001/preview.html">the probe</a>', "the probe"));
  ok("red: an arc with no preview fails, every arc having one from the write that opens it",
    has(checkWorkstream(ws), "preview", /N001 has no preview — every arc has one, `notes\/N001\/preview\.html`, written when it opens; `spn-devex workstream arc edit 031\/N001` writes it from the template \(RULE\.DEVEX\.WORKSPACE\.254\)/), said(checkWorkstream(ws)));
  writeFileSync(page, text);
  renameSync(join(notes, "draft.html"), join(notes, "preview.html"));
  mkdirSync(join(notes, "samples"), { recursive: true });
  writeFileSync(join(notes, "samples", "badge-dark.png"), "png");
  ok("green: samples stay beside the one preview", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.254 — a What entry of its own, and a link to another arc by its What");
{
  const { root, ws } = await dataWorkspace("state-what");
  const page = join(ws, "approach.html");
  const whole = readFileSync(page, "utf8");
  const arcFile = (arc) => join(ws, "arcs", arc, "state.json");
  const second = { ...arcData(), arc: "N002", subject: "second", title: "the second arc", status: "PROPOSED", rows: [] };
  const open = (text) => {
    mkdirSync(join(ws, "arcs", "N002"), { recursive: true });
    mkdirSync(join(ws, "notes", "N002"), { recursive: true });
    writeFileSync(arcFile("N002"), JSON.stringify(second, null, 2));
    writeFileSync(join(ws, "notes", "N002", "preview.html"), PREVIEW);
    writeFileSync(page, text);
    cli(root, ["docs", "cycles", "write", "031"]);
    cli(root, ["workstream", "arc", "stamp", "write", "031/N002"]);
  };
  const entry2 = `  <h4 id="N002-what">The second arc</h4>\n  <p>Read the preview &rarr; <a href="notes/N002/preview.html">the second</a></p>\n`;
  open(whole.replace("</section>\n<section id=\"s3\"", `${entry2}</section>\n<section id="s3"`));
  const withSecond = readFileSync(page, "utf8");
  ok("green: two arcs, each with its own preview, its own entry, and links to no other's, pass", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));

  writeFileSync(page, withSecond.replace(entry2, `  <h4 id="c2">The second arc</h4>\n  <p>No entry id.</p>\n`));
  const noEntry = checkWorkstream(ws);
  ok("green: an arc with no What entry passes while its Plan row links its page — the row is the arc's address, and the entry is the older way",
    !has(noEntry, "stamp", /has no What entry/), said(noEntry));
  const noRow = withSecond.replace(entry2, `  <h4 id="c2">The second arc</h4>\n  <p>No entry id.</p>\n`).replace(/\s*<tr id="N002"[^\n]*<\/tr>/, "");
  writeFileSync(page, noRow);
  const neither = checkWorkstream(ws);
  ok("red: an arc with no entry and no Plan row fails, naming the row it lacks, and the older entry is named only where the page still tells What by arc",
    has(neither, "stamp", /N002 has no row in Plan carrying `data-arc="arcs\/N002\/state.json"`/) && has(neither, "stamp", /N002 has no What entry, `N002-what`, on the approach page — `spn-devex workstream arc edit 031\/N002 --under <heading id>` anchors it on its subject heading, or writes it under a domain heading/), said(neither));
  writeFileSync(page, withSecond.replace(entry2, `  <h4 id="c2">The second arc</h4>\n  <p>No entry id.</p>\n`));

  writeFileSync(page, withSecond.replace('<a href="notes/N002/preview.html">the second</a>', "the second"));
  ok("red: an entry that does not link its arc's preview fails", has(checkWorkstream(ws), "stamp", /N002's preview is not linked from its What entry, `#N002-what`/), said(checkWorkstream(ws)));

  writeFileSync(page, withSecond.replace('<a href="notes/N002/preview.html">the second</a>', '<a href="notes/N002/preview.html">the second</a> and <a href="notes/N001/preview.html">the first</a>'));
  const crossed = checkWorkstream(ws);
  ok("red: an entry that links another arc's preview fails, naming the What it should link",
    has(crossed, "stamp", /N002's What entry links `notes\/N001\/preview\.html`, N001's preview — an arc's entry links its own preview only, and names another arc by its What, `approach\.html#N001-what`/), said(crossed));
  ok("the same link in an entry that is not N001's is no finding of the outside-an-entry kind", !has(crossed, "stamp", /outside N001's entry/), said(crossed));

  writeFileSync(page, withSecond);
  writeFileSync(join(ws, "notes", "N002", "preview.html"), PREVIEW.replace("<p>the probe</p>", '<p>after <a href="../N001/preview.html">the first</a></p>'));
  const previewLink = checkWorkstream(ws);
  ok("red: a preview that links another arc's preview fails, naming the Plan row it should link",
    has(previewLink, "preview", /N002's preview links `\.\.\/N001\/preview\.html`, N001's preview — a preview names another arc by its Plan row, `\.\.\/\.\.\/approach\.html#N001`, and never links its preview/), said(previewLink));
  writeFileSync(join(ws, "notes", "N002", "preview.html"), PREVIEW.replace("<p>the probe</p>", '<p>after <a href="../../approach.html#N001-what">the first</a></p>'));
  ok("green: a preview that names the other arc by its What passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  writeFileSync(join(ws, "notes", "N002", "preview.html"), PREVIEW);

  writeFileSync(page, withSecond.replace(entry2, `  <h4 id="N002-what">The second arc</h4>\n  <p>No link here.</p>\n  <h4 id="c9">Elsewhere</h4>\n  <p><a href="notes/N002/preview.html">the second</a></p>\n`));
  const outside = checkWorkstream(ws);
  ok("red: a link to an arc's preview in What outside that arc's entry fails, once, with no arc",
    outside.filter((one) => one.arc === null && one.check === "stamp" && /^the approach page's What links `notes\/N002\/preview\.html` outside N002's entry — a preview is linked from its own arc's What entry, and from no other place in What$/.test(one.message)).length === 1, said(outside));

  writeFileSync(page, withSecond.replace("<h4 id=\"N002-what\">The second arc</h4>", "<h4 id=\"c3\"><span id=\"N002-what\"></span>The second arc</h4>"));
  ok("green: the id as an anchor on a subject heading is the arc's entry", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  writeFileSync(page, withSecond);

  const slotted = { ...second, status: "DECIDED" };
  writeFileSync(arcFile("N002"), JSON.stringify(slotted, null, 2));
  writeFileSync(join(ws, "notes", "N002", "preview.html"), PREVIEW.replace("<p>the probe</p>", "<p>{{one}}</p>\n<p>{{two}}</p>"));
  const decided = checkWorkstream(ws);
  ok("red: a slot left in a decided arc's preview fails, counting them and naming the first line",
    has(decided, "preview", /N002 is DECIDED and its preview still holds 2 slot\(s\), `\{\{…\}\}`, the first at `notes\/N002\/preview\.html:3` — a decided arc's preview is filled; a slot is expected only while the arc is PROPOSED/), said(decided));
  writeFileSync(arcFile("N002"), JSON.stringify(second, null, 2));
  ok("green: the same slots in a PROPOSED arc's preview are expected", !has(checkWorkstream(ws), "preview", /slot/), said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.267 — a sample is the work's own file, never a page built with the page template");
{
  const { root, ws } = await dataWorkspace("state-samples");
  const samples = join(ws, "notes", "N001", "samples");
  const stylesheet = `<link rel="stylesheet" href="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.7.0/sds-docs.css">`;
  const masthead = (type) => `<header class="sds-masthead"><div class="sds-eyebrow"><span class="sds-line">${type ? `<span class="sds-label">Type:</span> <span class="sds-badge sds-type">${type}</span>` : ""}</span></div><h1>Find in a list</h1></header>`;
  mkdirSync(join(samples, "patterns"), { recursive: true });
  writeFileSync(join(samples, "patterns", "find-in-a-list.html"), `<meta charset="utf-8">\n${stylesheet}\n<div class="sds-page">${masthead("Sample")}<svg class="sds-drawing"></svg></div>\n`);
  writeFileSync(join(samples, "about.html"), `<meta charset="utf-8">\n${stylesheet}\n${masthead("")}\n`);
  const red = checkWorkstream(ws);
  ok("red: a sample with the shared stylesheet and a masthead whose Type is Sample is named, in a sub-folder too",
    has(red, "samples", /`notes\/N001\/samples\/patterns\/find-in-a-list\.html` is built with the page template/), said(red));
  ok("red: one with a masthead and no Type is named", has(red, "samples", /`notes\/N001\/samples\/about\.html` is built with the page template/), said(red));
  ok("the finding says what a sample is and where many are browsed", has(red, "samples", /the work's own file in its own format, browsed through `samples\/index\.html`/), said(red));
  const command = cli(root, ["workstream", "state", "check", "031"]);
  ok("the command exits 1 and prints the [samples] finding", command.code === 1 && /031-probe N001 \[samples\]/.test(command.out), command.out);
  writeFileSync(join(samples, "patterns", "find-in-a-list.html"), `<!doctype html>\n${stylesheet}\n<main><svg class="sds-drawing"></svg></main>\n`);
  rmSync(join(samples, "about.html"));
  writeFileSync(join(samples, "index.html"), `<!doctype html>\n<title>Samples of N001</title>\n<nav><a href="patterns/find-in-a-list.html">Find in a list</a></nav>\n`);
  writeFileSync(join(samples, "approach-sample.html"), `<meta charset="utf-8">\n${stylesheet}\n${masthead("Approach")}\n`);
  writeFileSync(join(samples, "screen.html"), `<!doctype html>\n<header class="sds-masthead">its own look</header>\n`);
  mkdirSync(join(samples, "template-review"), { recursive: true });
  writeFileSync(join(samples, "template-review", "blocks-template.html"), `<meta charset="utf-8">\n${stylesheet}\n${masthead("")}\n`);
  writeFileSync(join(samples, "template-review", "approach-template-v2.html"), `<meta charset="utf-8">\n${stylesheet}\n${masthead("")}\n`);
  const redLink = checkWorkstream(ws);
  ok("[RULE.DEVEX.WORKSPACE.552] red: a preview that does not link its samples index is named, word for word",
    has(redLink, "preview", /^N001's preview does not link its samples: end its Overview with a line that opens samples\/index\.html \(rule 552\)$/), said(redLink));
  const previewPath = join(ws, "notes", "N001", "preview.html");
  writeFileSync(previewPath, readFileSync(previewPath, "utf8").replace("</section>", `<p><a href="samples/index.html">Open the samples</a></p></section>`));
  ok("[RULE.DEVEX.WORKSPACE.552] green: a link whose href ends in samples/index.html passes", !has(checkWorkstream(ws), "preview", /does not link its samples/), said(checkWorkstream(ws)));
  const green = checkWorkstream(ws);
  ok("green: a drawing that borrows the stylesheet with no masthead, a plain index, a book page the work produces, a review copy of a book template named for it, and a page with its own styles pass",
    green.length === 0, said(green));
  const indexFile = join(samples, "index.html");
  const withData = (paths) => `<!doctype html>\n<title>Samples of N001</title>\n<script type="application/json" id="index-data">${JSON.stringify({ base: "", groups: [{ label: "G", children: paths.map((path) => ({ label: path, path })) }] })}</script>\n`;
  writeFileSync(indexFile, withData(["patterns/find-in-a-list.html", "../work/view.html"]));
  const redIndex = checkWorkstream(ws);
  ok("[RULE.DEVEX.WORKSPACE.267] red: a samples index entry that leaves samples/ is named, with the rule",
    has(redIndex, "samples", /lists only what the work produces; \.\.\/work\/view\.html is a view of the work, kept in work\/ and never linked from samples \(rule 267\)/), said(redIndex));
  writeFileSync(indexFile, withData(["patterns/find-in-a-list.html", "templates/order-template.md", "data/rows.json"]));
  const redKind = checkWorkstream(ws);
  ok("[RULE.DEVEX.WORKSPACE.267] red: a samples index entry that is no HTML page is named, with the rule",
    has(redKind, "samples", /lists only|shows only pages a reader reviews; templates\/order-template\.md is a file the agent manages, kept out of samples \(rule 267\)/) && has(redKind, "samples", /data\/rows\.json is a file the agent manages/), said(redKind));
  ok("a page in the index is not named for its kind", !has(redKind, "samples", /find-in-a-list\.html is a file/), said(redKind));
  writeFileSync(indexFile, withData(["patterns/find-in-a-list.html"]));
  ok("[RULE.DEVEX.WORKSPACE.267] green: an index whose paths stay in samples/ passes", !has(checkWorkstream(ws), "samples", /view of the work/), said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.262 — an arc's notes folder holds the five, and nothing else");
{
  const { root, ws } = await dataWorkspace("state-notes-tree");
  const notes = join(ws, "notes", "N001");
  mkdirSync(join(notes, "shots"), { recursive: true });
  writeFileSync(join(notes, "shots", "rail-dark.png"), "png");
  writeFileSync(join(notes, "answered-cards.md"), "# answered\n");
  writeFileSync(join(notes, "inventory.md"), "# what exists\n");
  writeFileSync(join(notes, "orders"), "not a folder");
  mkdirSync(join(notes, "proofs"), { recursive: true });
  writeFileSync(join(notes, "row-1.patch"), "diff");
  mkdirSync(join(notes, "work", "views"), { recursive: true });
  writeFileSync(join(notes, "work", "views", "ux.md"), "# the UX view\n");
  const red = checkWorkstream(ws);
  ok("red: a folder of screenshots beside the six is named, and sent to samples/", has(red, "notes", /`notes\/N001\/shots\/` is not one of the six .* belongs in `samples\/`/), said(red));
  ok("red: a folder of proofs is sent to work/", has(red, "notes", /`notes\/N001\/proofs\/` is not one of the six .* belongs in `work\/`/), said(red));
  ok("red: a patch is sent to work/", has(red, "notes", /`notes\/N001\/row-1\.patch` is not one of the six .* belongs in `work\/`/), said(red));
  ok("green: work/ with a folder of its own is one of the six", !has(red, "notes", /notes\/N001\/work/), said(red));
  ok("red: a card file is sent to questions.jsonl, checked for duplicates", has(red, "notes", /answered-cards\.md` .* `questions\.jsonl`.*checked against the records/), said(red));
  ok("red: a note is sent to a section of plan.md", has(red, "notes", /inventory\.md` .* a section of `plan\.md`/), said(red));
  ok("red: one of the five made as the other kind is named", has(red, "notes", /`notes\/N001\/orders` .* `orders` itself, which is a folder and never a file/), said(red));
  const command = cli(root, ["workstream", "state", "check"]);
  ok("the command exits 1 and prints the [notes] finding", command.code === 1 && /031-probe N001 \[notes\]/.test(command.out), command.out);
  rmSync(join(notes, "orders"));
  mkdirSync(join(notes, "samples"), { recursive: true });
  renameSync(join(notes, "shots"), join(notes, "samples", "shots"));
  writeFileSync(join(notes, "plan.md"), "# N001 plan\n\n## What exists\n");
  rmSync(join(notes, "inventory.md"));
  rmSync(join(notes, "answered-cards.md"));
  renameSync(join(notes, "proofs"), join(notes, "work", "proofs"));
  renameSync(join(notes, "row-1.patch"), join(notes, "work", "row-1.patch"));
  writeFileSync(join(notes, ".DS_Store"), "");
  ok("green: folded into the six — a folder inside samples/ or work/ and a dot-file are no one's finding", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  mkdirSync(join(notes, "previews"), { recursive: true });
  const previews = checkWorkstream(ws);
  ok("a previews/ folder is named once, by the one-preview check", previews.length === 1 && previews[0].check === "preview", said(previews));
}

console.log("\n=== the life of an arc — the files of every step it has passed");
{
  const { ws } = await dataWorkspace("state-steps");
  rmSync(join(ws, "notes", "N001", "plan.md"));
  ok("green: a decided arc with no plan is whole, since a plan is kept only for traps, a set or a move table",
    !has(checkWorkstream(ws), "steps", /plan\.md/), said(checkWorkstream(ws)));
  const data = JSON.parse(readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8"));
  data.rows[0].state = "landed";
  data.rows[0].order = "orders/1.md";
  writeFileSync(join(ws, "arcs", "N001", "state.json"), JSON.stringify(data));
  ok("red: a landed row with an order and no report fails", has(checkWorkstream(ws), "steps", /row 1 landed and its report/), said(checkWorkstream(ws)));
  put(ws, "notes/N001/orders/1.report.md", "---\nrow: \"1\"\noutcome: landed\n---\n");
  ok("green: the report there, the check passes", checkWorkstream(ws).filter((one) => !["status", "views", "name"].includes(one.check)).length === 0, said(checkWorkstream(ws)));
  mkdirSync(join(ws, "notes", "N002"), { recursive: true });
  ok("red: a notes folder with no arc data fails", has(checkWorkstream(ws), "steps", /`notes\/N002\/` has no `arcs\/N002\/state.json`/), said(checkWorkstream(ws)));
  rmSync(join(ws, "notes", "N002"), { recursive: true });
}

console.log("\n=== the schema — data that does not hold");
{
  const { ws } = await dataWorkspace("state-schema");
  const file = join(ws, "arcs", "N001", "state.json");
  const good = readFileSync(file, "utf8");
  writeFileSync(file, good.replace('"DECIDED"', '"OPEN"'));
  ok("red: a status outside the stored set fails", has(checkWorkstream(ws), "schema", /`status` is `OPEN`/), said(checkWorkstream(ws)));
  writeFileSync(file, "{ not json");
  ok("red: a state.json that is not JSON fails", has(checkWorkstream(ws), "schema", /is not JSON/), said(checkWorkstream(ws)));
  writeFileSync(file, good);
  const keptLog = readFileSync(join(ws, "arcs", "N001", "log.jsonl"), "utf8");
  writeFileSync(join(ws, "arcs", "N001", "log.jsonl"), '{"at":"t","kind":"added"}\nnot json\n');
  ok("red: a log line that is not JSON fails", has(checkWorkstream(ws), "schema", /log.jsonl line 2 is not JSON/), said(checkWorkstream(ws)));
  writeFileSync(join(ws, "arcs", "N001", "log.jsonl"), keptLog);
  writeFileSync(join(ws, "suggestions.jsonl"), '{"id":"s1","title":"x","state":"maybe","preview":null,"words":null}\n');
  ok("red: a suggestion state outside the five fails", has(checkWorkstream(ws), "schema", /suggestions.jsonl line 1/), said(checkWorkstream(ws)));
  writeFileSync(join(ws, "suggestions.jsonl"), '{"id":"s1","title":"x","state":"raised","preview":null,"words":null}\n');
  ok("green: every file mended, the check passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
}

console.log("\n=== open and backlog follow the standard; closed stays as it closed");
{
  const root = workspace("state-layout", {
    ".spndevex/workstreams/open/026-old/arcs/N001-old.md": "# N001 — old\n\nStatus: **RUNNING**\n",
    ".spndevex/workstreams/closed/020-done/arcs/N001-done.md": "# N001 — done\n\nStatus: **LANDED**\n",
  });
  const findings = checkWorkspace(root);
  ok("red: an open workstream keeping its arcs as Markdown is named for the move", has(findings, "layout", /keeps 1 arc\(s\) as Markdown/), said(findings));
  ok("a closed workstream is never read", !findings.some((one) => one.workstream === "020-done"));
  const moved = cli(root, ["workstream", "state", "check"]);
  ok("the command exits 1 on a finding, and names it", moved.code === 1 && /026-old \[layout\]/.test(moved.out), moved.out);
}

console.log("\n=== a section of a page, by its heading");
{
  const text = "<h2>What</h2><p>in what</p><h2>How</h2><p>in how</p>";
  ok("the part under What stops at the next h2", sectionText(text, "What") === "<p>in what</p>");
  ok("a page with no such heading gives nothing", sectionText(text, "Why") === "");
}

console.log("\n=== RULE.DEVEX.WORKSPACE.278 and .307 — no step runs on an arc not decided, or held by a wait");
{
  const { ws } = await dataWorkspace("state-status");
  const file = join(ws, "arcs", "N001", "state.json");
  const statusOnly = () => checkWorkstream(ws).filter((one) => one.check === "status");
  const data = arcData();
  data.rows[0].state = "running";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: a decided arc with a step running has no status finding: it reads RUNNING", statusOnly().length === 0, said(statusOnly()));
  data.status = "PROPOSED";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("red: a step running on a PROPOSED arc is named, with the command that stops it",
    has(checkWorkstream(ws), "status", /N001 is PROPOSED and step 1 is running .*row state N001 1 stopped/), said(statusOnly()));
  data.status = "DECIDED";
  data.wait = "the developer: approved, but wait";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("red: a step running against the developer's wait is named, quoting it",
    has(checkWorkstream(ws), "status", /N001 holds the developer's wait, "the developer: approved, but wait" and step 1 is running/), said(statusOnly()));
  data.wait = null;
  data.status = "LANDED";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("red: a stored LANDED arc with a step not landed is named: a landed arc is never reopened",
    has(checkWorkstream(ws), "status", /N001 is LANDED and step 1 is running — a landed arc is never reopened.*review-fixes arc.*RULE\.DEVEX\.WORKSPACE\.261/), said(statusOnly()));
  data.rows[0].state = "landed";
  data.rows[1].state = "landed";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: LANDED with every step landed passes the status check", statusOnly().length === 0, said(statusOnly()));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.278 — the kind design is gone: reading and drafting are planning jobs");
{
  const { ws } = await dataWorkspace("state-design");
  const file = join(ws, "arcs", "N001", "state.json");
  const data = arcData();
  data.rows[0].kind = "design";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("red: a step of the kind design fails the schema, which names the three kinds", has(checkWorkstream(ws), "schema", /row 1's `kind` is `design`, and it is one of fix · change · question/), said(checkWorkstream(ws)));
  data.rows[0].kind = "change";
  data.status = "PROPOSED";
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: a PROPOSED arc with steps written before the go, none started, is whole",
    !checkWorkstream(ws).some((one) => one.check === "status" || one.check === "schema"), said(checkWorkstream(ws)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.183 — an arc's build rows carry a repository and a kind of work, in chain order");
{
  const { stepRowFindings } = await import("../../../../src/scripts/checks/workstream-state.ts");
  const arcOf = (rows) => ({ ...arcData([]), rows: rows.map(([id, repo, work, kind = "change"]) =>
    ({ id, parent: "N001", title: `row ${id}`, kind, repo, work, state: "waiting" })) });
  const rows = (...list) => stepRowFindings(arcOf(list));
  ok("rows in chain order, a `—` proof row last, find nothing",
    rows(["1", "spn-foundation", "DOCS"], ["2", "spn-support-ts", "DOCS"], ["3", "spn-support-ts", "CODE"], ["4", "—", "PROOF"]).length === 0);
  ok("known-bad: DOCS after CODE inside one repository is named",
    rows(["1", "spn-support-ts", "CODE"], ["2", "spn-support-ts", "DOCS"]).some((line) => /row 2 is DOCS after CODE in spn-support-ts/.test(line)));
  ok("known-bad: the foundation after another repository is named",
    rows(["1", "spn-support-ts", "DOCS"], ["2", "spn-foundation", "DOCS"]).some((line) => /the foundation comes first/.test(line)));
  ok("known-bad: a repository that comes back after another is named",
    rows(["1", "spn-foundation", "DOCS"], ["2", "spn-support-ts", "DOCS"], ["3", "spn-foundation", "CODE"]).some((line) => /returns to spn-foundation/.test(line)));
  ok("known-bad: a build row with no repository or no work is named, with the set",
    rows(["1", "spn-foundation", null], ["2", null, "DOCS"]).some((line) => /row\(s\) 1, 2 carry no repo, or no work from DOCS · CODE/.test(line)));
  ok("a step that changes no repository, `—`, takes no place in the chain", rows(["1", "spn-foundation", "DOCS"], ["2", "—", "PROOF"]).length === 0);
  // the workspace map's order: the map, not the order the rows first appear in, says what comes first
  const mapOrder = ["spn-foundation", "spn-infra", "spn-platform"];
  const before = (...ids) => ({ rows: new Map(ids.map((id) => [id, "waiting"])), order: ids });
  ok("[MKT.SCRIPTS.571] rows that follow the map's order, added as decided and held in `before`, find nothing",
    stepRowFindings(arcOf([["1", "spn-foundation", "DOCS"], ["2", "spn-infra", "DOCS"], ["3", "spn-platform", "CODE"]]), before("1", "2", "3"), mapOrder).length === 0);
  const outOfOrder = stepRowFindings(arcOf([["1", "spn-platform", "CODE"], ["2", "spn-infra", "DOCS"], ["3", "spn-foundation", "DOCS"]]), before("1", "2"), mapOrder);
  ok("[MKT.SCRIPTS.573] a row added out of the map's order is named, `row N is <repo> after <repo>`", outOfOrder.some((line) => /row 3 is spn-foundation after spn-platform/.test(line)), outOfOrder.join(" | "));
  ok("[MKT.SCRIPTS.573] an untouched out-of-order row in the same arc is not named", !outOfOrder.some((line) => /row 2 is/.test(line)), outOfOrder.join(" | "));
  const { root, ws } = await dataWorkspace("state-chain", { placed: true });
  // The workspace map orders the repositories (MKT.SCRIPTS.571): spn-foundation is placed beside spn-x, and the map puts it first.
  mkdirSync(join(root, "spn-foundation"), { recursive: true });
  writeFileSync(join(root, "spn-foundation", "sprepo.json"), JSON.stringify({ type: "FOUNDATION", config: {} }));
  writeFileSync(join(root, "spn-foundation", "package.json"), JSON.stringify({ name: "spn-foundation" }));
  const wrote = cli(root, ["workstream", "row", "add", "031/N001", "the book again", "--kind", "change", "--repo", "spn-foundation", "--work", "DOCS"]);
  ok("known-bad: `row add` prints the finding in a note line after the write, and still writes",
    wrote.code === 0 && /note: N001 rows out of chain order: row 3 is spn-foundation after spn-x, which the workspace map puts after it/.test(wrote.out)
      && JSON.parse(readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8")).rows.some((row) => row.id === "3"), wrote.out);
}

console.log("\n=== the change sheet — allowed in the arc's data, held to its schema, and named by a moved fact");
{
  const { root, ws, repo, git } = await dataWorkspace("state-sheet");
  const sheetFile = join(ws, "arcs", "N001", "sheet.json");
  const whole = { schemaVersion: 1, releaseChain: [], dependsOn: [], stack: null, entries: [] };
  writeFileSync(sheetFile, JSON.stringify(whole, null, 2));
  ok("green: `sheet.json` is allowed in the arc's data", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  writeFileSync(join(ws, "arcs", "N001", "go.workflow.mjs"), "export default {};\n");
  ok("[MKT.SCRIPTS.577] red: a `go.workflow.mjs` under `arcs/` is a stray file, named as not the arc's data", has(checkWorkstream(ws), "name", /`arcs\/N001\/go\.workflow\.mjs` is not the arc's data/), said(checkWorkstream(ws)));
  rmSync(join(ws, "arcs", "N001", "go.workflow.mjs"));
  mkdirSync(join(ws, "notes", "N001", "work"), { recursive: true });
  writeFileSync(join(ws, "notes", "N001", "work", "go.workflow.mjs"), "export default {};\n");
  ok("[MKT.SCRIPTS.577] green: the same file under `notes/N001/work/`, where `go write` keeps it, is whole", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  rmSync(join(ws, "notes", "N001", "work"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N001", "other.json"), "{}");
  ok("red: another file is still named, and the message lists `sheet.json`", has(checkWorkstream(ws), "name", /is not the arc's data.*`sheet.json`/), said(checkWorkstream(ws)));
  ok("[MKT.SCRIPTS.536] red: the message names the `patches/` folder with the data files", has(checkWorkstream(ws), "name", /is not the arc's data.*`patches\/`/), said(checkWorkstream(ws)));
  rmSync(join(ws, "arcs", "N001", "other.json"));
  mkdirSync(join(ws, "arcs", "N001", "patches"), { recursive: true });
  writeFileSync(join(ws, "arcs", "N001", "patches", "E1.diff"), "");
  ok("[MKT.SCRIPTS.515] green: the `patches/` folder `sheet patch` writes is allowed in the arc's data", !has(checkWorkstream(ws), "name", /patches/), said(checkWorkstream(ws)));
  rmSync(join(ws, "arcs", "N001", "patches"), { recursive: true });
  writeFileSync(sheetFile, JSON.stringify({ ...whole, entries: [{ id: "E1", op: "mangle" }] }, null, 2));
  ok("red: a sheet with a fault is reported under the schema", has(checkWorkstream(ws), "schema", /sheet\.json/) && has(checkWorkstream(ws), "schema", /E1/), said(checkWorkstream(ws)));
  writeFileSync(sheetFile, "{ not json");
  ok("red: a sheet that is not JSON is reported", has(checkWorkstream(ws), "schema", /sheet\.json is not JSON/), said(checkWorkstream(ws)));
  const entry = (id, facts) => ({ id, op: "edit", file: "spn-x:a.ts", what: "x", decidedBy: [], facts, then: [], rules: [], callers: [], tiers: {}, docs: [], book: [] });
  writeFileSync(sheetFile, JSON.stringify({ ...whole, entries: [entry("E1", ["f1"]), entry("E2", ["f2"]), entry("E3", ["f1", "f2"])] }, null, 2));
  const fact = (n) => cli(root, ["workstream", "fact", "write", "031/N001", "--source", "spn-x/a.ts", "--fact", `fact ${n}`]);
  fact(1); fact(2);
  writeFileSync(join(repo, "a.ts"), "export const a = 2;\n");
  git(["add", "-A"]);
  git(["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "second"]);
  const { staleFacts } = await import("../../../../src/scripts/checks/workstream-state.ts");
  const stale = staleFacts(ws, "N001", root);
  ok("green: a moved fact names the entries that cite it", stale.length === 2 && stale[0].endsWith(" · refresh E1, E3") && stale[1].endsWith(" · refresh E2, E3"), stale.join(" | "));
  rmSync(sheetFile);
  ok("green: an arc with no sheet reads as before", staleFacts(ws, "N001", root).every((line) => !line.includes("refresh")), staleFacts(ws, "N001", root).join(" | "));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.254 — a preview and a What link stay inside the arc's own notes folder");
{
  const { ws } = await dataWorkspace("state-own-folder");
  const file = join(ws, "arcs", "N001", "state.json");
  const data = arcData();
  put(ws, "notes/N002/preview.html", PREVIEW);
  put(ws, "notes/N002/samples/x.html", PREVIEW);
  writeFileSync(file, JSON.stringify({ ...data, preview: "notes/N002/preview.html" }, null, 2));
  const red = checkWorkstream(ws);
  ok("red: [MKT.HOOKS.106] a preview field naming another arc's preview fails", has(red, "preview", /N001's `preview` field names `notes\/N002\/preview.html`.*notes\/N001\//), said(red));
  writeFileSync(file, JSON.stringify(data, null, 2));
  ok("green: [MKT.HOOKS.106] the arc's own preview passes", !has(checkWorkstream(ws), "preview", /`preview` field/), said(checkWorkstream(ws)));
  const page = join(ws, "approach.html");
  const text = readFileSync(page, "utf8");
  writeFileSync(page, text.replace('<a href="notes/N001/preview.html">the probe</a></p>\n</section>', '<a href="notes/N001/preview.html">the probe</a> <a href="notes/N002/samples/x.html">a sample</a></p>\n</section>'));
  ok("red: [MKT.HOOKS.106] a What link into another arc's notes folder fails", has(checkWorkstream(ws), "stamp", /N001's What entry links `notes\/N002\/samples\/x.html`, inside N002.s folder/), said(checkWorkstream(ws)));
  writeFileSync(page, text);
}

console.log("\n=== the short-title rule — an arc title is a topic name of at most five words");
{
  const { ws } = await dataWorkspace("state-title");
  const file = join(ws, "arcs", "N001", "state.json");
  const data = arcData();
  writeFileSync(file, JSON.stringify({ ...data, title: "the probe arc is answered in full" }, null, 2));
  ok("red: [MKT.HOOKS.107] a stored title of seven words fails", has(checkWorkstream(ws), "name", /N001's title .* is 7 words/), said(checkWorkstream(ws)));
  writeFileSync(file, JSON.stringify({ ...data, title: "probe, then answer" }, null, 2));
  ok("red: [MKT.HOOKS.107] a stored title with a comma fails", has(checkWorkstream(ws), "name", /N001's title .* holds a comma/), said(checkWorkstream(ws)));
  writeFileSync(file, JSON.stringify({ ...data, title: "one two three four five" }, null, 2));
  ok("green: [MKT.HOOKS.107] a title of five words passes", !has(checkWorkstream(ws), "name", /N001's title/), said(checkWorkstream(ws)));
}

console.log("\n=== a suggestion an arc carries is never left raised");
{
  const { ws } = await dataWorkspace("state-carried");
  const file = join(ws, "arcs", "N001", "state.json");
  const data = arcData();
  const suggestion = (state) => `${JSON.stringify({ id: "s1", title: "a thing", state, preview: null, words: null })}\n`;
  writeFileSync(join(ws, "suggestions.jsonl"), suggestion("raised"));
  ok("green: [MKT.HOOKS.309] a raised suggestion no arc carries passes", !has(checkWorkstream(ws), "suggestions", /s1/), said(checkWorkstream(ws)));
  writeFileSync(file, JSON.stringify({ ...data, carries: ["s1"] }, null, 2));
  ok("red: [MKT.HOOKS.309] a suggestion at raised while an arc carries it fails", has(checkWorkstream(ws), "suggestions", /s1 is still raised and N001 carries it/), said(checkWorkstream(ws)));
  writeFileSync(join(ws, "suggestions.jsonl"), suggestion("shaped"));
  ok("green: [MKT.HOOKS.309] the same suggestion at shaped passes", !has(checkWorkstream(ws), "suggestions", /s1/), said(checkWorkstream(ws)));
  writeFileSync(file, JSON.stringify(data, null, 2));
  writeFileSync(join(ws, "suggestions.jsonl"), suggestion("raised"));
  writeFileSync(join(ws, "arcs", "N001", "log.jsonl"), `${JSON.stringify({ at: "2026-10-31T10:00:00Z", kind: "note", row: null, note: "S1 shaped into this arc" })}\n`);
  ok("green: [MKT.HOOKS.322] a suggestion at raised that the arc's log only mentions passes: a mention is not a take-up", !has(checkWorkstream(ws), "suggestions", /s1/), said(checkWorkstream(ws)));
  writeFileSync(join(ws, "arcs", "N001", "log.jsonl"), `${JSON.stringify({ at: "2026-10-31T10:00:00Z", kind: "note", row: null, suggestion: "s1", note: "s1 shaped into this arc" })}\n`);
  ok("green: [MKT.HOOKS.322] a log line with a `suggestion` field passes too", !has(checkWorkstream(ws), "suggestions", /s1/), said(checkWorkstream(ws)));
  writeFileSync(join(ws, "arcs", "N001", "state.json"), JSON.stringify({ ...data, carries: ["s1"] }, null, 2));
  ok("red: [MKT.HOOKS.322] the arc that carries it, which `suggestion edit --arc` writes, still fails it at raised", has(checkWorkstream(ws), "suggestions", /s1 is still raised and N001 carries it/), said(checkWorkstream(ws)));
}

console.log("\n=== MKT.SCRIPTS.485 — the role folders `ideate/` and `follow-ups/` stand where a numbered arc stands");
{
  const { root, ws } = await dataWorkspace("state-roles");
  const page = join(ws, "approach.html");
  const whole = readFileSync(page, "utf8");
  const roles = ["ideate", "follow-ups"];
  const openRole = (arc) => {
    mkdirSync(join(ws, "arcs", arc), { recursive: true });
    mkdirSync(join(ws, "notes", arc), { recursive: true });
    writeFileSync(join(ws, "arcs", arc, "state.json"), JSON.stringify({ ...arcData(), arc, subject: arc, title: `the ${arc} arc`, status: "PROPOSED", rows: [] }, null, 2));
    writeFileSync(join(ws, "notes", arc, "preview.html"), PREVIEW);
  };
  for (const arc of roles) openRole(arc);
  await writeRolePageParts(ws, roles);
  cli(root, ["docs", "cycles", "write", "031"]);
  for (const arc of roles) cli(root, ["workstream", "arc", "stamp", "write", `031/${arc}`]);
  const green = checkWorkstream(ws);
  ok("green: [MKT.SCRIPTS.485] `arcs/ideate/` and `arcs/follow-ups/` with notes folders, Plan rows and What entries are not named as stray or missing",
    !green.some((one) => ["steps", "stamp"].includes(one.check) && /ideate|follow-ups/.test(one.message)) && !has(green, "notes", /is not an arc's folder/), said(green));

  rmSync(join(ws, "arcs", "ideate"), { recursive: true });
  const noData = checkWorkstream(ws);
  ok("red: [MKT.SCRIPTS.485] `notes/ideate/` with no `arcs/ideate/state.json` is named", has(noData, "steps", /`notes\/ideate\/` has no `arcs\/ideate\/state.json`/), said(noData));

  mkdirSync(join(ws, "notes", "other"), { recursive: true });
  const stray = checkWorkstream(ws);
  ok("red: [MKT.SCRIPTS.485] `notes/other/` is named as stray, with the three forms in the message",
    has(stray, "notes", /`notes\/other\/` is not an arc's folder .*`N<nnn>\/`, `ideate\/` and `follow-ups\/`/), said(stray));
}

console.log("\n=== the page rules read the saved file at Stop — 451, 518, 238, 233 and the Plan row of 487");
{
  const { root, ws } = await dataWorkspace("state-pages-on-disk");
  const preview = join(ws, "notes", "N001", "preview.html");
  const written = (body) => writeFileSync(preview, `<meta charset="utf-8">\n<div class="sds-wrap">\n${body}\n</div>\n`);
  const section = (name, body = "") => `<section id="${name.toLowerCase().replace(/\W+/g, "-")}"><div class="sds-section-head"><h2>${name}</h2></div><p class="sds-standfirst">One line.</p>${body}</section>`;
  const tree = "<pre>spn-x/\n├── src/\n│   └── a.ts   changed: the thing\n└── tests/\n    └── t-a.mjs   new: its test</pre>";
  const whole = () => [
    section("Overview"), section("Today"),
    `<section id="proposed"><div class="sds-section-head"><h2>Proposed</h2></div><p class="sds-standfirst">As it will be.</p><h3 id="s3-plugins" data-layer="plugins">Plugins</h3><h4 id="p-a">The page check</h4><p>A reason.</p></section>`,
    section("Where it lands", `<p><strong>1 &middot; spn-x</strong> &mdash; the change</p>${tree}`),
  ].join("\n");

  written(whole());
  const green = checkWorkstream(ws);
  ok("[MKT.HOOKS.513] green: a preview with short headings, a layer mark, no For and Layer line and one tree for its repository has no page finding", !green.some((one) => one.check === "pages"), said(green));

  written(whole().replace("The page check", "What the agent misses most, by kind"));
  const long = checkWorkstream(ws);
  ok("[MKT.HOOKS.512] red: a heading past five words with a comma, in a page a shell wrote, is named at Stop with its rule",
    has(long, "pages", /notes\/N001\/preview\.html: heading "What the agent misses most, by kind" is past 5 words or holds a comma \(RULE\.DEVEX\.WORKSPACE\.451\)/), said(long));
  written(whole());
  ok("[MKT.HOOKS.512] green: the heading cut to a topic name passes", !checkWorkstream(ws).some((one) => one.check === "pages"));

  written(whole().replace(tree, "<table><tr><td>spn-x/src/a.ts</td></tr></table>"));
  ok("[MKT.HOOKS.513] red: a Where it lands with no folder tree is named (238)", has(checkWorkstream(ws), "pages", /Where it lands holds no folder tree/), said(checkWorkstream(ws)));
  written(whole().replace(" data-layer=\"plugins\"", ""));
  ok("[MKT.HOOKS.513] red: a layer of Proposed with no data-layer mark is named (233)", has(checkWorkstream(ws), "pages", /Proposed's layer "Plugins" carries no `data-layer` mark/), said(checkWorkstream(ws)));
  written(whole().replace("<p>A reason.</p>", "<p class=\"sds-small\">For: you · Layer: Plugins</p><p>A reason.</p>"));
  ok("[MKT.HOOKS.513] green: a block of Proposed carries no For and Layer line, and one that does is not asked to drop it by this check (233)", !has(checkWorkstream(ws), "pages", /For and Layer/), said(checkWorkstream(ws)));
  written(whole());
  ok("[MKT.HOOKS.513] green: a block of Proposed with no For, Layer or Reads line has no finding (233)", !has(checkWorkstream(ws), "pages", /For and Layer|Reads/), said(checkWorkstream(ws)));
  written(whole().replace("Overview</h2>", "An overview of everything this preview shows and why it was written</h2>"));
  ok("[MKT.HOOKS.515] red: a rail heading past three words is named (518)", has(checkWorkstream(ws), "pages", /rail entr(?:y reads|ies read) past three words/), said(checkWorkstream(ws)));
  written(whole());

  const samples = join(ws, "notes", "N001", "samples");
  mkdirSync(samples, { recursive: true });
  writeFileSync(join(samples, "index.html"), "<!doctype html>\n<title>Samples of N001</title>\n");
  writeFileSync(join(samples, "one.html"), "<!doctype html>\n<title>one</title>\n");
  const page = join(ws, "approach.html");
  const row = (links) => readFileSync(page, "utf8").replace(/(<tr id="N001"[^>]*>[\s\S]*?<span class="sds-small">)[\s\S]*?(<\/span>)/, `$1${links}$2`);
  const approach = readFileSync(page, "utf8");
  writeFileSync(page, row('Preview: <a href="notes/N001/preview.html">preview.html</a> &middot; Sample: <a href="notes/N001/samples/index.html">index.html</a> &middot; Sample: <a href="notes/N001/samples/one.html">one.html</a>'));
  const beside = checkWorkstream(ws);
  ok("[MKT.HOOKS.514] red: a Plan row that lists a sample page beside the arc's samples index is named, with its rule (487)",
    has(beside, "pages", /Plan's row for N001 links .*samples\/one\.html.* beside its samples index/), said(beside));
  writeFileSync(page, row('Preview: <a href="notes/N001/preview.html">preview.html</a> &middot; Sample: <a href="notes/N001/samples/index.html">index.html</a>'));
  ok("[MKT.HOOKS.514] green: the row that links the preview and the index alone passes", !checkWorkstream(ws).some((one) => one.check === "pages"), said(checkWorkstream(ws)));
  writeFileSync(page, approach);
  rmSync(samples, { recursive: true });
}

console.log("\n=== RULE.DEVEX.WORKSPACE.254 — a page told by construct: the Plan row is the arc's address and the one place that links its page");
{
  const { root, ws } = await dataWorkspace("state-told");
  const page = join(ws, "approach.html");
  const { arcStamp } = await import("../../../../src/scripts/lib/workstream.ts");
  const stamp = arcStamp(JSON.parse(readFileSync(join(ws, "arcs", "N001", "state.json"), "utf8")));
  const told = shapedApproachPage(stamp);
  writeFileSync(page, told);
  ok("green: What holds no entry for the arc and its construct links the arc's page, and the check passes", checkWorkstream(ws).length === 0, said(checkWorkstream(ws)));
  ok("a link to the arc's page from a construct of What is no finding of the outside-an-entry kind", !has(checkWorkstream(ws), "stamp", /outside N001's entry/), said(checkWorkstream(ws)));
  writeFileSync(page, told.replace(/(<tr id="N001"[^\n]*)<a href="notes\/N001\/preview\.html">preview\.html<\/a>/, "$1preview.html"));
  ok("red: a Plan row that does not link its arc's page fails, naming the row", has(checkWorkstream(ws), "stamp", /N001's preview is not linked from its Plan row, `#N001`/), said(checkWorkstream(ws)));
  writeFileSync(page, told);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — workstream state check` : `\n  all ${total} passed — workstream state check`);
process.exit(failed ? 1 : 0);
