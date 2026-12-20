// `checks/worktree-add.ts` — a raw `git worktree add` is refused, naming `spnutils workspace worktree add` (RULE.DEVEX.WORKSPACE.673).
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkWorktreeAdd } = await import(join(CHECKS, "worktree-add.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const bash = (command) => ({ tool_name: "Bash", cwd: "/tmp", tool_input: { command } });
const kind = (verdict) => (verdict?.deny ? "deny" : "silent");

console.log("=== raw additions");
for (const command of ["git worktree add ../x feat/y", "git -C repo worktree add -b feat/y ../y", "cd a && git worktree add ../x", "git -c core.x=1 worktree add ../x"]) {
  const verdict = checkWorktreeAdd(bash(command));
  ok(`\`${command}\` is refused, naming the workspace command`, kind(verdict) === "deny" && verdict.deny.includes("spnutils workspace worktree add"), JSON.stringify(verdict));
}

console.log("\n=== what passes");
for (const command of ["git worktree list", "git worktree remove ../x", "spnutils workspace worktree add 042 N001", "echo \"git worktree add\"", "git status"])
  ok(`\`${command}\` passes`, kind(checkWorktreeAdd(bash(command))) === "silent");
ok("a tool that is not Bash is not read", kind(checkWorktreeAdd({ tool_name: "Write", tool_input: { command: "git worktree add x" } })) === "silent");
ok("a command naming no worktree does not apply", !applies("", "git status") && applies("", "git worktree list"));

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
