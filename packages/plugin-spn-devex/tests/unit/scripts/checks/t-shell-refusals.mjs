// `checks/shell-refusals.ts` — a recursive forced remove, a hard reset, an in-place sed, Prettier on Markdown and a push or commit inside a script are refused (RULE.DEVEX.WORKSPACE.758, .757, .318).
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkShellRefusals } = await import(join(CHECKS, "shell-refusals.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const dir = mkdtempSync(join(tmpdir(), "spn-shr-"));
const bash = (command) => ({ tool_name: "Bash", cwd: dir, tool_input: { command } });
const write = (file_path, content) => ({ tool_name: "Write", cwd: dir, tool_input: { file_path, content } });
const kind = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const R = "RULE.DEVEX.WORKSPACE.758";
const RM = "r" + "m";
const GIT = "gi" + "t";

console.log("=== refused");
for (const command of [`${RM} -rf build`, `${RM} -fr build`, `${RM} -r -f build`, `${RM} --recursive --force build`, `sudo ${RM} -rf /x`, `cd a && ${RM} -rf b`])
  ok(`[MKT.HOOKS.603] [${R}] known-bad: \`${command}\` is refused`, kind(checkShellRefusals(bash(command))) === "deny");
ok(`[MKT.HOOKS.603] [${R}] known-bad: a hard reset is refused`, kind(checkShellRefusals(bash(`${GIT} reset --hard origin/develop`))) === "deny");
ok(`[MKT.HOOKS.603] [${R}] known-bad: an in-place sed is refused`, kind(checkShellRefusals(bash("sed -i 's/a/b/' f.ts"))) === "deny" && kind(checkShellRefusals(bash("sed -i.bak s/a/b/ f.ts"))) === "deny");
ok("[MKT.HOOKS.604] known-bad: Prettier on a Markdown file is refused", kind(checkShellRefusals(bash("pnpm exec prettier --write docs/a.md"))) === "deny" && kind(checkShellRefusals(bash("npx prettier --check README.md"))) === "deny");
ok("[MKT.HOOKS.605] [RULE.DEVEX.WORKSPACE.318] known-bad: a shell script that pushes is refused when written", kind(checkShellRefusals(write("/x/ship.sh", `#!/bin/sh\n${GIT} push origin x\n`))) === "deny");
ok("[MKT.HOOKS.605] [RULE.DEVEX.WORKSPACE.318] known-bad: a script in a workstream's notes that commits is refused when written", kind(checkShellRefusals(write("/w/notes/N031/scripts/run.mjs", `run('${GIT} commit -m x')\n`))) === "deny");
ok("[MKT.HOOKS.605] [RULE.DEVEX.WORKSPACE.318] known-bad: a shell run with -c that pushes is refused", kind(checkShellRefusals(bash(`bash -c '${GIT} push origin x'`))) === "deny");
{
  const script = join(dir, "ship.sh");
  writeFileSync(script, `${GIT} push -u origin x\n`);
  ok("[MKT.HOOKS.605] [RULE.DEVEX.WORKSPACE.318] known-bad: running a script that pushes is refused", kind(checkShellRefusals(bash(`bash ${script}`))) === "deny");
}

console.log("\n=== passes");
ok(`[MKT.HOOKS.603] [${R}] a remove of one file, and a recursive remove with no force, pass`, kind(checkShellRefusals(bash(`${RM} a.txt`))) === "silent" && kind(checkShellRefusals(bash(`${RM} -r build`))) === "silent");
ok(`[MKT.HOOKS.603] [${R}] a reset without --hard, and sed without -i, pass`, kind(checkShellRefusals(bash(`${GIT} reset HEAD a.ts`))) === "silent" && kind(checkShellRefusals(bash("sed -n 1,5p f.ts"))) === "silent");
ok("[MKT.HOOKS.604] Prettier on a TypeScript file passes", kind(checkShellRefusals(bash("pnpm exec prettier --write src/a.ts"))) === "silent");
ok("[MKT.HOOKS.605] [RULE.DEVEX.WORKSPACE.318] a script that only reads git passes, and a comment naming a push passes", kind(checkShellRefusals(write("/x/a.sh", `# never ${GIT} push here\n${GIT} status\n`))) === "silent");
ok("[MKT.HOOKS.605] a TypeScript source file that names a push is not a script", kind(checkShellRefusals(write("/x/src/a.ts", `const c = '${GIT} push';\n`))) === "silent");
ok("[MKT.HOOKS.605] a typed push passes", kind(checkShellRefusals(bash(`${GIT} push -u origin x`))) === "silent");
ok("[MKT.HOOKS.606] [RULE.DEVEX.WORKSPACE.757] a program with a variable in front of it is noted, never refused", kind(checkShellRefusals(bash("NX_DAEMON=false pnpm exec nx build"))) === "note");
ok("[MKT.HOOKS.606] a plain assignment is not noted", kind(checkShellRefusals(bash("x=1"))) === "silent");
ok("[MKT.HOOKS.603] a call naming none of these does not apply", applies("", "ls -la") === false);

console.log(`\n${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`}`);
process.exit(failed ? 1 : 0);
