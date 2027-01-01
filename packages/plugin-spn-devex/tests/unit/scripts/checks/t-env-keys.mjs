// `checks/env-keys.ts` — a commit that adds a required key to an app's env file is refused while the keep region lacks it, naming the
// key and its `env set`; a key the region holds, empty or set, passes; after an `env set` the reply is told to name the keys still unset
// (RULE.DEVEX.UTILS.548).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { applies, checkEnvKeys, envFileRefusal, envSetNote, keepKeys, requiredAdded } = await import(join(CHECKS, "env-keys.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.UTILS.548";
const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

// A saasplane env whose keep region holds one key empty and one commented out; no value is a real one.
const seat = join(mkdtempSync(join(tmpdir(), "spn-envk-")), ".spnenv");
writeFileSync(seat, [
  "# spnutils:producer:begin", "PRODUCER_ONLY=x", "# spnutils:producer:end",
  "# ┌ spnutils:keep:begin", "# App - HRG", "HRG_API_DB_PASSWORD=", "# HRG_API_OLD_TOKEN=", "# └ spnutils:keep:end", "",
].join("\n"));

/** A repository whose staged change adds the env lines given to an app's env file. */
const staged = (lines, path = "apps/service-api/envs/local.env") => {
  const dir = mkdtempSync(join(tmpdir(), "spn-envk-repo-"));
  git(dir, "init", "-q");
  mkdirSync(join(dir, path, ".."), { recursive: true });
  writeFileSync(join(dir, path), `${lines.join("\n")}\n`);
  git(dir, "add", "-A");
  return dir;
};
const verdict = (dir, command = "git commit -F m.txt -- apps") => checkEnvKeys({ tool_name: "Bash", tool_input: { command }, cwd: dir }, seat);

console.log("=== the keep region and the staged diff are read");
ok(`[MKT.HOOKS.644] [${R}] the keep region's key names are read, set, empty or commented, and no other region's`,
  JSON.stringify([...keepKeys("# spnutils:keep:begin\nA=\n# B=x\n# spnutils:keep:end\nC=1\n")]) === JSON.stringify(["A", "B"]));
ok(`[MKT.HOOKS.644] [${R}] a staged required key in an app's env file is read; a plain key and another file are not`,
  JSON.stringify(requiredAdded("+++ b/apps/x/envs/local.env\n+X_PASSWORD=   # REQUIRED in shell profile\n+X_HOST=h\n+++ b/README.md\n+Y=  # REQUIRED in shell profile\n"))
    === JSON.stringify([{ key: "X_PASSWORD", file: "apps/x/envs/local.env" }]));
ok(`[MKT.HOOKS.644] [${R}] only a commit applies`, applies("", "git commit -m x") && !applies("", "git push origin x"));

console.log("\n=== a required key the keep region lacks is refused");
const lacking = verdict(staged(["HRG_API_NEW_SECRET=   # REQUIRED in shell profile"]));
ok(`[MKT.HOOKS.644] [${R}] the refusal names the key, its file and the env set that provisions it`,
  Boolean(lacking?.deny) && lacking.deny.includes("HRG_API_NEW_SECRET") && lacking.deny.includes("spnutils workspace env set HRG_API_NEW_SECRET") &&
  lacking.deny.includes("envs/local.env") && lacking.deny.includes(R), JSON.stringify(lacking));

const gained = (key) => envFileRefusal("/r/apps/service-api/envs/local.env", `${key}=   # REQUIRED in shell profile`, seat);
ok(`[MKT.HOOKS.644] [${R}] the verify step reads the same refusal from the lines a file gains`,
  Boolean(gained("HRG_API_NEW_SECRET")?.includes("HRG_API_NEW_SECRET")) && gained("HRG_API_DB_PASSWORD") === null, gained("HRG_API_NEW_SECRET") ?? "");

const tracked = staged(["HRG_API_HOST=localhost"]);
git(tracked, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-q", "-m", "first");
writeFileSync(join(tracked, "apps/service-api/envs/local.env"), "HRG_API_HOST=localhost\nHRG_API_LATE_SECRET=  # REQUIRED in shell profile\n");
const all = verdict(tracked, "git commit -am late");
ok(`[MKT.HOOKS.644] [${R}] a commit -a reads the tracked change it commits, not only what is staged`,
  Boolean(all?.deny) && all.deny.includes("HRG_API_LATE_SECRET"), JSON.stringify(all));
ok(`[MKT.HOOKS.645] [${R}] an env file outside apps/<app>/envs/ is not an app's, as env check reads it`,
  verdict(staged(["X_TOKEN=  # REQUIRED in shell profile"], "tools/envs/local.env")) === null);

console.log("\n=== what passes");
ok(`[MKT.HOOKS.645] [${R}] a required key the keep region holds empty passes`, verdict(staged(["HRG_API_DB_PASSWORD=   # REQUIRED in shell profile"])) === null);
ok(`[MKT.HOOKS.645] [${R}] a required key the keep region holds commented out passes`, verdict(staged(["HRG_API_OLD_TOKEN=  # REQUIRED in shell profile"])) === null);
ok(`[MKT.HOOKS.645] [${R}] a key not marked required passes`, verdict(staged(["HRG_API_HOST=localhost"])) === null);
ok(`[MKT.HOOKS.645] [${R}] no saasplane env on the machine passes`,
  checkEnvKeys({ tool_name: "Bash", tool_input: { command: "git commit -m x" }, cwd: staged(["Z_KEY=  # REQUIRED in shell profile"]) }, join(tmpdir(), "no-such-seat")) === null);

console.log("\n=== the note after env set");
ok(`[MKT.HOOKS.646] [${R}] an env set is told to name the keys still unset in one Needs you line`,
  (envSetNote({ tool_name: "Bash", tool_input: { command: "spnutils workspace env set HRG_API_NEW_SECRET" } }) ?? "").includes("Needs you"));
ok(`[MKT.HOOKS.646] [${R}] any other command is told nothing`, envSetNote({ tool_name: "Bash", tool_input: { command: "spnutils workspace env show" } }) === null);

console.log(`\n${total - failed}/${total} passed`);
if (failed) process.exit(1);
