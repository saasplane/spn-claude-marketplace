// `checks/pass-whole.ts` — a pass is whole: source that changes with no docs seat or no test beside it is refused once for each head (MKT.HOOKS.637).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const { checkPassWhole, openParts } = await import("../../../../src/scripts/checks/pass-whole.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

/** A repository with `origin/develop` at one commit and the files given committed after it. */
function repo(files) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "spn-pass-whole-")));
  git(dir, "init", "-q", "-b", "develop");
  git(dir, "config", "user.email", "t@example.com"); git(dir, "config", "user.name", "t");
  writeFileSync(join(dir, "seed.txt"), "seed\n");
  git(dir, "add", "seed.txt"); git(dir, "commit", "-q", "-m", "seed");
  git(dir, "update-ref", "refs/remotes/origin/develop", "HEAD");
  git(dir, "checkout", "-q", "-b", "feat/x");
  for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); }
  git(dir, "add", "-A"); git(dir, "commit", "-q", "-m", "change");
  return dir;
}
const push = (dir) => ({ tool_name: "Bash", cwd: dir, tool_input: { command: "git push" } });

ok("[MKT.HOOKS.637] source with no docs and no test opens Docs and Tests", openParts(["packages/x/src/a.ts"]).join() === "Docs,Tests");
ok("[MKT.HOOKS.637] source with a doc seat and a test opens nothing", openParts(["x/src/a.ts", "docs/a.md", "x/tests/t-a.mjs"]).length === 0);
ok("[MKT.HOOKS.637] a docs-only change opens nothing", openParts(["docs/a.md"]).length === 0);
ok("[MKT.HOOKS.637] a generated file is not source", openParts(["x/src/dist/a.js", "x/src/refs/rules.json"]).length === 0);

const open = repo({ "pkg/src/a.ts": "export const a = 1;\n" });
const first = checkPassWhole(push(open));
ok("[MKT.HOOKS.637] red: the first push of source alone is refused naming Docs and Tests", Boolean(first?.deny) && /Docs and Tests/.test(first.deny), JSON.stringify(first));
ok("[MKT.HOOKS.637] the identical push at the same head passes", checkPassWhole(push(open)) === null);

const whole = repo({ "pkg/src/a.ts": "export const a = 1;\n", "docs/a.md": "# a\n", "pkg/tests/t-a.mjs": "// t\n" });
ok("[MKT.HOOKS.637] green: source with a docs seat and a test passes", checkPassWhole(push(whole)) === null);
ok("[MKT.HOOKS.637] a call that is no push is not read", checkPassWhole({ tool_name: "Bash", cwd: open, tool_input: { command: "git status" } }) === null);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
