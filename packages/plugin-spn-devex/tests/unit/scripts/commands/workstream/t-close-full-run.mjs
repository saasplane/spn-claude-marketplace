// `commands/workstream/close.ts` — the close gate refuses a workstream whose newest full run in a repository started before the
// workstream's last commit there, naming the repository, both times and the next full run; a full run newer than the last commit, a
// repository with no such commit and a go with no landed full run pass (RULE.DEVEX.WORKSPACE.778).
import { execFileSync } from "node:child_process";
import { basename, join } from "node:path";
import { writeFileSync } from "node:fs";
import { dataWorkspace } from "../../../../helpers/workstream-fixture.mjs";

const { staleFullRuns, staleRefusal } = await import("../../../../../src/scripts/commands/workstream/close.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.WORKSPACE.778";
const rows = [{ id: "1", parent: "N001", kind: "change", repo: "spn-x", blockedBy: [], touches: [], state: "landed", title: "row 1", work: "CODE", entries: ["E1"] }];
const { root, ws, repo } = await dataWorkspace("close-full", { rows });
const arcDir = join(ws, "arcs", "N001");
const part = (id, state) => ({ id, repo: "spn-x", work: "TEST", entries: [], tests: [], minutes: null, measuredFrom: null, waitsOn: [], model: "sonnet", signature: "", state, phase: "final" });
const plan = (parts) => writeFileSync(join(arcDir, "go.json"), JSON.stringify({ schemaVersion: 1, lead: "N001", scope: ["N001"], writtenAt: "2026-12-29T00:00:00.000Z", final: { at: "2026-12-29T09:00:00.000Z", words: "ok" }, parts }, null, 2));
const log = (lines) => writeFileSync(join(arcDir, "log.jsonl"), lines.map((line) => JSON.stringify({ v: 1, row: null, kind: "go", ...line })).join("\n") + "\n");
const at = (iso) => () => ({ sha: "3f1c2ab", at: iso });

console.log("=== the newest landed full run is read against the last commit");
plan([part("full-spn-x", "landed"), part("full-spn-x-2", "landed")]);
log([{ at: "2026-12-29T10:00+05:30", note: "full-spn-x started" }, { at: "2026-12-29T14:10+05:30", note: "full-spn-x-2 started" }]);
const stale = staleFullRuns(root, ws, at("2026-12-29T15:02:00+05:30"));
ok(`[MKT.SCRIPTS.789] [${R}] a commit after the newest full run's start is stale, read against full-spn-x-2 and not the first run`,
  stale.length === 1 && stale[0].part === "full-spn-x-2" && stale[0].repo === "spn-x", JSON.stringify(stale));
const refusal = staleRefusal(ws, stale) ?? "";
ok(`[MKT.SCRIPTS.789] [${R}] the refusal names the repository, both times, the commit and the next full run to start`,
  refusal.includes("spn-x's newest full run, full-spn-x-2") && refusal.includes("2026-12-29T14:10+05:30") && refusal.includes("3f1c2ab") &&
  refusal.includes(`workstream go start ${basename(ws)}/N001 full-spn-x-3`) && refusal.includes(R), refusal);

console.log("\n=== what passes");
ok(`[MKT.SCRIPTS.790] [${R}] a full run that started after the last commit passes`, staleFullRuns(root, ws, at("2026-12-29T14:00:00+05:30")).length === 0);
ok(`[MKT.SCRIPTS.790] [${R}] a repository with no commit naming the workstream passes`, staleFullRuns(root, ws, () => null).length === 0);
plan([part("full-spn-x", "ready")]);
ok(`[MKT.SCRIPTS.790] [${R}] a go whose full run has not landed is the go check's finding, and passes here`, staleFullRuns(root, ws, at("2030-01-01T00:00:00Z")).length === 0);
ok(`[MKT.SCRIPTS.790] [${R}] no stale run makes no refusal`, staleRefusal(ws, []) === null);

console.log("\n=== the last commit is read from git, by the workstream's name in its message");
plan([part("full-spn-x", "landed")]);
log([{ at: "2026-12-29T10:00+05:30", note: "full-spn-x started" }]);
const commit = (message, date) => execFileSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "--allow-empty", "-m", message],
  { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date } });
commit("fix: an unrelated change", "2026-12-29T12:00:00+05:30");
ok(`[MKT.SCRIPTS.790] [${R}] a later commit that names another workstream passes`, staleFullRuns(root, ws).length === 0);
writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "spn-x", dependencies: { "@saasplane/support-ts": "31.0.0" } }));
execFileSync("git", ["add", "package.json"], { cwd: repo });
commit(`chore(pins): switch back to the registry (${basename(ws)}/N001)`, "2026-12-29T12:10:00+05:30");
ok(`[MKT.SCRIPTS.790] [${R}] a later commit that only moves pins, the switch-back, passes`, staleFullRuns(root, ws).length === 0, JSON.stringify(staleFullRuns(root, ws)));
writeFileSync(join(repo, "fix.ts"), "export const fixed = true;\n");
execFileSync("git", ["add", "fix.ts"], { cwd: repo });
commit(`fix: a review fix (${basename(ws)}/N001)`, "2026-12-29T12:30:00+05:30");
const real = staleFullRuns(root, ws);
ok(`[MKT.SCRIPTS.789] [${R}] a later commit naming the workstream is stale`, real.length === 1 && real[0].committed.startsWith("2026-12-29T12:30:00"), JSON.stringify(real));

console.log(`\n${total - failed}/${total} passed`);
if (failed) process.exit(1);
