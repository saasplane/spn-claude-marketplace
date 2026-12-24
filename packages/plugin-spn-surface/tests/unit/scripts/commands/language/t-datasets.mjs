// `language check`'s data half (RULE.SUPPORT.SURFACE.629): the repository's datasets in the fixed form are `spnutils data dataset check`'s to read.
// A fake spnutils stands in for it, so the proof is what the half does with its answer, not the command itself.
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SRC = resolve(import.meta.dirname, "..", "..", "..", "..", "..", "src");
const { checkDatasets, datasetCodes } = await import(pathToFileURL(join(SRC, "scripts", "commands", "language", "_datasets.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 500)}` : ""}`);
};
const root = mkdtempSync(join(tmpdir(), "t-language-datasets-"));
process.on("exit", () => rmSync(root, { recursive: true, force: true }));
const put = (file, text) => { mkdirSync(resolve(file, ".."), { recursive: true }); writeFileSync(file, text); };
const fake = (name, body) => { const file = join(root, name); put(file, `#!/bin/sh\n${body}\n`); chmodSync(file, 0o755); return file; };

console.log("=== language check — the data half calls data dataset check");
const repo = join(root, "repo");
put(join(repo, "data", "datasets", "atelier", "dataset.json"), "{}");
put(join(repo, "data", "datasets", "old", "index.json"), "{}");
ok("a folder with a dataset.json is a dataset in the fixed form, and one with an index.json is not", datasetCodes(repo).join() === "atelier", datasetCodes(repo).join());
ok("a repository with no data folder holds no dataset", datasetCodes(join(root, "none")).length === 0);

process.env.SPN_SURFACE_SPNUTILS = fake("clean", 'echo "checked [atelier], clean"; exit 0');
const clean = checkDatasets(repo);
ok("a clean answer is no problem and no note", clean.codes.join() === "atelier" && !clean.problems.length && !clean.notes.length, JSON.stringify(clean));

process.env.SPN_SURFACE_SPNUTILS = fake("refuse", 'echo "atelier/records/org.json: a linked id its record type does not hold"; exit 1');
const refused = checkDatasets(repo);
ok("a refusal comes back as a problem naming its words", refused.problems.length === 1 && refused.problems[0].startsWith("dataset: atelier/records/org.json"), JSON.stringify(refused));

process.env.SPN_SURFACE_SPNUTILS = fake("asked", `echo "$@" > "${join(root, "asked.txt")}"`);
checkDatasets(repo);
ok("the data half asks `spnutils data dataset check`, the group that replaced `repo dataset`", readFileSync(join(root, "asked.txt"), "utf8").trim() === "data dataset check", readFileSync(join(root, "asked.txt"), "utf8"));

process.env.SPN_SURFACE_SPNUTILS = fake("older", 'echo "unknown command \\`data\\`"; exit 1');
const older = checkDatasets(repo);
ok("an spnutils with no `data dataset` is a note that nothing was checked, never a problem", !older.problems.length && older.notes.length === 1 && /predates the `data` commands/.test(older.notes[0]), JSON.stringify(older));

process.env.SPN_SURFACE_SPNUTILS = join(root, "absent");
const absent = checkDatasets(repo);
ok("an spnutils that does not run is a note, never a problem", !absent.problems.length && absent.notes.length === 1, JSON.stringify(absent));

process.env.SPN_SURFACE_SPNUTILS = fake("never", "exit 1");
ok("a repository with no dataset in the fixed form is not asked", !checkDatasets(join(root, "none")).problems.length && !checkDatasets(null).codes.length);

console.log(failed ? `\n  ${failed} of ${total} FAILED` : `\n  all ${total} passed`);
process.exit(failed ? 1 : 0);
