// `checker.ts` — a write check's verdict turned into findings, with what the text before the change already held left out.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { findingsOf } = await import(pathToFileURL(resolve(import.meta.dirname, "..", "..", "..", "src", "lib", "checker.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  ${label}${condition ? "" : `\n        ${detail}`}`);
};

console.log("=== findingsOf");
const denied = findingsOf("a", { deny: "line 3 is wrong" });
ok("a refusal is a finding that refuses", denied.length === 1 && denied[0].refuse && denied[0].check === "a" && denied[0].message === "line 3 is wrong", JSON.stringify(denied));
ok("a note is a finding that does not", findingsOf("a", { note: "look" })[0]?.refuse === false);
ok("silence is no finding", findingsOf("a", null).length === 0);
ok("a fault the text before already had is left out, though it moved to another line", findingsOf("a", { deny: "line 9 is wrong" }, { deny: "line 3 is wrong" }).length === 0);
ok("red: a fault the text before did not have stays", findingsOf("a", { deny: "line 9 is wrong" }, { deny: "line 3 is late" }).length === 1);

const list = (...items) => ({ deny: ["In a.ts:", ...items.map((one) => `  - ${one}`), "  Fix them."].join("\n") });
const mixed = findingsOf("a", list("line 4: old is wrong", "line 9: new is wrong"), list("line 2: old is wrong", "line 3: other is wrong"));
ok("of a list, only the faults the text before did not have are named", mixed.length === 1 && mixed[0].message === "In a.ts:\n  - line 9: new is wrong\n  Fix them.", JSON.stringify(mixed));
ok("a list of old faults alone is no finding", findingsOf("a", list("line 4: old is wrong"), list("line 2: old is wrong", "line 3: other is wrong")).length === 0);

console.log(failed ? `\n  ${failed} of ${total} FAILED — checker` : `\n  all ${total} passed — checker`);
process.exit(failed ? 1 : 0);
