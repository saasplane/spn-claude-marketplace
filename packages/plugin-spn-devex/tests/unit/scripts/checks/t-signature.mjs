// `checks/signature.ts` — a commit message ends with the session's trailer, and a pull request is made with its repository, its branch and its closing line (RULE.DEVEX.WORKSPACE.756).
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkSignature } = await import(join(CHECKS, "signature.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const dir = mkdtempSync(join(tmpdir(), "spn-sig-"));
const bash = (command) => ({ tool_name: "Bash", cwd: dir, tool_input: { command } });
const kind = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const C = "git " + "commit";
const TRAILER = "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>";
const LINE = "🤖 Generated with [Claude Code](https://claude.com/claude-code)";

console.log("=== a commit message ends with the session's trailer");
{
  const bare = checkSignature(bash(`${C} -m "feat: a" -- a.ts`));
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] known-bad: a commit message with no trailer is refused, naming the line", kind(bare) === "deny" && bare.deny.includes("Co-Authored-By"), JSON.stringify(bare));
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] a commit message that ends with the trailer passes", kind(checkSignature(bash(`${C} -m "feat: a\n\n${TRAILER}" -- a.ts`))) === "silent");
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] a heredoc message that ends with the trailer passes", kind(checkSignature(bash(`${C} -m "$(cat <<'EOF'\nfeat: a\n\n${TRAILER}\nEOF\n)" -- a.ts`))) === "silent");
  const file = join(dir, "msg.txt");
  writeFileSync(file, `feat: a\n\n${TRAILER}\n`);
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] a message file that ends with the trailer passes", kind(checkSignature(bash(`${C} -F ${file} -- a.ts`))) === "silent");
  writeFileSync(file, "feat: a\n");
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] known-bad: a message file with no trailer is refused", kind(checkSignature(bash(`${C} -F ${file} -- a.ts`))) === "deny");
  const buried = checkSignature(bash(`${C} -m "feat: a\n\n${TRAILER}\n\nmore words after it" -- a.ts`));
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] known-bad: a trailer in the middle of the message, with words after it, is refused", kind(buried) === "deny" && buried.deny.includes("ends with"), JSON.stringify(buried));
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] a trailer followed only by blank lines passes", kind(checkSignature(bash(`${C} -m "feat: a\n\n${TRAILER}\n\n" -- a.ts`))) === "silent");
  ok("[MKT.HOOKS.601] [RULE.DEVEX.WORKSPACE.756] two -m words, the second the trailer, pass", kind(checkSignature(bash(`${C} -m "feat: a" -m "${TRAILER}" -- a.ts`))) === "silent");
  ok("[MKT.HOOKS.601] an amend that keeps its message has none to read and passes", kind(checkSignature(bash(`${C} --amend --no-edit -- a.ts`))) === "silent");
  ok("[MKT.HOOKS.601] a call that is not a commit is not read", applies("", "git status") === false);
}

console.log("\n=== a pull request's body ends with the line");
{
  const body = `fix it\n\n${LINE}`;
  const full = `spnutils repo pr open --base develop --title "t" --body "${body}"`;
  ok("[MKT.HOOKS.602] [RULE.DEVEX.WORKSPACE.756] a pull request whose body ends with the closing line passes", kind(checkSignature(bash(full))) === "silent", JSON.stringify(checkSignature(bash(full))));
  const bare = checkSignature(bash("spnutils repo pr open --base develop --title t --body \"fix it\""));
  ok("[MKT.HOOKS.602] [RULE.DEVEX.WORKSPACE.756] known-bad: a pull request body without the closing line is refused", kind(bare) === "deny" && bare.deny.includes("Generated with"), JSON.stringify(bare));
  ok("[MKT.HOOKS.602] [RULE.DEVEX.WORKSPACE.756] known-bad: a pull request with no body is refused", kind(checkSignature(bash("spnutils repo pr open --base develop"))) === "deny");
  const file = join(dir, "body.md");
  writeFileSync(file, body);
  ok("[MKT.HOOKS.602] a body read from a file that ends with the closing line passes", kind(checkSignature(bash(`spnutils repo pr open --title t --body "$(cat ${file})"`))) === "silent");
  writeFileSync(join(dir, "plain.md"), "fix it");
  ok("[MKT.HOOKS.602] known-bad: a body read from a file without the closing line is refused", kind(checkSignature(bash(`spnutils repo pr open --title t --body "$(cat ${join(dir, "plain.md")})"`))) === "deny");
  ok("[MKT.HOOKS.602] a heredoc body that ends with the closing line passes", kind(checkSignature(bash(`spnutils repo pr open --title t --body "$(cat <<'EOF'\n${body}\nEOF\n)"`))) === "silent");
  ok("[MKT.HOOKS.602] a dry run opens nothing and is not read, and a raw gh pr create is left to runbook-form",
    kind(checkSignature(bash("spnutils repo pr open --dry-run"))) === "silent" && applies("", "gh pr create --repo a/b --head c") === false);
}

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
