// `checks/runbook-form.ts` — a raw `gh pr create`, `gh pr merge` or `aws` is refused with the `spnutils` form named (RULE.DEVEX.FUNCTION.146),
// and a held act whose form's named parts are not written as written (a part missing, the parts out of order) is refused with the form, the
// runbook, the step and the allow rule named; every other option passes (RULE.DEVEX.WORKSPACE.776, .775).
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, formVerdict, formsOf, heldOf, ownRunbooks, program } = await import(join(CHECKS, "runbook-form.ts"));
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
const F = "RULE.DEVEX.FUNCTION.146";

// A workspace whose local settings hold the developer's grants, as a builder's do.
const workspace = (local) => {
  const ws = mkdtempSync(join(tmpdir(), "spn-rbf-"));
  mkdirSync(join(ws, ".claude"));
  writeFileSync(join(ws, ".claude", "settings.local.json"), local);
  return ws;
};
const floor = readFloor(workspace(JSON.stringify({ permissions: { allow: [
  "Bash(spnutils repo pr merge:*)", "Bash(spnutils repo pr open --base develop:*)", "Bash(spnutils repo promote:*)", "Bash(git push:*)"] } })));

// The plugins' own runbook pages, as the build copies them from the book.
const forms = formsOf(loadRunbooks([join(CHECKS, "..", "..", "refs", "runbooks"), join(CHECKS, "..", "..", "..", "..", "plugin-spn-apps", "src", "refs", "runbooks")]));
const verdict = (command, f = floor) => formVerdict(command, forms, f);
const kind = (v) => (v?.deny ? "deny" : v?.note ? "note" : "silent");

console.log("=== the forms are read from the runbooks");
ok(`[MKT.HOOKS.640] [${R}] the runbooks write a form for each held act, and none for a raw gh pull request`,
  ["spnutils repo pr open", "spnutils repo pr merge"].every((held) => forms.some((form) => form.held === held)) && !forms.some((form) => /^gh pr/.test(form.text)), JSON.stringify(forms.map((f) => f.text)));
ok(`[MKT.HOOKS.641] [${R}] a push, a release, a promotion and a merge down are not held`,
  !forms.some((form) => /^(?:git push|.*apps release|spnutils repo (?:promote|backmerge))/.test(form.text)) && heldOf(["git", "push", "-u", "origin", "x"]) === null
    && heldOf(["spnutils", "repo", "promote", "main"]) === null);

console.log("\n=== a near-miss of a held act is refused, naming the form, the runbook, the step and the allow rule");
for (const command of ["spnutils repo pr merge", "spnutils repo pr merge --dry-run", "cd /w/r && spnutils repo pr merge"]) {
  const v = verdict(command);
  ok(`[MKT.HOOKS.640] [${R}] [RULE.DEVEX.WORKSPACE.775] known-bad: \`${command}\` is refused: \`<n>\` is missing`,
    kind(v) === "deny" && v.deny.includes("spnutils repo pr merge <n>") && v.deny.includes("`<n>` is missing") && v.deny.includes("pr-and-merge")
      && v.deny.includes("`merge`") && v.deny.includes("`spnutils repo pr merge:*`"), JSON.stringify(v));
}

console.log("\n=== a raw pull request or AWS call is refused whatever its options, naming the spnutils form");
for (const [command, form] of [
  ["gh pr create --repo acme/x --head feat/y --title t --body b", "spnutils repo pr open"],
  ["gh pr create -R acme/x --base main --head develop", "spnutils repo promote <to>"],
  ["gh -R acme/x pr create --head feat/y", "spnutils repo pr open"],
  ["gh pr merge 602 --repo acme/spn-support-ts --merge --admin", "spnutils repo pr merge <n>"],
  ["gh -R acme/x pr merge 602 --merge --admin", "spnutils repo pr merge <n>"],
  ["cd /w/r && gh pr merge 602 --squash", "spnutils repo pr merge <n>"],
  ["aws s3 ls", "spnutils infra"],
  ["AWS_PROFILE=x aws sts get-caller-identity", "spnutils infra"],
  ["cd /w && aws ssm get-parameter --name k", "spnutils infra"],
]) {
  const v = verdict(command);
  ok(`[MKT.HOOKS.655] [${F}] known-bad: \`${command}\` is refused, naming \`${form}\``,
    kind(v) === "deny" && v.deny.includes("is not run raw") && v.deny.includes(F) && v.deny.includes(form), JSON.stringify(v));
}
ok(`[MKT.HOOKS.655] [${F}] a raw call is refused with no runbook read`, kind(formVerdict("gh pr merge 1 --repo a/b --merge --admin", [], floor)) === "deny");

console.log("\n=== the written form passes, with any other option after it, and so does what no runbook holds");
for (const command of [
  "spnutils repo pr open --base develop",
  "spnutils repo pr open --base develop --title \"a title with spaces\" --body \"b\"",
  "spnutils repo pr merge 602",
  "spnutils repo pr merge 602 --dry-run",
  "spnutils repo promote main",
  "spnutils repo promote main --from qa --dry-run",
  "cd /w/r && spnutils repo backmerge main",
  "spnutils repo agent-sync",
  "git push -u origin feat/042-x",
  "git push origin v1.2.3",
  "git -C /w/r push origin feat/x",
  "gh pr merge --help",
  "gh pr create --help",
  "aws --help",
  "gh pr view 602 -R acme/x",
  "gh pr checks 602 --repo acme/x",
  "git commit -F /tmp/m.txt -- a.ts",
  "spnutils apps release 1.2.3 --local",
  "echo \"gh pr merge 602 -R acme/x\"",
  "grep -rn aws-sdk src",
])
  ok(`[MKT.HOOKS.641] [${R}] \`${command}\` passes with no refusal`, kind(verdict(command)) !== "deny", JSON.stringify(verdict(command)));
{
  const v = verdict("spnutils repo pr open --base qa");
  ok(`[MKT.HOOKS.641] [${R}] a held act that keeps its form but matches no allow rule written for it is told, never refused`,
    kind(v) === "note" && v.note.includes("matches no allow rule") && v.note.includes("`spnutils repo pr open --base develop:*`"), JSON.stringify(v));
}

console.log("\n=== fails open");
ok(`[MKT.HOOKS.641] [${R}] with no runbook page, no held act is refused`, formVerdict("spnutils repo pr merge", [], floor) === null);
ok(`[MKT.HOOKS.641] [${R}] a runbook folder with no page reads as no form`, formsOf(loadRunbooks([mkdtempSync(join(tmpdir(), "spn-rbf-none-"))])).length === 0);
{
  const garbled = readFloor(workspace("{ not json"));
  const v = verdict("spnutils repo pr merge", garbled);
  ok(`[MKT.HOOKS.641] [${R}] a settings file that does not read leaves the refusal, with no allow rule named`,
    garbled.allow.length === 0 && kind(v) === "deny" && !v.deny.includes("The allow list names"), JSON.stringify(v));
}
{
  const writes = [];
  const was = process.stderr.write;
  process.stderr.write = (text) => { writes.push(String(text)); return true; };
  const found = ownRunbooks(mkdtempSync(join(tmpdir(), "spn-rbf-own-")));
  process.stderr.write = was;
  ok("[MKT.HOOKS.641] a bundle with no refs/runbooks above it says so in one line, and reads none", found.length === 0 && writes.length === 1 && writes[0].includes("no refs/runbooks"), JSON.stringify(writes));
}

console.log("\n=== the act is read however it is spelled");
ok("[MKT.HOOKS.641] an option before the verb is moved after it", program(["gh", "-R", "a/b", "pr", "merge", "1"]).join(" ") === "gh pr merge -R a/b 1"
  && program(["git", "-C", "/w", "push", "origin", "x"]).join(" ") === "git push -C /w origin x" && program(["X=1", "gh", "pr", "merge", "1"])[0] === "gh");
ok("[MKT.HOOKS.641] a command naming no raw call or held act does not apply", !applies("", "gh pr view 1") && applies("", "gh pr merge 1") && applies("", "gh -R a/b pr merge 1")
  && applies("", "spnutils repo pr open") && applies("", "aws s3 ls") && applies("", "x && aws") && !applies("", "grep aws-sdk .") && !applies("", "git push origin x")
  && !applies("", "spnutils repo promote main"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
