import { PLUGIN } from "../../../helpers/harness.mjs";
// `stop` — the Stop hook's checks. An arc is read from its data (`arcs/N<nnn>/state.json`, `log.jsonl`)
// and the cards from `questions.jsonl`, so every case that is about an arc builds one kept as data.
import { execFileSync } from "node:child_process";
import { BASE, bindOpen, wroteArcs, workspace } from "../../../helpers/fixture.mjs";

import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { CARD as DATA_CARD, PREVIEW, cli, dataWorkspace, put } from "../../../helpers/workstream-fixture.mjs";
import { bindNamed, commandWordsOf, noteAct, noteCommandRun, noteCommit, noteWelcome, recordWrites, windowSet } from "../../../../src/scripts/lib/window.ts";
import { basename, resolve, join } from "node:path";
import { WORKSTREAMS } from "../../../../../plugin-support-lib/src/lib/docs-tree.ts";
import { linesFor } from "../../../../../plugin-support-lib/src/lib/page-styles.ts";

// Every workstream open in a fixture, as the set of a window that works on all of them. The checks take
// the workstreams their window works on and read no others (RULE.DEVEX.WORKSPACE.236).
const everyone = (root) => { try { return new Set(readdirSync(join(root, ".spndevex", "workstreams", "open"))); } catch { return new Set(); } };

const HOOKS = PLUGIN;
const SCRIPTS = resolve(HOOKS, "scripts");
const EVENTS = resolve(HOOKS, "src", "scripts", "events");

// THESE SUITES ARE A BUILDER'S GATE, and they say so rather than pretending otherwise. Several cases
// name real files in the surrounding workspace — a chapter, an approach page, this workstream's own
// arcs — because what they prove is that the check agrees with the incumbent ON THE CORPUS, and a
// corpus cannot be invented. A partner holds the plugin without the workspace and runs
// `partner-shape.ts` instead, which needs nothing but the plugin itself.
const WORKSPACE = resolve(HOOKS, "..", "..", "..");

// THE PARITY ARM IS THE INCUMBENT, AND THE INCUMBENT IS GOING AWAY. Until the plugin reinstall
// deletes `hooks/scripts/`, every case runs both implementations and requires them to agree. After
// that the Python is not there to run, and each case still asserts what the port itself must decide
// — which is the half that outlives the port.
const hasPython = (name) => existsSync(resolve(SCRIPTS, name));


// A page in the shared form links one version of the shared stylesheet, and every class of it opens
// with `sds-`. `STYLES` is that link, as a stored page carries it.
const STYLES = linesFor("1.0.0").stylesheet;
const page = ({ rows = [["a thing", "spn-foundation", "&#x2705; landed"]], cards = "", names = [], settled = [] }) => `<!doctype html>
${STYLES}
<div class="sds-eyebrow">Workstream 001 &middot; running</div>
<section id="s3"><div class="sds-section-head"><h2>How</h2></div>
  <table><thead><tr><th>What</th><th>Scope</th><th>State</th></tr></thead>
  <tbody>
${rows.map(([w, s, st]) => `    <tr><td>${w}</td><td>${s}</td><td>${st}</td></tr>`).join("\n")}
  </tbody></table>
  ${names.map((n) => `<p>The argument behind it is in <code>${n}</code>.</p>`).join("\n  ")}
</section>
<section id="s6"><div class="sds-section-head"><h2>Settled already</h2></div>
  <table><tbody>
${settled.map((c) => `    <tr><td>${c} &middot; a question</td><td>Answered B, 2026-09-09</td></tr>`).join("\n")}
  </tbody></table>
</section>
<section id="s4"><div class="sds-section-head"><h2>Open</h2></div>
${cards}
</section>`;

// A CARD IS A TABLE ROW (Q185), options nested, so the reader is exercised on the shape that breaks
// a first-`</tr>` match rather than on the inline shape that happens to survive one.
// The template's open card: `<div class="sds-open">` wrapping `<h4 id="qN">`. The page's amber edge and
// the rail's count badge both key on `.sds-open`, so a card written as a row loses both.
const CARD = `  <div class="sds-open">
    <h4 id="q1">Q1 &middot; a real question</h4>
    <div class="sds-scroll"><table><thead><tr><th></th><th>What</th></tr></thead>
    <tbody><tr><td><strong>A</strong></td><td>one way</td></tr></tbody></table></div>
    <div class="sds-recommended"><b>Recommended: A.</b> <b>Decision:</b> &mdash;</div>
  </div>`;

// A reply given while a card is open opens with **Needs you** (RULE.DEVEX.WORKSPACE.189), so every
// case that expects silence over an open card opens its reply with it.
const NEEDS = "## Needs you\n\nQ1 · a real question — it is on the approach page.\n\n## Progress\n\n";

/** One workspace holding one open workstream and its page, for the checks that read a reply against its cards. */
function build(name, { pageOpts = {} } = {}) {
  return workspace(name, { [`.spndevex/${WORKSTREAMS}/open/001-a-subject/a-subject-approach.html`]: page(pageOpts) });
}

function run(cmd, args, payload, cwd) {
  try {
    const out = execFileSync(cmd, args, { input: JSON.stringify(payload), encoding: "utf8", cwd });
    return out.trim();
  } catch (e) {
    // stop.ts warns on stderr and exits 2; stop.py prints JSON on stdout.
    return `${String(e.stdout ?? "")}${String(e.stderr ?? "")}`.trim();
  }
}

const said = (out) => {
  if (!out) return "";
  try { return JSON.parse(out.split("\n").filter(Boolean).at(-1)).systemMessage ?? ""; } catch { return out; }
};

let n = 0, failed = 0;
function one(label, root, expect, { says, reply = "done", parity = true, why = "", session, edit, extra = {} } = {}) {
  n += 1;
  // EVERY CASE IS A WINDOW THAT WORKS ON THE FIXTURE'S OPEN WORKSTREAMS (RULE.DEVEX.WORKSPACE.236): a hook
  // speaks only of the workstreams its window is bound to, so the case says whose window it is.
  const sid = session ?? `t-stop-${n}`;
  bindOpen(root, sid);
  const payload = { cwd: root, last_assistant_message: reply, session_id: sid, ...extra };
  // A SESSION'S FIRST STOP IS ITS BASELINE. Where a case is about work this session did, the hook
  // runs once to take that baseline, the edit is made, and the case is the second Stop. The edit is
  // this window's own write, so the window's note records it as PreToolUse would.
  if (edit) { run("node", [`${HOOKS}/src/scripts/events/stop.ts`], payload, root); edit(root); wroteArcs(root, sid); }
  const ts = said(run("node", [`${HOOKS}/src/scripts/events/stop.ts`], payload, root));
  const py = hasPython("stop.py") ? said(run("python3", [`${SCRIPTS}/stop.py`], payload, root)) : null;
  const saysOk = !says || ts.includes(says);
  const spoke = Boolean(ts), pySpoke = Boolean(py);
  const ok = spoke === (expect === "warns") && saysOk && (py === null || !parity || spoke === pySpoke);
  if (!ok) failed += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}\n        expect ${expect} · ts ${spoke ? "warns" : "silent"} · py ${py === null ? "not installed" : pySpoke ? "warns" : "silent"}${says ? ` · names "${says}" ${saysOk}` : ""}${parity ? "" : ` (parity waived: ${why})`}`);
  if (!ok) console.log(`        ts: ${ts.slice(0, 300)}\n        py: ${py === null ? "(not installed)" : py.slice(0, 300)}`);
}

const F17 = "the Python matches the article `a` as option A; the port is case-sensitive on the letter";
const F18 = "the Python fires on `option B` used as a reference; the port needs it to open a clause";

// A handover reply in the shape the book owes (12-21): the title, what was delivered and learned, the block between two `&nbsp;` lines, one closing paragraph.
// Takes any text that holds a fenced block and returns the reply that gives that block in the shape.
const inShape = (text) => {
  const fence = /```[a-z]*\n[\s\S]*?\n```/.exec(text)?.[0] ?? text;
  const NBSP = "&nbsp;";
  return `## ✈️ Handing over N011 (Agent improvements)\n\n${NBSP}\n\n### 📦 What we delivered\n\n- the probe\n\n${NBSP}\n\n### 🧠 What we learned\n\n- it works\n\n${NBSP}\n\n${fence}\n\n${NBSP}\n\nThe next window picks up at the page. Thank you 👍 Please retire this window.`;
};

console.log("\n=== stop — an arc is read from its data: state.json, log.jsonl and questions.jsonl (030 N004 row 17)");
// EVERY CASE HERE BUILDS A WORKSTREAM KEPT AS DATA (`dataWorkspace`: `031-probe`, arc N001 DECIDED, row 2
// waiting on row 1), whole, so `workstream state check` finds nothing until a case breaks it. A write is
// made the way the agent makes it: a `workstream` command, with PreToolUse first recording it in the
// window's note, so the case proves the window's record and the Stop hook's reading together.
{
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const PRE = `${HOOKS}/src/scripts/events/pretooluse.ts`;
  const { checkRunnable, ordersOut, readyRowsOf, runningRows, rowsMark, stepsMark, workRuns } =
    await import("../../../../src/scripts/events/stop.ts");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const stopAt = (root, session, reply = "done", extra = {}) => {
    bindOpen(root, session);
    return run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: reply, ...extra }, root);
  };
  // The agent's call: PreToolUse sees the command, then the command runs.
  const command = (root, session, args) => {
    run("node", [PRE], { cwd: root, session_id: session, tool_name: "Bash", tool_input: { command: `spn-devex ${args.join(" ")}` } }, root);
    return cli(root, args);
  };
  const raise = (root) => {
    writeFileSync(join(root, "card.json"), JSON.stringify(DATA_CARD));
    return cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", join(root, "card.json")]);
  };
  const arcAt = (ws) => join(ws, "arcs", "N001");
  const editData = (ws, change) => {
    const file = join(arcAt(ws), "state.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    change(data);
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  };

  console.log("\n  --- runnable: the arc this window wrote, its rows, and the cards in questions.jsonl");
  {
    const { root } = await dataWorkspace("d17-runnable");
    stopAt(root, "d17-r");                                    // the session's first Stop: its baseline
    command(root, "d17-r", ["workstream", "row", "state", "set", "031/N001", "1", "landed"]);
    const out = stopAt(root, "d17-r");
    check("known-bad: a row landed by this window's `row state`, the next row ready and no card open, is runnable work",
      /\[runnable\].*stopped with runnable work/.test(out) && out.includes("row 2 — build it") && out.includes("031-probe/arcs/N001"), out);
  }
  {
    const { root } = await dataWorkspace("d17-runnable-other");
    stopAt(root, "d17-other");
    cli(root, ["workstream", "row", "state", "set", "031/N001", "1", "landed"]);   // another window's command
    check("the same write by another window, which this window's note does not record, is not its work",
      !/\[runnable\]/.test(stopAt(root, "d17-other")));
  }
  {
    const { root } = await dataWorkspace("d17-runnable-header");
    stopAt(root, "d17-header");
    command(root, "d17-header", ["workstream", "arc", "edit", "031/N001", "--goal", "the probe is answered, in full"]);
    check("a header write that moves no row is writing about the arc, not executing it", !/\[runnable\]/.test(stopAt(root, "d17-header")));
  }
  {
    const { root } = await dataWorkspace("d17-runnable-first");
    command(root, "d17-first", ["workstream", "row", "state", "set", "031/N001", "1", "landed"]);
    check("a session's first Stop has no baseline of its own, so it stays quiet", !/\[runnable\]/.test(stopAt(root, "d17-first")));
  }
  {
    const { root } = await dataWorkspace("d17-runnable-card");
    stopAt(root, "d17-card");
    raise(root);
    command(root, "d17-card", ["workstream", "row", "state", "set", "031/N001", "1", "landed"]);
    check("a card open in questions.jsonl holds the turn, so the rows are not called runnable", !/\[runnable\]/.test(stopAt(root, "d17-card")));
  }
  {
    const { root, ws } = await dataWorkspace("d17-ready-on-card");
    editData(ws, (data) => { data.rows[0].state = "landed"; data.rows[1].blockedBy = ["q1"]; });
    const open = [{ id: "q1", state: "open" }], answered = [{ id: "q1", state: "answered" }];
    check("a row waiting on a card that is open is not ready (RULE.DEVEX.WORKSPACE.188)", readyRowsOf(arcAt(ws), open).length === 0, readyRowsOf(arcAt(ws), open));
    check("known-bad: once the card is answered the row is ready, by its id and its What",
      JSON.stringify(readyRowsOf(arcAt(ws), answered)) === JSON.stringify(["row 2 — build it"]), readyRowsOf(arcAt(ws), answered));
  }
  {
    const { root, ws } = await dataWorkspace("d17-running-row");
    cli(root, ["workstream", "row", "state", "set", "031/N001", "1", "running"]);
    const arc = arcAt(ws);
    const found = checkRunnable(root, Date.now() - 60_000, { [arc]: "a-different-mark" }, new Set([arc]), everyone(root));
    check("known-bad: a running row is named with how long it has run (RULE.DEVEX.WORKSPACE.184)",
      found.length === 1 && /has a row running: row 1 — write the book \(running for (?:under a minute|\d+ min)\)/.test(found[0].message), JSON.stringify(found));
    check("and it is never called runnable", found.every((warning) => !/stopped with runnable work/.test(warning.message)));
    const orders = join(ws, "notes", "N001", "orders");
    mkdirSync(orders, { recursive: true });
    writeFileSync(join(orders, "01-the-book.md"), "# Order 01 — the book\n");
    check("a running row whose order is out with an agent is not named", [...ordersOut(arc)].join(",") === "1" && runningRows(arc).length === 0, [...ordersOut(arc)].join(","));
    writeFileSync(join(orders, "01-the-book.ledger.md"), "# the child's running log\n");
    check("a ledger beside the order is no order and no report", [...ordersOut(arc)].join(",") === "1");
    writeFileSync(join(orders, "01-the-book.report.md"), "---\nrow: \"1\"\noutcome: landed\n---\n");
    check("known-bad: once its report is beside the order, the row is named again", ordersOut(arc).size === 0 && runningRows(arc).length === 1);
    check("work runs while a row of this window's arcs is running", workRuns(root, everyone(root)));
    check("a running row in a workstream that is not this window's is not this window's work", !workRuns(root, new Set()));
    editData(ws, (data) => { data.status = "DROPPED"; data.reason = "not wanted"; });
    check("a row left running in an arc that was dropped is history, not work that runs", !workRuns(root, everyone(root)));
  }
  {
    const { root, ws } = await dataWorkspace("d17-helper-out");
    check("[MKT.SCRIPTS.512] no row running and no order out: no work runs", !workRuns(root, everyone(root)));
    const orders = join(ws, "notes", "N001", "orders");
    mkdirSync(orders, { recursive: true });
    writeFileSync(join(orders, "02-the-build.md"), "# Order 02 — the build\n");
    check("[MKT.SCRIPTS.512] known-bad: a background helper with its order out and no report is work that runs, so no new-window offer", workRuns(root, everyone(root)));
    check("[MKT.SCRIPTS.512] an order out in a workstream that is not this window's is not this window's work", !workRuns(root, new Set()));
    writeFileSync(join(orders, "02-the-build.report.md"), "---\nrow: \"2\"\noutcome: landed\n---\n");
    check("[MKT.SCRIPTS.512] once its report is beside the order, no work runs", !workRuns(root, everyone(root)));
  }
  {
    const { root, ws } = await dataWorkspace("d17-marks");
    const before = rowsMark(JSON.parse(readFileSync(join(arcAt(ws), "state.json"), "utf8")));
    const mark = stepsMark(root, everyone(root));
    cli(root, ["workstream", "arc", "edit", "031/N001", "--goal", "a goal written again"]);
    check("the rows mark does not move on a header write", stepsMark(root, everyone(root)) === mark);
    cli(root, ["workstream", "row", "state", "set", "031/N001", "1", "landed"]);
    check("known-bad: it moves when a row's state moves",
      stepsMark(root, everyone(root)) !== mark && rowsMark(JSON.parse(readFileSync(join(arcAt(ws), "state.json"), "utf8"))) !== before);
  }

  console.log("\n  --- a wait: a decided arc held by the developer's words has nothing runnable (RULE.DEVEX.WORKSPACE.311)");
  {
    const { root, ws } = await dataWorkspace("d17-wait");
    editData(ws, (data) => { data.wait = "the developer: approved, but wait"; });
    check("a decided arc holding a wait has no ready row", readyRowsOf(arcAt(ws), []).length === 0, readyRowsOf(arcAt(ws), []));
    editData(ws, (data) => { data.wait = null; });
    check("known-bad: once the wait is cleared its first row is ready", readyRowsOf(arcAt(ws), []).length === 1, readyRowsOf(arcAt(ws), []));
  }

  console.log("\n  --- notes and carried: the lines this window's write added to the arc's log.jsonl");
  {
    const answered = async (name, { shown = true, movePreview = false } = {}) => {
      const { root, ws } = await dataWorkspace(name);
      raise(root);
      if (shown) cli(root, ["workstream", "decision", "show", "q1", "--in", "notes/N001/preview.html"]);
      stopAt(root, name);
      command(root, name, ["workstream", "decision", "answer", "q1", "--key", "A", "--words", "the first way"]);
      if (movePreview) writeFileSync(join(ws, "notes", "N001", "preview.html"), readFileSync(join(ws, "notes", "N001", "preview.html"), "utf8") + "<p>the first way</p>\n");
      return stopAt(root, name, NEEDS + "q1 answered.");
    };
    const red = await answered("d17-notes-red");
    check("known-bad: an answer to a card the preview shows, logged while the preview did not move, is named once as a note, with the card and the preview",
      /\[notes\] .*A note, not a refusal/.test(red) && red.includes("Q1 on `notes/N001/preview.html`") && red.includes("RULE.DEVEX.WORKSPACE.193"), red);
    check("the card leaving the preview's Open, which the command writes, is not the preview brought current", /\[notes\]/.test(red), red);
    check("the same answer with the preview moved in the same turn is silent", !/\[notes\]/.test(await answered("d17-notes-green", { movePreview: true })));
    check("an answer to a card no preview shows owes the preview nothing", !/\[notes\]/.test(await answered("d17-notes-unshown", { shown: false })));
  }
  {
    const { root } = await dataWorkspace("d17-notes-plain");
    stopAt(root, "d17-plain");
    command(root, "d17-plain", ["workstream", "arc", "edit", "031/N001", "--note", "the book chapter is read"]);
    check("a log line that records no answer owes the notes nothing", !/\[notes\]/.test(stopAt(root, "d17-plain")));
    command(root, "d17-plain", ["workstream", "arc", "edit", "031/N001", "--note", "a review point: the probe answers in one line"]);
    check("a review point in a log line names no card a preview shows, so it owes the preview nothing", !/\[notes\]/.test(stopAt(root, "d17-plain")));
    command(root, "d17-plain", ["workstream", "arc", "edit", "031/N001", "--wait", "waits on N002", "--note", "(the developer: hold it)"]);
    check("a status line carrying the developer's words is a move, not an answer", !/\[notes\]/.test(stopAt(root, "d17-plain")));
  }
  {
    const { root } = await dataWorkspace("d17-carried");
    cli(root, ["workstream", "arc", "edit", "031/N002", "--title", "the next arc", "--subject", "next", "--goal", "the next outcome", "--note", "the developer: open it"]);
    stopAt(root, "d17-carried");
    command(root, "d17-carried", ["workstream", "arc", "edit", "031/N002", "--note", "two review points are carried to row 2"]);
    check("known-bad: a PROPOSED arc whose log carries a point to a later row of itself is named", /\[carried\]/.test(stopAt(root, "d17-carried")));
    command(root, "d17-carried", ["workstream", "arc", "edit", "031/N001", "--note", "two review points are carried to row 2"]);
    check("a DECIDED arc carrying a point to a later row is not", !/\[carried\]/.test(stopAt(root, "d17-carried")));
  }

  console.log("\n  --- what the retired checks guarded is said by the state check, which the hook runs");
  {
    const { root, ws } = await dataWorkspace("d17-unnamed");
    const page = join(ws, "approach.html");
    writeFileSync(page, readFileSync(page, "utf8").replace(/\s*<tr id="N001"[^\n]*<\/tr>/, ""));
    const out = stopAt(root, "d17-unnamed");
    check("an arc the page's Plan does not carry is named by [state]", /\[state\].*N001 has no row in Plan/.test(out), out);
  }
  {
    const { root, ws } = await dataWorkspace("d17-pageless");
    rmSync(join(ws, "approach.html"));
    const out = stopAt(root, "d17-pageless");
    check("a workstream with an arc and no page is named by [state]", /\[state\].*N001 has no approach page to stand on/.test(out), out);
  }
  {
    const { root, ws } = await dataWorkspace("d17-landed");
    editData(ws, (data) => { data.status = "LANDED"; });
    const out = stopAt(root, "d17-landed");
    check("a stored LANDED arc with a step not landed is named by [state]: a landed arc is never reopened",
      /\[state\].*N001 is LANDED and step 1 is waiting — a landed arc is never reopened.*RULE\.DEVEX\.WORKSPACE\.261/.test(out), out);
  }
  {
    const { root, ws } = await dataWorkspace("d17-card-off-page");
    raise(root);
    const page = join(ws, "approach.html");
    writeFileSync(page, readFileSync(page, "utf8").replace(/<div class="sds-open">[\s\S]*?<div class="sds-recommended">[^\n]*\n\s*<\/div>/, ""));
    const out = stopAt(root, "d17-card-off-page", NEEDS + "done");
    check("an open record whose card is not on the page is named by [state]", /\[state\].*Q1 is open and its card is not on/.test(out), out);
  }
}

console.log("\n=== stop — untouched");

one("a page that names its arc, with an open card, and every step landed",
  build("stop-clean", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "done" });

console.log("\n=== stop — reply-shape");

one("a reply asking for a lettered choice with no options table",
  build("stop-reply-bad", { pageOpts: { cards: CARD } }),
  "warns", { says: "the card is not whole",
             reply: "I recommend we do this. Say A and I will start, or say B to wait." });

one("the same choice, shown as a lettered table",
  build("stop-reply-good", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Q1 · which way\n\n**What** — the gate in stop.ts, one part checked or five.\n\n**Why** — what it costs to leave it: a half card passes.\n\n| | What it does | What it costs |\n| --- | --- | --- |\n| **A** | start now | the cycle |\n| **B** | wait | the delay |\n\nRecommended: A. Say A and I will start." });

one("a reply that merely mentions a letter",
  build("stop-reply-plain", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Appendix A of the chapter covers it. Nothing else is open." });

// F17 — `[A-D]` under an `i` flag matched the English article `a`, so an ordinary sentence containing
// `choosing with a …` read as somebody naming option A. It fired on a reply that asked nothing.
one("an article after a choosing word is not an option",
  build("stop-reply-article", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "A caller sends an organization id of their own choosing with a sign-in, and it is ignored.",
              parity: false, why: F17 });

one("the other articles that used to fire",
  build("stop-reply-articles", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Pick a file, select a row, and choose a tier. Nothing else is open.",
              parity: false, why: F17 });

// F18 — `option B` fired on a REFERENCE. Naming a superseded option in the past tense is not asking
// anybody to pick one, and the check's own contract says it never fires on a reply that merely
// mentions a letter. Bold is not a presenting marker: emphasis wraps a reference just as readily.
one("an option named in the past tense is a reference, not an ask",
  build("stop-reply-ref", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "It was **option B**, which F has now replaced. Nothing else is open.",
              parity: false, why: F18 });

one("an option PRESENTED still asks",
  build("stop-reply-present", { pageOpts: { cards: CARD } }),
  "warns", { says: "the card is not whole", reply: "Two ways: option A now, or wait." });

// `N68` — THE CARD IS SIX PARTS AND THE GATE CHECKED ONE. These four cases are the replies `008`
// actually sent on 2026-09-24: each was green, and each was missing a part the grammar requires.
// The developer caught all of them, which is the failure this arc exists to stop repeating.
one("a card with a table but no What and no Why — what 008 sent twice",
  build("stop-reply-nowhat", { pageOpts: { cards: CARD } }),
  "warns", { says: "**What**",
             reply: "Q256 · does the release go now\n\n| | Option | What it costs |\n| --- | --- | --- |\n| **A** | release now | two trains |\n| **B** | wait | open-ended |\n\nMy recommendation is A." });

one("a card cut to one sentence — the turn after",
  build("stop-reply-shrunk", { pageOpts: { cards: CARD } }),
  "warns", { says: "the card is not whole",
             reply: "One card is open and it is yours: Q256 — release 1.2.74 now, or wait. Say A or B." });

one("a card with every part is silent",
  build("stop-reply-whole", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Q1 · does the release go now\n\n**What** — spnutils 1.2.74, carrying N64 and N39 step 7.\n\n**Why** — what it costs to leave it: .spndevex has no history, which cost three status lines.\n\n| | Option | What it costs |\n| --- | --- | --- |\n| **A** | release now | two trains |\n| **B** | wait | open-ended |\n\nRecommended: A, because the wait is unbounded. Say A and I will release." });

// F19 — THE GATE REFUSED THE ONE REPLY SHAPE THE BOOK MAKES MANDATORY, on its first day. A handover
// block names the cards a session leaves open, and naming one means writing its recommendation —
// "the recommendation is D then A" — inside a fence, in a reply whose whole purpose is to stop. The
// check read that as putting a decision. A fenced block is a quotation, not an ask.
one("a handover block naming an open card's recommendation is not an ask",
  build("stop-reply-handover", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "This session is retiring.\n\n```text\ncontinue:     workstream `008-x`, arc `N69`, step 1\nmodel:        unchanged\nread first:   `approach.html#N69-what`\npins:         spn-x abc1234\nstate:        N69 RUNNING 0/1\nlive now:     nothing running\ndone when:    the step lands\ndo not touch: the templates folder\nopen:         `Q259` — how much of the book the plugins must restate; the recommendation is D then A.\n```\n\nBoth releases are done." });

// The other half, and it is what stops the fix being a hole: an ask in PROSE, with a fence elsewhere
// in the reply, still fires.
one("an ask outside the fence still fires, fence or no fence",
  build("stop-reply-fence-ask", { pageOpts: { cards: CARD } }),
  "warns", { says: "the card is not whole",
             reply: "Here is the state.\n\n```text\nworkstream: 008\n```\n\nTwo ways: option A now, or wait." });

one("a reply that asks nothing is still silent, whatever parts it lacks",
  build("stop-reply-noask", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Landed and committed. Nothing else is open." });

// F20 — A HANDOVER OVER AN OPEN CARD. The developer caught this twice in one session: the agent
// offered a new window with two cards open and neither one named. The next window must know the
// question is there. CHANGED ON PURPOSE (RULE.DEVEX.WORKSPACE.189): the card is named in one line on the
// block's `open:` line, and the check no longer asks for it in full before any handover.
one("a handover whose block says `open: none` while a card is open is told to name the card in one line",
  build("stop-handover-open-card", { pageOpts: { cards: CARD } }),
  "warns", { says: "Name each open card in one line on the block's `open:` line",
             reply: "Pick this up in a new window.\n```\ncontinue: workstream 001-a-subject, arc N1, step 1\nmodel: Opus 5.5\nread first: the page\npins: spn-foundation abc1234\nstate: clean\nlive now: no reload\ndone when: it lands\ndo not touch: closed\nopen: none\n```" });

console.log("\n=== the handover check — what counts as saying a window is needed");
{
  // THIS CHECK HAD NO TESTS AT ALL, which is how it shipped triggering on the bare word `handover`
  // anywhere in a reply. Answering a question ABOUT the open cards — "the handover marks it as not
  // mine to decide" — demanded a handover block, twice in a row. An unverified gate is the thing
  // this arc keeps finding, so the narrowed trigger is asserted in both directions: what must fire,
  // and what must stay quiet.
  const { checkHandover, passingOn } = await import("../../../../src/scripts/events/stop.ts");
  const ROOT = workspace("stop-handover-wiring");
  const BLOCK = ["```", "continue:     workstream `008-plain-language`, arc `N13`, step 4",
    "model:        Opus 5.5", "read first:   the arc", "pins:         spn-foundation abc1234",
    "state:        row 1 landed", "live now:     no reload", "done when:    it lands",
    "do not touch: Q115", "open:         Q138", "```"].join("\n");
  // ROOT IS PASSED EXPLICITLY. Calling with one argument leaves `root` undefined, the wiring read
  // throws, and the whole install precondition is skipped in silence — a suite that would pass
  // whether or not the half exists. The fixture root has no plugin cache, so the wiring reads
  // unknown and these cases test the block rules alone, which is what they are for.
  const says = (reply) => checkHandover(reply, ROOT, everyone(ROOT)).length > 0;

  for (const [what, reply] of [
    ["a passing mention of the noun", "The handover marks it as not mine to decide."],
    ["saying a reply carries no block", "This reply carries no handover block."],
    ["an ordinary report", "I fixed the drawer and committed it."],
    ["the word window in another sense", "The browser window is not involved here."],
    ["a window needed, and the block given", inShape(`Pick this up in a new window.\n${BLOCK}`)],
  ]) { n += 1; const ok = !says(reply); if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  silent — ${what}`); }

  for (const [what, reply] of [
    ["a new window is needed, with no block", "Pick this up in a new window."],
    ["a fresh window", "Start a fresh window from here."],
    ["the next window", "The next window starts at step 5."],
    ["handing over", "I am handing over here."],
    ["handing this over", "I am handing this over now."],
    ["a heading that opens one", "## Handover — 2026-09-22\n\nsome prose and no block"],
  ]) { n += 1; const ok = says(reply); if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  reports — ${what}`); }

  // And a block that is present but short still names what is missing, rather than passing.
  n += 1;
  // N39 step 4a — A FUTURE MENTION IS NOT A PASS-ON. The first cut matched the words anywhere in the
  // reply and refused one that said a later build WOULD need a session: nothing had changed, no
  // wiring had moved, and nobody was being handed anything. Warning somebody what a build is about to
  // cost is ordinary usefulness, and a check that refuses it teaches people to stop describing
  // consequences. Both directions are cases, because a discriminator that only ever says no is the
  // same defect wearing the other sign.
  for (const [what, reply, expected] of [
    ["a future consequence", "That build changes the plugins, so this window will then hand you a prompt for a new window.", false],
    ["a conditional", "Once this lands it will need a fresh window.", false],
    ["a plain direction", "Open a new window and paste the block below.", true],
    ["a polite direction", "Please start a fresh session to pick this up.", true],
    ["an ordinary work reply", "Step 3 is proven against seven shapes. Moving to step 4.", false],
    ["a handover heading", "## Handover\n\nthe fields follow", true],
    // THE CONDITIONAL CAN FOLLOW THE PHRASE, not only precede it. This exact sentence was refused by
    // the first cut while nothing had changed and nobody was being handed anything.
    ["a consequence stated after the phrase", "A fresh window would load the installed 0.8.4 copy, so the fix is not in it yet.", false],
    ["another, with will", "The next window will pick up whatever is installed at that point.", false],
  ]) {
    n += 1;
    const got = passingOn(reply);
    if (got !== expected) failed += 1;
    console.log(`  ${got === expected ? "PASS" : "FAIL"}  ${what} reads as ${expected ? "passing work on" : "not a pass-on"}`);
  }

  // N39 step 4b — A PASS-ON IS REFUSED WHILE THE WIRING IT NAMES IS UN-INSTALLED. This is the whole
  // reason the arc exists: the previous sitting was committed, green, and stopped, so the next window
  // ran the release, the release changed the wiring, and changed wiring costs a window. One sitting
  // became three. The fixture cannot install a plugin, so the STATE is faked at the only seam that
  // matters — the reply is a real direction, and a stale wiring string must beat the block rules.
  {
    const stale = checkHandover("Open a new window and paste this.", ROOT, everyone(ROOT));
    // With no cache under the fixture the wiring reads unknown, so this asserts the ORDER instead:
    // a direction with no block is still caught, which is the pre-existing rule surviving the change.
    n += 1;
    const caught = stale.length === 1 && /handover block|passes work on/.test(stale[0].message);
    if (!caught) failed += 1;
    console.log(`  ${caught ? "PASS" : "FAIL"}  a direction with no block is still refused after the rewrite`);
  }

  // QUOTED AND EXPLANATORY TEXT IS NOT A DIRECTION. The check fired on a reply explaining what it
  // had fired on, because the explanation repeated the phrase — in quotation marks, in a code span,
  // in a block quote, in italics.
  for (const [what, reply, expected] of [
    ["the phrase in straight quotes", 'The check read "open a new window" as a direction.', false],
    ["the phrase in curly quotes", "The check read \u201copen a new window\u201d as a direction.", false],
    ["the phrase in a code span", "It matched `new window` in the last line.", false],
    ["the phrase in a block quote", "The reply said:\n\n> Pick this up in a new window.\n\nNothing is handed over.", false],
    ["the phrase in italics", "It fired on *start a fresh session* again.", false],
    ["the phrase in a fence", "It read this:\n\n```\nOpen a new window.\n```\n\nNothing is handed over.", false],
    ["an explanation of what it matched", "The hook fired on the words new window in my last reply.", false],
    ["a sentence that begins with the noun", "Handover blocks carry nine labelled lines, and this reply needs none.", false],
    ["a direction in bold is still a direction", "**Open a new window** and paste the block below.", true],
    ["a direction beside a quotation is still a direction", 'The check said "nothing". Open a new window and paste the block.', true],
    ["a labelled line opens one", "Handover: the fields follow.", true],
  ]) {
    n += 1;
    const got = passingOn(reply);
    if (got !== expected) failed += 1;
    console.log(`  ${got === expected ? "PASS" : "FAIL"}  ${what} reads as ${expected ? "passing work on" : "not a pass-on"}`);
  }

  // N116 ROW 8, F3 — A NAME AND A GENERAL STATEMENT ARE NOT A PASS-ON. A fresh-window proof run met
  // all three in one evening: an arc titled after a fresh window, named in a status table and in
  // prose; a status line saying what any window can read; and a gate named by when it runs.
  for (const [what, reply, expected] of [
    ["an arc's title in a table cell", "| N119 fresh window proves both repos | DECIDED | runs last |", false],
    ["an arc's title in prose", "N119 the fresh window proves both repositories is DECIDED and runs last.", false],
    ["an arc's title after a dash", "Then N119 \u2014 the fresh window proves both repositories.", false],
    ["what any window can read", "Any fresh window here can read the N116 log, so the proof can see its own findings.", false],
    ["a gate named by when it runs", "Only the main gate before the new window is left.", false],
    ["known-bad: a direction after an arc name is still a direction", "N119 is next. Open a fresh window and paste the block.", true],
    ["known-bad: a plain direction is still a direction", "Continue in a new window from row 8.", true],
  ]) {
    n += 1;
    const got = passingOn(reply);
    if (got !== expected) failed += 1;
    console.log(`  ${got === expected ? "PASS" : "FAIL"}  ${what} reads as ${expected ? "passing work on" : "not a pass-on"}`);
  }

  // A REPLY CARRYING THE OPEN CARD IS THE ANSWER THE CHECK ASKS FOR. It fired twice in a row on
  // replies that put `Q329` in full, demanding the card they carried.
  {
    const CARDED = workspace("m1-stop-handover-card", {
      [`.spndevex/${WORKSTREAMS}/open/001-a-subject/a-subject-approach.html`]:
        `${STYLES}<div class="sds-eyebrow">x</div><section id="s4"><div class="sds-open"><h4 id="q329">Q329 &middot; which way</h4>` +
        `<div class="sds-recommended"><b>Decision:</b> &mdash;</div></div></section>`,
    });
    const reply = "Q329 · which way\n\n**What** — the gate.\n\n**Why** — what it costs to leave it.\n\n" +
      "| | Option | What it costs |\n| --- | --- | --- |\n| **A** | now | a cycle |\n| **B** | wait | a window |\n\n" +
      "Recommended: A. Once it is answered, the next window starts at step 2.\n\nOpen a new window after you answer.";
    const quiet = checkHandover(reply, CARDED, everyone(CARDED)).length === 0;
    n += 1; if (!quiet) failed += 1;
    console.log(`  ${quiet ? "PASS" : "FAIL"}  a reply putting the open card in full is not refused for a handover`);
    // CHANGED ON PURPOSE (RULE.DEVEX.WORKSPACE.189). This asked for the open card in full before any
    // handover. A card open at a handover is one line now, so the direction is told to name the card.
    const bare = checkHandover("Open a new window after you answer.", CARDED, everyone(CARDED));
    const still = bare.length === 1 && bare[0].message.includes("Q329") && /in one line/.test(bare[0].message)
      && !/Answer first/.test(bare[0].message);
    n += 1; if (!still) failed += 1;
    console.log(`  ${still ? "PASS" : "FAIL"}  the same direction without the card is told to name the open card in one line`);
  }

  const short = checkHandover("Pick this up in a new window.\n```\ncontinue: workstream 008-plain-language, arc N13\n```", ROOT, everyone(ROOT));
  const named = short.length === 1 && /`model:`/.test(short[0].message) && /`open:`/.test(short[0].message)
    && !/missing[^.]*`continue:`/.test(short[0].message);
  if (!named) failed += 1;
  console.log(`  ${named ? "PASS" : "FAIL"}  a short block is told which fields it is missing`);
}

console.log("\n=== handover — a reply answering the last finding is not judged again");
{
  // `stop_hook_active` says the turn continues because a Stop hook spoke. Where the handover check was
  // what spoke, the next reply is its answer, and demanding the block again is a loop.
  const root = workspace("m1-stop-handover-repeat", {});
  const hook = (payload) => run("node", [`${HOOKS}/src/scripts/events/stop.ts`], { cwd: root, session_id: "m1-repeat", ...payload }, root);
  const reply = "Pick this up in a new window.";
  const first = /\[handover\]/.test(hook({ last_assistant_message: reply }));
  const second = /\[handover\]/.test(hook({ last_assistant_message: reply, stop_hook_active: true }));
  const third = /\[handover\]/.test(hook({ last_assistant_message: reply }));
  for (const [what, ok] of [
    ["the first reply is refused", first],
    ["the reply that answers it, under stop_hook_active, is not refused again", !second],
    ["a later turn that is not answering a finding is judged afresh", third],
  ]) { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}`); }
}

console.log("\n=== handover — the template's fields, and a fence that quotes the template (Q333)");
{
  const { checkHandover, passingOn, fencesOf, quotesTemplate } = await import("../../../../src/scripts/events/stop.ts");
  const ROOT = workspace("m7-stop-handover-template");
  // THE TEMPLATE, FILLED IN, in the chapter's layout: eight lowercase labels, every value in the
  // column `do not touch:` sets, and a long value wrapped with its continuation under the value.
  const FILLED = ["```text",
    "continue:     workstream `008-plain-language`, arc `N116`, row 6, in a `spn-claude-marketplace`",
    "              window",
    "model:        Opus 5.5, effort high",
    "read first:   `/w/approach.html#N116` (fields, and row 6),",
    "              `/w/notes/N116/plan.md`",
    "pins:         spn-claude-marketplace 2f8c5a0 · spn-foundation 907b11f; re-run the plan's stale",
    "              check first — `git -C spn-claude-marketplace log 2f8c5a0..HEAD -- packages`",
    "state:        row 1 landed, row 2 not started",
    "live now:     the hook script is live · waits for the window: the skill",
    "done when:    Commands row `plugin unit` → all passed",
    "do not touch: the templates folder",
    "open:         none",
    "```"].join("\n");
  const withoutLabel = (label) => FILLED.split("\n").filter((line) => !line.startsWith(`${label}:`)).join("\n");
  // THE SENTENCE FORM THE LAYOUT REPLACES. It carries every word the old check looked for, and no label.
  const SENTENCE = ["```text",
    "Continue workstream `008-plain-language`, arc `N116`, row 6, in a `spn-claude-marketplace` window.",
    "Model: Opus 5.",
    "Read first: `/w/approach.html#N116` (fields, and row 6), `/w/notes/N116/plan.md`.",
    "Pins: re-run the plan's stale check first — `git -C spn-claude-marketplace log 2f8c5a0..HEAD -- packages`.",
    "State: rows 1, 1b ✅ landed; row 6 ◐ stopped — done the ref, not done the hook; rows 7, 8 not started.",
    "Live now / waits for the window: the hook script is live · the skill waits for the window.",
    "Done when: Commands row `plugin unit` → all passed.",
    "Do not touch: the templates folder.",
    "Open: none.",
    "```"].join("\n");
  // THE M1 FALSE POSITIVE: a `diff` preview of the template, whose own ```text lines sit inside it.
  // A lazy pairing closes the outer fence at the first inner one and leaks the rest into the prose.
  const DIFF = "Here is the template change for review.\n\n```diff\n+<!-- The handover: written into the arc's log -->\n+```text\n" +
    "+Continue workstream `{{NNN-subject}}`, arc `N{{n}}`, row {{k}}, in a `{{repository}}` window.\n" +
    "+Paste this block into a fresh window to continue.\n" +
    "+Pins: re-run the plan's stale check first.\n+```\n```\n\nNothing is handed over; this is the preview only.";
  // A CARD FENCE HOLDING `{{`: a template quoted for the reader, not filled in.
  const CARD_FENCE = "The card the template asks for:\n\n```text\nQ{{n}} · {{summary}}\nOpen a new window once {{it}} is answered.\n```\n\nThat is the shape, not an answer.";

  // VERIFY THE VERIFIER: the diff fixture really does leak under the lazy pairing it replaces.
  n += 1;
  const leaks = passingOn(DIFF.replace(/```[\s\S]*?```/g, " "));
  if (!leaks) failed += 1;
  console.log(`  ${leaks ? "PASS" : "FAIL"}  known bad: under the lazy fence pairing, the diff's leaked template lines read as a pass-on`);

  for (const [what, got, expected] of [
    ["the diff is read as one fence, its inner fences included", fencesOf(DIFF).length, 1],
    ["a diff fence quotes a template", quotesTemplate(fencesOf(DIFF)[0]), true],
    ["a fence holding {{ quotes a template", quotesTemplate(fencesOf(CARD_FENCE)[0]), true],
    ["a filled-in block does not", quotesTemplate(fencesOf(FILLED)[0]), false],
    ["a diff of the template is not a pass-on", passingOn(DIFF), false],
    ["no [handover] finding on the diff preview", checkHandover(DIFF, ROOT, everyone(ROOT)).length, 0],
    ["no [handover] finding on a card fence holding {{", checkHandover(CARD_FENCE, ROOT, everyone(ROOT)).length, 0],
    ["the filled-in template, in the aligned layout with wrapped values, is a whole handover", checkHandover(inShape(FILLED), ROOT, everyone(ROOT)).length, 0],
  ]) {
    n += 1;
    const ok = got === expected;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : ` — got ${got}, expected ${expected}`}`);
  }

  // A PASS-ON WHOSE ONLY BLOCK STILL HOLDS PLACEHOLDERS HAS NO HANDOVER, and is told so.
  n += 1;
  const unfilled = checkHandover("Pick this up in a new window.\n\n" +
    FILLED.replace("`N116`", "`N{{n}}`"), ROOT);
  const told = unfilled.length === 1 && /`\{…\}` placeholders/.test(unfilled[0].message) && /pins:/.test(unfilled[0].message);
  if (!told) failed += 1;
  console.log(`  ${told ? "PASS" : "FAIL"}  a block with a {{…}} left is refused, and told to fill in every label`);

  // EACH LABEL IS OWED. A block missing one is refused, and the refusal names the label it lacks.
  for (const label of ["continue", "pins", "state", "live now", "open"]) {
    n += 1;
    const got = checkHandover(`Pick this up in a new window.\n\n${withoutLabel(label)}`, ROOT, everyone(ROOT));
    const ok = got.length === 1 && new RegExp(`missing \`${label}:\``).test(got[0].message);
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  a block missing \`${label}:\` is refused, naming it${ok ? "" : ` — got ${JSON.stringify(got)}`}`);
  }

  // THE HANDOVER HAS NINE LABELS (RULE.DEVEX.WORKSPACE.394): `state:` sits between `pins:` and `live now:`, and the template carries it.
  {
    n += 1;
    const noState = checkHandover(`Pick this up in a new window.\n\n${withoutLabel("state")}`, ROOT, everyone(ROOT));
    const sentBack = noState.length === 1 && /missing `state:`/.test(noState[0].message) && /pins: · state: · live now:/.test(noState[0].message);
    if (!sentBack) failed += 1;
    console.log(`  ${sentBack ? "PASS" : "FAIL"}  [MKT.HOOKS.438] known-bad: a block without \`state:\` is sent back, naming it and the nine labels in the book's order${sentBack ? "" : ` — got ${JSON.stringify(noState)}`}`);
    n += 1;
    const template = readFileSync(resolve(PLUGIN, "src", "refs", "devex", "workspace", "docs", "templates", "workstream", "handover-template.md"), "utf8");
    const own = /```text\n(continue:[\s\S]*?)\n```/.exec(template)?.[1] ?? "";
    // Its placeholders filled in as the writer would, every value left where the template puts it.
    const filled = own.replace(/\{next NNN-subject\}/g, "032-next").replace(/\{NNN-subject\}/g, "031-probe").replace(/\{arc\}/g, "N001").replace(/\{[^{}]*\}/g, "x");
    n += 1;
    const raw = checkHandover(inShape(`\`\`\`text\n${own}\n\`\`\``), ROOT, everyone(ROOT));
    const caught = raw.length === 1 && /placeholders/.test(raw[0].message);
    if (!caught) failed += 1;
    console.log(`  ${caught ? "PASS" : "FAIL"}  [MKT.HOOKS.438] known-bad: the template's own block sent with its placeholders is sent back${caught ? "" : ` — got ${JSON.stringify(raw)}`}`);
    const labelsOf = filled.split("\n").filter((line) => /^[a-z ]+:/.test(line)).map((line) => line.split(":")[0]);
    const passes = checkHandover(inShape(`\`\`\`text\n${filled}\n\`\`\``), ROOT, everyone(ROOT));
    const whole = labelsOf.join("|") === "continue|model|read first|pins|state|live now|done when|do not touch|open" && passes.length === 0;
    if (!whole) failed += 1;
    console.log(`  ${whole ? "PASS" : "FAIL"}  [MKT.HOOKS.438] the template's own block, filled in, carries the nine labels in order and passes${whole ? "" : ` — ${labelsOf.join("|")} ${JSON.stringify(passes)}`}`);
  }

  // NO LEGACY: the sentence form is refused as a block missing every label.
  n += 1;
  const sentence = checkHandover(`Pick this up in a new window.\n\n${SENTENCE}`, ROOT, everyone(ROOT));
  const refused = sentence.length === 1 && /missing `continue:` · `model:`/.test(sentence[0].message) && /`open:`/.test(sentence[0].message);
  if (!refused) failed += 1;
  console.log(`  ${refused ? "PASS" : "FAIL"}  the old sentence form is refused, naming the labels it lacks${refused ? "" : ` — got ${JSON.stringify(sentence)}`}`);

  // A LABEL IN CAPITALS IS NOT THE LABEL. The chapter fixes them lowercase.
  n += 1;
  const upper = checkHandover(`Pick this up in a new window.\n\n${FILLED.replace("\nmodel:", "\nModel:")}`, ROOT, everyone(ROOT));
  const caseKept = upper.length === 1 && /missing `model:`/.test(upper[0].message);
  if (!caseKept) failed += 1;
  console.log(`  ${caseKept ? "PASS" : "FAIL"}  \`Model:\` in capitals does not count as \`model:\``);

  // `continue:` CARRIES THE WORKSTREAM AND THE ARC.
  for (const [what, from, to, says] of [
    ["no arc", "arc `N116`, ", "", /no arc right after it/],
    ["no workstream", "workstream `008-plain-language`, ", "", /does not open with a workstream/],
    ["an arc first, and a workstream only later in the line", "workstream `008-plain-language`, arc `N116`, ", "N116's run, carried to 008-plain-language, ", /does not open with a workstream/],
  ]) {
    n += 1;
    const got = checkHandover(`Pick this up in a new window.\n\n${FILLED.replace(from, to)}`, ROOT, everyone(ROOT));
    const ok = got.length === 1 && says.test(got[0].message);
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  a \`continue:\` line with ${what} is refused${ok ? "" : ` — got ${JSON.stringify(got)}`}`);
  }
  // THE ARC IS NAMED WITH THE DIGITS ITS FILE WRITES: three, two or one.
  for (const arc of ["N001", "N15", "N1"]) {
    n += 1;
    const got = checkHandover(inShape(FILLED.replace("`N116`", `\`${arc}\``)), ROOT, everyone(ROOT));
    const ok = got.length === 0;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  a \`continue:\` line naming arc ${arc} is a whole handover${ok ? "" : ` — got ${JSON.stringify(got)}`}`);
  }
}

console.log("\n=== reply-shape — a sentence that reports an answer is not asking for one");
{
  // It fired on a reply that had just told the developer their ALREADY ANSWERED card turned out to
  // match option B — a sentence ABOUT a decision they had made, demanded back as a decision card.
  // COUNTING options was the wrong cure, and the suite caught that: "Two ways: option A now, or
  // wait" is a real offer with one letter in it. What separates the two is the FRAME, so a sentence
  // saying the thing was answered, decided or chosen is set aside and the rest is read for an ask.
  const { checkReplyShape } = await import("../../../../src/scripts/events/stop.ts");
  const TABLE = ["| | What it does | What it costs |", "| --- | --- | --- |",
                 "| **A** | keeps it | nothing |", "| **B** | moves it | a sweep |"].join("\n");
  for (const [what, reply] of [
    ["one option named, inside a report", "After you answered, it builds one file per domain — option B."],
    ["a letter in the past tense", "After you answered, your A now changes the generator too."],
    ["a decision reported with no table", "Q136 was decided A, and it is built."],
    ["a plain report", "I fixed the drawer and committed it."],
    // RULE.DEVEX.FUNCTION.116 — an answer the developer already gave is recorded with their words quoted, and raises no card.
    ["an answer recorded with the developer's words quoted", 'You said "pick A and keep the drawer where it is" earlier, so I kept it and raised no card.'],
    ["an answer recorded in a block quote", "The developer already answered:\n> say A, and build it now\nSo it is built."],
    // A WHOLE card stays silent, and it is the only offer shape that does now.
    ["an offer carrying every part", `Q9 · which way\n\n**What** — the drawer, kept or moved.\n\n` +
      `**Why** — what it costs to leave it: the sweep grows every week.\n\n${TABLE}\n\nRecommended: A.`],
  ]) { n += 1; const ok = checkReplyShape(reply).length === 0; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  silent — ${what}`); }

  // `N68` / `Q258` `A` — THESE TWO USED TO BE SILENT AND THAT WAS THE DEFECT. Both put a decision
  // and show a table, and both carry no number, no `What`, no `Why`. The gate tested for the table
  // alone, so a half card was green — which is how `008` sent one twice in a row on 2026-09-24 and
  // the developer, not the gate, caught it. The expectation moved deliberately.

  for (const [what, reply] of [
    ["two options and no table", "Option A keeps it. Option B moves it."],
    ["one option PRESENTED still asks", "Two ways: option A now, or wait."],
    ["pick B with no table", "Pick B and we move on."],
    ["A, B or C with no table", "It is A, B or C."],
    ["a recommendation with no table", "Recommendation is A."],
    ["a quotation of the developer's words beside a lettered choice put in the reply's own voice", 'You said "keep the drawer where it is" earlier. Say A and I will start, or say B to wait.'],
    ["a quoted bare letter is no record of an answer", 'Pick "A" or "B" and we move on.'],
    ["two options with the table and no What or Why", `Option A keeps it. Option B moves it.\n${TABLE}`],
    ["a recommendation with the table and nothing else", `Recommendation is A.\n${TABLE}`],
  ]) { n += 1; const ok = checkReplyShape(reply).length === 1; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  reports — ${what}`); }
}

console.log("\n=== reply-shape — a reply given while a card is open opens with Needs you (RULE.DEVEX.WORKSPACE.189)");
{
  const { checkReplyShape, opensWithNeedsYou } = await import("../../../../src/scripts/events/stop.ts");
  const PROGRESS = "Row 6d landed: the reply check reads Needs you.\n\n```diff\n+ if (open.length && !opensWithNeedsYou(reply))\n```";
  const card = (n, ask) => `### Q${n}: ${ask}\n\nWhy: it sets the route.\n\n| Option | What it does and costs |\n| --- | --- |\n| **A** | the framework route, which costs little |\n| **B** | the controller route, which costs more |\n\nMy recommendation is A, because it costs least.\n`;
  const OQ = `## Open questions\n\n${card(356, "which route?")}\n${card(357, "which name?")}\nApprove the recommendations, or name a letter for each card?`;
  const needsYou = (reply, open, raised) => checkReplyShape(reply, open, raised).filter((warning) => warning.check === "needs-you");
  for (const [what, got, expected] of [
    ["a reply that waits over an open card, with no Needs you, is reported", needsYou(PROGRESS, ["Q356"]).length, 1],
    ["the finding names the open card", needsYou(PROGRESS, ["Q356"]).filter((w) => w.message.includes("Q356")).length, 1],
    ["an open card with a Needs you heading first is clean", needsYou(`## Needs you\n\nQ356 · the card in full.\n\n## Progress\n\n${PROGRESS}`, ["Q356"]).length, 0],
    ["an open card with a bold Needs you line first is clean", needsYou(`**Needs you:** Q356 · the card in full.\n\n${PROGRESS}`, ["Q356"]).length, 0],
    ["blank lines before the heading do not count against it", needsYou(`\n\n### Needs you\n\nQ356.\n\n${PROGRESS}`, ["Q356"]).length, 0],
    ["no card open is clean, with or without Needs you", needsYou(PROGRESS, []).length, 0],
    ["the check is silent when no open cards are given", checkReplyShape(PROGRESS).length, 0],
    ["known-bad: Needs you placed after the progress is reported", needsYou(`${PROGRESS}\n\n## Needs you\n\nQ356.`, ["Q356"]).length, 1],
    ["known-bad: Needs you inside a fence at the top is reported", needsYou("```text\nNeeds you: Q356\n```\n\n" + PROGRESS, ["Q356"]).length, 1],
    ["known-bad: a sentence that starts with the words is not the heading", needsYou("Needs your review later: row 6d.", ["Q356"]).length, 1],
    ["opensWithNeedsYou reads the first non-blank line only", opensWithNeedsYou("Progress first.\n## Needs you") ? 1 : 0, 0],
    // RULE.DEVEX.WORKSPACE.711: a proposal that ends with each card in full under Open questions shows the card there; a closing line is no card.
    ["[RULE.DEVEX.WORKSPACE.711] green: both cards in full under Open questions owe no Needs you", needsYou(`${PROGRESS}\n\nDecided in this proposal: keep the route, because it costs least.\n\n${OQ}`, ["Q356", "Q357"], ["Q356", "Q357"]).length, 0],
    ["[RULE.DEVEX.WORKSPACE.711] red: only a closing line naming the cards is no card in full", needsYou(`${PROGRESS}\n\nApproving it answers Q356 and Q357.`, ["Q356", "Q357"], ["Q356", "Q357"]).length, 1],
    ["[RULE.DEVEX.WORKSPACE.711] red: a card named under Open questions in a line, with no options or recommendation, is not in full", needsYou(`${PROGRESS}\n\n## Open questions\n\nQ356: which route?\nQ357: which name?`, ["Q356", "Q357"], ["Q356", "Q357"]).length, 1],
    ["[RULE.DEVEX.WORKSPACE.189] known-bad: a card the Open questions section does not hold is still owed in full", needsYou(`${PROGRESS}\n\n${OQ}`, ["Q356", "Q357", "Q400"], ["Q400"]).length, 1],
    ["[RULE.DEVEX.WORKSPACE.189] known-bad: a bare card with no proposal still needs its full form", needsYou(`${PROGRESS}\n\nQ356 is open.`, ["Q356"], ["Q356"]).length, 1],
    ["[RULE.DEVEX.WORKSPACE.711] known-bad: an Open questions section inside a fence is a quotation and covers nothing", needsYou(`${PROGRESS}\n\n\`\`\`\n${OQ}\n\`\`\``, ["Q356", "Q357"], ["Q356", "Q357"]).length, 1],
  ]) { n += 1; const ok = got === expected; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : ` — got ${got}, expected ${expected}`}`); }
}

console.log("\n=== reply-shape — Needs you is owed in two cases only: a card raised, or the agent waits (RULE.DEVEX.WORKSPACE.189, Q49 B)");
{
  const { checkReplyShape } = await import("../../../../src/scripts/events/stop.ts");
  const PROGRESS = "Row 6d landed: the reply check reads the arcs' rows.";
  const RUNS = true;
  const of = (check) => (reply, open, raised, running) =>
    checkReplyShape(reply, open, raised, new Map(), running).filter((warning) => warning.check === check);
  const needsYou = of("needs-you"), shape = of("reply-shape");
  const LINE = "Q401 · which way does the drawer go — recommendation is B — on the approach page.";
  for (const [what, got, expected] of [
    ["a progress reply over an older card, while a row is in progress, owes nothing", needsYou(PROGRESS, ["Q356"], [], RUNS).length, 0],
    ["while a row is in progress, a Needs you part that leaves an older card out is not reported",
      needsYou(`## Needs you\n\nQ402 · another question — on the page.\n\n## Progress\n\n${PROGRESS}`, ["Q401", "Q402"], [], RUNS).length, 0],
    ["known-bad: a row in progress does not excuse a card this reply raised", needsYou(PROGRESS, ["Q356"], ["Q356"], RUNS).length, 1],
    ["known-bad: a raised card named in one line under Needs you is reported while a row is in progress too",
      needsYou(`## Needs you\n\nQ404 · one line.\n\n${PROGRESS}`, ["Q404"], ["Q404"], RUNS).length, 1],
    ["known-bad: with no row in progress, an older card the reply does not name is reported", needsYou(PROGRESS, ["Q401"], [], !RUNS).length, 1],
    ["one line that names an older card and its recommended letter does not ask for the whole card",
      shape(`## Needs you\n\n${LINE}\n\n## Progress\n\n${PROGRESS}`, ["Q401"], [], !RUNS).length, 0],
    ["the same line in a progress reply does not ask for the whole card either", shape(`${PROGRESS}\n\n${LINE}`, ["Q401"], [], RUNS).length, 0],
    ["known-bad: the same line for a card this reply raised asks for the whole card",
      shape(`## Needs you\n\n${LINE}\n\n## Progress\n\n${PROGRESS}`, ["Q401"], ["Q401"], !RUNS).length, 1],
    ["known-bad: a choice put on another line, with no card behind it, still asks for the whole card",
      shape(`## Needs you\n\n${LINE}\n\n## Progress\n\n${PROGRESS}\n\nPick B and we move on.`, ["Q401"], [], !RUNS).length, 1],
  ]) { n += 1; const ok = got === expected; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : ` — got ${got}, expected ${expected}`}`); }

  // FINDING, CONFIRMED AND NOT FIXED HERE (024 N009, the plan's Findings). A suggestion is `S<n>`, and
  // the number the check reads is `Q<n>` only, so a suggestion carrying every part of a card is told
  // its number is missing. The fix is a row of its own; when it lands, this case changes on purpose.
  const SUGGESTION = "### S3 · which way does the drawer go?\n\n**What** — the drawer in `shell.tsx:40`, kept or moved.\n\n" +
    "**Why** — the choice is yours: it changes what a user sees.\n\n| | Option | Trade-off |\n| --- | --- | --- |\n" +
    "| **A** | keep it | nothing moves |\n| **B** | move it | a sweep of six screens |\n\nRecommendation: A, because nothing breaks. Say A or B.";
  // The shared list reads `S3 ·` as a bare suggestion number; that finding is the working detail's, and not this case's.
  const told = checkReplyShape(SUGGESTION).filter((warning) => warning.check === "reply-shape" && !warning.message.includes("working detail"));
  n += 1; const pinned = told.length === 1 && told[0].message.includes("**the number**") && !told[0].message.includes("**What**");
  if (!pinned) failed += 1;
  console.log(`  ${pinned ? "PASS" : "FAIL"}  finding: a whole suggestion S<n> that names a letter is told its number is missing, and nothing else`);
}

console.log("\n=== stop — the hook reads this window's arc rows to tell a progress reply from a reply that waits (Q49 B)");
{
  // A whole workstream kept as data, its card raised in questions.jsonl and row 1 running.
  const running = async (name) => {
    const { root } = await dataWorkspace(name);
    writeFileSync(join(root, "card.json"), JSON.stringify(DATA_CARD));
    cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", join(root, "card.json")]);
    cli(root, ["workstream", "row", "state", "set", "031/N001", "1", "running"]);
    return root;
  };
  one("a progress reply over an older card, while a row is running, is silent",
    await running("m14-hook-progress"), "silent", { reply: "The page landed.", parity: false, why: "Q49 B" });
  one("one line for an older card that names its recommended letter is silent",
    build("m14-hook-letter", { pageOpts: { cards: CARD } }),
    "silent", { session: "m14-letter", edit: () => {},
                reply: "## Needs you\n\nQ1 · a real question — recommendation is A — on the approach page.\n\n## Progress\n\nThe page landed.",
                parity: false, why: "Q49 B" });
}

console.log("\n=== stop — the hook reads the open cards off the page for Needs you");

one("known-bad: a reply that waits over an open card (no row in progress) and opens with progress",
  build("m13-needs-you-bad", { pageOpts: { cards: CARD } }),
  "warns", { says: "does not open with **Needs you**", reply: "Row 6d landed.\n\nQ1 is open on the page.", parity: false, why: "a new check" });

one("the same reply opening with Needs you is silent",
  build("m13-needs-you-good", { pageOpts: { cards: CARD } }),
  "silent", { reply: NEEDS + "Row 6d landed.", parity: false, why: "a new check" });

one("a reply with no card open is not read for Needs you",
  build("m13-needs-you-none", { pageOpts: { cards: "" } }),
  "silent", { reply: "Row 6d landed.", parity: false, why: "a new check" });

one("a card carrying its decision is not open, so the reply is not read for Needs you",
  build("m13-needs-you-answered", { pageOpts: { cards: CARD.replace("<b>Decision:</b> &mdash;", "<b>Decision:</b> A, 2026-09-29.") } }),
  "silent", { reply: "Row 6d landed.", parity: false, why: "a new check" });

console.log("\n=== 2m — a card is put in full once, at the top of the reply that raises it, then named in one line (RULE.DEVEX.WORKSPACE.189)");
{
  const { checkReplyShape } = await import("../../../../src/scripts/events/stop.ts");
  const PROGRESS = "## Progress\n\nRow 2m landed: the reply check reads a raised card once.";
  const FULL = (card) => `### ${card} · which way does the drawer go?\n\n**What** — the drawer in \`shell.tsx:40\`, kept or moved.\n\n` +
    `**Why** — the choice is yours: it changes what a user sees.\n\n| | Option | Trade-off |\n| --- | --- | --- |\n` +
    `| **A** | keep it | nothing moves |\n| **B** | move it | a sweep of six screens |\n\nRecommendation: A, because nothing breaks.`;
  const needsYou = (reply, open, raised) => checkReplyShape(reply, open, raised).filter((warning) => warning.check === "needs-you");
  for (const [what, got, expected] of [
    ["2m: a card raised this turn, in full under Needs you at the top, is clean",
      needsYou(`## Needs you\n\n${FULL("Q404")}\n\n${PROGRESS}`, ["Q404"], ["Q404"]).length, 0],
    ["2m: a card raised this turn and named only in one line is reported",
      needsYou(`## Needs you\n\nQ404 · which way does the drawer go? — on the approach page.\n\n${PROGRESS}`, ["Q404"], ["Q404"]).length, 1],
    ["2m: a card raised in the body, under the progress, is reported",
      needsYou(`## Needs you\n\nQ401 · still open — on the page.\n\n${PROGRESS}\n\n${FULL("Q404")}`, ["Q401", "Q404"], ["Q404"]).length, 1],
    ["2m: the finding for a raised card says it goes in full once, at the top, and is not repeated now",
      needsYou(`## Needs you\n\nQ404 · one line.\n\n${PROGRESS}`, ["Q404"], ["Q404"]).filter((w) => /in full once/.test(w.message) && /one line/.test(w.message)).length, 1],
    ["2m: a card open from an earlier reply, named in one line, is clean",
      needsYou(`## Needs you\n\nQ401 · which way does the drawer go? — on the approach page.\n\n${PROGRESS}`, ["Q401"], []).length, 0],
    ["2m: a card open from an earlier reply that the Needs you part never names is reported",
      needsYou(`## Needs you\n\nQ402 · another question — on the page.\n\n${PROGRESS}`, ["Q401", "Q402"], []).length, 1],
    ["2m: an older card named only in the progress is not named under Needs you",
      needsYou(`## Needs you\n\nQ402 · another question.\n\n${PROGRESS} It waits on Q401.`, ["Q401", "Q402"], []).filter((w) => w.message.includes("Q401")).length, 1],
    ["2m: the finding for an older card asks for one line, never the full card",
      needsYou(`## Needs you\n\nQ402 · another.\n\n${PROGRESS}`, ["Q401", "Q402"], []).filter((w) => /one line/.test(w.message) && !/each open card in full/.test(w.message)).length, 1],
    ["2m: the finding for a reply with no Needs you says one line for a card already put",
      needsYou("Row 2m landed.", ["Q401"], []).filter((w) => /one line/.test(w.message) && !/each open card in full/.test(w.message)).length, 1],
  ]) { n += 1; const ok = got === expected; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : ` — got ${got}, expected ${expected}`}`); }
}

console.log("\n=== 2m — the hook knows which card this turn raised, from the session's last Stop");
{
  const FULL_Q1 = "## Needs you\n\n### Q1 · a real question\n\n**What** — the drawer, kept or moved.\n\n**Why** — it changes what a user sees.\n\n" +
    "| | Option | Trade-off |\n| --- | --- | --- |\n| **A** | one way | nothing |\n| **B** | another | a sweep |\n\nRecommendation: A.\n\n## Progress\n\nThe page landed.";
  const ONE_LINE_Q1 = NEEDS + "The page landed.";
  const raise = (root) => {
    const pagePath = join(root, `.spndevex/${WORKSTREAMS}/open/001-a-subject/a-subject-approach.html`);
    writeFileSync(pagePath, page({ cards: CARD }), "utf8");
  };
  const fresh = (name) => build(name, { pageOpts: { cards: "" } });
  one("2m: a card that appeared this turn, named in one line only, warns",
    fresh("m2m-raised-line"), "warns", { says: "in full once", session: "m2m-a", edit: raise, reply: ONE_LINE_Q1, parity: false, why: "2m" });
  one("2m: a card that appeared this turn, put in full at the top, is silent",
    fresh("m2m-raised-full"), "silent", { session: "m2m-b", edit: raise, reply: FULL_Q1, parity: false, why: "2m" });
  const already = build("m2m-older", { pageOpts: { cards: CARD } });
  one("2m: a card already open at the last Stop is accepted in one line",
    already, "silent", { session: "m2m-c", edit: () => {}, reply: ONE_LINE_Q1, parity: false, why: "2m" });
}

console.log("\n=== welcome — a session's first turn opens with the welcome, word for word (N116 row 8, F1)");
{
  const { missingWelcome, checkWelcome, firstTurnText } = await import("../../../../src/scripts/events/stop.ts");
  const { welcome } = await import("../../../../src/scripts/events/orientation.ts");
  const whole = welcome("Dhruv", true).join("\n");
  const firstVisit = welcome("Dhruv", true).join("\n");
  const cut = whole.replace("the people who sell and support it.", "");
  const headingOnly = whole.split("\n")[0] + "\n\nLooking into how ports are picked.";
  const plainText = whole.replace(/\*\*/g, "").replace(/^\*|\*$/gm, "").replace(/^# /, "");
  for (const [what, got, expected] of [
    ["the whole welcome, then the answer", missingWelcome(whole + "\n\n7 repos · 1 workstream open\n\nThe answer.").length, 0],
    ["the first-visit heading counts", missingWelcome(firstVisit).length, 0],
    ["a builder's welcome, the partner sentence inside its 👥 line, counts", missingWelcome(welcome("Dhruv", true, true).join("\n")).length, 0],
    ["the same words without the markdown emphasis count", missingWelcome(plainText).length, 0],
    ["known-bad: a pasted handover answered with no welcome", missingWelcome("I'll start by reading the arc file.").join(","), "the heading,the italic line,the 🤖 line,the 🧭 line,the 👥 line"],
    ["known-bad: a question answered under the heading alone", missingWelcome(headingOnly).length, 4],
    ["known-bad: the 👥 line cut at its last sentence, emoji and all", missingWelcome(cut).join(","), "the 👥 line"],
    ["no first turn read (no transcript) is silent", checkWelcome("").length, 0],
    ["a cut welcome warns once, naming what is missing", checkWelcome(cut, "whole").map((w) => w.check + ":" + w.message.includes("the 👥 line")).join(), "welcome:true"],
    // 025 N020: asked for the whole welcome again, the agent showed a short one and then a long one.
    ["N020: the finding asks for one line and never a second welcome", checkWelcome(cut, "whole").map((w) =>
      w.message.includes("Do not print it again") && w.message.includes("Say once, in one line, that the first reply missed it")).join(), "true"],
    ["N020 known-bad: the finding no longer asks for the welcome in full", checkWelcome(cut, "whole").some((w) => /Say it in full/.test(w.message)), false],
    ["an unreadable transcript reads as nothing", firstTurnText("/nonexistent/transcript.jsonl"), ""],
  ]) { n += 1; const ok = got === expected; if (!ok) failed += 1;
       console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : ` — got ${got}, expected ${expected}`}`); }
}

console.log("\n=== welcome — the hook reads the first turn from the transcript, and only on the first Stop");
{
  const prompt = (text) => JSON.stringify({ type: "user", message: { role: "user", content: text } });
  const lines = (texts, prompts = 1) => [...Array.from({ length: prompts }, (_, at) => prompt(`prompt ${at + 1}`)),
    ...texts.map((text) => JSON.stringify({ type: "assistant", message: { content: [{ type: "text", text }] } }))].join("\n") + "\n";
  const { welcome } = await import("../../../../src/scripts/events/orientation.ts");
  const root = build("f1-welcome", { pageOpts: {} });
  const bad = join(root, "bad.jsonl"), good = join(root, "good.jsonl");
  writeFileSync(bad, lines(["I'll start by reading the arc file.", "Done."]), "utf8");
  writeFileSync(good, lines([welcome("Dhruv", true).join("\n") + "\n\n7 repos", "Done."]), "utf8");
  noteWelcome(root, "f1-bad", "whole");
  noteWelcome(root, "f1-good", "whole");
  one("known-bad: a first turn with no welcome warns", root, "warns",
    { says: "[welcome]", session: "f1-bad", extra: { transcript_path: bad }, parity: false, why: "a new check" });
  one("a first turn that opens with the welcome is silent about it", root, "silent",
    { session: "f1-good", extra: { transcript_path: good }, parity: false, why: "a new check" });
  one("the second Stop of the same session is not read for the welcome", root, "silent",
    { session: "f1-bad", extra: { transcript_path: bad }, parity: false, why: "a new check" });
  // N019 row 7: THE FIRST TURN IS READ FROM THE TRANSCRIPT, AND A CHILD NEVER TOUCHES THE WINDOW'S BASELINE.
  const later = join(root, "later.jsonl");
  writeFileSync(later, lines(["I'll start by reading the arc file.", "Done."], 3), "utf8");
  one("a later turn (three prompts) with no baseline raises no welcome", root, "silent",
    { session: "f1-later", extra: { transcript_path: later }, parity: false, why: "a new check" });
  const baselineFile = (sid) => join(root, ".spndevex", ".debug", "sessions", sid, "stop.json");
  const marked = JSON.stringify({ at: 1, steps: { "arc": "x" }, fired: [], cards: [], arcs: {}, ownCopy: [] });
  mkdirSync(join(root, ".spndevex", ".debug", "sessions", "f1-window"), { recursive: true });
  writeFileSync(baselineFile("f1-window"), marked, "utf8");
  n += 1;
  bindOpen(root, "f1-window");
  run("node", [`${HOOKS}/src/scripts/events/stop.ts`],
    { cwd: root, last_assistant_message: "done", session_id: "f1-window", agent_id: "child-1", transcript_path: bad }, root);
  const kept = readFileSync(baselineFile("f1-window"), "utf8") === marked && existsSync(baselineFile("f1-window").replace("stop.json", "stop.child-1.json"));
  if (!kept) failed += 1;
  console.log(`  ${kept ? "PASS" : "FAIL"}  a child's Stop leaves the window's baseline as it was and writes its own`);
}

console.log("\n=== stop — a check speaks once in a turn, and only about this session's work (RULE.DEVEX.WORKSPACE.198)");
{
  const { passingOn } = await import("../../../../src/scripts/events/stop.ts");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const A = `.spndevex/${WORKSTREAMS}/open/001-a-subject`, B = `.spndevex/${WORKSTREAMS}/open/002-b-subject`;
  // Two open workstreams. A is whole: a page, and no arc. B keeps an arc as data that its page does not
  // carry, which `workstream state check` names, and an open card.
  const ARC_DATA = `${JSON.stringify({ schemaVersion: 2, arc: "N001", subject: "b-subject", title: "the b arc", goal: "it lands",
    status: "DECIDED", reason: null, preview: "preview.html", rows: [{ id: "1", parent: "N001", title: "a thing", kind: "change", state: "waiting" }] })}\n`;
  const two = (name) => workspace(name, {
    [`${A}/approach.html`]: page({}),
    [`${B}/approach.html`]: page({ cards: CARD }),
    [`${B}/arcs/N001/state.json`]: ARC_DATA,
  });
  // THE WINDOW'S NOTE IS THE ONLY RECORD OF WHICH WORKSTREAMS IT WORKS ON (RULE.DEVEX.WORKSPACE.236): a write
  // whose path is inside the folder binds it, as PreToolUse records it.
  const wroteTo = (root, session, path) => recordWrites(root, session, root, [join(root, path)]);
  const check = (label, ok) => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}`); };

  // The window wrote to A only, so B's arc and B's open card are another window's.
  {
    const root = two("s198-scope-a");
    wroteTo(root, "wrote-a", `${A}/approach.html`);
    const out = run("node", [HOOK], { cwd: root, session_id: "wrote-a", last_assistant_message: "done" }, root);
    check("a window that wrote to one workstream is not held for another's arc its page does not carry", !/\[state\]/.test(out));
    check("and is not asked for another workstream's open card", !/needs-you/.test(out));
  }
  // KNOWN-BAD: the window that wrote to B hears about B, and the message names B.
  {
    const root = two("s198-scope-b");
    wroteTo(root, "wrote-b", `${B}/arcs/N001/state.json`);
    const out = run("node", [HOOK], { cwd: root, session_id: "wrote-b", last_assistant_message: "done" }, root);
    check("known-bad: the window that wrote to that workstream is told about its arc", /\[state\]/.test(out));
    check("known-bad: and is asked for its open card", /needs-you/.test(out));
    check("and each message names the workstream by its folder", /002-b-subject/.test(out.split("[needs-you]")[1] ?? ""));
  }
  // A WINDOW WITH NO WORKSTREAM HEARS NOTHING, however many are open.
  {
    const root = two("s198-scope-none");
    const out = run("node", [HOOK], { cwd: root, session_id: "bound-to-none", last_assistant_message: "done" }, root);
    check("a window with no workstream is told nothing about a card, an arc or a page", out === "", out.slice(0, 200));
  }
  // A workstream stays the window's own across turns, though the later turn wrote nothing there.
  {
    const root = two("s198-scope-kept");
    wroteTo(root, "kept", `${B}/arcs/N001/state.json`);
    run("node", [HOOK], { cwd: root, session_id: "kept", last_assistant_message: "done" }, root);
    const later = run("node", [HOOK], { cwd: root, session_id: "kept", last_assistant_message: "done" }, root);
    // THE SAME FINDING IS SAID ONCE (MKT.HOOKS.322), so the later turn is silent about it; the workstream is still the window's own.
    check("a workstream the window wrote to in an earlier turn is still its own", windowSet(root, "kept").has("002-b-subject") && !/\[state\]/.test(later), later.slice(0, 200));
  }
  // AN OLD BASELINE THAT BOUND A WINDOW BY A NAME FOUND IN TEXT IS HARMLESS: its list is never read.
  {
    const root = two("s198-old-baseline");
    wroteTo(root, "old", `${A}/approach.html`);
    const dir = join(root, ".spndevex", ".debug", "sessions", "old");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "stop.json"), JSON.stringify({ at: 1, steps: {}, workstreams: ["001-a-subject", "002-b-subject"], cards: [] }));
    const out = run("node", [HOOK], { cwd: root, session_id: "old", last_assistant_message: "done" }, root);
    check("an old baseline listing another workstream does not make the window answer for it", !/\[state\]/.test(out) && !/needs-you/.test(out), out.slice(0, 200));
  }
  // TWO WINDOWS, TWO WORKSTREAMS: each hears only its own. TWO WINDOWS, ONE WORKSTREAM: both hear it.
  {
    const root = two("s198-two-windows");
    wroteTo(root, "win-a", `${A}/approach.html`);
    wroteTo(root, "win-b", `${B}/approach.html`);
    wroteTo(root, "win-b2", `${B}/arcs/N001/state.json`);
    const said = (session) => run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: "done" }, root);
    const outA = said("win-a"), outB = said("win-b"), outB2 = said("win-b2");
    check("two windows on two workstreams: the first hears nothing of the second's", !/002-b-subject|\[state\]|needs-you/.test(outA), outA.slice(0, 200));
    check("and the second hears its own arc and card", /\[state\]/.test(outB) && /needs-you/.test(outB));
    check("two windows on one workstream both hear it", /\[state\]/.test(outB2) && /needs-you/.test(outB2));
  }
  // A WORKSTREAM THAT LEAVES open/ DROPS OUT of the window's answer.
  {
    const root = two("s198-leaves-open");
    wroteTo(root, "leaver", `${B}/approach.html`);
    mkdirSync(join(root, ".spndevex", WORKSTREAMS, "closed"), { recursive: true });
    renameSync(join(root, B), join(root, ".spndevex", WORKSTREAMS, "closed", "002-b-subject"));
    const out = run("node", [HOOK], { cwd: root, session_id: "leaver", last_assistant_message: "done" }, root);
    check("a workstream that moved to closed/ is no longer heard", out === "", out.slice(0, 200));
  }

  // ONCE IN A TURN. The reply after a finding is its answer, whichever check spoke.
  {
    const root = two("s198-once");
    wroteTo(root, "once", `${B}/approach.html`);
    const hook = (payload) => run("node", [HOOK], { cwd: root, session_id: "once", last_assistant_message: "done", ...payload }, root);
    const first = /\[state\]/.test(hook({}));
    const second = /\[state\]/.test(hook({ stop_hook_active: true }));
    const third = /\[state\]/.test(hook({ stop_hook_active: true }));
    const nextTurn = /\[state\]/.test(hook({}));
    check("the first reply is told about the arc its page does not carry", first);
    check("the reply that answers it is not judged by the same check again", !second);
    check("nor is a third reply in the same turn", !third);
    check("known-bad: a later turn is judged afresh", nextTurn);
  }

  // A HANDOVER IS A DIRECTION, NEVER A MENTION. Each of the first four was read as passing work on.
  for (const [what, reply, expected] of [
    ["another session as the subject of a past event", "Another window closed workstream 008 at 14:14.", false],
    ["a session counted as a cost, after one comma", "It costs one extra plugin release and reinstall, and a new window in each session.", false],
    ["another session described", "One fact matters for 019: another window was planning it at 14:38.", false],
    ["a session the developer starts", "N004 runs after the plugin release, in a window you start.", false],
    ["known-bad: a direction is still a direction", "Pick this up in a new window.", true],
    ["known-bad: the next session as the one that starts", "The next window starts at step 5.", true],
    ["known-bad: a direction to paste the block elsewhere", "Paste this block into a fresh window to continue.", true],
  ]) check(`${what} reads as ${expected ? "passing work on" : "not a pass-on"}`, passingOn(reply) === expected);
}

console.log("\n=== handover — the labels are read as one column, the one `do not touch:` sets");
{
  const { checkHandover, handoverColumns } = await import("../../../../src/scripts/events/stop.ts");
  const ROOT = workspace("n006-stop-handover-column");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`); };
  const LABELS = ["continue", "model", "read first", "pins", "state", "live now", "done when", "do not touch", "open"];
  const block = (lines) => "I am handing this over.\n\n```text\n" + lines.join("\n") + "\n```\n";
  const value = (at) => `020-agent-workstream-improvements N006 value ${at}`;
  const aligned = LABELS.map((label, at) => `${`${label}:`.padEnd(14)}${value(at)}`);

  // KNOWN-BAD: nine label lines, every label present, whose values start in different columns.
  const ragged = checkHandover(block(LABELS.map((label, at) => `${label}:${at % 2 ? " " : "      "}${value(at)}`)), ROOT, everyone(ROOT));
  check("[MKT.HOOKS.37] known-bad: values that start in different columns get one [handover] warning",
    ragged.length === 1 && ragged[0].check === "handover", JSON.stringify(ragged));
  check("[MKT.HOOKS.37] and the warning names the column that `do not touch:` sets",
    /column 14/.test(ragged[0]?.message ?? "") && /`do not touch:`/.test(ragged[0]?.message ?? ""), ragged[0]?.message);
  const oneOff = checkHandover(block(aligned.map((line) => line.startsWith("model:") ? `model: ${value(1)}` : line)), ROOT, everyone(ROOT));
  check("[MKT.HOOKS.37] known-bad: one value out of the column is named by its label",
    oneOff.length === 1 && /`model:`/.test(oneOff[0].message) && !/`pins:`/.test(oneOff[0].message), JSON.stringify(oneOff));

  // UNTOUCHED: the template's layout, its values filled in, a wrapped value indented to the column.
  check("[MKT.HOOKS.37] every value in the column passes", checkHandover(inShape(block(aligned)), ROOT, everyone(ROOT)).length === 0, JSON.stringify(checkHandover(inShape(block(aligned)), ROOT, everyone(ROOT))));
  const wrapped = aligned.flatMap((line) => line.startsWith("pins:") ? [line, `${" ".repeat(14)}re-run the plan's stale check first`] : [line]);
  check("[MKT.HOOKS.37] a wrapped value indented to that column passes", checkHandover(inShape(block(wrapped)), ROOT, everyone(ROOT)).length === 0);
  check("[MKT.HOOKS.37] a continuation line is not read as a label, whatever it starts with",
    checkHandover(inShape(block(aligned.flatMap((line) => line.startsWith("state:") ? [line, `${" ".repeat(14)}open: this is the value going on`] : [line]))), ROOT, everyone(ROOT)).length === 0);
  check("the column each label's value starts in is read from the block",
    JSON.stringify([...handoverColumns(["continue:     a", "model: b", "              c"].join("\n"))]) === JSON.stringify([["continue", 14], ["model", 7]]));
}

console.log("\n=== runnable — a running row whose order is out with an agent is not reported (MKT.HOOKS.30)");
{
  const { checkRunnable, ordersOut } = await import("../../../../src/scripts/events/stop.ts");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`); };
  const WS = `.spndevex/${WORKSTREAMS}/open/001-a-subject`;
  // Arc N003, RUNNING: row 1 landed, row 2 running since its log line.
  const RUNNING_ARC = { schemaVersion: 2, arc: "N003", subject: "a-subject", title: "a subject", goal: "it is built", status: "DECIDED", reason: null,
    preview: "preview.html", rows: [
      { id: "1", parent: "N003", title: "the chapter", kind: "change", state: "landed" },
      { id: "2", parent: "N003", title: "the split check", kind: "change", state: "running" }] };
  const build = (name, orders) => {
    const root = workspace(name, {
      [`${WS}/approach.html`]: page({ cards: "" }),
      [`${WS}/arcs/N003/state.json`]: `${JSON.stringify(RUNNING_ARC, null, 2)}\n`,
      [`${WS}/arcs/N003/log.jsonl`]: `${JSON.stringify({ at: "2026-09-29T14:32+05:30", kind: "running", row: "2", note: "waiting → running" })}\n`,
      ...Object.fromEntries(Object.entries(orders).map(([file, text]) => [`${WS}/notes/N003/orders/${file}`, text])),
    });
    const arc = join(root, WS, "arcs", "N003");
    return { arc, found: checkRunnable(root, Date.now() - 60_000, { [arc]: "a-different-mark" }, new Set([arc]), everyone(root)) };
  };
  const ORDER = "# Order 02 — N003 row 2: the split check\n\nBuild the check.\n";

  const out = build("n006-stop-order-out", { "02-the-split-check.md": ORDER });
  check("[MKT.HOOKS.30] an order file for the row with no report beside it is an order that is out", [...ordersOut(out.arc)].join(",") === "2", [...ordersOut(out.arc)].join(","));
  check("[MKT.HOOKS.30] the running row is not reported while its order is out", out.found.length === 0, JSON.stringify(out.found));

  // KNOWN-BAD, each way round: the report is back, the order is for another row, and there is no order at all.
  const back = build("n006-stop-order-back", { "02-the-split-check.md": ORDER, "02-the-split-check.report.md": "---\nrow: \"2\"\n---\n" });
  check("[MKT.HOOKS.30] known-bad: once the report is beside the order, the row is named with how long it has run",
    back.found.length === 1 && /has a row running/.test(back.found[0].message) && /row 2 — the split check \(running for \d+ d/.test(back.found[0].message), JSON.stringify(back.found));
  const other = build("n006-stop-order-other", { "05-the-release.md": "# Order 05 — N003 row 5: the release\n" });
  check("[MKT.HOOKS.30] known-bad: an order that is out for another row does not quiet this one", other.found.length === 1, JSON.stringify(other.found));
  const none = build("n006-stop-order-none", {});
  check("[MKT.HOOKS.30] known-bad: with no order file the row is named", none.found.length === 1 && [...ordersOut(none.arc)].length === 0);
  check("[MKT.HOOKS.30] and it is still never called runnable",
    [back, other, none].every((one) => one.found.every((warning) => !/stopped with runnable work/.test(warning.message))));

  // Where the order's heading names no row, the number that opens its file name is the row.
  const numbered = build("n006-stop-order-numbered", { "02a-the-split-check.md": "# The split check, first half\n" });
  check("[MKT.HOOKS.30] an order whose heading names no row is read by the number that opens its file name",
    [...ordersOut(numbered.arc)].join(",") === "2" && numbered.found.length === 0, JSON.stringify(numbered.found));
  // One order that carries several rows names them all, as a list or as a range.
  const several = build("n010-stop-order-several", { "15-three-rows.md": "# Order 15 — N003 rows 1, 2 and 4: three rows\n" });
  check("[MKT.HOOKS.30] an order whose heading names several rows is out for each of them",
    [...ordersOut(several.arc)].sort().join(",") === "1,2,4" && several.found.length === 0, [...ordersOut(several.arc)].join(","));
  const ranged = build("n010-stop-order-ranged", { "15-a-range.md": "# Order 15 — N003 rows 0 to 2: a range\n" });
  check("[MKT.HOOKS.30] `rows 0 to 2` is rows 0, 1 and 2", [...ordersOut(ranged.arc)].sort().join(",") === "0,1,2" && ranged.found.length === 0,
    [...ordersOut(ranged.arc)].join(","));
  // Two orders for one row: the row is out until both reports are back. The first report carries the
  // name an older order of an open workstream still has, `-report.md`.
  const split = build("n006-stop-order-split", { "02a-first.md": "# Order 02a — N003 row 2: first\n", "02a-first-report.md": "# report\n",
    "02b-second.md": "# Order 02b — N003 row 2: second\n" });
  check("[MKT.HOOKS.30] a row with two orders stays out until both reports are back", split.found.length === 0, JSON.stringify(split.found));
}

console.log("\n=== stop — a page left stale by an arc this session wrote");
{
  const { cyclesOf, tableOf, producedPage } = await import("../../../../src/scripts/commands/docs/cycles.ts");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail.slice(0, 600)}`}`); };
  const A = `.spndevex/${WORKSTREAMS}/open/001-a-subject`, B = `.spndevex/${WORKSTREAMS}/open/002-b-subject`;
  // Arc N001, kept as data: row 1 landed, row 2 at `state`.
  // RUNNING and LANDED are worked out from the steps: the arc stores the developer's DECIDED, and its first step has landed.
  const arcText = (status, state = "waiting") => `${JSON.stringify({ schemaVersion: 2, arc: "N001", subject: "the-chapter", title: "the chapter",
    goal: "the chapter says where the model sits", status: ["RUNNING", "LANDED"].includes(status) ? "DECIDED" : status, reason: null, preview: "preview.html", rows: [
      { id: "1", parent: "N001", title: "the chapter", kind: "change", repo: "spn-foundation", work: "DOCS", state: ["RUNNING", "LANDED"].includes(status) ? "landed" : "waiting" },
      { id: "2", parent: "N001", title: "the check", kind: "change", repo: "spn-support-ts", work: "CODE", state }] }, null, 2)}\n`;
  // A page in the approach template's shape: a labelled status, a Plan section after How, and Open.
  const pageFor = (folder, status, glyph) => `<!doctype html>
${STYLES}
<div class="sds-eyebrow"><span class="sds-line1">Workstream</span><span class="sds-state"><span class="sds-label">Status:</span> <span class="sds-badge sds-status sds-${status.toLowerCase()}">${glyph} ${status}</span></span></div>
<section id="s3"><div class="sds-section-head"><h2>How &mdash; the order</h2></div>
</section>
<section id="arcs" data-block="sequence"><div class="sds-section-head"><h2>Plan &mdash; the arcs, in the order they run</h2></div>
${tableOf(cyclesOf(folder))}
</section>
<section id="s4"><div class="sds-section-head"><h2>Open &mdash; no card is open</h2></div>
</section>
`;
  /** A workspace whose page is current for an arc at `status`, and a transcript that has only read the arc. */
  const build = (name, status = "DECIDED", state = "waiting") => {
    const root = workspace(name, { [`${A}/arcs/N001/state.json`]: arcText(status, state) });
    const current = status === "DECIDED" || status === "PROPOSED" ? ["PLANNING", "&#x1F52E;"] : ["IMPLEMENTING", "&#x1F6A7;"];
    writeFileSync(join(root, A, "approach.html"), pageFor(join(root, A), ...current));
    const transcript = join(root, "transcript.jsonl");
    writeFileSync(transcript, toolCalls([{ name: "Read", input: { file_path: join(root, A, "arcs", "N001", "state.json") } }]));
    return { root, transcript, arc: join(root, A, "arcs", "N001"), page: join(root, A, "approach.html") };
  };
  const toolCalls = (calls) => calls.map((call) => JSON.stringify({ type: "assistant", message: { role: "assistant",
    content: [{ type: "tool_use", id: "t", name: call.name, input: call.input }] } })).join("\n") + "\n";
  // THE WINDOW OWNS WORKSTREAM A (RULE.DEVEX.WORKSPACE.236): its prompt named it, and the case then says what it wrote.
  const stop = (built, session) => {
    bindNamed(built.root, session, "001-a-subject", "prompt");
    built.session = session;
    return run("node", [HOOK], { cwd: built.root, last_assistant_message: "done", session_id: session, transcript_path: built.transcript }, built.root);
  };
  /** The arc moves to `status`, and the session's own write is what moved it, where `mine` says so. */
  const move = (built, status, state, mine = true) => {
    writeFileSync(join(built.arc, "state.json"), arcText(status, state));
    // The window's own write is recorded by PreToolUse as a write of the arc; another window's is not.
    if (mine) recordWrites(built.root, built.session, built.root, [join(built.arc, "state.json")]);
  };
  const count = (text, piece) => text.split(piece).length - 1;

  // KNOWN-BAD: the page is current, the arc then moves from DECIDED to RUNNING, and this session wrote it.
  {
    const built = build("n006-stop-page-stale");
    const first = stop(built, "d-stale");
    move(built, "RUNNING", "waiting");
    const out = stop(built, "d-stale");
    check("the first Stop, which takes the baseline, says nothing about the page", !/\[page-stale\]/.test(first), first);
    check("[MKT.HOOKS.35] known-bad: an arc this session moved leaves the page stale, and one warning says so", count(out, "[page-stale]") === 1, out);
    check("[MKT.HOOKS.35] the warning names the workstream and the command that writes the page",
      out.includes("`spn-devex docs cycles write 001-a-subject`"), out);
  }
  // UNTOUCHED: the same arc moved by another window, which this session's transcript only read.
  {
    const built = build("n006-stop-page-other-writer");
    stop(built, "d-reader");
    move(built, "RUNNING", "waiting", false);
    check("[MKT.HOOKS.35] a turn that wrote no arc gets no warning", !/\[page-stale\]/.test(stop(built, "d-reader")));
  }
  // UNTOUCHED: the session moved the arc and produced the page again in the same turn.
  {
    const built = build("n006-stop-page-produced");
    stop(built, "d-produced");
    move(built, "RUNNING", "waiting");
    writeFileSync(built.page, producedPage(join(built.root, A), readFileSync(built.page, "utf8")).text);
    check("[MKT.HOOKS.35] a page produced again in the same turn gets no warning", !/\[page-stale\]/.test(stop(built, "d-produced")));
  }
  // UNTOUCHED: a first Stop has no baseline, so nothing says which arcs this turn wrote.
  {
    const built = build("n006-stop-page-first");
    move(built, "RUNNING", "waiting");
    check("[MKT.HOOKS.35] a first Stop with no baseline compares nothing", !/\[page-stale\]/.test(stop(built, "d-first")));
  }
  // UNTOUCHED: another session's workstream, whose page is stale, while this session wrote its own arc.
  {
    const built = build("n006-stop-page-other-workstream");
    // The session's own page is one the writer leaves as it is (N013 E2285: the check reads `producedPage`), so only the other workstream is behind.
    writeFileSync(built.page, producedPage(join(built.root, A), readFileSync(built.page, "utf8")).text);
    const other = join(built.root, B);
    mkdirSync(join(other, "arcs", "N001"), { recursive: true });
    writeFileSync(join(other, "arcs", "N001", "state.json"), arcText("DECIDED"));
    writeFileSync(join(other, "approach.html"), pageFor(other, "PLANNING", "&#x1F52E;"));
    stop(built, "d-other");
    writeFileSync(join(other, "arcs", "N001", "state.json"), arcText("RUNNING"));       // another window's work
    recordWrites(built.root, "d-other", built.root, [join(built.arc, "state.json")]);
    const out = stop(built, "d-other");
    check("[MKT.HOOKS.35] a workstream another session wrote is not this session's to hear about", !/\[page-stale\]/.test(out), out);
  }
  // UNTOUCHED: a page in the older shape has no arcs table, so the command has nothing to write.
  {
    const built = build("n006-stop-page-older-shape");
    writeFileSync(built.page, page({}));
    stop(built, "d-older");
    move(built, "RUNNING", "waiting");
    check("[MKT.HOOKS.35] a page with no arcs table is not told to run the command", !/\[page-stale\]/.test(stop(built, "d-older")));
  }
}

// ── while work runs, only a finding about the reply sends the agent back (RULE.DEVEX.WORKSPACE.244) ──
//
// EVERY FINDING MADE THE AGENT REPLY AGAIN, and the developer saw that reply. While a row is running,
// a finding about a page, the notes or a docs tree is held: the hook exits 0. It is not kept as text.
// The baseline's marks stay where they were, so the checks find it again at the first turn end where
// no row is running. The cases below run the hook over several turn ends of one session, on a whole
// workstream kept as data (`031-probe`), its arc RUNNING with row 1 landed and row 2 at `state`.
{
  const { splitFindings, checkHandover, givesHandover } = await import("../../../../src/scripts/events/stop.ts");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const built = async (name, { named = true, state = "running" } = {}) => {
    const { root, ws } = await dataWorkspace(name);
    const file = join(ws, "arcs", "N001", "state.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    // RUNNING is worked out: the arc stores the developer's DECIDED, and its first step has landed.
    data.rows[0].state = "landed";
    data.rows[1].state = state;
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
    cli(root, ["docs", "cycles", "write", "031"]);
    // A page that does not carry the arc is a finding of the state check, which is not about the reply.
    if (!named) writeFileSync(join(ws, "approach.html"), readFileSync(join(ws, "approach.html"), "utf8").replace(/\s*<tr id="N001"[^\n]*<\/tr>/, ""));
    return root;
  };
  const stop = (root, session, reply = "The page landed.", extra = {}) => {
    bindOpen(root, session);
    return run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: reply, ...extra }, root);
  };
  const W = `.spndevex/${WORKSTREAMS}/open/031-probe`;
  const write = (root, session, args) => { cli(root, ["workstream", "row", "state", "set", "031/N001", ...args]); wroteArcs(root, session); };
  // A card the preview shows, raised before the session's first turn end; its answer is what the notes check reads.
  const showCard = (root) => {
    writeFileSync(join(root, "card.json"), JSON.stringify(DATA_CARD));
    cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", join(root, "card.json")]);
    cli(root, ["workstream", "decision", "show", "q1", "--in", "notes/N001/preview.html"]);
  };
  const logAnswer = (root, session) => {
    cli(root, ["workstream", "decision", "answer", "q1", "--key", "B", "--words", "the second reading"]);
    wroteArcs(root, session);
  };
  // Row 2 lands in the data alone, so a page the case broke stays broken and its finding is the same one.
  const land = (root, session) => {
    const file = join(root, W, "arcs", "N001", "state.json");
    writeFileSync(file, readFileSync(file, "utf8").replace('"state": "running"', '"state": "landed"'));
    wroteArcs(root, session);
  };
  const movePreview = (root) => writeFileSync(join(root, W, "notes", "N001", "preview.html"), `${PREVIEW}<!-- the check reads setup only, as the developer chose -->\n`, "utf8");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 300)}`}`); };

  console.log("\n=== stop — while a row is running, a finding that is not about the reply is held (RULE.DEVEX.WORKSPACE.244)");
  {
    const root = await built("n009-held-page", { named: false });
    const running = stop(root, "held-page");
    check("a finding about the page, while a row is running, sends no reply: the hook is silent", running === "", running);
    land(root, "held-page");
    const waiting = stop(root, "held-page");
    check("known-bad: the same finding is said at the first turn end where no row is running",
      /\[state\]/.test(waiting) && waiting.includes("N001 has no row in Plan"), waiting);
  }
  {
    const root = await built("n009-held-notes");
    showCard(root);
    stop(root, "held-notes");                       // the session's first turn end: its baseline
    logAnswer(root, "held-notes");
    const second = stop(root, "held-notes");
    check("an answer whose notes did not move is held while a row is running", !/\[notes\]/.test(second) && second === "", second);
    const third = stop(root, "held-notes");
    check("and it is still held at the next turn end of the same run", third === "", third);
    land(root, "held-notes");
    const waiting = stop(root, "held-notes");
    check("nothing held is lost: the notes finding is found again, whole, when the agent waits",
      /\[notes\]/.test(waiting) && waiting.includes("notes/N001/preview.html") && waiting.includes("RULE.DEVEX.WORKSPACE.193"), waiting);
    const after = stop(root, "held-notes", "Done.", { stop_hook_active: true });
    check("and once said, the marks move on: the reply that answers it is not told again", !/\[notes\]/.test(after), after);
    const later = stop(root, "held-notes");
    check("nor is a later turn that changed nothing", !/\[notes\]/.test(later), later);
  }
  {
    const root = await built("n009-held-fixed");
    showCard(root);
    stop(root, "held-fixed");
    logAnswer(root, "held-fixed");
    const held = stop(root, "held-fixed");
    movePreview(root);
    land(root, "held-fixed");
    const waiting = stop(root, "held-fixed");
    check("a held finding that the agent fixed before it waits is not found again, so it is not said",
      held === "" && !/\[notes\]/.test(waiting), `${held} // ${waiting}`);
  }
  {
    const root = await built("n009-held-reply", { named: false });
    const out = stop(root, "held-reply", "The page landed.\n\nPick B and we move on.");
    check("known-bad: a decision put with no card still sends the agent back while a row is running", /\[reply-shape\]/.test(out), out);
    check("and the finding about the page is held in that same turn", !/\[state\]/.test(out), out);
    land(root, "held-reply");
    const waiting = stop(root, "held-reply");
    check("the held finding is said when the agent waits, though another check spoke in between", /\[state\]/.test(waiting), waiting);
  }
  {
    const root = await built("n009-held-handover", { named: false });
    const out = stop(root, "held-handover", "Pick this up in a new window.");
    check("known-bad: a pass-on with no block still sends the agent back while a row is running",
      /\[handover\]/.test(out) && !/\[state\]/.test(out), out);
  }
  {
    const ABOUT_THE_REPLY = ["needs-you", "reply-shape", "handover", "welcome", "how-it-runs", "partner-words", "hold"];
    const THE_REST = ["notes", "carried", "page-stale", "state", "runnable", "corpus"];
    const all = [...ABOUT_THE_REPLY, ...THE_REST].map((name) => ({ check: name, message: `the ${name} finding, whole` }));
    const names = (list) => list.map((warning) => warning.check).join(" ");
    const split = typeof splitFindings === "function" ? splitFindings : () => ({ said: [], held: [] });
    const running = split(all, true), waiting = split(all, false);
    check("[MKT.HOOKS.319] while a row is running, the findings about the reply are said, how-it-runs and partner-words among them", names(running.said) === ABOUT_THE_REPLY.join(" "), names(running.said));
    check("and every other finding is held, with its message as it was", names(running.held) === THE_REST.join(" ")
      && running.held.every((warning) => warning.message === `the ${warning.check} finding, whole`), names(running.held));
    check("with no row running, every finding is said and none is held", names(waiting.said) === names(all) && waiting.held.length === 0, names(waiting.held));
  }

  // ── a handover block is owed once, and an open card in a handover is one line (RULE.DEVEX.WORKSPACE.189, .198) ──
  console.log("\n=== handover — the block is owed once, and a card that is open is named in one line, never asked for in full");
  const WHOLE = ["```text",
    "continue:     workstream `031-probe`, arc `N001`, row 2, in a `spn-x` window",
    "model:        Opus 5.5, effort high",
    "read first:   `approach.html#N001`, rows 1 and 2",
    "pins:         spn-x abc1234",
    "state:        row 1 landed",
    "live now:     no reload",
    "done when:    the suite passes",
    "do not touch: the templates folder",
    "open:         none",
    "```"].join("\n");
  const PASS_ON = "Pick this up in a new window.";
  const gives = typeof givesHandover === "function" ? givesHandover : () => null;
  for (const [what, got, expected] of [
    ["a reply with the whole block gives a handover", gives(`${PASS_ON}\n\n${WHOLE}`), true],
    ["a block with a label missing does not", gives(`${PASS_ON}\n\n${WHOLE.replace(/\npins:[^\n]*/, "")}`), false],
    ["a block with a {{…}} left does not", gives(`${PASS_ON}\n\n${WHOLE.replace("`N001`", "`N{{n}}`")}`), false],
    ["a reply with no block does not", gives(PASS_ON), false],
  ]) check(what, got === expected, `got ${got}`);
  {
    const root = await built("n009-handover-fn", { state: "landed" });
    const mine = everyone(root);
    check("a pass-on with no block, after a whole block was given, owes no second block",
      checkHandover(PASS_ON, root, mine, true).length === 0, JSON.stringify(checkHandover(PASS_ON, root, mine, true)));
    check("known-bad: the same pass-on, with no block given before, is told to write one",
      checkHandover(PASS_ON, root, mine, false).length === 1 && /carries no handover block/.test(checkHandover(PASS_ON, root, mine, false)[0].message));
    check("known-bad: a block printed again is still read, so one with a label missing is told so",
      checkHandover(`${PASS_ON}\n\n${WHOLE.replace(/\npins:[^\n]*/, "")}`, root, mine, true).length === 1);
  }
  {
    const carded = workspace("n009-handover-card", { [`.spndevex/${WORKSTREAMS}/open/001-a-subject/approach.html`]: page({ cards: CARD }) });
    const mine = everyone(carded);
    const named = checkHandover(inShape(`${PASS_ON}\n\n${WHOLE.replace("open:         none", "open:         Q1 · a real question, on the approach page")}`), carded, mine);
    check("a handover that names the open card in one line on its `open:` line is whole", named.length === 0, JSON.stringify(named));
    const unnamed = checkHandover(`${PASS_ON}\n\n${WHOLE}`, carded, mine);
    check("a handover that leaves an open card out is told to name it in one line",
      unnamed.length === 1 && unnamed[0].message.includes("Q1") && /in one line/.test(unnamed[0].message) && /`open:`/.test(unnamed[0].message),
      JSON.stringify(unnamed));
    check("and the message never asks for the card in full, and never says to answer first",
      unnamed.length === 1 && !/Put the cards to the developer in full/.test(unnamed[0].message) && !/Answer first/.test(unnamed[0].message),
      JSON.stringify(unnamed));
    const later = checkHandover("The handover is in my last reply. Open a new window from it when you are ready.", carded, mine, true);
    check("a later reply that names the handover in one line owes no block and no card", later.length === 0, JSON.stringify(later));
  }
  {
    // THE HOOK REMEMBERS THE BLOCK. Turn 1 gives it; turn 2 directs the work on again with no block.
    const root = await built("n009-handover-once", { state: "landed" });
    const first = stop(root, "ho-once", inShape(`${PASS_ON}\n\n${WHOLE}`));
    const second = stop(root, "ho-once", PASS_ON);
    check("the hook: the reply that gives the whole block is silent", first === "", first);
    check("the hook: a later reply in the same window that passes the work on again is not asked for a second block", !/\[handover\]/.test(second), second);
    write(root, "ho-once", ["2", "running"]);
    const moved = stop(root, "ho-once", PASS_ON);
    check("known-bad: once the rows have moved, the old block no longer says where to start, and a block is owed", /\[handover\]/.test(moved), moved);
  }
  {
    // A FINDING ON A HANDOVER REPLY IS ANSWERED WITHOUT THE BLOCK. The page does not carry the arc, so
    // the handover reply draws the state check. The answer mentions the new window and prints no block.
    const root = await built("n009-handover-answer", { named: false, state: "landed" });
    const first = stop(root, "ho-answer", inShape(`${PASS_ON}\n\n${WHOLE}`));
    check("the hook: a handover reply with a whole block is told only about the page", /\[state\]/.test(first) && !/\[handover\]/.test(first), first);
    const answer = stop(root, "ho-answer", "The page now carries the arc. The handover block above still holds: open a new window from it.",
      { stop_hook_active: true });
    check("the hook: the reply that answers that finding is not asked for the block again", !/\[handover\]/.test(answer), answer);
    const never = await built("n009-handover-never", { state: "landed" });
    stop(never, "ho-never", "Row 2 landed.");
    const asked = stop(never, "ho-never", PASS_ON);
    check("known-bad: a window that never gave a block is told to write one", /\[handover\]/.test(asked), asked);
  }
}

// A MIGRATION THE LEDGER LACKS THAT STILL FINDS OLD SHAPES IS OWED WORK (RULE.DEVEX.AGENT.094), in any
// window, because the workspace's files are what it moves. Every other case here runs in a fixture that
// has applied every migration, so it hears nothing of this one.
console.log("\n=== migration — a pending plugin migration holds the turn");
{
  const { checkMigrations } = await import("../../../../src/scripts/events/stop.ts");
  const check = (label, ok, detail = "") => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`);
  };
  // The old shape migration 004 moves: a row of a PROPOSED arc that is not of the kind `design`.
  const owedData = { schemaVersion: 2, arc: "N001", subject: "a-subject", title: "a subject", goal: "it lands", status: "PROPOSED", reason: null,
    preview: "preview.html", rows: [{ id: "1", parent: "N001", title: "a thing", kind: "change", state: "waiting" }] };
  const files = { [`.spndevex/${WORKSTREAMS}/open/001-a-subject/arcs/N001/state.json`]: `${JSON.stringify(owedData)}\n` };
  const old = workspace("migration-owed", files, [], { migrated: false });
  const [warning] = checkMigrations(old);
  check("red: a PROPOSED arc's row not of the kind design and no ledger line — the turn is told 004 runs",
    warning?.check === "migration" && /004 \(1 place\(s\), such as open\/001-a-subject\/arcs\/N001: 1 row\(s\) at PROPOSED not design → design\)/.test(warning.message), warning?.message);
  const hooked = run("node", [`${HOOKS}/src/scripts/events/stop.ts`], { cwd: old, session_id: "migration-owed", last_assistant_message: "Row 2 landed." }, old);
  check("red: the hook itself says it, under its own name", /\[migration\] a plugin migration is pending/.test(hooked), hooked);
  check("green: the same workspace with every migration recorded hears nothing", checkMigrations(workspace("migration-applied", files)).length === 0);
  check("green: a workspace kept as data with nothing recorded hears nothing — there is no work owed",
    checkMigrations(workspace("migration-idle", { [`.spndevex/${WORKSTREAMS}/open/001-a-subject/arcs/N1/state.json`]: "{}\n" }, [], { migrated: false })).length === 0);
}

console.log("\n=== window — a new window is offered from 200k at a clean point, always past 450k, in any phase");
{
  // THE TRANSCRIPT IS BUILT FROM LINES OF A REAL ONE (`fixtures/window-transcript-lines.json`, trimmed),
  // with only the size of the last call chosen here.
  const lines = JSON.parse(readFileSync(resolve(HOOKS, "tests", "fixtures", "window-transcript-lines.json"), "utf8"));
  const sized = (kilo, id) => ({ ...lines["bash-row-write"], message: { ...lines["bash-row-write"].message, id,
    content: [{ type: "text", text: "ok" }],
    usage: { input_tokens: 2, cache_creation_input_tokens: 1000, cache_read_input_tokens: kilo * 1000 - 1002, output_tokens: 10 } } });
  const feedback = (kilo, past = 200) => ({ ...lines["stop-feedback"], message: { role: "user",
    content: `Stop hook feedback:\n[node stop.mjs]: [window] This window is at ${kilo}k, past ${past}k, and the point is clean.` } });
  // A WHOLE WORKSTREAM, kept as data (`dataWorkspace`), so `workstream state check` finds nothing in it unless the case breaks it.
  let counter = 0;
  const hear = async ({ status = "DECIDED", parts = [lines["bash-row-write"]], kilo, extra = {}, running = false, broken = false }) => {
    counter += 1;
    const { root, ws } = await dataWorkspace(`window-${counter}`);
    const file = join(ws, "arcs", "N001", "state.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    // RUNNING is worked out from the steps: the arc stores the developer's DECIDED, and a step has started.
    data.status = status === "RUNNING" ? "DECIDED" : status;
    if (status === "RUNNING" && !running) data.rows[0].state = "landed";
    if (running) data.rows[0].state = "running";
    writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
    if (status !== "DECIDED" || running) cli(root, ["docs", "cycles", "write", "031"]);
    if (broken) writeFileSync(join(ws, "notes", "N001", "layout-preview.html"), PREVIEW);
    bindNamed(root, `window-${counter}`, "031-probe", "prompt");   // the window works on this workstream
    const transcript = join(root, "transcript.jsonl");
    writeFileSync(transcript, [...parts, sized(kilo, `msg_w${counter}`)].map((line) => JSON.stringify({ ...line, cwd: ws })).join("\n") + "\n");
    return run("node", [`${HOOKS}/src/scripts/events/stop.ts`],
      { cwd: root, session_id: `window-${counter}`, transcript_path: transcript, last_assistant_message: "done", ...extra }, root);
  };
  const check = (label, ok, detail = "") => {
    n += 1; if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`);
  };
  const asks = (out) => /\[window\]/.test(out);
  const clean = await hear({ kilo: 210 });
  check("[MKT.HOOKS.486] clean: offers at 210k, and the message names the size, the written points and that the developer decides",
    asks(clean) && /210k/.test(clean) && /past 200k/.test(clean) && /S<n>/.test(clean) && /question as a card/.test(clean) && /The developer decides/.test(clean), clean);
  check("clean: silent below 200k", !asks(await hear({ kilo: 190 })));
  check("phase does not matter: a PROPOSED arc gets the same offer at 210k", asks(await hear({ status: "PROPOSED", kilo: 210 })));
  check("phase does not matter: a RUNNING arc gets the same offer at 210k", asks(await hear({ status: "RUNNING", kilo: 210 })));
  check("phase does not matter: a window that wrote to no arc gets the same offer at 210k", asks(await hear({ parts: [], kilo: 210 })));
  const busy = await hear({ status: "RUNNING", running: true, kilo: 210 });
  check("a child running at 210k: no offer", !asks(busy), busy);
  const found = await hear({ broken: true, kilo: 210 });
  check("[S73] a state finding at 210k is said, and does not hold the offer back: the clean point is this window's own", asks(found) && /\[state\]/.test(found), found);
  const always = await hear({ status: "RUNNING", running: true, kilo: 460 });
  check("[MKT.HOOKS.322] [S73] a row running at 460k does not hold the line, and the message says the handover follows when the running work finishes",
    asks(always) && /handover follows when the running work finishes/.test(always), always);
  // THE OFFER IS WHERE A PERSON LEARNS HOW WINDOWS WORK: a partner holds no book, so the note asks the
  // turn to say why a new window helps, that nothing is lost, and how to open one, in the person's words.
  const forThePerson = (out) => /one or two plain sentences/.test(out) && /never this note's/.test(out)
    && /each reply re-reads the whole window/.test(out)
    && /nothing is lost/.test(out) && /the handover and the workstream's folder carry every open point/.test(out)
    && /a new chat at the workspace root, with the handover pasted as its first message/.test(out)
    && /no token count/.test(out) && /"clean point"/.test(out);
  check("clean: the note asks the turn to tell the person why, that nothing is lost, and how to open one", forThePerson(clean), clean);
  const alwaysClean = await hear({ kilo: 460 });
  check("[MKT.HOOKS.486] at 460k with no helper: the 400k offer is said, with the same three things", asks(alwaysClean) && /past 400k/.test(alwaysClean) && /Write every open point first/.test(alwaysClean) && forThePerson(alwaysClean), alwaysClean);
  check("[MKT.HOOKS.322] each offer is said once per window: not again at 240k after the 200k one", !asks(await hear({ parts: [lines["bash-row-write"], sized(212, "msg_first"), feedback(212)], kilo: 240 })));
  check("[MKT.HOOKS.486] and not at 299k either: the next line waits for 300k", !asks(await hear({ parts: [lines["bash-row-write"], sized(212, "msg_first"), feedback(212)], kilo: 299 })));
  check("[MKT.HOOKS.486] the 300k line is said once the window has grown to it", asks(await hear({ parts: [lines["bash-row-write"], sized(212, "msg_first"), feedback(212)], kilo: 305 })));
  const handover = await hear({ kilo: 310 });
  check("[MKT.HOOKS.486] past 300k at a clean point the turn is told it is past 300k, and is asked for one or two plain sentences", asks(handover) && /past 300k/.test(handover) && /one or two plain sentences/.test(handover), handover);
  const cost = await hear({ kilo: 510 });
  check("[MKT.HOOKS.486] at 510k the cost line is said, past 500k, with the person's words and no token count", asks(cost) && /past 500k/.test(cost) && /costs several times/.test(cost) && /no token count/.test(cost), cost);
  const compact = await hear({ kilo: 860 });
  check("[MKT.HOOKS.486] at 860k the compaction line is said, past 850k", asks(compact) && /past 850k/.test(compact) && /compacts soon/.test(compact), compact);
  check("[MKT.HOOKS.486] the cost line is said once: not again at 520k", !asks(await hear({ parts: [lines["bash-row-write"], sized(510, "msg_first"), feedback(510, 500)], kilo: 520 })));
  check("[MKT.HOOKS.486] and the compaction line follows it at 860k", asks(await hear({ parts: [lines["bash-row-write"], sized(510, "msg_first"), feedback(510, 500)], kilo: 860 })));
  const waiting = await hear({ parts: [lines["bash-row-write"], lines["agent-background-pending"]], kilo: 220 });
  check("waits while a background Agent has no notification", !asks(waiting), waiting);
  const waitingAlways = await hear({ parts: [lines["bash-row-write"], lines["agent-background-pending"]], kilo: 470 });
  check("[MKT.HOOKS.322] [S73] but past 400k the line is said at the next reply even while a helper is out, and says the handover follows its report",
    asks(waitingAlways) && /past 400k/.test(waitingAlways) && /handover follows when it reports/.test(waitingAlways), waitingAlways);
  check("asks when every background Agent has its notification",
    asks(await hear({ parts: [lines["bash-row-write"], lines["agent-background-notified"], lines["notification"]], kilo: 220 })));
  check("silent for a subagent's stop (agent_id)", !asks(await hear({ kilo: 220, extra: { agent_id: "a1" } })));
  check("silent under stop_hook_active", !asks(await hear({ kilo: 220, extra: { stop_hook_active: true } })));

  // THE WINDOW LINES BY PRESENCE, called directly with the presence and the "stay" the hook reads.
  const { checkWindow, checkHold, endsOnQuestionOrHold } = await import("../../../../src/scripts/events/stop.ts");
  const { root: wroot } = await dataWorkspace("window-presence");
  const mine = new Set(["031-probe"]);
  const text = (kilo, ...before) => [lines["bash-row-write"], ...before, sized(kilo, `msg_p${kilo}`)].map((line) => JSON.stringify(line)).join("\n") + "\n";
  const says = (kilo, presence, stays = false, ...before) => checkWindow(wroot, text(kilo, ...before), mine, false, presence, stays);
  check("[MKT.HOOKS.518] window by presence: PRESENT hears the offers at 210k, 310k and 410k, each its own line",
    [210, 310, 410].every((kilo, at) => says(kilo, "PRESENT").length === 1 && says(kilo, "PRESENT")[0].message.includes(`past ${[200, 300, 400][at]}k`)));
  check("window by presence: PRESENT hears the cost line at 510k and the compaction line at 860k",
    /past 500k/.test(says(510, "PRESENT")[0]?.message) && /past 850k/.test(says(860, "PRESENT")[0]?.message));
  check("[MKT.HOOKS.518] window by presence: AWAY hears nothing at 210k, 510k or 860k", [210, 510, 860].every((kilo) => says(kilo, "AWAY").length === 0));
  check("[MKT.HOOKS.518] window by presence: WATCHING hears no offer at 210k, 310k or 410k", [210, 310, 410].every((kilo) => says(kilo, "WATCHING").length === 0));
  check("[MKT.HOOKS.518] window by presence: WATCHING hears the cost line at 510k and the compaction line at 860k, and neither offers a window",
    /past 500k/.test(says(510, "WATCHING")[0]?.message) && /past 850k/.test(says(860, "WATCHING")[0]?.message) && !/offering a new window/.test(says(510, "WATCHING")[0].message));
  check("[MKT.HOOKS.518] window by presence: after stay, the offers at 210k, 310k and 410k are muted", [210, 310, 410].every((kilo) => says(kilo, "PRESENT", true).length === 0));
  check("[MKT.HOOKS.518] window by presence: after stay, the cost line at 510k and the compaction line at 860k are still said",
    /past 500k/.test(says(510, "PRESENT", true)[0]?.message) && /past 850k/.test(says(860, "PRESENT", true)[0]?.message));
  check("window by presence: a line said at 310k is not said again at 350k", says(350, "PRESENT", false, feedback(310, 300)).length === 0);
  check("window by presence: past 400k with the 300k line said, the 400k line is said", /past 400k/.test(says(410, "PRESENT", false, feedback(310, 300))[0]?.message));

  // S73: THIS WINDOW'S OWN CLEAN POINT. Another arc's standing findings never hold the offer back; a helper holds it below 400k only.
  {
    const dirty = await dataWorkspace("window-own-clean");
    const arcFile = join(dirty.ws, "arcs", "N001", "state.json");
    const arcData = JSON.parse(readFileSync(arcFile, "utf8")); arcData.status = "DECIDED"; writeFileSync(arcFile, JSON.stringify(arcData, null, 2) + "\n");
    const other = join(dirty.root, ".spndevex", "workstreams", "open", "099-other");
    mkdirSync(join(other, "arcs", "N001"), { recursive: true });
    writeFileSync(join(other, "arcs", "N001", "state.json"), "{ not json");
    const own = (kilo, ...before) => checkWindow(dirty.root, text(kilo, ...before), mine, false, "PRESENT", false);
    check("[S73] window: an offer at 210k and 310k is said although another workstream stands with a finding", own(210).length === 1 && own(310).length === 1, JSON.stringify(own(210)));
    const m210 = own(210)[0].message, m410 = own(410)[0].message;
    check("[S73] window: the 200k message no longer claims the state check whole, and says what is true", !/workstream state check/.test(m210) && /no order of this window is running and no helper of it is out/.test(m210), m210);
    check("[S73] window: a helper out holds the offer at 210k and 310k", own(210, lines["agent-background-pending"]).length === 0 && own(310, lines["agent-background-pending"]).length === 0);
    check("[S73] window: a row of this window running holds it at 210k and 310k", checkWindow(dirty.root, text(210), mine, true, "PRESENT", false).length === 0 && checkWindow(dirty.root, text(310), mine, true, "PRESENT", false).length === 0);
    const ranLate = checkWindow(dirty.root, text(410), mine, true, "PRESENT", false);
    check("[S73] window: at 410k a running row does not hold it, and the message says the handover follows when the running work finishes",
      ranLate.length === 1 && /past 400k/.test(ranLate[0].message) && /handover follows when the running work finishes/.test(ranLate[0].message), JSON.stringify(ranLate));
    const late = own(410, lines["agent-background-pending"]);
    check("[S73] window: at 410k a helper out does not hold it, and the message says the handover follows when the helper reports",
      late.length === 1 && /past 400k/.test(late[0].message) && /handover follows when it reports/.test(late[0].message) && !/no helper of it is out/.test(late[0].message), JSON.stringify(late));
    check("[S73] window: at 410k with no helper the message has no such sentence", !/handover follows/.test(m410));
  }

  // THE COMPACTION OFFER (RULE.DEVEX.AGENT.182): a window that opened on a compaction summary, offered once at its first clean point.
  const { checkCompactOffer } = await import("../../../../src/scripts/events/stop.ts");
  const summary = { type: "user", isCompactSummary: true, isVisibleInTranscriptOnly: true, message: { role: "user", content: "This session is being continued from a previous conversation that ran out of context." } };
  const compacted = (...before) => [summary, lines["bash-row-write"], ...before, sized(40, "msg_c40")].map((line) => JSON.stringify(line)).join("\n") + "\n";
  const offered = (presence, stays = false, said = false, running = false, transcript = compacted()) => checkCompactOffer(wroot, transcript, mine, running, presence, stays, said);
  check("[RULE.DEVEX.AGENT.182] [MKT.HOOKS.526] compaction offer: PRESENT, a summary window at a clean point is offered a new window, at any size",
    offered("PRESENT").length === 1 && offered("PRESENT")[0].check === "window" && /compaction summary/.test(offered("PRESENT")[0].message));
  check("[MKT.HOOKS.526] compaction offer: not said while AWAY or WATCHING", offered("AWAY").length === 0 && offered("WATCHING").length === 0);
  check("[MKT.HOOKS.526] compaction offer: muted by stay", offered("PRESENT", true).length === 0);
  check("[MKT.HOOKS.526] compaction offer: said once, so not when the window's note records it", offered("PRESENT", false, true).length === 0);
  check("[MKT.HOOKS.526] compaction offer: not while a row runs", offered("PRESENT", false, false, true).length === 0);
  check("[MKT.HOOKS.526] compaction offer: not while a background helper has not handed back",
    offered("PRESENT", false, false, false, compacted(lines["agent-background-pending"])).length === 0);
  {
    const standing = await dataWorkspace("compact-own-clean");
    const other = join(standing.root, ".spndevex", "workstreams", "open", "099-other");
    mkdirSync(join(other, "arcs", "N001"), { recursive: true });
    writeFileSync(join(other, "arcs", "N001", "state.json"), "{ not json");
    const own = checkCompactOffer(standing.root, compacted(), mine, false, "PRESENT", false, false);
    check("[S73] compaction offer: another workstream's standing finding does not hold it, and its message claims no state check",
      own.length === 1 && !/workstream state check/.test(own[0].message) && /no helper of it is out/.test(own[0].message), JSON.stringify(own));
  }
  check("[MKT.HOOKS.526] compaction offer: a window with no compaction summary hears nothing at 40k", offered("PRESENT", false, false, false, text(40)).length === 0);
  {
    const { root: sroot } = await dataWorkspace("compact-offer-hook");
    writeFileSync(join(sroot, "summary.jsonl"), compacted());
    bindOpen(sroot, "compact-w");
    const stopHook = () => run("node", [`${HOOKS}/src/scripts/events/stop.ts`], { cwd: sroot, session_id: "compact-w", transcript_path: join(sroot, "summary.jsonl"), last_assistant_message: "done" }, sroot);
    const first = stopHook();
    check("[MKT.HOOKS.526] compaction offer: the Stop hook says it, and records it in the window's note", /\[window\]/.test(first) && /compactOffered/.test(readFileSync(join(sroot, ".spndevex", ".debug", "sessions", "compact-w", "window.json"), "utf8")), first);
    check("[MKT.HOOKS.526] compaction offer: the next Stop does not say it again", !/\[window\]/.test(stopHook()));
  }

  // THE HOLD CHECK, while the developer is away.
  const held = await dataWorkspace("hold-away");
  const decided = (data) => { data.status = "DECIDED"; };
  const arcFileOf = join(held.ws, "arcs", "N001", "state.json");
  const arcNow = JSON.parse(readFileSync(arcFileOf, "utf8")); decided(arcNow); writeFileSync(arcFileOf, JSON.stringify(arcNow, null, 2) + "\n");
  const holds = (reply, presence) => checkHold(held.root, new Set(["031-probe"]), reply, presence);
  const QUESTION = "The page is written.\n\nShall I go on with the next row?";
  check("[RULE.DEVEX.AGENT.179] [MKT.HOOKS.519] hold: while AWAY, a reply that ends on a question while a decided arc has a ready row is sent back naming the row",
    holds(QUESTION, "AWAY").length === 1 && holds(QUESTION, "AWAY")[0].check === "hold" && /N001/.test(holds(QUESTION, "AWAY")[0].message) && /ready/.test(holds(QUESTION, "AWAY")[0].message), JSON.stringify(holds(QUESTION, "AWAY")));
  check("[MKT.HOOKS.519] hold: while AWAY, a reply that ends on a hold is sent back too", holds("Landed.\n\nI'll wait for your go.", "AWAY").length === 1);
  check("[MKT.HOOKS.519] hold: while PRESENT nothing changes: a question is let through", holds(QUESTION, "PRESENT").length === 0);
  check("[MKT.HOOKS.519] hold: while WATCHING nothing changes: a question is let through", holds(QUESTION, "WATCHING").length === 0);
  check("hold: while AWAY, a reply that ends on a plain report is let through", holds("The page is written and its checks are green.", "AWAY").length === 0);
  check("hold: a question inside a fence is not the reply's end", !endsOnQuestionOrHold("Done.\n\n```text\nwhat now?\n```"));
  const noRows = await dataWorkspace("hold-none");
  const doneArc = JSON.parse(readFileSync(join(noRows.ws, "arcs", "N001", "state.json"), "utf8")); doneArc.status = "DECIDED"; doneArc.rows.forEach((row) => { row.state = "landed"; });
  writeFileSync(join(noRows.ws, "arcs", "N001", "state.json"), JSON.stringify(doneArc, null, 2) + "\n");
  check("[MKT.HOOKS.519] hold: while AWAY, a question with no ready row is let through", checkHold(noRows.root, new Set(["031-probe"]), QUESTION, "AWAY").length === 0);
}

console.log("\n=== stop — the needs-you check judges only the cards this window raised");
{
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const raised = async (name, session) => {
    const { root, ws } = await dataWorkspace(name);
    writeFileSync(join(root, "card.json"), JSON.stringify(DATA_CARD));
    cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", join(root, "card.json")], session ? { CLAUDE_CODE_SESSION_ID: session } : {});
    return { root, ws };
  };
  const stopAs = (root, session) => {
    bindOpen(root, session);
    return run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: "done" }, root);
  };
  {
    const { root, ws } = await raised("raiser-recorded", "window-a");
    const record = JSON.parse(readFileSync(join(ws, "questions.jsonl"), "utf8").trim().split("\n")[0]);
    check("`decision raise` records the window that raised the card", record.raisedBy === "window-a", JSON.stringify(record).slice(0, 200));
    check("the window that raised the card is asked for **Needs you**", /\[needs-you\]/.test(stopAs(root, "window-a")));
    check("another window on that workstream is not asked for a card it did not raise", !/\[needs-you\]/.test(stopAs(root, "window-b")));
  }
  {
    const { root, ws } = await raised("raiser-none", null);
    const record = JSON.parse(readFileSync(join(ws, "questions.jsonl"), "utf8").trim().split("\n")[0]);
    check("a card raised with no window recorded has no raiser", record.raisedBy === undefined);
    check("and is judged as before: any window on the workstream is asked for it", /\[needs-you\]/.test(stopAs(root, "window-c")));
  }
}

console.log("\n=== stop — outside a workspace it writes nothing, so it makes no `.spndevex/`");
// A STOP OUTSIDE A WORKSPACE ONCE WROTE ITS SESSION NOTE THERE, and the `.spndevex/.debug/` that made
// rooted every later session below that folder in it: `/tmp` became a workspace, and a partner's
// repository under it was told day 0.
{
  const check = (label, ok, detail = "") => {
    n += 1;
    if (!ok) failed += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${detail}`}`);
  };
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const outside = join(BASE, "no-workspace", "acme-orders");
  mkdirSync(outside, { recursive: true });
  run("node", [HOOK], { cwd: outside, session_id: "outside", last_assistant_message: "done" }, outside);
  check("a Stop in a folder with no workspace above it creates no .spndevex",
    !existsSync(join(outside, ".spndevex")) && !existsSync(join(BASE, "no-workspace", ".spndevex")));

  const stray = join(BASE, "stray-debug");
  const below = join(stray, "partner", "acme-orders");
  mkdirSync(join(stray, ".spndevex", ".debug", "sessions"), { recursive: true });
  mkdirSync(below, { recursive: true });
  run("node", [HOOK], { cwd: below, session_id: "below-stray", last_assistant_message: "done" }, below);
  check("a .spndevex holding only .debug is no workspace: the Stop writes no note into it",
    readdirSync(join(stray, ".spndevex", ".debug", "sessions")).length === 0);
}

console.log("\n=== stop — the checks the first round fixed or wired, and the go's next step (036 N006, N009)");
// EACH CASE IS THE MISTAKE THE CHECK EXISTS FOR, as the agent made it. A check that is not exported yet reads as
// finding nothing, so on the code before this change each known-bad case fails rather than throws.
{
  const stopModule = await import("../../../../src/scripts/events/stop.ts");
  const call = (name, ...args) => (typeof stopModule[name] === "function" ? stopModule[name](...args) : []);
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const arcOf = (ws) => join(ws, "arcs", "N001");
  const editArc = (ws, change) => {
    const file = join(arcOf(ws), "state.json");
    const data = JSON.parse(readFileSync(file, "utf8"));
    change(data);
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  };
  const previewShowing = (status) => `<meta charset="utf-8">\n<div class="sds-eyebrow"><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Preview</span>` +
    `<span class="sds-state"><span class="sds-label">Status:</span> <a class="sds-badge sds-status sds-${status.toLowerCase()}" href="../../approach.html#N001">${status}</a></span></span></div>\n` +
    `<section id="s1"><h2>Overview</h2><p>the probe</p></section>\n`;
  const cardsAre = (ws, lines) => writeFileSync(join(ws, "questions.jsonl"), lines.map((one) => JSON.stringify(one)).join("\n") + "\n");

  {
    const { root, ws } = await dataWorkspace("n006-preview-status");
    writeFileSync(join(ws, "notes", "N001", "preview.html"), previewShowing("PROPOSED"));
    const found = call("checkPageCurrent", new Set([arcOf(ws)]));
    check("[MKT.HOOKS.108] known-bad: a preview reading PROPOSED on a DECIDED arc is named, with the command that writes it",
      found.length === 1 && found[0].message.includes("The preview of N001 reads PROPOSED and its arc is DECIDED")
        && found[0].message.includes("`spn-devex docs cycles write 031-probe`"), JSON.stringify(found));
    writeFileSync(join(ws, "notes", "N001", "preview.html"), previewShowing("DECIDED"));
    // N013 E2256: the check asks `previewWouldChange`, so a preview current is one the writer leaves as it is: the writer draws the rest of the header, and the status it shows is DECIDED.
    cli(root, ["docs", "cycles", "write", "031-probe"]);
    check("[MKT.HOOKS.108] a preview showing its arc's status is not named",
      call("checkPageCurrent", new Set([arcOf(ws)])).every((one) => !one.message.includes("The preview of")));
    void root;
  }
  {
    const { root, ws } = await dataWorkspace("n006-no-card");
    const wrote = cli(root, ["docs", "cycles", "write", "031-probe"]);
    const stale = call("checkPageCurrent", new Set([arcOf(ws)]));
    check("[MKT.HOOKS.109] a workstream with no card ends a turn clean after `docs cycles write`",
      wrote.code === 0 && stale.length === 0 && readFileSync(join(ws, "approach.html"), "utf8").includes("no card is open"),
      `${wrote.out.slice(0, 200)} · ${JSON.stringify(stale)}`);
  }
  {
    // [MKT.HOOKS.503] THE CHECK READS THE PAGE THROUGH `producedPage` AND THE PREVIEW THROUGH `previewWouldChange`: a page and a preview the writer would leave as they are are not behind.
    const { root, ws } = await dataWorkspace("e2256-page-current");
    writeFileSync(join(ws, "notes", "N001", "preview.html"), previewShowing("PROPOSED"));
    const wrote = cli(root, ["docs", "cycles", "write", "031-probe"]);
    const page = readFileSync(join(ws, "approach.html"), "utf8");
    const current = call("checkPageCurrent", new Set([arcOf(ws)]));
    check("[MKT.HOOKS.503] a touched arc whose page the writer leaves unchanged and whose preview is current returns no warning",
      wrote.code === 0 && page.includes("no card is open") && current.length === 0, `${wrote.out.slice(0, 200)} · ${JSON.stringify(current)}`);
    editArc(ws, (data) => { data.rows[0].state = "landed"; });
    const behind = call("checkPageCurrent", new Set([arcOf(ws)]));
    check("[MKT.HOOKS.503] the same arc with its Plan table behind returns the existing message, naming the workstream and the command",
      behind.length === 1 && behind[0].check === "page-stale" && behind[0].message.includes("An arc you wrote this turn left its page behind")
        && behind[0].message.includes("`spn-devex docs cycles write 031-probe`"), JSON.stringify(behind));
    const mended = cli(root, ["docs", "cycles", "write", "031-probe"]);
    check("[MKT.HOOKS.503] and after `docs cycles write` the warning is gone",
      mended.code === 0 && call("checkPageCurrent", new Set([arcOf(ws)])).length === 0, `${mended.out.slice(0, 200)}`);
  }
  {
    const { root, ws } = await dataWorkspace("n006-promise");
    editArc(ws, (data) => { data.rows[0].state = "landed"; });
    const promise = "The book is written and its checks are green.\n\nNext I'll build it.";
    const found = call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise);
    check("[MKT.HOOKS.110] known-bad: a reply ending on a promise while a decided arc has a ready row and no card is sent back, with no rows moved",
      found.length === 1 && found[0].check === "runnable" && found[0].message.includes("ends on what you will do next")
        && found[0].message.includes("row 2 — build it"), JSON.stringify(found));
    check("[MKT.HOOKS.110] a reply that takes the step and says so is not a promise",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), "The book is written, and I built it.").length === 0);
    check("[MKT.HOOKS.110] an offer that waits on the developer is not a promise",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), "The book is written.\n\nI'll build it once you say go.").length === 0);
    cardsAre(ws, [{ id: "q1", state: "open", title: "Which way the probe goes" }]);
    check("[MKT.HOOKS.111] with a card open the same promise passes: the agent waits on the answer",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise).length === 0);
  }
  {
    // [MKT.HOOKS.322] A ROW THAT WAITS ON SOMETHING OUTSIDE THE WINDOW IS NEVER RUNNABLE, and an arc a go carries is the next-step line's to speak for.
    const { GO_SCHEMA_VERSION } = await import("../../../../src/scripts/lib/workstream-schema.ts");
    const { root, ws } = await dataWorkspace("n015-promise-waiting");
    editArc(ws, (data) => { data.rows[0].state = "landed"; data.rows[1].waitingOn = "the release of spn-y"; });
    const promise = "The book is written and its checks are green.\n\nNext I'll build it.";
    check("[MKT.HOOKS.322] a reply ending on a promise, with only a row waiting on, is not sent back",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise).length === 0);
    editArc(ws, (data) => { delete data.rows[1].waitingOn; });
    check("[MKT.HOOKS.322] the same row with nothing to wait on is sent back (the guard has teeth)",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise).length === 1);
    const part = (id, state) => ({ id, repo: "spn-x", work: "CODE", entries: ["N001/E1"], tests: [], minutes: null, measuredFrom: null,
      waitsOn: [], model: "opus", signature: "abc12345", state });
    writeFileSync(join(arcOf(ws), "go.json"), `${JSON.stringify({ schemaVersion: GO_SCHEMA_VERSION, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts: [part("code-spn-x-1", "ready")] }, null, 2)}\n`);
    check("[MKT.HOOKS.322] an arc in a go with a part not landed gets no runnable finding while the next-step line speaks",
      call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise).length === 0 && call("goNextLines", root, everyone(root), []).length === 1,
      JSON.stringify([call("checkRunnable", root, 0, {}, new Set(), everyone(root), promise), call("goNextLines", root, everyone(root), [])]));
  }
  {
    const bare = call("checkReplyShape", "## Needs you\n\n- S27 and S28\n- Q3\n\n## Progress\n\nThe checks are green.");
    check("[MKT.HOOKS.112] known-bad: a Needs you part naming suggestions and a card by number only is sent back",
      bare.some((one) => one.check === "reply-shape" && one.message.includes("Needs you names S27 and S28 and Q3 by number only")), JSON.stringify(bare));
    const worded = call("checkReplyShape", "## Needs you\n\n- S27 (short titles): take it into this arc?\n\n## Progress\n\nThe checks are green.");
    check("[MKT.HOOKS.112] an item that carries its title in words passes", worded.every((one) => !one.message.includes("by number only")), JSON.stringify(worded));
  }
  {
    const detail = call("checkReplyShape", "Row 3 landed, and order 4 is out with a helper.\n\nThe page reads well now.");
    check("[MKT.HOOKS.113] known-bad: a reply naming a row and an order number is sent back with the sentence to rewrite",
      detail.some((one) => one.check === "reply-shape" && one.message.includes("working detail") && one.message.includes("Row 3 landed, and order 4 is out with a helper.")),
      JSON.stringify(detail));
    const plain = call("checkReplyShape", "N006 is decided, and Q3 · which way the probe goes is still open.");
    check("[MKT.HOOKS.113] an arc number and a card beside its words pass", plain.every((one) => !one.message.includes("working detail")), JSON.stringify(plain));
  }
  {
    const ROOT = build("n006-handover");
    const mine = everyone(ROOT);
    const table = call("checkHandover", "| What | State |\n| --- | --- |\n| the book | landed |\n\nOpen a new window to carry on.", ROOT, mine);
    check("[MKT.HOOKS.116] known-bad: a handover opening with a table is sent back",
      table.length === 1 && table[0].message.startsWith("This handover opens with a table"), JSON.stringify(table));
    const heading = call("checkHandover", "## Done\n\nThe workstream is closed.", ROOT, mine);
    check("[MKT.HOOKS.116] known-bad: a close opening with a heading is sent back",
      heading.length === 1 && heading[0].message.startsWith("This close opens with a heading"), JSON.stringify(heading));
    const count = call("checkHandover", "12 checks landed.\n\nThe workstream is closed.", ROOT, mine);
    check("[MKT.HOOKS.116] known-bad: a close opening with a count is sent back",
      count.length === 1 && count[0].message.startsWith("This close opens with a count"), JSON.stringify(count));
    const prose = call("checkHandover", "The checks now stop the agent where it was told before, and the cost of each is measured.\n\nThe workstream is closed.", ROOT, mine);
    check("[MKT.HOOKS.116] a close that opens with what was delivered passes", prose.length === 0, JSON.stringify(prose));
    // A handover block in an earlier message of the turn counts as given (RULE.DEVEX.WORKSPACE.393).
    const BLOCK = ["The work is done.", "", "```text", "continue:     workstream `001-a-subject`, arc `N001`, step 1",
      "model:        Opus 5.5, effort high", "read first:   `approach.html#N001`", "pins:         spn-x abc1234", "state:        row 1 landed", "live now:     no reload",
      "done when:    the suite passes", "do not touch: the templates folder", "open:         none", "```"].join("\n");
    const PASS_ON = "Pick this up in a new window.";
    const owed = call("checkHandover", PASS_ON, ROOT, mine);
    check("[MKT.HOOKS.316] known-bad: a pass-on with no block anywhere in the turn is sent back", owed.length >= 1, JSON.stringify(owed));
    const early = call("checkHandover", PASS_ON, ROOT, mine, false, [BLOCK]);
    check("[MKT.HOOKS.316] a block in an earlier message of the turn counts as given: no second one is asked for", early.length === 0, JSON.stringify(early));
    const twice = call("checkHandover", `${BLOCK}\n\n${PASS_ON}`, ROOT, mine, false, [BLOCK]);
    check("[MKT.HOOKS.316] known-bad: a second block is named as the extra one",
      twice.length === 1 && twice[0].message.includes("two handover blocks") && twice[0].message.includes("The second is the extra one"), JSON.stringify(twice));
    // A BLOCK THAT CHANGES IS GIVEN AGAIN WHOLE (the developer, 2026-11-11): the corrected block is the answer, and a
    // line or two sent to put in place of the block's own lines is refused.
    const CORRECTED = BLOCK.replace("model:        Opus 5.5, effort high", "model:        Opus 5.5, effort max");
    const fixed = call("checkHandover", `${CORRECTED}\n\n${PASS_ON}`, ROOT, mine, false, [BLOCK]);
    check("a corrected block, given again whole in the same turn, is not named as the extra one",
      !fixed.some((warning) => warning.message.includes("two handover blocks")), JSON.stringify(fixed));
    const FRAGMENT = "Use this line in place of the old one:\n\n```\ncontinue:     workstream `001-a-subject`, arc `N001`, step 2\n```\n\nThis window is done and can be retired.";
    const piece = call("checkHandover", FRAGMENT, ROOT, mine, true, []);
    check("known-bad: a line of a block sent to replace the given block's line is refused, and the whole block is asked for",
      piece.length === 1 && piece[0].message.includes("part of a handover block") && piece[0].message.includes("Send the whole block again"), JSON.stringify(piece));
    // A CHANGED HANDOVER IS GIVEN WHOLE, ALSO ONCE THE WORK HAS MOVED (the developer, 2026-11-14): `given` is false then,
    // and a line or two sent alone, fenced or said in prose, still leaves the developer merging two messages.
    const TWO_LINES = "The run moved on:\n\n```\nstate:        N012 RUNNING 7/15\nopen:         none\n```";
    const moved = call("checkHandover", TWO_LINES, ROOT, mine, false, []);
    check("[MKT.HOOKS.364] known-bad: two lines of a block in a fence, with no block above, are sent back for the whole block",
      moved.length === 1 && moved[0].message.includes("part of a handover block") && moved[0].message.includes("Send the whole block again"), JSON.stringify(moved));
    const SAID = "One change since the block above: replace the `open:` line with Q70, the Candidates columns.";
    const said = call("checkHandover", SAID, ROOT, mine, false, []);
    check("[MKT.HOOKS.364] known-bad: a line to swap in, said in prose, is sent back for the whole block",
      said.length === 1 && said[0].message.includes("change a line of a handover block") && said[0].message.includes("Send the whole block again"), JSON.stringify(said));
    const READS = "Small fix: the `state:` line now reads N012 RUNNING 7/15.";
    const reads = call("checkHandover", READS, ROOT, mine, false, []);
    check("[MKT.HOOKS.364] known-bad: a line said to read differently now is sent back for the whole block", reads.length === 1, JSON.stringify(reads));
    const WHOLE_WITH_NOTE = `${CORRECTED}\n\nI changed the \`model:\` line to effort max. ${PASS_ON}`;
    const whole = call("checkHandover", WHOLE_WITH_NOTE, ROOT, mine, false, []);
    check("[MKT.HOOKS.364] a whole block given again, with a word on the line that changed, is not sent back as a fragment",
      !whole.some((warning) => warning.message.includes("part of a handover block") || warning.message.includes("change a line of a handover block")), JSON.stringify(whole));
    const EXPLAINED = "The hook now catches a reply that says to replace the `open:` line in place of giving the block.";
    const explained = call("checkHandover", EXPLAINED, ROOT, mine, false, []);
    check("[MKT.HOOKS.364] a sentence about the check directs nobody, and is not sent back", explained.length === 0, JSON.stringify(explained));
    const ONE_LINE_CODE = "The config reads:\n\n```yaml\nmodel:        opus\n```";
    const code = call("checkHandover", ONE_LINE_CODE, ROOT, mine, false, []);
    check("a single labelled line in a fence, with no block above, is not read as a fragment", code.length === 0, JSON.stringify(code));
    const NO_WORKSTREAM = BLOCK.replace("continue:     workstream `001-a-subject`, arc `N001`, step 1", "continue:     arc `N001`, step 1");
    const unnamed = call("checkHandover", `${NO_WORKSTREAM}\n\n${PASS_ON}`, ROOT, mine);
    check("a finding on a block's line asks for the whole block again, never the line alone",
      unnamed.some((warning) => warning.message.includes("does not open with a workstream") && warning.message.includes("Send the whole block again")), JSON.stringify(unnamed));
    // turnOf reads the prompt and every earlier text message of the turn from the transcript.
    const transcript = join(ROOT, "turn.jsonl");
    const entry = (type, content) => JSON.stringify({ type, message: { content } });
    writeFileSync(transcript, [
      entry("user", "an older prompt"), entry("assistant", [{ type: "text", text: "an older reply" }]),
      entry("user", "how is 032-other going?"),
      entry("assistant", [{ type: "text", text: BLOCK }]), entry("assistant", [{ type: "tool_use", name: "Bash" }]),
      entry("assistant", [{ type: "text", text: PASS_ON }]),
    ].join("\n") + "\n");
    const turn = call("turnOf", transcript, PASS_ON);
    check("[MKT.HOOKS.316] the turn is the last prompt of the developer's with the text messages before the reply",
      turn.prompt === "how is 032-other going?" && Array.isArray(turn.earlier) && turn.earlier.length === 1 && turn.earlier[0] === BLOCK, JSON.stringify(turn));
  }
  {
    const settings = (allow) => `${JSON.stringify({ permissions: { allow, ask: [], deny: [] } }, null, 2)}\n`;
    const root = workspace("n006-wired", {
      [`.spndevex/${WORKSTREAMS}/open/001-a-subject/a-subject-approach.html`]: page({}),
      ".claude/settings.local.json": settings(["Bash(spnutils repo pr merge:*)"]),
    });
    one("[MKT.HOOKS.117] the turn's end runs how-it-runs on the reply: an ask the grant allows is sent back", root, "warns",
      { says: "[how-it-runs]", reply: "The checks are green.\n\nShall I merge the pull request now?" });
    one("[MKT.HOOKS.117] and a fenced block quoting such an ask is not read", root, "silent",
      { reply: "The checks are green.\n\n```text\nShall I merge the pull request now?\n```" });
    one("[MKT.HOOKS.119] the turn's end runs page-path on the reply: a page handed over by its bare name is sent back", root, "warns",
      { says: "[page-path]", reply: "The page is ready: approach.html." });
    one("[MKT.HOOKS.119] and its whole address passes", root, "silent",
      { reply: `The page is ready: file://${root}/approach.html.` });
  }
  {
    const { GO_SCHEMA_VERSION } = await import("../../../../src/scripts/lib/workstream-schema.ts");
    const { root, ws } = await dataWorkspace("n009-go-next");
    const part = (id, state, extra = {}) => ({ id, repo: "spn-x", work: "CODE", entries: ["N001/E1"], tests: [], minutes: null, measuredFrom: null,
      waitsOn: [], model: "opus", signature: "abc12345", state, ...extra });
    const planWith = (parts) => writeFileSync(join(arcOf(ws), "go.json"),
      `${JSON.stringify({ schemaVersion: GO_SCHEMA_VERSION, lead: "N001", scope: ["N001"], writtenAt: "2026-10-31T00:00:00Z", parts }, null, 2)}\n`);
    planWith([part("code-spn-x-1", "ready"), part("code-spn-x-2", "landed", { entries: ["N001/E2"] })]);
    const ready = call("goNextLines", root, everyone(root), []);
    check("[MKT.HOOKS.306] known-bad: a turn ending with a part ready and not started is told the next step",
      ready.length === 1 && ready[0].includes("a part ready and not started (code-spn-x-1)")
        && ready[0].includes("Next: launch the brief of code-spn-x-1"), JSON.stringify(ready));
    check("[MKT.HOOKS.306] with a card open the turn waits on the answer, and is told nothing",
      call("goNextLines", root, everyone(root), ["Q1"]).length === 0);
    planWith([part("code-spn-x-1", "running")]);
    check("[MKT.HOOKS.306] a part running with no report back is nobody's next step yet", call("goNextLines", root, everyone(root), []).length === 0);
    mkdirSync(join(ws, "notes", "N001", "orders"), { recursive: true });
    writeFileSync(join(ws, "notes", "N001", "orders", "code-spn-x-1.report.md"), "---\nrow: \"1\"\noutcome: landed\n---\n");
    const unfolded = call("goNextLines", root, everyone(root), []);
    check("[MKT.HOOKS.306] known-bad: a report waiting to be folded is told the command that folds it",
      unfolded.length === 1 && unfolded[0].includes("a report waiting to be folded (code-spn-x-1)")
        && unfolded[0].includes("`spn-devex workstream report write 031-probe notes/N001/orders/code-spn-x-1.report.md`"), JSON.stringify(unfolded));
    check("[MKT.HOOKS.306] a workstream that is not this window's is not read", call("goNextLines", root, new Set(), []).length === 0);
    check("[MKT.HOOKS.414] a go this window did not start is not its next step, though the workstream is its own", call("goNextLines", root, everyone(root), [], new Set()).length === 0);
    check("[MKT.HOOKS.414] a go this window started is its next step", call("goNextLines", root, everyone(root), [], new Set(["031-probe/N001"])).length === 1);
    check("[MKT.HOOKS.414] a go a handover gave the window is its next step", call("goNextLines", root, everyone(root), [], new Set(["031-probe/*"])).length === 1);
    // A PART THAT WAITS ON SOMETHING OUTSIDE THE WINDOW IS NEVER THE NEXT STEP: it is said once, as waiting, with what it waits on.
    planWith([part("code-spn-x-1", "waiting", { waitingOn: "the release of spn-y that ships spnutils x run" }), part("code-spn-x-2", "ready", { entries: ["N001/E2"] })]);
    const mixed = call("goNextLines", root, everyone(root), []);
    check("[MKT.HOOKS.321] known-bad: a part waiting on a release is said as waiting with its reason, and never named as next",
      mixed.length === 1 && mixed[0].includes("a part ready and not started (code-spn-x-2)")
        && mixed[0].includes("code-spn-x-1 is waiting on the release of spn-y that ships spnutils x run")
        && mixed[0].includes("Next: launch the brief of code-spn-x-2") && !mixed[0].includes("launch the brief of code-spn-x-1"), JSON.stringify(mixed));
    planWith([part("code-spn-x-1", "waiting", { waitingOn: "the release of spn-y that ships spnutils x run" })]);
    check("[MKT.HOOKS.321] a go with only a waiting part sends the turn nowhere", call("goNextLines", root, everyone(root), []).length === 0);
    // THE NEXT STEP RIDES ON REPLY-SHAPE (RULE.DEVEX.WORKSPACE.244): on a finding the reply earned, alone only where the reply names no next step, held while a row runs.
    planWith([part("code-spn-x-1", "ready")]);
    const lineOf = call("goNextLines", root, everyone(root), []);
    const missed = "## Needs you\n\n- Q3\n\n## Progress\n\nThe checks are green.";
    const ridden = call("checkReplyShape", missed, [], [], new Map(), false, 1, lineOf);
    check("[MKT.HOOKS.306] known-bad: the next-step line rides on the reply-shape finding the reply earned, and no finding of its own is added",
      ridden.length >= 1 && ridden.every((one) => one.check === "reply-shape") && ridden[0].message.includes("Next: launch the brief of code-spn-x-1") && !ridden.some((one) => one.check === "go-next"), JSON.stringify(ridden));
    const alone = call("checkReplyShape", "The checks are green.", [], [], new Map(), false, 1, lineOf);
    check("[MKT.HOOKS.306] a reply that ends with no next step named gets the next-step line alone, under reply-shape",
      alone.length === 1 && alone[0].check === "reply-shape" && alone[0].message.includes("Next: launch the brief of code-spn-x-1"), JSON.stringify(alone));
    const named = call("checkReplyShape", "The checks are green.\n\nNext: launch the brief of the first code part.", [], [], new Map(), false, 1, lineOf);
    check("[MKT.HOOKS.306] a reply that names its next step is told nothing", named.length === 0, JSON.stringify(named));
    check("[MKT.HOOKS.306] the hook's own turn end says it under reply-shape and never as go-next", !JSON.stringify(call("checkReplyShape", "done", [], [], new Map(), false, 1, [])).includes("go-next"));
    // A FINDING NAMES ONLY THE WINDOW'S OWN WORKSTREAMS.
    mkdirSync(join(root, ".spndevex", WORKSTREAMS, "open", "032-other"), { recursive: true });
    const aboutOther = [{ check: "state", message: "032-other has a row without its notes." }, { check: "handover", message: "Q1 belongs to 032-other, not to 031-probe." }, { check: "state", message: "031-probe has a row without its notes." }];
    check("[MKT.HOOKS.322] known-bad: a finding about another window's workstream is not said here, and the window's own and a finding about the reply are",
      JSON.stringify(call("ownOnly", aboutOther, root, new Set(["031-probe"])).map((w) => w.message.slice(0, 5))) === JSON.stringify(["Q1 be", "031-p"]), JSON.stringify(call("ownOnly", aboutOther, root, new Set(["031-probe"]))));
    // AN IDENTICAL FINDING IS SAID ONCE UNTIL ITS STATE CHANGES.
    const finding = [{ check: "page-stale", message: "the page is behind." }];
    const first = stopModule.sayOnce ? stopModule.sayOnce(finding, {}) : { said: [], told: {} };
    const again = stopModule.sayOnce ? stopModule.sayOnce(finding, first.told) : { said: finding, told: {} };
    const changedMsg = stopModule.sayOnce ? stopModule.sayOnce([{ check: "page-stale", message: "the page is two rows behind." }], first.told) : { said: [], told: {} };
    const gone = stopModule.sayOnce ? stopModule.sayOnce([], first.told) : { said: [], told: first.told };
    const back = stopModule.sayOnce ? stopModule.sayOnce(finding, gone.told) : { said: [], told: {} };
    check("[MKT.HOOKS.322] known-bad: an identical finding is said once, and again when its words change or after it went away",
      [first.said.length, again.said.length, changedMsg.said.length, back.said.length].join() === "1,0,1,1", [first.said.length, again.said.length, changedMsg.said.length, back.said.length].join());
    check("[MKT.HOOKS.322] a finding about the reply is said every time it is found",
      (stopModule.sayOnce ? stopModule.sayOnce([{ check: "handover", message: "x" }], { handover: "x" }) : { said: [] }).said.length === 1);
    // A CORPUS FINDING IS SAID ONCE BY THE WORDS ABOVE ITS MARKER LINE (RULE.DEVEX.WORKSPACE.471): what is below it changes from turn to turn.
    const { CORPUS_MARKER } = await import("../../../../src/scripts/checks/corpus.ts");
    const corpus = (list, tail) => [{ check: "corpus", message: `${list}\n${CORPUS_MARKER}\n${tail}` }];
    const c1 = stopModule.sayOnce(corpus("- a.md: stale", "... and 3 more"), {});
    const c2 = stopModule.sayOnce(corpus("- a.md: stale", "... and 4 more\n2 findings are in files changed and not committed."), c1.told);
    const c3 = stopModule.sayOnce(corpus("- a.md: stale\n- b.md: stale", "... and 4 more"), c2.told);
    check("[MKT.HOOKS.322] known-bad: a corpus finding whose tail changed is not said again, and one whose list gained a finding is",
      [c1.said.length, c2.said.length, c3.said.length].join() === "1,0,1", [c1.said.length, c2.said.length, c3.said.length].join());
    // The send-backs are written as they are said (MKT.HOOKS.341), tested below; the transcript count went with its functions.
  }
}

console.log("\n=== stop — a card is held with its workstream, so one number in two workstreams is two cards (036 N016)");
// A WINDOW BOUND TO 032 AND 037, each holding a Q2 and a Q3. The cases below are the mistake the change exists for:
// a number settled in one workstream hid the same number open in the other.
{
  const stopModule = await import("../../../../src/scripts/events/stop.ts");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 500)}`}`); };
  const cardHtml = (num, open) => CARD.replace('id="q1"', `id="q${num}"`).replace("Q1 &middot;", `Q${num} &middot;`)
    .replace("<b>Decision:</b> &mdash;", open ? "<b>Decision:</b> &mdash;" : "<b>Decision:</b> A, 2026-09-29.");
  // `state` for each workstream: whether its Q2 and Q3 are open; `raised` names who raised a card still open.
  const two = (name, { a2 = false, a3 = false, b2 = true, b3 = true, raised = {} } = {}) => {
    const side = (folder, flags, who) => ({
      [`.spndevex/${WORKSTREAMS}/open/${folder}/approach.html`]: page({ cards: cardHtml(2, flags[0]) + "\n" + cardHtml(3, flags[1]) }),
      [`.spndevex/${WORKSTREAMS}/open/${folder}/questions.jsonl`]: [[2, flags[0]], [3, flags[1]]]
        .map(([num, open]) => JSON.stringify({ id: `q${num}`, state: open ? "open" : "answered", title: `Where it lands ${num}`, ...(open && who ? { raisedBy: who } : {}) })).join("\n") + "\n",
    });
    return workspace(name, { ...side("032-hiring-demo", [a2, a3], raised.a), ...side("037-other-demo", [b2, b3], raised.b) });
  };
  const mineOf = (root) => everyone(root);
  const SHAPE = (body) => `## Needs you\n\n${body}\n\n## Progress\n\nThe checks are green.`;
  const hook = (root, session, reply) => { bindOpen(root, session); return run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: reply }, root); };

  {
    const root = two("n016-362", { a2: true, b3: false, raised: { a: "window-other", b: "window-me" } });
    const out = hook(root, "window-me", "done");
    check("[MKT.HOOKS.362] another window's card never hides this window's card of the same number in another workstream",
      /\[needs-you\]/.test(out) && /037/.test(out), out);
    const only = two("n016-362-only", { a2: true, b2: false, b3: false, raised: { a: "window-other" } });
    check("[MKT.HOOKS.362] and a card raised by the other window alone is still not asked of this one",
      !/\[needs-you\]/.test(hook(only, "window-me", "done")));
  }
  {
    const root = two("n016-363", { a2: true, b2: true, a3: false, b3: false });
    const mine = mineOf(root);
    const handover = (open) => ["Pick this up in a new window.", "", "```text", "continue:     workstream `037-other-demo`, arc `N001`, row 2", "model:        unchanged", "read first:   `approach.html#N001-what`", "pins:         spn-x abc1234", "state:        N001 RUNNING 1/3", "live now:     nothing running", "done when:    row 3 lands", "do not touch: the templates folder", `open:         ${open}`, "```"].join("\n");
    const unnamed = (found) => found.filter((one) => one.check === "handover" && one.message.includes("does not name"));
    const bareLine = unnamed(stopModule.checkHandover(handover("Q2 — where it lands"), root, mine));
    check("[MKT.HOOKS.363] with two workstreams bound, a handover whose open line names a bare Q2 is told to name 032 Q2 and 037 Q2",
      bareLine.length === 1 && bareLine[0].message.includes("032 Q2") && bareLine[0].message.includes("037 Q2"), JSON.stringify(bareLine));
    const named = unnamed(stopModule.checkHandover(handover("032 Q2 — where it lands · 037 Q2 — where it lands"), root, mine));
    check("[MKT.HOOKS.363] naming both with their workstreams passes", named.length === 0, JSON.stringify(named));
    const bareNeeds = hook(root, "window-363a", SHAPE("Q2 · where it lands — it is on the approach page."));
    check("[MKT.HOOKS.363] a Needs you naming a bare Q2 is told to name 032 Q2 and 037 Q2",
      /\[needs-you\]/.test(bareNeeds) && bareNeeds.includes("032 Q2") && bareNeeds.includes("037 Q2"), bareNeeds);
    const namedNeeds = hook(root, "window-363b", SHAPE("032 Q2 · where it lands — it is on the approach page.\n037 Q2 · where it lands — it is on the approach page."));
    check("[MKT.HOOKS.363] a Needs you naming both with their workstreams passes", !/\[needs-you\]/.test(namedNeeds), namedNeeds);
  }
  {
    // THE TURN-END NOTE STORES KEYS: one that holds bare numbers is read as no last Stop for cards.
    const root = two("n016-note", { a2: true, raised: { a: "window-n", b: "window-n" } });
    bindOpen(root, "window-n");
    const dir = join(root, ".spndevex", ".debug", "sessions", "window-n");
    mkdirSync(dir, { recursive: true });
    run("node", [HOOK], { cwd: root, session_id: "window-n", last_assistant_message: "done" }, root);
    const note = JSON.parse(readFileSync(join(dir, "stop.json"), "utf8"));
    check("[MKT.HOOKS.363] the turn-end note stores a card as its workstream and its number",
      note.cards.length > 0 && note.cards.every((card) => /^\d{3}-[^/]+\/Q\d+$/.test(card)), JSON.stringify(note.cards));
    writeFileSync(join(dir, "stop.json"), JSON.stringify({ ...note, cards: ["Q9"] }));
    const after = run("node", [HOOK], { cwd: root, session_id: "window-n", last_assistant_message: "done" }, root);
    check("[MKT.HOOKS.363] a note holding bare numbers reads as no last Stop for cards: no card is called raised",
      !/raised in this reply/.test(after), after);
  }
}

console.log("\n=== stop — send-backs are written as they are said, the welcome is held where it was sent, a run outside the workspace reads it (036 N015)");
{
  const { writeSwitch, telemetryFolder } = await import("../../../../../plugin-support-lib/src/lib/debug-store.ts");
  const { noteWelcome } = await import("../../../../src/scripts/lib/window.ts");
  const { welcome } = await import("../../../../src/scripts/events/orientation.ts");
  const payloadLib = await import("../../../../src/scripts/lib/payload.ts");
  const stopModule = await import("../../../../src/scripts/events/stop.ts");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 500)}`}`); };
  // A send-back is a CHECK row with verdict DENY in hooks.jsonl (MKT.SCRIPTS.328); no log of its own holds it.
  const sendbacks = (root) => { try { return readFileSync(join(telemetryFolder(root), "hooks.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line)).filter((row) => row.mtype === "CHECK" && row.verdict === "DENY"); } catch { return []; } };
  const arcFile = (ws) => join(ws, "arcs", "N001", "state.json");
  const editRows = (ws, change) => { const data = JSON.parse(readFileSync(arcFile(ws), "utf8")); change(data); writeFileSync(arcFile(ws), `${JSON.stringify(data, null, 2)}\n`); };
  const PROMISE = "The page is written and its checks are green.\n\nNext I'll build it.";

  check("[MKT.HOOKS.341] the nineteen checks about the reply are one set in lib/payload.ts",
    payloadLib.REPLY_CHECKS instanceof Set && payloadLib.REPLY_CHECKS.size === 19
      && ["needs-you", "reply-shape", "handover", "how-it-runs", "partner-words", "page-path", "unfilled-page", "close-message", "card-case", "in-flight", "proposal-record", "reply-blocks", "welcome", "window", "hold", "ready-open-steps", "ready-dropped-steps", "open-decisions", "surface-review"].every((name) => payloadLib.REPLY_CHECKS.has(name)),
    JSON.stringify([...(payloadLib.REPLY_CHECKS ?? [])]));

  // The suite runs with SPN_TELEMETRY=off (tests/run.mjs); these cases read the rows a hook writes, so they take it out
  // for the hooks they spawn and put it back after.
  const telemetryWas = process.env.SPN_TELEMETRY;
  delete process.env.SPN_TELEMETRY;
  {
    const { root, ws } = await dataWorkspace("n015-sendback");
    editRows(ws, (data) => { data.rows[0].state = "landed"; });
    writeSwitch(root, "telemetry", true);
    bindOpen(root, "sb-1");
    const payload = { cwd: root, session_id: "sb-1", last_assistant_message: PROMISE };
    const first = run("node", [HOOK], payload, root);
    const lines = sendbacks(root).filter((line) => line.check === "runnable");
    check("[MKT.HOOKS.341] a said finding writes one CHECK row, verdict DENY, with its check",
      first.includes("[runnable]") && lines.length === 1 && lines[0].check === "runnable"
        && lines[0].event === "STOP" && lines[0].session === "sb-1" && lines[0].v === 1 && !("finding" in lines[0]), `${first.slice(0, 200)} · ${JSON.stringify(lines)}`);
    check("[MKT.HOOKS.341] and the workstream the window is bound to", lines[0]?.workstream === String(Number(basename(ws).slice(0, 3))), JSON.stringify(lines[0] ?? null));
    run("node", [HOOK], payload, root);
    check("[MKT.HOOKS.341] a finding already said writes none", sendbacks(root).filter((line) => line.check === "runnable").length === 1, JSON.stringify(sendbacks(root)));
    check("[MKT.HOOKS.341] the transcript count is gone: sendBackStats and recordSendBacks are not exported",
      stopModule.sendBackStats === undefined && stopModule.recordSendBacks === undefined);
  }
  {
    // HELD: a row of the window's arcs is running, so a finding not about the reply is held and writes nothing.
    const { root, ws } = await dataWorkspace("n015-held");
    editRows(ws, (data) => { data.rows[0].state = "landed"; data.rows.push({ ...data.rows[1], id: "3", title: "run it", state: "running", waitsOn: [] }); });
    writeSwitch(root, "telemetry", true);
    bindOpen(root, "sb-held");
    const out = run("node", [HOOK], { cwd: root, session_id: "sb-held", last_assistant_message: PROMISE }, root);
    check("[MKT.HOOKS.341] a held finding writes none", !out.includes("[runnable]") && sendbacks(root).every((line) => line.check !== "runnable"), `${out.slice(0, 200)} · ${JSON.stringify(sendbacks(root))}`);
  }
  {
    // A PARTNER'S WINDOW, with no book and no plugin source beside it, is held to the surface review too, also while its work runs.
    const { root, ws } = await dataWorkspace("n031-partner-surface");
    editRows(ws, (data) => { data.rows[0].state = "landed"; data.rows.push({ ...data.rows[1], id: "3", title: "run it", state: "running", waitsOn: [] }); });
    bindOpen(root, "sb-surface");
    const { noteCommit } = await import("../../../../src/scripts/lib/window.ts");
    noteCommit(root, "sb-surface", "git commit -m page -- apps/web-www-ts/src/modules/home/entry/ui/pages/Home.tsx", "abcdef1", root);
    const out = run("node", [HOOK], { cwd: root, session_id: "sb-surface", last_assistant_message: "The pricing page is ready." }, root);
    check("[MKT.HOOKS.653] [RULE.SUPPORT.SURFACE.720] a partner's window that calls a page ready with no passing review run is sent back", out.includes("surface-review") && out.includes("spnutils apps surface review"), out.slice(0, 600));
  }
  if (telemetryWas === undefined) delete process.env.SPN_TELEMETRY; else process.env.SPN_TELEMETRY = telemetryWas;

  // THE WELCOME IS HELD TO THE WHOLE ONLY WHERE THE SESSION START SENT IT (s47).
  const cut = welcome("Dhruv", true).join("\n").replace("the people who sell and support it.", "");
  check("[MKT.HOOKS.342] checkWelcome judges a cut welcome where the note says whole", stopModule.checkWelcome(cut, "whole").length === 1);
  check("[MKT.HOOKS.342] and is silent where the note says short", stopModule.checkWelcome(cut, "short").length === 0);
  check("[MKT.HOOKS.342] and where the note holds no welcome", stopModule.checkWelcome(cut, undefined).length === 0);
  {
    const entry = (type, content) => JSON.stringify({ type, message: { role: type, content } });
    const root = build("n015-welcome-sent");
    const transcript = join(root, "first.jsonl");
    writeFileSync(transcript, [entry("user", "how is it going?"), entry("assistant", [{ type: "text", text: "7 repos · 1 workstream open\n\nGoing well." }])].join("\n") + "\n");
    const speaks = (session, form) => {
      bindOpen(root, session);
      if (form) noteWelcome(root, session, form);
      return run("node", [HOOK], { cwd: root, session_id: session, transcript_path: transcript, last_assistant_message: "7 repos · 1 workstream open\n\nGoing well." }, root).includes("[welcome]");
    };
    check("[MKT.HOOKS.342] a first reply that opens with the status line is not sent back where the note says short", !speaks("wl-short", "short"));
    check("[MKT.HOOKS.342] nor where the window holds no welcome", !speaks("wl-none", null));
    check("[MKT.HOOKS.342] the same reply is sent back where the note says whole", speaks("wl-whole", "whole"));
  }

  // A CLOSE IS A MILESTONE: the reply that follows a close's success text is its closing message (RULE.DEVEX.WORKSPACE.206).
  // Six moments, six shapes (S136): each is typed in stop.ts as one row of CLOSING_SHAPES.
  {
    const entry = (type, content) => JSON.stringify({ type, message: { role: type, content } });
    const SUCCESS = "ok · 031-probe closed · approach page stamped DONE · moved from open/ into closed/";
    const ARC_LANDED = "ok · 031-probe/arcs/N011 9/9 · 031-probe/arcs/N011 reads LANDED";
    const ROW_LANDED = "ok · lead part p landed · 031-probe/arcs/N011 R3 landed";
    const NB = "&nbsp;";
    const warm = "The probe is answered and it works.";
    const closing = `# 🚀 031-probe (The probe) is closed\n\n${NB}\n\n${warm}\n\n${NB}\n\n### 📦 What we delivered\n\n- the probe\n\n${NB}\n\n### 🧠 What we learned\n\n- it works\n\n${NB}\n\nThank you 👍\n\nThis window can be retired.`;
    const rowShape = `### ✅ The probe is in\n\n${NB}\n\n${warm}\n\n${NB}\n\n#### 📦 What landed\n\n- the probe\n\n${NB}\n\n#### 🔭 What's next\n\n- the page`;
    const releaseShape = rowShape.replace("✅ The probe is in", "🚢 Version 1.2.0 shipped");
    const arcShape = `## 🏁 N011 (Agent improvements) has landed\n\n${NB}\n\n${warm}\n\n${NB}\n\n### 📦 What we delivered\n\n- the probe\n\n${NB}\n\n### 🧠 What we learned\n\n- it works\n\n${NB}\n\n### 🔭 What's next\n\n- the page`;
    const BLOCK = "```text\ncontinue:     workstream `031-probe`, arc `N011`, row 2\nmodel:        Opus 5.5, effort high\nread first:   `approach.html#N011`\npins:         spn-x abc1234\nstate:        row 1 landed\nlive now:     no reload\ndone when:    the suite passes\ndo not touch: the templates\nopen:         none\n```";
    const handoverShape = `## ✈️ Handing over N011 (Agent improvements)\n\n${NB}\n\n### 📦 What we delivered\n\n- the probe\n\n${NB}\n\n### 🧠 What we learned\n\n- it works\n\n${NB}\n\n${BLOCK}\n\n${NB}\n\nThe next window picks up at the page. Thank you 👍 Please retire this window.`;
    const windowShape = `## 🛬 This window's handover is done\n\n${NB}\n\n${warm}\n\n${NB}\n\n### 📦 What we delivered\n\n- the probe\n\n${NB}\n\n### 🧠 What we learned\n\n- it works\n\n${NB}\n\nThank you 👍\n\nThis window can be retired.`;
    const closed = (name, results) => {
      const file = join(BASE, `${name}.jsonl`);
      writeFileSync(file, [entry("user", "close it"), entry("assistant", [{ type: "tool_use", id: "t1", name: "Bash", input: { command: "spn-devex workstream close 031-probe" } }]),
        entry("user", results.map((text) => ({ type: "tool_result", tool_use_id: "t1", content: text })))].join("\n") + "\n");
      return file;
    };
    const file = closed("close-turn", [SUCCESS]);
    check("[MKT.HOOKS.406] the turn's tool results are read from the transcript, after the last prompt", stopModule.toolResultsOf(file).join() === SUCCESS, JSON.stringify(stopModule.toolResultsOf(file)));
    const bare = stopModule.checkCloseMessage("Closed 031.", stopModule.toolResultsOf(file));
    check("[MKT.HOOKS.406] a reply after a close that is not the closing message is sent back, naming the moment, its shape and the rule",
      bare.length === 1 && bare[0].check === "close-message" && ["workstream", "# 🚀", "What we delivered", "What we learned", "Thank you 👍", "retired", "RULE.DEVEX.WORKSPACE.206"].every((word) => bare[0].message.includes(word)), JSON.stringify(bare));
    const part = stopModule.checkCloseMessage(closing.replace("Thank you 👍\n\n", ""), [SUCCESS]);
    check("[MKT.HOOKS.406] a reply missing one piece is sent back naming that piece", part.length === 1 && part[0].message.includes("Thank you 👍"), JSON.stringify(part));
    check("[MKT.HOOKS.407] the whole closing message passes, and the `was` wordings and a wrong title size no longer do",
      stopModule.checkCloseMessage(closing, [SUCCESS]).length === 0
        && stopModule.checkCloseMessage(closing.replace("we delivered", "was delivered").replace("we learned", "was learned"), [SUCCESS]).length === 1
        && stopModule.checkCloseMessage(closing.replace("# 🚀", "## 🚀"), [SUCCESS]).length === 1);
    check("[MKT.HOOKS.407] a turn whose tool results hold no close success is never asked for the message", stopModule.checkCloseMessage("Done.", ["all 12 passed"]).length === 0 && stopModule.checkCloseMessage("Done.", []).length === 0);
    check("[MKT.HOOKS.406] the check is about the reply: it is said while a row runs", payloadLib.REPLY_CHECKS.has("close-message"));
    const root = build("close-message-hook");
    bindOpen(root, "cm-1");
    const out = run("node", [HOOK], { cwd: root, session_id: "cm-1", transcript_path: file, last_assistant_message: "Closed 031." }, root);
    const ok = run("node", [HOOK], { cwd: root, session_id: "cm-2", transcript_path: file, last_assistant_message: closing }, root);
    check("[MKT.HOOKS.406] the hook sends the bare reply back and lets the closing message through", out.includes("[close-message]") && !ok.includes("[close-message]"), `${out.slice(0, 300)} | ${ok.slice(0, 300)}`);

    // THE SIX SHAPES: one row each, each passing, each with a known-bad variant.
    const shapes = stopModule.CLOSING_SHAPES;
    check("[MKT.HOOKS.472] CLOSING_SHAPES has six rows, one per moment, each the shape the construct's table gives (RULE.DEVEX.AGENT.170)", Array.isArray(shapes) && shapes.length === 6 && new Set(shapes.map((one) => one.moment)).size === 6, JSON.stringify(shapes?.map?.((one) => one.moment)));
    const sayRow = [ROW_LANDED], sayArc = [ARC_LANDED], none = [];
    const say = (reply, results) => stopModule.checkCloseMessage(reply, results);
    const table = [["row", rowShape, sayRow], ["release", releaseShape, sayRow], ["arc", arcShape, sayArc], ["window", windowShape, sayRow], ["workstream", closing, [SUCCESS]]];
    for (const [name, sample, results] of table)
      check(`[MKT.HOOKS.473] the ${name} shape passes`, say(sample, results).length === 0, JSON.stringify(say(sample, results)));
    const handoverPass = stopModule.checkHandover(handoverShape, build("n011-handover-shape"), new Set(), true);
    check("[MKT.HOOKS.473] the handover shape passes", handoverPass.length === 0, JSON.stringify(handoverPass));
    const bad = (label, name, sample, results, change) => {
      const found = say(change(sample), results);
      check(`[MKT.HOOKS.474] known-bad: ${label}`, found.length === 1 && found[0].check === "close-message" && found[0].message.includes(name), JSON.stringify(found));
    };
    bad("a table row in the row shape", "row", rowShape, sayRow, (t) => t.replace("- the probe", "| the probe | landed |"));
    bad("a commit hash in the release shape", "release", releaseShape, sayRow, (t) => t.replace("- the probe", "- the probe in 4f3a9c1"));
    bad("a bare N011 in the arc shape", "arc", arcShape, sayArc, (t) => t.replace("- the probe", "- N011 is whole"));
    bad("a `row 8` in the row shape", "row", rowShape, sayRow, (t) => t.replace("- the probe", "- row 8 is whole"));
    bad("the wrong title size in the arc shape", "arc", arcShape, sayArc, (t) => t.replace("## 🏁", "### 🏁"));
    bad("`Thank you 👍` in the row shape", "row", rowShape, sayRow, (t) => `${t}\n\nThank you 👍`);
    bad("`retired` in the release shape", "release", releaseShape, sayRow, (t) => `${t}\n\nThis window can be retired.`);
    bad("`Thank you 👍` in the arc shape", "arc", arcShape, sayArc, (t) => `${t}\n\nThank you 👍`);
    bad("`retired` in the arc shape", "arc", arcShape, sayArc, (t) => `${t}\n\nThis window can be retired.`);
    bad("no `&nbsp;` before a section of the window shape", "window", windowShape, sayRow, (t) => t.replace(`${NB}\n\n### 🧠`, "### 🧠"));
    bad("a bare Q3 in the workstream shape", "workstream", closing, [SUCCESS], (t) => t.replace("- it works", "- Q3 settled it"));
    const badHandover = (label, change) => {
      const found = stopModule.checkHandover(change(handoverShape), build("n011-handover-bad"), new Set(), true);
      check(`[MKT.HOOKS.474] known-bad: ${label}`, found.length === 1 && found[0].check === "handover" && found[0].message.includes("✈️"), JSON.stringify(found));
    };
    badHandover("a handover with no `&nbsp;` lines", (t) => t.replaceAll(`${NB}\n\n`, ""));
    badHandover("a handover with no closing paragraph", (t) => t.slice(0, t.lastIndexOf("The next window")));
    badHandover("a handover with no What we delivered or What we learned before the block", (t) => t.replace(/### 📦[\s\S]*?(?=```text)/u, ""));
    badHandover("a handover whose closing says no `Thank you 👍`", (t) => t.replace("Thank you 👍", "Thanks"));
    const prosed = stopModule.checkHandover(`Everything from tonight is saved.\n\nPaste this as the first message of a new chat:\n\n${BLOCK}`, build("n011-handover-prose"), new Set(), true);
    check("[MKT.HOOKS.474] known-bad: a handover that opens with plain sentences is held to the ✈️ shape too (12-21)",
      prosed.length === 1 && prosed[0].check === "handover" && prosed[0].message.includes("✈️") && prosed[0].message.includes("What we delivered"), JSON.stringify(prosed));

    // WHICH SHAPE IS OWED is read from the command's result, never from a Read.
    check("[MKT.HOOKS.475] `<arc> reads LANDED` in the results owes the arc shape, and `<arc> <row> landed` the row shape",
      say("Landed.", sayArc)[0]?.message.includes("arc") && say("Landed.", sayRow)[0]?.message.includes("row"), JSON.stringify([say("Landed.", sayArc), say("Landed.", sayRow)]));
    check("[MKT.HOOKS.475] the highest moment wins: a close beats an arc, an arc beats a row",
      say("Landed.", [ROW_LANDED, ARC_LANDED])[0]?.message.includes("the arc's") && say("Landed.", [ARC_LANDED, SUCCESS])[0]?.message.includes("the workstream's"), JSON.stringify(say("Landed.", [ROW_LANDED, ARC_LANDED])));
    const readFile = join(BASE, "read-turn.jsonl");
    writeFileSync(readFile, [entry("user", "what does close print?"), entry("assistant", [{ type: "tool_use", id: "r1", name: "Read", input: { file_path: "x" } }]),
      entry("user", [{ type: "tool_result", tool_use_id: "r1", content: `${SUCCESS}\n${ARC_LANDED}\n${ROW_LANDED}` }])].join("\n") + "\n");
    check("[MKT.HOOKS.475] the same text in a Read's result owes nothing", say("It prints that line.", stopModule.toolResultsOf(readFile)).length === 0, JSON.stringify(stopModule.toolResultsOf(readFile)));
    check("[MKT.HOOKS.476] a shape inside a fence, shown as a sample, is not read as the moment",
      say(`Here is the shape:\n\n\`\`\`text\n${rowShape}\n\`\`\``, none).length === 0 && say(`Here is the shape:\n\n\`\`\`text\n${releaseShape}\n\`\`\``, none).length === 0);
    check("[MKT.HOOKS.476] a reply that opens with a moment's heading is held to that shape when the results settled a moment",
      say(releaseShape.replace("#### 📦 What landed", "#### 📦 Done"), sayRow).length === 1 && say(arcShape, [SUCCESS]).length === 0);
    check("[MKT.HOOKS.478] a reply that opens with a moment's heading and has no moment-making result owes nothing",
      say(rowShape.replace("#### 📦 What landed", "#### 📦 Done"), none).length === 0 && say(`### ✅ Status\n\nIt is fine.`, none).length === 0
        && say(`### ✅ Status\n\nIt is fine.`, sayRow).length === 1);
    // WHAT'S NEXT IS OPTIONAL (Q17): a row, release or arc message passes without it, and keeps its place when it is there.
    const noNext = (t) => t.replace(/\n\n&nbsp;\n\n#{3,4} 🔭 What's next\n\n- the page/, "");
    check("[MKT.HOOKS.480] a row and a release closing message without `What's next` pass",
      noNext(rowShape) !== rowShape && say(noNext(rowShape), sayRow).length === 0 && say(noNext(releaseShape), sayRow).length === 0, JSON.stringify([say(noNext(rowShape), sayRow), say(noNext(releaseShape), sayRow)]));
    check("[MKT.HOOKS.480] an arc closing message without `What's next` passes, and with it still passes",
      noNext(arcShape) !== arcShape && say(noNext(arcShape), sayArc).length === 0 && say(arcShape, sayArc).length === 0);
    check("[MKT.HOOKS.480] a `What's next` that is present keeps its place and its `&nbsp;` line, and the other sections stay required",
      say(arcShape.replace(`${NB}\n\n### 🔭 What's next`, "### 🔭 What's next"), sayArc).length === 1
        && say(rowShape.replace("#### 📦 What landed", "#### 📦 Done"), sayRow).length === 1
        && !say(noNext(rowShape).replace("#### 📦 What landed", "#### 📦 Done"), sayRow)[0]?.message.split(" Write it as")[0].includes("What's next"));
    // THE MOMENT COMES FROM THE COMMAND THAT MAKES IT: a log read by any other command shows the line and settles nothing.
    const LOG_LINE = "N003 08:42 landed part docs-spn-claude-marketplace-s4b-1";
    const turnOfCommand = (name, command, text) => {
      const file = join(BASE, `${name}.jsonl`);
      writeFileSync(file, [entry("user", "go"), entry("assistant", [{ type: "tool_use", id: "c1", name: "Bash", input: { command } }]),
        entry("user", [{ type: "tool_result", tool_use_id: "c1", content: text }])].join("\n") + "\n");
      return file;
    };
    const logRead = turnOfCommand("log-read-turn", "cd arcs/N003 && cat log.jsonl | tail -20 | python3 -c 'import sys'", LOG_LINE);
    check("[MKT.HOOKS.478] a turn whose only result is a log read holding `N003 08:42 landed part ...` owes nothing",
      say("The log shows the timing.", stopModule.toolResultsOf(logRead)).length === 0 && stopModule.toolResultsOf(logRead).length === 0, JSON.stringify(stopModule.toolResultsOf(logRead)));
    check("[MKT.HOOKS.478] a `go show` listing and a grep that names a row command settle nothing",
      stopModule.toolResultsOf(turnOfCommand("go-show-turn", "spn-devex workstream go show 031-probe/N011", ROW_LANDED)).length === 0
        && stopModule.toolResultsOf(turnOfCommand("grep-turn", "grep -r 'spn-devex workstream row' docs", ROW_LANDED)).length === 0);
    check("[MKT.HOOKS.478] the result of a row command, a report write and a go part still settles the moment",
      ["spn-devex workstream row state set 031-probe/N011 3 landed", "cd /x && spn-devex workstream report write 031-probe notes/N011/orders/a.report.md", "spn-devex workstream go start 031-probe/N011 p1"]
        .every((command, i) => stopModule.toolResultsOf(turnOfCommand(`maker-${i}`, command, ROW_LANDED)).length === 1));
    const queued = { type: "attachment", attachment: { type: "queued_command", prompt: [{ type: "text", text: "and one more thing" }], origin: { kind: "human" } } };
    const midTurn = join(BASE, "mid-turn.jsonl");
    writeFileSync(midTurn, [entry("user", "go"), entry("assistant", [{ type: "tool_use", id: "m1", name: "Bash", input: { command: "spn-devex workstream row state set 031-probe/N011 3 landed" } }]),
      entry("user", [{ type: "tool_result", tool_use_id: "m1", content: ROW_LANDED }]), JSON.stringify(queued)].join("\n") + "\n");
    check("[MKT.HOOKS.479] a message of the developer's surfaced inside the running turn starts the turn: results before it owe nothing after it",
      stopModule.toolResultsOf(midTurn).length === 0, JSON.stringify(stopModule.toolResultsOf(midTurn)));
    // THE OPENING: the moment's heading passes `handover`'s opening check, a status heading and a table do not.
    const ROOT = build("n011-opening");
    const opened = stopModule.checkHandover(`${handoverShape}\n`, ROOT, new Set(), true);
    check("[MKT.HOOKS.116] a reply that opens `## ✈️ Handing over` draws no `handover` opening finding",
      !opened.some((one) => /opens with/.test(one.message)), JSON.stringify(opened));
    check("[MKT.HOOKS.116] a `# Status` heading and a table still draw it",
      stopModule.checkHandover("# Status\n\nOpen a new window to carry on.", ROOT, new Set())[0]?.message.includes("opens with a heading")
        && stopModule.checkHandover("| a | b |\n| - | - |\n\nOpen a new window to carry on.", ROOT, new Set())[0]?.message.includes("opens with a table"));
    check("[MKT.HOOKS.477] HANDOVER_COLUMN is exported", stopModule.HANDOVER_COLUMN === 14, String(stopModule.HANDOVER_COLUMN));
  }

  // A RUN IN FLIGHT NEVER ENDS THE TURN (RULE.DEVEX.WORKSPACE.499).
  {
    const waits = [
      "The narrowed full run is going in the background. When it finishes I'll fold the report and release.",
      "Started the journeys. Once the suite ends I read its failures.",
      "Contract is running; I'm waiting for its completion notice.",
    ];
    const going = ["bcfbnqr4d"];
    const sent = waits.map((text) => stopModule.checkInFlight(text, going));
    check("[MKT.HOOKS.490] a reply whose last paragraph waits on a run in flight is sent back with the work a run does not lock and the rule",
      sent.every((found) => found.length === 1 && found[0].check === "in-flight" && found[0].message.includes("RULE.DEVEX.WORKSPACE.499")
        && found[0].message.includes("docs") && found[0].message.includes("another repository") && found[0].message.includes("Nothing unlocked is left:")), JSON.stringify(sent));
    check("[MKT.HOOKS.490] the check is about the reply: it is said while a row runs", payloadLib.REPLY_CHECKS.has("in-flight"));
    const quiet = (text) => stopModule.checkInFlight(text, going).length === 0;
    check("[MKT.HOOKS.491] a reply that waits on a run and says nothing unlocked is left passes",
      quiet("The release waits on the full run.\n\nNothing unlocked is left: docs, notes and the other repositories are landed. When it finishes I fold the report."));
    check("[MKT.HOOKS.491] a reply that waits on the developer, names no run, or waits on a run only in an earlier paragraph passes",
      quiet("When you give the go, the run starts.") && quiet("The run passed, 352 of 352. I fold the report now.")
        && quiet("When the run finishes it writes its file.\n\nThe report is folded and the part landed."));
    check("[MKT.HOOKS.491] a fenced block that quotes a wait is left alone", quiet("Done.\n\n```\nwhen it finishes\n```"));
    check("[MKT.HOOKS.491] with no run in flight, the same words are a plan and pass", stopModule.checkInFlight(waits[0], []).length === 0);
    const transcript = [
      '{"content":"Command running in background with ID: aaa111. Output is being written to"}',
      '{"content":"Command did not complete within its 120s timeout and was moved to the background (ID: bbb222). Output"}',
      '{"content":"Command running in background with ID: ccc333."}',
      '{"content":"<task-id>aaa111</task-id>\\n<tool-use-id>t</tool-use-id>\\n<status>completed</status>"}',
      '{"content":"Successfully stopped task: bbb222 (sleep)"}',
      '{"content":"<task-id>ccc333</task-id>\\n<status>running</status>"}',
    ].join("\n");
    check("[MKT.HOOKS.490] a run is in flight while its background shell has no completion notice and no stop",
      JSON.stringify(stopModule.backgroundRunsOpen(transcript)) === JSON.stringify(["ccc333"]), JSON.stringify(stopModule.backgroundRunsOpen(transcript)));
    const helpers = [
      '{"content":"Async agent launched successfully. (This tool result is internal metadata)\\nagentId: ddd444 (internal ID)"}',
      '{"content":"Async agent launched successfully.\\nagentId: eee555 (internal ID)"}',
      '{"content":"<task-notification>\\n<task-id>ddd444</task-id>\\n<status>completed</status>\\n<summary>Agent is waiting on its own background work</summary>\\n<result>This agent has not reported yet</result>\\n</task-notification>"}',
      '{"content":"<task-notification>\\n<task-id>eee555</task-id>\\n<status>completed</status>\\n<result>Report written.</result>\\n</task-notification>"}',
    ].join("\n");
    check("[MKT.HOOKS.533] a helper launched in the background is a run in flight until a notice ends it, and a notice that it still waits on its own work does not",
      JSON.stringify(stopModule.backgroundRunsOpen(helpers)) === JSON.stringify(["ddd444"]), JSON.stringify(stopModule.backgroundRunsOpen(helpers)));
    check("[MKT.HOOKS.533] a reply that ends on a helper's run is sent back while the helper is out",
      stopModule.checkInFlight("Merged.\n\nThe helper reports when the run ends and the failures are read.", stopModule.backgroundRunsOpen(helpers)).length === 1);
  }

  // A CARD IS NAMED WITH A CAPITAL (RULE.DEVEX.WORKSPACE.486).
  {
    const flagged = stopModule.checkCardCase("I answered q28 and raised s3, then q28 again.");
    check("[MKT.HOOKS.408] a reply that names a card with a lowercase letter is sent back, naming each once with its capital form and the rule",
      flagged.length === 1 && flagged[0].check === "card-case" && flagged[0].message.includes("`q28` is `Q28`") && flagged[0].message.includes("`s3` is `S3`")
        && flagged[0].message.split("`q28`").length === 2 && flagged[0].message.includes("RULE.DEVEX.WORKSPACE.486"), JSON.stringify(flagged));
    const quiet = (text) => stopModule.checkCardCase(text).length === 0;
    check("[MKT.HOOKS.409] a capital Q<n> and S<n> pass", quiet("Q28 is answered, and S3 is parked."));
    check("[MKT.HOOKS.409] a code span, a fenced block, a link and a URL are left alone",
      quiet("The id `q28` is stored.\n\n```\nq28 s3\n```\n\nSee [q28](approach.html) and https://x.test/q28."));
    check("[MKT.HOOKS.409] a path or an anchor is left alone: after a slash or a hash, or inside a word",
      quiet("Open 036-agent-follows-rules/q28, approach.html#q28, notes/s3 and sq28 or aq1."));
    check("[MKT.HOOKS.408] the check is about the reply: it is said while a row runs", payloadLib.REPLY_CHECKS.has("card-case"));
    const root = build("card-case-hook");
    bindOpen(root, "cc-1");
    const bad = run("node", [HOOK], { cwd: root, session_id: "cc-1", last_assistant_message: "Q28 is open, and q29 too." }, root);
    const good = run("node", [HOOK], { cwd: root, session_id: "cc-2", last_assistant_message: "Q28 is open, and Q29 too." }, root);
    check("[MKT.HOOKS.408] the hook sends the lowercase reply back and lets the capital one through", bad.includes("[card-case]") && bad.includes("`q29` is `Q29`") && !good.includes("[card-case]"), `${bad.slice(0, 300)} | ${good.slice(0, 200)}`);
  }

  // A PROPOSAL IN CHAT ENDS AS A RECORD (RULE.DEVEX.WORKSPACE.493).
  {
    const { root } = await dataWorkspace("proposal-record");
    const mine = new Set(["031-probe"]);
    const table = "Here are the ways.\n\n| Option | What it does |\n| --- | --- |\n| **A** | send it to the framework route |\n| **B** | send it to IAM's controller |\n\nMy recommendation is A.";
    const list = "Two ways:\n\nA. send it to the framework route, which costs little.\nB. send it to IAM's controller, which costs more.";
    const check1 = (reply) => stopModule.checkProposalRecorded(reply, root, mine);
    // The Q22 chat reply: a table of lettered options, no number.
    check("[MKT.HOOKS.427] red: a reply that sets out a lettered table and names no Q<n> or S<n> is sent back, naming the way to record it and the rule",
      check1(table).length === 1 && check1(table)[0].check === "proposal-record" && check1(table)[0].message.includes("RULE.DEVEX.WORKSPACE.493") && check1(table)[0].message.includes("decision raise"), JSON.stringify(check1(table)));
    check("[MKT.HOOKS.427] red: a list of A. and B. options with no number is sent back too", check1(list).length === 1, JSON.stringify(check1(list)));
    check("[MKT.HOOKS.427] red: a number that holds no record in the window's workstream is sent back", check1(`Q77 is open.\n\n${table}`).length === 1);
    cli(root, ["workstream", "decision", "raise", "--kind", "QUESTION", "031/N001", "--file", put(root, "p.json", JSON.stringify(DATA_CARD)) ?? "p.json"]);
    check("[MKT.HOOKS.427] green: a number that holds a record passes", check1(`Q1 records this.\n\n${table}`).length === 0, JSON.stringify(check1(`Q1 records this.\n\n${table}`)));
    cli(root, ["workstream", "decision", "raise", "--kind", "SUGGESTION", "031/N001", "a better way"]);
    check("[MKT.HOOKS.427] green: and so does a suggestion's number", check1(`S1 records this.\n\n${list}`).length === 0);
    // A workstream of records holds its cards as QUESTION decisions, and its `Q<n>` is their count.
    {
      const rec = workspace("proposal-record-records", { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) });
      mkdirSync(join(rec, ".spndevex", "workstreams", "open", "051-x"), { recursive: true });
      const dir = join(rec, "devex", "data", "datasets", "spn-workstreams", "records");
      mkdirSync(join(dir, "workstreams-decision"), { recursive: true });
      const asked = (reply) => stopModule.checkProposalRecorded(reply, rec, new Set(["051-x"]));
      check("[MKT.HOOKS.427] red: a record workstream with no question decision holds no Q1", asked(`Q1 records this.\n\n${table}`).length === 1);
      writeFileSync(join(dir, "workstreams-decision", "1.json"), JSON.stringify({ id: "1", workstreamId: "51", kind: "QUESTION", status: "OPEN" }));
      check("[MKT.HOOKS.427] green: a question decision of the record workstream holds its Q1, and the fix names `decision raise`", asked(`Q1 records this.\n\n${table}`).length === 0 && asked(table)[0].message.includes("decision raise"), JSON.stringify(asked(table)));
    }
    check("[MKT.HOOKS.427] green: a reply with no lettered options owes no number", check1("The page is written and the checks are green. See A. Smith's note.").length === 0);
    check("[MKT.HOOKS.427] green: a fenced list is a quotation and sets out nothing", check1("The block:\n\n```\nA. one\nB. two\n```").length === 0);
    // RULE.DEVEX.AGENT.245, .246: approving a Proposal is the decision, and only a Question's options owe a record.
    const proposal = "**Proposal**\n\nThe parts:\n\nA. one thing\nB. another thing\n\n**Decided here**\n- the plugin keeps only the owner of worktrees\n\nApprove this, or change it?";
    check("[MKT.HOOKS.656] green: a Proposal's lettered parts and a closing ask to approve owe no card", check1(proposal).length === 0, JSON.stringify(check1(proposal)));
    check("[MKT.HOOKS.656] green: an approval ask that names two things is no either-or", check1("The proposal is above.\n\nShall I go ahead with it, or wait?").length === 0);
    check("[MKT.HOOKS.656] red: a Question's lettered options still owe a recorded card", check1("**Question**\n\nA. one\nB. two\n").length === 1);
    check("[MKT.HOOKS.427] the check is about the reply", payloadLib.REPLY_CHECKS.has("proposal-record"));
    // S49: a choice put as an either-or question is a card too.
    const either = "The shape is settled, but one point is open.\n\nShould the queue carry it in the headers, or as a field on every event?";
    check("[MKT.HOOKS.509] red: a reply that ends asking the reader to pick one thing or another, naming no Q<n> or S<n>, is sent back",
      check1(either).length === 1 && check1(either)[0].check === "proposal-record", JSON.stringify(check1(either)));
    check("[MKT.HOOKS.509] green: the same choice naming the card that records it passes", check1(`Q1 asks it.\n\n${either}`).length === 0);
    // RULE.DEVEX.WORKSPACE.711: a proposal that carries its cards in full under Open questions passes, and a card with no record still does not.
    const covers = `Decided in this proposal: A, because it costs least.\n\n## Open questions\n\n### Q1: which route?\n\n${table}\n\nApprove the recommendation, or name a letter?`;
    check("[RULE.DEVEX.WORKSPACE.711] green: a lettered proposal whose Open questions section holds the card in full, and the card holds a record, passes", check1(covers).length === 0, JSON.stringify(check1(covers)));
    check("[RULE.DEVEX.WORKSPACE.711] red: the same section naming a card that holds no record is sent back", check1(covers.replace("Q1", "Q77")).length === 1);
    check("[RULE.DEVEX.WORKSPACE.493] red: lettered options with no card named still go back, and the message offers the Open questions section", check1(table).length === 1 && check1(table)[0].message.includes("RULE.DEVEX.WORKSPACE.711"));
    check("[MKT.HOOKS.509] green: a question with no second thing to pick, or one that asks \"or not\", passes",
      check1("The release is out.\n\nShall I go on?").length === 0 && check1("The release is out.\n\nShall I go on, or not?").length === 0);
  }

  // A SHAPE PROPOSED FOR AN AREA NAMES THE AREA'S VIEWS (S48, RULE.DEVEX.AGENT.177).
  {
    const site = [{ domain: "Support · Surface (a site page)", views: ["UX", "UI", "VOICE", "MARKETING"], skill: "spn-surface:design" }];
    const bare = "The band has two buttons.\n\nI recommend the shorter heading, so the band reads in one line.";
    const viewed = "UX and VOICE read the band.\n\nI recommend the shorter heading, so the band reads in one line.";
    const red = stopModule.checkDomainViews(bare, site);
    check("[RULE.DEVEX.AGENT.177] [MKT.HOOKS.508] red: a reply that proposes a shape for the domain the prompt touched and names none of its views is sent back, naming the views, the skill and the rule",
      red.length === 1 && red[0].check === "reply-shape" && red[0].message.includes("UX, UI, VOICE, MARKETING") && red[0].message.includes("spn-surface:design") && red[0].message.includes("RULE.DEVEX.AGENT.177"), JSON.stringify(red));
    check("[RULE.DEVEX.AGENT.177] [MKT.HOOKS.508] green: the same proposal naming the views passes", stopModule.checkDomainViews(viewed, site).length === 0);
    check("[RULE.DEVEX.AGENT.177] [MKT.HOOKS.508] green: a reply that proposes nothing, or a window whose prompt touched no domain, owes no view",
      stopModule.checkDomainViews("The band is drawn and the checks are green.", site).length === 0 && stopModule.checkDomainViews(bare, []).length === 0);
  }

  // A RUN OUTSIDE THE WORKSPACE, WITH THE PROJECT DIRECTORY AT IT, READS THE WORKSPACE (s43).
  {
    const { root, ws } = await dataWorkspace("n015-outside");
    editRows(ws, (data) => { data.rows[0].state = "landed"; });
    const away = join(BASE, "n015-outside-away");
    mkdirSync(away, { recursive: true });
    bindOpen(root, "out-1");
    let out = "";
    try {
      out = execFileSync("node", [HOOK], { input: JSON.stringify({ cwd: away, session_id: "out-1", last_assistant_message: `The book says so.\n\n${PROMISE}` }), encoding: "utf8", cwd: away,
        env: { ...process.env, CLAUDE_PROJECT_DIR: root, SPN_DEVEX_AGENT_WORKSPACE: root } });
    } catch (e) { out = `${String(e.stdout ?? "")}${String(e.stderr ?? "")}`; }
    const baseline = join(root, ".spndevex", ".debug", "sessions", "out-1");
    check("[MKT.HOOKS.340] the hook run outside the workspace reads the window's workstreams and says the runnable finding", out.includes("[runnable]"), out.slice(0, 300));
    check("[MKT.HOOKS.340] it writes its baseline in the workspace", existsSync(baseline) && readdirSync(baseline).includes("stop.json"), existsSync(baseline) ? readdirSync(baseline).join() : "no folder");
    check("[MKT.HOOKS.340] partner-words is silent there: the workspace is the builder's", !out.includes("[partner-words]"), out.slice(0, 300));
    check("[MKT.HOOKS.340] and nothing is written in the bare directory", !existsSync(join(away, ".spndevex")));
  }
}

console.log("\n=== stop — a reply shows an open point's S<n> or Q<n> with its words, and a rule id is still working detail (RULE.DEVEX.AGENT.237)");
{
  const stopModule = await import("../../../../src/scripts/events/stop.ts");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const shaped = (reply) => stopModule.checkReplyShape(reply).filter((one) => one.check === "reply-shape" && one.message.includes("working detail"));
  check("[MKT.HOOKS.113] [RULE.DEVEX.AGENT.237] a reply that shows an open point as S298 passes the working-detail check", shaped("S298 · should a monthly log read only the months it needs? It is waiting on you.").length === 0, JSON.stringify(shaped("S298 · should a monthly log read only the months it needs?")));
  check("[MKT.HOOKS.113] [RULE.DEVEX.AGENT.237] a reply that names a rule id is still sent back", shaped("S298 follows RULE.DEVEX.WORKSPACE.486 to the letter.").length === 1);
}

console.log("\n=== stop — an approval is followed by detailed patches before the work starts (RULE.DEVEX.WORKSPACE.762)");
{
  const splitPlan = await import("../../../../src/scripts/checks/split-plan.ts");
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const bare = await dataWorkspace("approval-bare", { rows: [] });
  const held = await dataWorkspace("approval-rows");
  const mine = new Set(["031-probe"]);
  const refused = splitPlan.checkApprovalPatches("The proposal is approved, so I am starting the work now.", bare.root, mine);
  check("[MKT.HOOKS.619] [RULE.DEVEX.WORKSPACE.762] known-bad: a reply that says the proposal is approved while no row or patch entry is recorded is sent back, naming rows and the sheet", refused.length === 1 && refused[0].message.includes("workstream row add") && refused[0].message.includes("CHANGED"), JSON.stringify(refused));
  check("[MKT.HOOKS.619] [RULE.DEVEX.WORKSPACE.762] the same reply passes where the workstream holds the patches as rows", splitPlan.checkApprovalPatches("The proposal is approved, so I am starting the work now.", held.root, mine).length === 0);
  check("[MKT.HOOKS.619] a wait, a condition and a reply about no approval are not held", ["It needs approval first.", "Once the plan is approved I will write the rows.", "Here is the status."].every((text) => splitPlan.checkApprovalPatches(text, bare.root, mine).length === 0));
  check("[MKT.HOOKS.619] a window working on no workstream is not held", splitPlan.checkApprovalPatches("The proposal is approved.", bare.root, new Set()).length === 0);
}

console.log("\n=== stop — a batch message of a desk review skips proposal-record, how-it-runs and domain-views, and keeps reply-shape (RULE.DEVEX.AGENT.238)");
{
  const check = (label, ok, detail = "") => { n += 1; if (!ok) failed += 1; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`); };
  const { root } = await dataWorkspace("desk-stop");
  const HOOK = `${HOOKS}/src/scripts/events/stop.ts`;
  const table = "Two ways.\n\n| Option | What it does |\n| --- | --- |\n| **A** | keep the padding |\n| **B** | halve the padding |\n\nMy recommendation is A.";
  const withDetail = "The padding is fixed. Row 3 of N006 is done.";
  const say = (session, reply) => run("node", [HOOK], { cwd: root, session_id: session, last_assistant_message: reply }, root);
  bindOpen(root, "desk-a");
  check("[MKT.HOOKS.622] with no desk review open, lettered options with no record are sent back", /\[proposal-record\]/.test(say("desk-a", table)), say("desk-a", table).slice(0, 300));
  bindOpen(root, "desk-b");
  const windowLib = await import("../../../../src/scripts/lib/window.ts");
  windowLib.openDeskReview(root, "desk-b", "031-probe", "the card on the showcase");
  const batch = say("desk-b", table);
  check("[MKT.HOOKS.622] [RULE.DEVEX.AGENT.238] while one is open the same reply is not sent back for a record", !/\[proposal-record\]/.test(batch), batch.slice(0, 300));
  check("[MKT.HOOKS.622] and reply-shape still reads the reply: working detail is sent back", /\[reply-shape\]/.test(say("desk-b", withDetail)), say("desk-b", withDetail).slice(0, 300));
}

console.log("\n=== stop — close-format, decided-anchor, template-review, changed-command and handover-live reach the turn through the Stop hook (RULE.DEVEX.AGENT.170, .100, .239, .240, .218)");
{
  const none = { parity: false, why: "a check the Python never held" };
  const was = process.env.SPN_REVIEW_GATES;
  // The review gates read the window's ledger, which a partner's workspace turns on by choice; the builders' own workspace has them on.
  process.env.SPN_REVIEW_GATES = "on";
  try {
    one("[MKT.HOOKS.630] [RULE.DEVEX.AGENT.170] close-format reaches the turn: a reply that retires the window with no closing title",
      build("stop-close-format"), "warns", { says: "[close-format]", reply: "Everything is in place. You can retire this window now.", ...none });
    one("[MKT.HOOKS.630] a reply that retires the window under a closing moment's title is not sent back for its shape",
      build("stop-close-format-ok"), "silent", { reply: "## 🛬 This window's handover is done\n\n&nbsp;\n\nAll is in.\n\n&nbsp;\n\n### 📦 What we delivered\n\n- the probe\n\n&nbsp;\n\n### 🧠 What we learned\n\n- it works\n\n&nbsp;\n\nThank you 👍\n\nThis window is done and can be retired.", ...none });

    one("[MKT.HOOKS.631] [RULE.DEVEX.AGENT.100] decided-anchor reaches the turn: a reply that says the developer decided something and cites nothing",
      build("stop-decided-anchor"), "warns", { says: "[decided-without-anchor]", reply: "The developer decided the layout last week, so I built it.", ...none });
    one("[MKT.HOOKS.631] the same reply with the card it rests on is not sent back",
      build("stop-decided-anchor-ok"), "silent", { reply: "The developer decided the layout on Q12, so I built it.", ...none });

    // F4.19: a quoted direction with no decision recorded is sent back once; with a decision recorded it passes.
    {
      const records = (root) => join(root, "devex", "data", "datasets", "spn-workstreams", "records");
      const seed = (decision) => (root) => {
        mkdirSync(join(records(root), "workstreams-workstream"), { recursive: true });
        writeFileSync(join(records(root), "workstreams-workstream", "51.json"), JSON.stringify({ id: "51", subject: "x", status: "OPEN", owner: "ana" }));
        if (decision) { mkdirSync(join(records(root), "workstreams-decision"), { recursive: true }); writeFileSync(join(records(root), "workstreams-decision", "1.json"), JSON.stringify({ id: "1", isActive: true, words: decision })); }
      };
      const dataRoot = (name, decision) => { const root = workspace(name, { "devex/spn.devex.repo.json": JSON.stringify({ mtype: "DEVEX" }) }); seed(decision)(root); return root; };
      const said = "You said \"Drop the arc for new workstreams\", so I will.";
      one("[MKT.HOOKS.635] [F4.19] direction-recorded: a reply that quotes a direction no decision holds is sent back",
        dataRoot("stop-direction", null), "warns", { says: "[direction-recorded]", reply: said, session: "t-dr-1", ...none });
      one("[MKT.HOOKS.635] the same reply, with the decision recorded, is not sent back",
        dataRoot("stop-direction-ok", "Drop the arc for new workstreams?"), "silent", { reply: said, session: "t-dr-2", ...none });
    }
    one("[MKT.HOOKS.632] [RULE.DEVEX.AGENT.239] template-review reaches the turn: a page called ready when none was reviewed against its template",
      build("stop-template-review"), "warns", { says: "[template-review]", reply: "The showcase page is ready for your review.", session: "t-tr-1", ...none });

    const CHANGE = "git " + "commit -m x -- packages/plugin-spn-devex/src/scripts/commands/workstream/review.ts";
    one("[MKT.HOOKS.633] [RULE.DEVEX.AGENT.240] changed-command reaches the turn: work called done after a command file changed and the command never ran",
      build("stop-changed-command"), "warns", { says: "[changed-command]", reply: "That is all done.", session: "t-cc-1", edit: (root) => noteCommit(root, "t-cc-1", CHANGE), ...none });
    one("[MKT.HOOKS.633] the same work is not sent back once the window ran the command after the change",
      build("stop-changed-command-ran"), "silent", { reply: "That is all done.", session: "t-cc-2",
        edit: (root) => { noteCommit(root, "t-cc-2", CHANGE); noteCommandRun(root, "t-cc-2", commandWordsOf("spn-devex workstream review show 042") ?? ""); }, ...none });

    const HANDOVER_NONE = "## ✈️ Handing over N011 (Agent improvements)\n\n```text\nlive now: none\nopen: none\n```\n\nThe next window picks up at the page. Thank you 👍 Please retire this window.";
    one("[MKT.HOOKS.634] [RULE.DEVEX.AGENT.218] handover-live reaches the turn: a handover that says nothing is live while the ledger holds a serve started",
      build("stop-handover-live"), "warns", { says: "started and not stopped", reply: HANDOVER_NONE, session: "t-hl-1", edit: (root) => noteAct(root, "t-hl-1", "serve-start", "web-surface-ts", "http://localhost:9448"), ...none });
  } finally { if (was === undefined) delete process.env.SPN_REVIEW_GATES; else process.env.SPN_REVIEW_GATES = was; }
}

console.log(failed ?`\n  ${failed} FAILED` : `\n  all ${n} passed`);
process.exit(failed ? 1 : 0);
