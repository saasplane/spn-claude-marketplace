// `lib/plan-check.ts` — how the open orders of a go run one after another and side by side: faults refuse the start, warnings are said.
import { appendFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";

const { planFindings, findingLines } = await import(join(LIB, "plan-check.ts"));
const { planLines, releasePlan } = await import(join(LIB, "record-lifecycle.ts"));
const { newOrder } = await import(join(LIB, "order-records.ts"));

let failed = 0, total = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

/** A throwaway records folder holding the changes and orders of one workstream, written as files. */
function records(orders, extra = []) {
  const root = mkdtempSync(join(tmpdir(), "spn-plan-"));
  const put = (folder, one) => { mkdirSync(join(root, folder), { recursive: true }); writeFileSync(join(root, folder, `${one.id}.json`), JSON.stringify(one)); };
  orders.forEach(({ n, repo, steps = 2, files = [], after = [], change = n }) => {
    put("workstreams-change", { id: String(change), workstreamId: "1", isActive: true, status: "PLANNED", decisionIds: [] });
    const base = newOrder("1", String(change), n, { title: `t${n}`, repo });
    put("workstreams-order", {
      ...base, dependsOn: after.map((each) => `1-O${each}`),
      steps: Array.from({ length: steps }, (_, at) => ({ ...base.steps[0], text: `s${at}`, status: "TODO" })),
      patch: files.map((path) => ({ kind: "WRITE", formReason: "by hand", repo, path })),
    });
  });
  for (const { folder, one } of extra) put(folder, one);
  return root;
}
const check = (...args) => planFindings(records(...args), "1");

const two = records([{ n: 1, repo: "spn-a" }, { n: 2, repo: "spn-a" }, { n: 3, repo: "spn-b" }]);
const printed = planLines(releasePlan(two, "1").waves)[0];
ok("[RULE.DEVEX.WORKSPACE.316] two orders of one repository are printed as taking turns, never as side by side", printed.includes("1-O1 then 1-O2 take turns in spn-a") && printed.includes("in parallel"), printed);
ok("[RULE.DEVEX.WORKSPACE.316] one repository alone is not side by side at all", !planLines(releasePlan(records([{ n: 1, repo: "spn-a" }, { n: 2, repo: "spn-a" }]), "1").waves)[0].includes("in parallel"));

const same = check([{ n: 1, repo: "spn-a", files: ["src/x.ts"] }, { n: 2, repo: "spn-a", files: ["src/x.ts"] }]);
ok("two orders with no dependency that name one file are a fault naming both and the file", same.faults.some((one) => one.includes("1-O1 and 1-O2") && one.includes("spn-a:src/x.ts")), same.faults.join("\n"));
ok("a dependency between them ends the fault", check([{ n: 1, repo: "spn-a", files: ["src/x.ts"] }, { n: 2, repo: "spn-a", files: ["src/x.ts"], after: [1] }]).faults.length === 0);

const long = check([{ n: 1, repo: "spn-a", steps: 9, files: ["api/a.ts", "web/b.ts"] }, { n: 2, repo: "spn-b", steps: 2, after: [1] }, { n: 3, repo: "spn-c", steps: 2 }, { n: 4, repo: "spn-d", steps: 2 }]);
ok("the longest chain is named, by open steps", long.chain.join(",") === "1-O1,1-O2" && long.lines[0].includes("by open steps"), JSON.stringify(long));
ok("a heavy order on the chain is warned, with its files' groups", long.warnings.some((one) => one.startsWith("1-O1 is on the longest chain") && one.includes("api (1)") && one.includes("web (1)")), long.warnings.join("\n"));
ok("a warning is no fault", long.faults.length === 0);

const turns = check([{ n: 1, repo: "spn-a", steps: 3 }, { n: 2, repo: "spn-a", steps: 3 }, { n: 3, repo: "spn-b", steps: 4 }]);
ok("[RULE.DEVEX.WORKSPACE.316] turns in one repository count into the chain", turns.chain.join(",") === "1-O1,1-O2", turns.chain.join(","));

const wait = [{ n: 1, repo: "spn-a" }, { n: 2, repo: "spn-b", after: [1] }];
ok("a wait with nothing shared is asked why", check(wait).warnings.some((one) => one.includes("why does it wait?")));
const said = records(wait);
mkdirSync(join(said, "workstreams-order", "1-O2"), { recursive: true });
appendFileSync(join(said, "workstreams-order", "1-O2", "events.jsonl"), `${JSON.stringify({ what: "after", from: [], to: ["1-O1"], words: "b reads what a writes" })}\n`);
ok("the words a wait was moved with are its reason", planFindings(said, "1").warnings.length === 0);
ok("a contract the other writes is a reason", check([{ n: 1, repo: "spn-a", files: ["packages/x-contract/src/x.ts"] }, { n: 2, repo: "spn-b", after: [1] }]).warnings.length === 0);
ok("a core repository first is a reason (rule 821)", check([{ n: 1, repo: "spn-support-ts" }, { n: 2, repo: "spn-b", after: [1] }]).warnings.length === 0);

const unmet = check([{ n: 1, repo: "spn-a" }], [{ folder: "workstreams-decision", one: { id: "7", workstreamId: "1", isActive: true, status: "ANSWERED", kind: "QUESTION", noWork: null } }]);
ok("an answered decision no order carries is a fault at the start, not only at the close", unmet.faults.some((one) => one.startsWith("Q7 is answered")), unmet.faults.join("\n"));
ok("a circle is the plan's own fault", check([{ n: 1, repo: "spn-a", after: [2] }, { n: 2, repo: "spn-b", after: [1] }]).faults[0]?.includes("wait on each other"));
ok("faults and warnings print under their own word", findingLines(unmet).some((one) => one.startsWith("FAULT · ")));

console.log(`\n${failed ? `${failed} failed` : `${total} passed`}`);
process.exit(failed ? 1 : 0);
