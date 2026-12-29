// `spn-devex runbook list|show`, and the moments the hooks name a runbook at: a commit or push, a pull request, a release, a handover, a close,
// the go for a release, a reply that is a handover or a close message. The installed plugins are a temporary config folder this file builds.
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PLUGIN } from "../../../../helpers/harness.mjs";

const BASE = mkdtempSync(join(tmpdir(), "t-runbook-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const head = (id, triggers, steps = [{ id: "s", do: "Do the thing", command: "spnutils do", rule: "RULE.X.1" }]) =>
  `<!-- spn:plugin\n${JSON.stringify({ id, type: "RUNBOOK", title: `Title of ${id}`, stage: "deliver", owner: "spn-devex", version: 1, triggers, steps, doneWhen: { check: "my-check", artifact: null }, blocking: true, trust: false, restates: { files: [{ path: "spn-foundation/docs/x/runbooks/x.md", section: null, seen: "00000000" }] } }, null, 2)}\n-->\n# ${id}\n`;
const config = join(BASE, "config"), install = join(BASE, "install", "spn-devex");
mkdirSync(join(install, "refs", "runbooks"), { recursive: true });
mkdirSync(join(config, "plugins"), { recursive: true });
for (const [id, triggers] of [["commit-and-push", ["a change is ready to commit"]], ["pr-and-merge", ["a pushed branch needs a pull request"]], ["candidate-and-release", ["the developer gives the go for a release"]],
  ["handover", ["the window must stop"]], ["close-and-retire", ["a workstream is closed"]], ["new-window-offer", ["the window's context has grown long"]],
  ["milestone", ["a pull request merges"]], ["helper-order", ["a helper is about to be launched"]]])
  writeFileSync(join(install, "refs", "runbooks", `${id}.md`), head(id, triggers));
writeFileSync(join(config, "plugins", "installed_plugins.json"), JSON.stringify({ plugins: { "spn-devex@saasplane": [{ installPath: install }] } }));
process.env.CLAUDE_CONFIG_DIR = config;

const { loadRunbooks, findRunbook, momentOf, releaseGoOf, runbookFor, runbookNote } = await import("../../../../../src/scripts/lib/runbooks.ts");
const { momentsOf, unmetMoments, readChecklist, markStep, raiseChecklist, cutOf } = await import("../../../../../src/scripts/lib/runbooks.ts");
const { withRunbook } = await import("../../../../../src/scripts/events/stop.ts");
const { releaseGoReminder } = await import("../../../../../src/scripts/events/prompt.ts");

const cli = (...words) => spawnSync(process.execPath, [join(PLUGIN, "src", "scripts", "cli.ts"), ...words], { encoding: "utf8", cwd: BASE, env: { ...process.env, CLAUDE_CONFIG_DIR: config } });

console.log("=== runbook list and show read the heads of the installed plugins");
{
  const list = cli("runbook", "list");
  ok("list names each id, its title and its triggers", list.status === 0 && list.stdout.includes("handover") && list.stdout.includes("when: the window must stop"), list.stdout + list.stderr);
  const json = JSON.parse(cli("runbook", "list", "--json").stdout);
  ok("list --json gives one row per runbook", json.length === 8 && json.every((row) => row.id && row.triggers.length));
  const show = cli("runbook", "show", "candidate-and-release");
  ok("show prints the steps with their command and rule, and the done-when", show.status === 0 && show.stdout.includes("1. Do the thing") && show.stdout.includes("run: spnutils do") && show.stdout.includes("rule: RULE.X.1") && show.stdout.includes("done when: check my-check"), show.stdout + show.stderr);
  ok("show finds a runbook by the words of its trigger", cli("runbook", "show", "gives the go for a release").stdout.startsWith("candidate-and-release"));
  const none = cli("runbook", "show", "nothing like it");
  ok("an unknown key exits 1 and names the ids", none.status === 1 && none.stdout.includes("handover"));
  ok("findRunbook takes an id before a trigger and refuses an ambiguous phrase", findRunbook(loadRunbooks(), "handover")?.id === "handover" && findRunbook(loadRunbooks(), "the window") === null);
}

console.log("=== the moments the hooks recognise");
{
  const cases = [["git commit -m x -- a", "commit-and-push"], ["git -C /w push origin b", "commit-and-push"], ["gh pr create -R a/b --head c", "pr-and-merge"], ["gh pr merge 3 --admin", "pr-and-merge"], ["spnutils repo pr open", "pr-and-merge"], ["spnutils repo pr merge 3", "pr-and-merge"], ["spnutils repo promote main", "pr-and-merge"],
    ["NX_DAEMON=false spnutils apps release", "candidate-and-release"], ["spn-devex workstream handover 042", "handover"], ["spn-devex workstream close 042", "close-and-retire"], ["ls -la", null], ["git status", null]];
  for (const [command, id] of cases) ok(`${command} is ${id ?? "no moment"}`, momentOf(command) === id, String(momentOf(command)));
  ok("the go for a release is heard in a prompt, and a plain one is not", releaseGoOf("go, release Support now") === "candidate-and-release" && releaseGoOf("fix the sidebar") === null);
  ok("a plugin without the runbook says nothing", runbookFor("no-such-runbook") === null);
}

console.log("=== a runbook whose moment passed and whose done-when is unmet stops the reply");
{
  const ws = join(BASE, "ws");
  mkdirSync(join(ws, ".spndevex", "workstreams", "open", "001-x", "arcs", "N001"), { recursive: true });
  mkdirSync(join(ws, ".spndevex", ".debug", "sessions"), { recursive: true });
  writeFileSync(join(ws, ".spndevex", "state.json"), "{}");
  const log = join(ws, ".spndevex", "workstreams", "open", "001-x", "arcs", "N001", "log.jsonl");
  writeFileSync(log, "");
  const old = new Date(Date.now() - 600000); utimesSync(log, old, old);
  runbookNote({ tool_name: "Bash", tool_input: { command: "gh pr merge 3 --admin" }, cwd: ws, session_id: "s9" });
  const unmet = unmetMoments(ws, "s9").filter((one) => one.check !== "runbook-step-open");
  ok("a merge with no log note after it is named at the stop", unmet.length === 1 && unmet[0].check === "runbook-milestone" && unmet[0].message.includes("milestone"), JSON.stringify(unmet));
  appendFileSync(log, "{}\n");
  ok("a log note written after the merge meets the done-when", unmetMoments(ws, "s9").length === 0);
}

console.log("=== a blocking runbook's checklist is on disk, and an open step stops the reply once (MKT.SCRIPTS.781)");
{
  const ws = join(BASE, "ws");
  runbookNote({ tool_name: "Bash", tool_input: { command: "git commit -m x -- a" }, cwd: ws, session_id: "s10" });
  const list = readChecklist(ws, "s10")["commit-and-push"];
  ok("the moment raises the checklist with every step open, at the runbook's version", list?.version === 1 && list.steps.s?.status === "open", JSON.stringify(list));
  const first = unmetMoments(ws, "s10").filter((one) => one.check === "runbook-step-open");
  ok("an open step of a blocking runbook is refused, naming the step and the command", first.length === 1 && first[0].message.includes("commit-and-push") && first[0].message.includes("runbook step commit-and-push"), JSON.stringify(first));
  ok("the same open steps are said once", unmetMoments(ws, "s10").filter((one) => one.check === "runbook-step-open").length === 0);
  ok("a step is not done without evidence, nor waived without the developer's words", markStep(ws, "s10", "commit-and-push", "s", "done", null, null) !== null && markStep(ws, "s10", "commit-and-push", "s", "waived", null, null) !== null);
  ok("a step that does not exist is refused with the ids", /has no step/.test(markStep(ws, "s10", "commit-and-push", "zz", "done", "x", null) ?? ""));
  ok("a waiver with the developer's words passes", markStep(ws, "s10", "commit-and-push", "1", "waived", null, "skip it") === null && readChecklist(ws, "s10")["commit-and-push"].steps.s.status === "waived");
  ok("no open step, nothing refused", unmetMoments(ws, "s10").filter((one) => one.check === "runbook-step-open").length === 0);
  runbookNote({ tool_name: "Bash", tool_input: { command: "git commit -m y -- b" }, cwd: ws, session_id: "s10" });
  ok("the next passing after every step is resolved raises it afresh", readChecklist(ws, "s10")["commit-and-push"].steps.s.status === "open");
}

console.log("=== a hook names the runbook at its moment");
{
  const payload = (command, session) => ({ tool_name: "Bash", tool_input: { command }, cwd: BASE, session_id: session });
  const note = runbookNote(payload("spnutils repo pr open --base develop", "s1"));
  ok("a pull request is told pr-and-merge and the command that shows its steps", note?.includes("`pr-and-merge`") && note.includes("spn-devex runbook show pr-and-merge"), String(note));
  ok("a command that is no moment gets none", runbookNote(payload("ls", "s1")) === null);
  ok("a merged pull request, a published release and a pushed tag raise milestone",
    momentsOf("spnutils repo pr merge 3").includes("milestone") && momentsOf("spnutils repo backmerge main").includes("milestone") && !momentsOf("spnutils repo pr merge 3 --dry-run").includes("milestone")
    && momentsOf("gh pr merge 3 --admin").includes("milestone") && momentsOf("gh release create v1").includes("milestone") && momentsOf("git push origin v1.2.3").includes("milestone") && momentsOf("git push --tags").includes("milestone"));
  ok("a pushed branch raises pr-and-merge, a pushed tag and a commit do not", momentsOf("git push -u origin feat/x").includes("pr-and-merge") && !momentsOf("git push origin v1.2.3").includes("pr-and-merge") && !momentsOf("git commit -m x -- a").includes("pr-and-merge"));
  ok("a helper about to start raises helper-order", runbookNote({ tool_name: "Agent", tool_input: { prompt: "do it" }, cwd: BASE, session_id: "s2" })?.includes("`helper-order`") === true);
  const merged = runbookNote(payload("spnutils repo pr merge 3", "s3"));
  ok("a merge names both runbooks", merged?.includes("`pr-and-merge`") && merged.includes("`milestone`"), String(merged));
  ok("a release the developer asked for is named at the prompt", releaseGoReminder("go for the release").includes("candidate-and-release") && releaseGoReminder("hello") === "");
  const warning = [{ check: "handover", message: "the block is missing lines." }];
  const told = withRunbook(warning, "handover");
  ok("a handover finding at the stop hook also names the handover runbook", told[0].message.startsWith("the block is missing lines.") && told[0].message.includes("spn-devex runbook show handover"));
  ok("a finding of a runbook no plugin carries is left as it was", withRunbook(warning, "no-such-runbook")[0].message === "the block is missing lines." && withRunbook([], "handover").length === 0);
}

console.log("=== a release's checklist holds only its cut's steps (MKT.SCRIPTS.802)");
{
  const ws = join(BASE, "ws");
  const release = { id: "cut-release", title: "t", stage: "deliver", owner: "spn-apps", version: 1, triggers: [], blocking: true, trust: true, file: "x",
    doneWhen: { check: null, artifact: null },
    steps: [{ id: "symbols", do: "d", command: null, rule: null }, { id: "dry-run", cut: "registry", do: "d", command: null, rule: null },
      { id: "local-release", cut: "local", do: "d", command: null, rule: null }] };
  const at = (command) => ({ tool_name: "Bash", tool_input: { command }, cwd: ws, session_id: "s11" });
  ok("[MKT.SCRIPTS.802] a release command with --local is a local cut, any other a registry cut, and no other moment is a cut",
    cutOf("candidate-and-release", at("spnutils apps release 31.0.0 --local")) === "local" && cutOf("candidate-and-release", at("spnutils apps release 31.0.0 --approved")) === "registry" && cutOf("pr-and-merge", at("gh pr merge 1")) === null);
  raiseChecklist(ws, "s11", release, "local");
  const local = readChecklist(ws, "s11")["cut-release"].steps;
  ok("[MKT.SCRIPTS.802] a local cut raises its own and the shared steps open, and marks a registry step not this cut",
    local.symbols.status === "open" && local["local-release"].status === "open" && local["dry-run"].status === "na", JSON.stringify(local));
  markStep(ws, "s11", "cut-release", "symbols", "done", "ran", null); markStep(ws, "s11", "cut-release", "local-release", "done", "ran", null);
  raiseChecklist(ws, "s11", release, "registry");
  const registry = readChecklist(ws, "s11")["cut-release"].steps;
  ok("[MKT.SCRIPTS.802] a registry cut marks the local steps not this cut", registry["dry-run"].status === "open" && registry["local-release"].status === "na", JSON.stringify(registry));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — t-runbook` : `\n  all ${total} passed — t-runbook`);
process.exit(failed ? 1 : 0);
