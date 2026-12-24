// The data half of `language check`: a design language reads no data (RULE.SUPPORT.SURFACE.628), its records are the datasets of the repository's
// `data/<code>/`, and what a dataset must be is `spnutils data dataset check`'s to say, through the file provider every site reads by
// (RULE.SUPPORT.APPS.323, RULE.SUPPORT.APPS.324). This helper runs that command from the repository and turns its refusals into problems.
// Support ships `data dataset` (it was `repo dataset` before); an older spnutils answers an unknown command, and the half says so and checks nothing.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spnutils } from "./_trees/render.ts";

/** The codes of the repository's datasets in the fixed form: each `data/<code>/` that holds a `dataset.json`. */
export function datasetCodes(repository: string): string[] {
  const data = join(repository, "data");
  if (!existsSync(data)) return [];
  return readdirSync(data, { withFileTypes: true }).filter((one) => one.isDirectory() && existsSync(join(data, one.name, "dataset.json"))).map((one) => one.name).sort();
}

export type DatasetHalf = { codes: string[]; problems: string[]; notes: string[] };

/** Runs `spnutils data dataset check` from the repository when it holds a dataset in the fixed form; changes nothing the command does not write back in its fixed form. */
export function checkDatasets(repository: string | null): DatasetHalf {
  const half: DatasetHalf = { codes: [], problems: [], notes: [] };
  if (!repository) return half;
  half.codes = datasetCodes(repository);
  if (!half.codes.length) return half;
  const run = spawnSync(spnutils(), ["data", "dataset", "check"], { cwd: repository, encoding: "utf8" });
  const said = `${run.stdout ?? ""}${run.stderr ?? ""}`.split("\n").map((line) => line.trim()).filter(Boolean);
  if (run.error) { half.notes.push(`note: \`spnutils data dataset check\` did not run (${run.error.message}); the datasets ${half.codes.join(", ")} were not checked`); return half; }
  if (/unknown command/i.test(said.join(" "))) { half.notes.push(`note: this spnutils has no \`data dataset\` (it predates the \`data\` commands); the datasets ${half.codes.join(", ")} were not checked`); return half; }
  if (run.status !== 0) half.problems.push(...(said.length ? said : [`\`spnutils data dataset check\` exited ${run.status}`]).map((line) => `dataset: ${line}`));
  return half;
}
