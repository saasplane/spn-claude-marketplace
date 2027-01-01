// `checker.ts` — the door the verify step opens in this plugin: the words a change adds, and the stack reader's notes it brings.
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { PLUGIN } from "../../helpers/harness.mjs";

const { check } = await import(resolve(PLUGIN, "src", "scripts", "checker.ts"));

const root = mkdtempSync(join(tmpdir(), "surface-checker-"));
process.on("exit", () => rmSync(root, { recursive: true, force: true }));
mkdirSync(join(root, "web", "src"), { recursive: true });
writeFileSync(join(root, "spn.devex.repo.json"), '{"mtype":"APPS","stack":"TS"}');
writeFileSync(join(root, "web", "spn.apps.kind.json"), '{"mtype":"APP_WEB"}');

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  [MKT.SCRIPTS.839] ${label}${condition ? "" : `\n        ${detail}`}`);
};
const changed = (rel, after, before = null, lines = null) => {
  const addedLines = lines ?? new Set(after.split("\n").map((_, at) => at + 1));
  return { path: join(root, rel), repository: root, kind: null, before, after, added: after.split("\n").filter((_, at) => addedLines.has(at + 1)).join("\n"), addedLines, isNewPath: before === null, isNamedByExport: false };
};

console.log("=== the words a change adds");
const name = ["Saas", "Plane"].join("");
const wrong = `Welcome to ${name}, the platform.\nMore.\n`;
const found = await check(changed("docs/intro.md", wrong));
ok("a misspelled product name refuses, as it does at the write", found?.length === 1 && found[0].check === "product-name" && found[0].refuse, JSON.stringify(found));
ok("the same name on a line the change leaves alone is not named", await check(changed("docs/intro.md", wrong, wrong.replace("More.", "Less."), new Set([2]))) === null);
ok("a page whose words are in order has not been checked here, so the answer is none", await check(changed("docs/intro.md", "Welcome.\n")) === null);

console.log("\n=== the whole file, against what it was");
const stories = "export const Default = {};\nexport const Playground = {};\nexport const Disabled = {};\n";
const order = await check(changed("web/src/button.stories.tsx", stories));
ok("a Playground that is not last is noted", order?.some((one) => one.check === "story-order" && !one.refuse), JSON.stringify(order));
const kept = await check(changed("web/src/button.stories.tsx", `${stories}// end\n`, stories, new Set([4])));
ok("red: an order the file already had is not noted again", kept !== null && !kept.some((one) => one.check === "story-order"), JSON.stringify(kept));
ok("web source in order is read, and nothing is found", (await check(changed("web/src/plain.tsx", "export const Plain = () => <p>Hello</p>;\n")))?.length === 0);

console.log("\n=== a reader that does not load");
{
  const copy = join(root, "plugin-spn-surface");
  cpSync(resolve(PLUGIN, "src"), join(copy, "src"), { recursive: true, filter: (from) => !/\/(?:dist|refs|skills)$/.test(from) });
  cpSync(resolve(PLUGIN, "..", "plugin-support-lib", "src"), join(root, "plugin-support-lib", "src"), { recursive: true });
  writeFileSync(join(copy, "src", "providers", "ts", "scripts", "checks", "surface.ts"), 'throw new Error("broken reader");\n');
  const broken = await import(join(copy, "src", "scripts", "checker.ts"));
  let why = "";
  try { await broken.check(changed("web/src/plain.tsx", "export const Plain = () => <p>Hello</p>;\n")); } catch (error) { why = error.message; }
  ok("red: it throws, so the step says this plugin did not run", why === "broken reader", why);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — checker` : `\n  all ${total} passed — checker`);
process.exit(failed ? 1 : 0);
