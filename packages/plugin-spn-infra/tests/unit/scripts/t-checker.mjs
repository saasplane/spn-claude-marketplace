// `checker.ts` — the door the verify step opens in this plugin: the estate's subjects on what a change adds, and the secret search for any file.
import { join } from "node:path";
import { check, secrets } from "../../../src/scripts/checker.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  [MKT.SCRIPTS.840] ${label}${condition ? "" : `\n        ${detail}`}`);
};
const changed = (rel, after, before = null, lines = null) => {
  const addedLines = lines ?? new Set(after.split("\n").map((_, at) => at + 1));
  return { path: join("/tmp/estate", rel), repository: "/tmp/estate", kind: null, before, after, added: after.split("\n").filter((_, at) => addedLines.has(at + 1)).join("\n"), addedLines, isNewPath: before === null, isNamedByExport: false };
};
// A key is put together here, so this file holds none.
const KEY = ["AKIA", "ABCDEFGHIJKLMNOP"].join("");

console.log("=== a secret, in any file");
const found = secrets(changed("notes/anything.xyz", `id = ${KEY}\n`));
ok("an access key is found in a file of any kind, and refuses", found.length === 1 && found[0].check === "secret" && found[0].refuse, JSON.stringify(found));
ok("the message does not hold the value", !found[0]?.message.includes(KEY));
ok("one on a line the change leaves alone is not named", secrets(changed("a.ts", `id = ${KEY}\nb\n`, `id = ${KEY}\na\n`, new Set([2]))).length === 0);

console.log("\n=== the estate's files");
const held = await check(changed("packages/infra-module-idp/main.tf", `x = "${KEY}"\n`));
ok("a secret is named once, by the secret search and not again by a subject", held !== null && !held.some((one) => one.message === secrets(changed("packages/infra-module-idp/main.tf", `x = "${KEY}"\n`))[0]?.message), JSON.stringify(held));
const shape = await check(changed("packages/infra-module-idp/tests/case.sh", "echo\n"));
ok("a case outside its tier folder refuses, as it does at the write", shape?.some((one) => one.check === "test-tree-shape" && one.refuse), JSON.stringify(shape));
ok("an estate file in order is read, and nothing is found", (await check(changed("packages/infra-module-idp/main.tf", "locals {}\n")))?.length === 0);
ok("red: a file that is no part of an estate has no check here, which is never a pass", await check(changed("src/a.ts", "export const a = 1;\n")) === null);
ok("built output is not refused, because a commit cannot tell a hand from the build", await check(changed("dist/main.tf.js", "x\n")) === null);

console.log(failed ? `\n  ${failed} of ${total} FAILED — checker` : `\n  all ${total} passed — checker`);
process.exit(failed ? 1 : 0);
