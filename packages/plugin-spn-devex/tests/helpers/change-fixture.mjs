// A throwaway repository a case changes, for the suites that read a change out of git.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const BASE = realpathSync(mkdtempSync(join(tmpdir(), "spn-devex-change-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

/** A repository whose first commit holds `files` (path to text), with the calls a case makes on it. */
export function repository(name, files = {}) {
  const dir = join(BASE, name);
  execFileSync("git", ["init", "-q", "-b", "main", dir]);
  const git = (...args) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { encoding: "utf8" });
  const put = (rel, text) => { const file = join(dir, rel); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); return file; };
  for (const [rel, text] of Object.entries({ "README.md": "x\n", ...files })) put(rel, text);
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  return { dir, git, put };
}

/** The PASS and FAIL lines of one suite, and its closing line. */
export function tally(name) {
  let total = 0, failed = 0;
  return {
    ok: (label, condition, detail = "") => {
      total += 1;
      if (condition) { console.log(`  PASS  ${label}`); return; }
      failed += 1;
      console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 900)}` : ""}`);
    },
    done: () => {
      console.log(failed ? `\n  ${failed} of ${total} FAILED — ${name}` : `\n  all ${total} passed — ${name}`);
      process.exit(failed ? 1 : 0);
    },
  };
}
