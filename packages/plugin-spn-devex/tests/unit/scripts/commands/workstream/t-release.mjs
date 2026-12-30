// `workstream release ship` calls `spnutils` in chain order (RULE.DEVEX.WORKSPACE.794): a bump and a release for each repository, then each package's release, then each deploy.
import { stepsOf } from "../../../../../src/scripts/commands/workstream/release.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const words = (step) => `${step.cwd ?? "-"}: ${step.words.join(" ")}`;

console.log("=== the commands a release runs, in chain order");
{
  const steps = stepsOf([{ repo: "spn-support-ts", version: "31.0.0" }, { repo: "spn-platform-ts", version: "minor" }], [{ repo: "spn-support-infra-pkg", value: "2.0.0" }], ["spn-support-docs"]).map(words);
  ok("[MKT.SCRIPTS.808] each repository is bumped, then released, in the order its version was named", steps.slice(0, 4).join(" | ") === "spn-support-ts: apps version bump 31.0.0 | spn-support-ts: apps release | spn-platform-ts: apps version bump minor | spn-platform-ts: apps release", steps.join(" | "));
  ok("[MKT.SCRIPTS.808] then an estate package's release, then each deploy", steps[4] === "-: infra release spn-support-infra-pkg 2.0.0" && steps[5] === "-: infra artifacts deploy --code spn-support-docs", steps.slice(4).join(" | "));
  ok("[MKT.SCRIPTS.808] a release with no repository runs no bump", stepsOf([], [], ["x"]).length === 1);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — release ship` : `\n  all ${total} passed — release ship`);
process.exit(failed ? 1 : 0);
