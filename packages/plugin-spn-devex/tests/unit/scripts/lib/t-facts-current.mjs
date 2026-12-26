// `lib/facts-current.ts` — a fact read once is read once: a read of a file whose recorded fact still holds is found, and a changed file is not.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { currentFactFor } = await import(join(LIB, "facts-current.ts"));
const W = await import(join(LIB, "window.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const ROOT = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-facts-")));
process.on("exit", () => rmSync(ROOT, { recursive: true, force: true }));
const git = (...args) => execFileSync("git", ["-C", join(ROOT, "spn-x"), ...args], { encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" } });
mkdirSync(join(ROOT, "spn-x"), { recursive: true });
writeFileSync(join(ROOT, "spn-x", "a.md"), "one\n");
writeFileSync(join(ROOT, "spn-x", "b.md"), "two\n");
git("init", "-q"); git("add", "."); git("commit", "-q", "-m", "x");
const commit = git("rev-parse", "--short=8", "HEAD").trim();
const ws = join(ROOT, ".spndevex", "workstreams", "open", "001-w");
mkdirSync(join(ws, "arcs", "N001"), { recursive: true });
mkdirSync(join(ROOT, ".spndevex", ".debug", "sessions", "s1"), { recursive: true });
writeFileSync(join(ROOT, ".spndevex", ".debug", "sessions", "s1", "window.json"), JSON.stringify({ workstreams: {}, wrote: {}, told: {}, repos: {}, goes: {} }));
writeFileSync(join(ws, "arcs", "N001", "state.json"), "{}");
writeFileSync(join(ws, "arcs", "N001", "facts.jsonl"), [
  { v: 1, id: "f1", fact: "a holds one", source: "spn-x/a.md:1", commit, readAt: "now", usedBy: [] },
  { v: 1, id: "f2", fact: "b holds two", source: "spn-x/b.md", commit, readAt: "now", usedBy: [] },
].map((row) => JSON.stringify(row)).join("\n") + "\n");
W.bindNamed(ROOT, "s1", "001-w", "prompt");

ok("[RULE.DEVEX.AGENT.228] a file whose fact still holds is found, with the fact", currentFactFor(ROOT, "s1", join(ROOT, "spn-x", "a.md"))?.id === "f1");
ok("a source with a line number is the same file", currentFactFor(ROOT, "s1", join(ROOT, "spn-x", "a.md"))?.fact === "a holds one");
writeFileSync(join(ROOT, "spn-x", "b.md"), "two changed\n");
ok("a file changed since its commit has no current fact, so it is read", currentFactFor(ROOT, "s1", join(ROOT, "spn-x", "b.md")) === null);
ok("a file no fact names has none", currentFactFor(ROOT, "s1", join(ROOT, "spn-x", "c.md")) === null);
ok("a path outside the workspace has none", currentFactFor(ROOT, "s1", "/etc/hosts") === null);
const began = performance.now();
for (let i = 0; i < 20; i += 1) currentFactFor(ROOT, "s1", join(ROOT, "spn-x", "a.md"));
ok(`a read costs well under 50 ms (measured ${((performance.now() - began) / 20).toFixed(1)} ms)`, (performance.now() - began) / 20 < 50);

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
