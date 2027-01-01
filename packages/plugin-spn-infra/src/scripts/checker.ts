// RESTATES: spn-foundation docs/04-capabilities/01-devex/03-agent/01-agent/02-review-gates.md § Verify each commit
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The door the verify step opens in this plugin: a changed file in, the faults the estate's checks find out. It runs every subject the write
// hook runs, on the lines the change adds, apart from the two below.
//
// THE RENDERING SUBJECT IS LEFT OUT. It refuses a hand on built output, and a commit cannot tell a hand from the build.
// `secrets` IS ASKED OF EVERY FILE IN EVERY REPOSITORY, because a secret is one wherever it is written. Its message never holds the value.
import type { ChangedFile, Checked, CheckFinding } from "../../../plugin-support-lib/src/lib/checker.ts";
import { findingsOf } from "../../../plugin-support-lib/src/lib/checker.ts";
import { subjects } from "./checks/subjects.ts";
import { RULES as SECRETS } from "./lib/laws/no-secrets.ts";

/** The files an estate is declared and built from, which the manifest subject has an opinion about. */
const ESTATE = /\.(?:json|tf|hcl|tfvars|tftpl)$/;
/** Subjects that read a whole declaration, or its path: the added lines alone are no JSON. */
const WHOLE = new Set(["organization-names", "test-tree-shape", "harness-manifest-identity"]);

/** The faults a change brings to one file, or null where no estate check reads it. */
export async function check(file: ChangedFile): Promise<Checked> {
  const found: CheckFinding[] = [];
  const secret = new Set(secrets(file).map((one) => one.message));
  for (const subject of await subjects(true)) {
    if (subject.group === "rendering") continue;
    const whole = WHOLE.has(subject.name);
    const now = subject.validate(file.path, whole ? file.after : file.added);
    const was = whole && file.before !== null ? subject.validate(file.path, file.before) : null;
    found.push(...findingsOf(subject.name, now, { was }).filter((one) => !secret.has(one.message)));
  }
  return found.length || ESTATE.test(file.path) ? found : null;
}

/** Secret material among the lines a change adds. */
export function secrets(file: ChangedFile): CheckFinding[] {
  return SECRETS.flatMap((rule) => (rule.applies(file.path) ? findingsOf("secret", rule.run(file.path, file.added)) : []));
}
