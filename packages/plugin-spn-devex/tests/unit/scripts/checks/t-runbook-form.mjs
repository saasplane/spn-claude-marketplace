// `checks/runbook-form.ts` — a held act whose form's named parts are not written as written (a short `-R`, a part missing, the parts out of
// order) is refused with the form, the runbook, the step and the allow rule named; every other option passes (RULE.DEVEX.WORKSPACE.776, .775).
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
const MERGE = "gh pr merge <n> --repo <org>/<repo> --merge --admin";

// A workspace whose local settings hold the developer's merge grants, as a builder's do.
const workspace = (local) => {
  const ws = mkdtempSync(join(tmpdir(), "spn-rbf-"));
  mkdirSync(join(ws, ".claude"));
  writeFileSync(join(ws, ".claude", "settings.local.json"), local);
  return ws;
};
const floor = readFloor(workspace(JSON.stringify({ permissions: { allow: [
  "Bash(gh pr merge * --repo acme/* --merge --admin)", "Bash(gh pr merge * --repo acme/* --rebase --admin)", "Bash(gh pr create:*)", "Bash(git push:*)"] } })));

// The plugins' own runbook pages, as the build copies them from the book.
const forms = formsOf(loadRunbooks([join(CHECKS, "..", "..", "refs", "runbooks"), join(CHECKS, "..", "..", "..", "..", "plugin-spn-apps", "src", "refs", "runbooks")]));
const verdict = (command, f = floor) => formVerdict(command, forms, f);
const kind = (v) => (v?.deny ? "deny" : v?.note ? "note" : "silent");

console.log("=== the forms are read from the runbooks");
ok(`[MKT.HOOKS.640] [${R}] the runbooks write a form for each held act`,
  ["gh pr create", "gh pr merge"].every((held) => forms.some((form) => form.held === held)) && !forms.some((form) => /spnutils repo/.test(form.text)), JSON.stringify(forms.map((f) => f.text)));
ok(`[MKT.HOOKS.641] [${R}] a push and a release are not held`, !forms.some((form) => /^(?:git push|.*apps release)/.test(form.text)) && heldOf(["git", "push", "-u", "origin", "x"]) === null);

console.log("\n=== a near-miss is refused, naming the form, the runbook, the step and the allow rule");
for (const [command, why] of [
  ["gh pr merge 602 -R acme/spn-support-ts --merge --admin", "`-R` is written `--repo`"],
  ["gh -R acme/x pr merge 602 --merge --admin", "`-R` is written `--repo`"],
  ["gh pr merge 602 --merge --admin", "`--repo <org>/<repo>` is missing"],
  ["gh pr merge 602 --merge --admin --repo acme/x", "out of the written order"],
  ["gh pr merge 602 --repo acme/x --admin --merge", "out of the written order"],
  ["gh pr merge 602 --repo acme/x --squash --admin", "`--merge` is missing"],
  ["gh pr merge 602 --repo acme/x --merge", "`--admin` is missing"],
  ["gh pr merge --repo acme/x --merge --admin", "`<n>` is missing"],
  ["cd /w/r && gh pr merge 602 -R acme/x --merge --admin", "`-R` is written `--repo`"],
]) {
  const v = verdict(command);
  ok(`[MKT.HOOKS.640] [${R}] [RULE.DEVEX.WORKSPACE.775] known-bad: \`${command}\` is refused: ${why}`,
    kind(v) === "deny" && v.deny.includes(MERGE) && v.deny.includes(why) && v.deny.includes("pr-and-merge") && v.deny.includes("`merge`")
      && v.deny.includes("`gh pr merge * --repo acme/* --merge --admin`") && v.deny.includes("other options the command accepts may follow"), JSON.stringify(v));
}
for (const [command, form] of [
  ["gh pr create -R acme/x --head feat/y --title t --body b", "gh pr create --repo <org>/<repo> --head <branch>"],
  ["gh pr create --repo acme/x --title t --body b", "gh pr create --repo <org>/<repo> --head <branch>"],
  ["gh pr create --head feat/y --repo acme/x --title t --body b", "gh pr create --repo <org>/<repo> --head <branch>"],
]) {
  const v = verdict(command);
  ok(`[MKT.HOOKS.640] [${R}] known-bad: \`${command}\` is refused, naming \`${form}\``, kind(v) === "deny" && v.deny.includes(form), JSON.stringify(v));
}

console.log("\n=== the written form passes, with any other option after it, and so does what no runbook holds");
for (const command of [
  "gh pr merge 602 --repo acme/spn-support-ts --merge --admin",
  "gh pr merge 602 --repo acme/x --rebase --admin",
  "gh pr create --repo acme/x --head feat/042-x --title \"a title with spaces\" --body \"b\"",
  "gh pr create --repo acme/x --head feat/042-x --title t --body-file /tmp/body.md",
  "gh pr create --repo acme/x --head feat/042-x --base develop --draft --label bug --title t --body b",
  "git push -u origin feat/042-x",
  "git push origin v1.2.3",
  "git push origin --tags",
  "git -C /w/r push origin feat/x",
  "gh pr merge --help",
  "gh pr view 602 -R acme/x",
  "git commit -F /tmp/m.txt -- a.ts",
  "spnutils apps release 1.2.3 --local",
  "echo \"gh pr merge 602 -R acme/x\"",
])
  ok(`[MKT.HOOKS.641] [${R}] \`${command}\` passes with no refusal`, kind(verdict(command)) !== "deny", JSON.stringify(verdict(command)));
{
  const v = verdict("gh pr merge 602 --repo acme/x --merge --admin --delete-branch");
  ok(`[MKT.HOOKS.641] [${R}] a merge that keeps its form but adds a word the grant does not take is told, never refused`,
    kind(v) === "note" && v.note.includes("matches no allow rule") && v.note.includes("`gh pr merge * --repo acme/* --merge --admin`"), JSON.stringify(v));
}

console.log("\n=== a git operation runs as git or gh, never through a spnutils wrapper");
for (const [command, form] of [
  ["spnutils repo promote main", "gh pr create --repo <org>/<repo> --base <to> --head <from>"],
  ["spnutils repo promote main --from qa --dry-run", "gh pr create --repo <org>/<repo> --base <to> --head <from>"],
  ["cd /w/r && spnutils repo backmerge main", "--base <lower> --head <upper>"],
  ["spnutils repo backmerge qa --dry-run", "qa → develop"],
]) {
  const v = formVerdict(command, [], floor);
  ok(`[MKT.HOOKS.655] [RULE.DEVEX.FUNCTION.146] known-bad: \`${command}\` is refused whatever its options, naming the gh form`,
    kind(v) === "deny" && v.deny.includes("never through a `spnutils` wrapper") && v.deny.includes(form) && v.deny.includes("pr-and-merge"), JSON.stringify(v));
}
ok("[MKT.HOOKS.655] [RULE.DEVEX.FUNCTION.146] a wrapper's help and another repo command pass",
  kind(formVerdict("spnutils repo promote --help", forms, floor)) !== "deny" && kind(formVerdict("spnutils repo agent-sync", forms, floor)) !== "deny");

console.log("\n=== fails open");
ok(`[MKT.HOOKS.641] [${R}] with no runbook page, nothing is refused`, formVerdict("gh pr merge 602 -R acme/x --merge --admin", [], floor) === null);
ok(`[MKT.HOOKS.641] [${R}] a runbook folder with no page reads as no form`, formsOf(loadRunbooks([mkdtempSync(join(tmpdir(), "spn-rbf-none-"))])).length === 0);
{
  const garbled = readFloor(workspace("{ not json"));
  const v = verdict("gh pr merge 602 -R acme/x --merge --admin", garbled);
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
ok("[MKT.HOOKS.641] a command naming no held act does not apply", !applies("", "gh pr view 1") && applies("", "gh pr merge 1") && applies("", "gh -R a/b pr merge 1") && !applies("", "git push origin x"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
