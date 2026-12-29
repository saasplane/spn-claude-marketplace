// `checks/runbook-form.ts` — an act that leaves the machine is run in the form its runbook step writes, and a near-miss is refused with the
// form, the runbook, the step and the allow rule named (RULE.DEVEX.WORKSPACE.776, .775).
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, formRefusal, formsOf, heldOf } = await import(join(CHECKS, "runbook-form.ts"));
const { loadRunbooks } = await import(join(CHECKS, "..", "lib", "runbooks.ts"));
const { readFloor } = await import(join(CHECKS, "command-shape.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.WORKSPACE.776";

// A workspace whose local settings hold the developer's merge grant, as a builder's do.
const ws = mkdtempSync(join(tmpdir(), "spn-rbf-"));
mkdirSync(join(ws, ".claude"));
writeFileSync(join(ws, ".claude", "settings.local.json"), JSON.stringify({ permissions: { allow: ["Bash(gh pr merge * --repo saasplane/* --merge --admin)", "Bash(git push:*)"] } }));
const floor = readFloor(ws);

// The plugin's own runbook pages, as the build copies them from the book.
const forms = formsOf(loadRunbooks([join(CHECKS, "..", "..", "refs", "runbooks")]));
const refuse = (command) => formRefusal(command, forms, floor);

console.log("=== the forms are read from the runbooks");
ok(`[MKT.HOOKS.640] [${R}] the runbooks write a form for each held act`,
  ["gh pr create", "gh pr merge", "git push", "spnutils repo promote"].every((held) => forms.some((form) => form.held === held)), JSON.stringify(forms.map((f) => f.text)));
ok(`[MKT.HOOKS.640] [${R}] a step's command that is no held act is not a form`, !forms.some((form) => form.text.startsWith("spnutils apps")));

console.log("\n=== a near-miss is refused, naming the form, the runbook and the allow rule");
for (const command of [
  "gh pr merge 602 -R saasplane/spn-support-ts --merge --admin",
  "gh pr merge 602 --merge --admin --repo saasplane/x",
  "gh pr merge 602 --repo saasplane/x --admin --merge",
  "gh pr merge 602 --merge --admin",
  "gh pr merge 602 --repo saasplane/x --squash --admin",
  "cd /w/r && gh pr merge 602 -R saasplane/x --merge --admin",
]) {
  const why = refuse(command);
  ok(`[MKT.HOOKS.640] [${R}] [RULE.DEVEX.WORKSPACE.775] known-bad: \`${command}\` is refused`,
    why !== null && why.includes("gh pr merge <n> --repo <org>/<repo> --merge --admin") && why.includes("pr-and-merge") && why.includes("`gh pr merge * --repo saasplane/* --merge --admin`") && why.includes(R), why);
}
for (const [command, form] of [
  ["gh pr create -R saasplane/x --head feat/y --title t --body b", "gh pr create --repo <org>/<repo> --head <branch>"],
  ["gh pr create --head feat/y --repo saasplane/x --title t --body b", "gh pr create --repo <org>/<repo> --head <branch>"],
  ["git push -u origin feat/042-x", "git push origin <branch>"],
  ["git push", "git push origin <branch>"],
  ["spnutils repo promote --from qa main", "spnutils repo promote"],
]) {
  const why = refuse(command);
  ok(`[MKT.HOOKS.640] [${R}] known-bad: \`${command}\` is refused, naming \`${form}\``, why !== null && why.includes(form), why);
}

console.log("\n=== the written form passes, and so does what no runbook holds");
for (const command of [
  "gh pr merge 602 --repo saasplane/spn-support-ts --merge --admin",
  "gh pr create --repo saasplane/x --head feat/042-x --title \"t\" --body \"b\"",
  "git push origin feat/042-restructure",
  "spnutils repo promote main",
  "spnutils repo promote main --from qa",
  "cd /w/r && git push origin feat/x",
  "gh pr merge --help",
  "gh pr view 602 -R saasplane/x",
  "git commit -F /tmp/m.txt -- a.ts",
  "spnutils apps release 1.2.3 --local",
  "echo \"gh pr merge 602 -R saasplane/x\"",
])
  ok(`[MKT.HOOKS.641] [${R}] \`${command}\` passes`, refuse(command) === null, refuse(command));
ok(`[MKT.HOOKS.641] [${R}] with no runbook that writes the act, nothing is refused`, formRefusal("git push -u origin x", [], floor) === null);
ok("[MKT.HOOKS.641] the held act is read past a variable in front of it", heldOf(["X=1", "git", "push", "origin", "b"]) === "git push" && heldOf(["git", "status"]) === null);
ok("[MKT.HOOKS.641] a command naming no held act does not apply", !applies("", "gh pr view 1") && applies("", "gh pr merge 1") && applies("", "git push origin x"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
