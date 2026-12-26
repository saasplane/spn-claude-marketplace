// RESTATES: nothing. It carries no rule of its own: it reads the `program` a generated plugin file's stamp names, and the book states the stamp.
//
// The `program`-kind restatement: a plugin file written from a command line (`refs/commands.md` lists the plugin's own commands) names the
// program and the version it was written at, in the `restates.program` of its `spn:plugin` head.
//
//     spn-devex restates program check         does each such file name the version its plugin is at now?
//     spn-devex restates program write         write each plugin's `refs/commands.md` again, from the plugin's own command line
//
// `check` reads and writes nothing; `write` is the build's own step (`node scripts/build-plugins.mjs`), named here so a drift names its owed act.

import { relative } from "node:path";
import { type Action } from "../../../../../plugin-support-lib/src/lib/command.ts";
import { parse } from "../../lib/restates.ts";
import { pluginDocuments, programFindings } from "./check.ts";

export const describe = "the `program`-kind restatement — a generated file names the command line and the version it was written at";

function check(): number {
  const root = process.cwd();
  const findings: string[] = [];
  let named = 0;
  for (const path of pluginDocuments(root)) {
    const [block, broken] = parse(path);
    if (broken || block === null || !block.program) continue;
    named += 1;
    findings.push(...programFindings(relative(root, path), path, block));
  }
  for (const finding of findings) console.log(`DRIFT       ${finding}`);
  console.log(`${named} generated file(s) name a program · ${findings.length} drift`);
  return findings.length > 0 ? 1 : 0;
}

export const actions: Record<string, Action> = {
  check: {
    describe: "report each generated file whose program version is not the plugin's own, and write nothing",
    usage: "",
    run: () => check(),
  },
  write: {
    describe: "say which step writes the generated files: the plugins build writes each plugin's `refs/commands.md` from its own command line",
    usage: "",
    run: () => { console.log("run `node scripts/build-plugins.mjs`: it writes each plugin's refs/commands.md, and its head names the program and the version."); return 0; },
  },
};
