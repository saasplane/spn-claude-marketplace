// `checker.ts` — the door the verify step opens in this plugin: the stack is read from the repository, and its rules judge what the change adds.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PLUGIN, tree } from "../../helpers/harness.mjs";

const { check, everywhere } = await import(resolve(PLUGIN, "src", "scripts", "checker.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (!condition) failed += 1;
  console.log(`  ${condition ? "PASS" : "FAIL"}  [MKT.SCRIPTS.838] ${label}${condition ? "" : `\n        ${detail}`}`);
};
const changed = (root, rel, after, before = null, lines = null) => {
  const addedLines = lines ?? new Set(after.split("\n").map((_, at) => at + 1));
  return { path: join(root, rel), repository: root, kind: null, before, after, added: after.split("\n").filter((_, at) => addedLines.has(at + 1)).join("\n"), addedLines, isNewPath: before === null, isNamedByExport: false };
};

const SPEC = "packages/p/tests/unit/a.spec.ts", CODE = "packages/p/src/app/services/PService.ts";
const files = { "packages/p/spn.apps.kind.json": '{"mtype":"PACKAGE"}', "packages/p/package.json": '{"exports":{".":"./src/index.ts"}}', "packages/p/src/index.ts": 'export * from "./app/services/PService.ts";\n', "packages/p/src/app/services/PService.ts": "export const one = 1;\n" };
const ts = tree({ "spn.devex.repo.json": '{"mtype":"APPS","stack":"TS"}', ...files });

console.log("=== the stack decides");
const bare = "export const one = 1;\n";
const found = await check(changed(ts, CODE, bare));
ok("a source file of a declared stack is read by its rules", Array.isArray(found) && found.some((one) => one.check === "published-name"), JSON.stringify(found));
ok("a repository with no stack has no check here, which is never a pass", await check(changed(tree({ "spn.devex.repo.json": '{"mtype":"APPS"}', ...files }), CODE, bare)) === null);
ok("a stack this plugin ships no provider for has none either", await check(changed(tree({ "spn.devex.repo.json": '{"mtype":"APPS","stack":"COBOL"}', ...files }), CODE, bare)) === null);
ok("a file no rule reads has none", await check(changed(ts, "packages/p/notes.txt", "x\n")) === null);

console.log("\n=== a test, by the lines the change adds");
const JOURNEY = "apps/web/tests/journeys/a.spec.ts";
const journey = "test('a', async ({ page }) => {\n  await expect(page.getByRole('list')).toHaveCount(1);\n  await page.reload();\n});\n";
const spec = await check(changed(ts, JOURNEY, journey));
ok("a test is read by the test rules, and a note stays a note", spec?.length === 1 && spec[0].check === "assertion-message" && !spec[0].refuse, JSON.stringify(spec));
const later = await check(changed(ts, JOURNEY, journey.replace("reload()", "reload({})"), journey, new Set([3])));
ok("the same fault on a line the change leaves alone is not named again", later?.length === 0, JSON.stringify(later));

console.log("\n=== in every repository, by the language of the file");
const bareRoot = tree({ "README.md": "x\n" });
const old = await everywhere(changed(bareRoot, "src/a.ts", "/**\n * One.\n * @deprecated use two\n */\nexport const one = 1;\n"));
ok("red: a comment is read in a repository that declares no stack", old?.some((one) => one.check === "comment" && one.refuse), JSON.stringify(old));
const named = await everywhere({ ...changed(bareRoot, "src/Other.ts", "/** One. */\nexport class PThing {}\n"), isNamedByExport: true });
ok("red: a new file of a kind named after its export is compared with it", named?.some((one) => one.check === "file-name"), JSON.stringify(named));
ok("a file of no language here is not read", await everywhere(changed(bareRoot, "notes.txt", "x\n")) === null);

console.log("\n=== a provider that does not load");
{
  const at = tree({ "src/scripts/checker.ts": readFileSync(resolve(PLUGIN, "src", "scripts", "checker.ts"), "utf8").replaceAll("../../../plugin-support-lib", resolve(PLUGIN, "..", "plugin-support-lib")),
    "src/providers/ts/scripts/checks/changed.ts": 'throw new Error("broken provider");\n' });
  const copy = await import(join(at, "src/scripts/checker.ts"));
  let why = "";
  try { await copy.check(changed(ts, CODE, bare)); } catch (error) { why = error.message; }
  ok("red: it throws, so the step says this plugin did not run", why === "broken provider", why);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — checker` : `\n  all ${total} passed — checker`);
process.exit(failed ? 1 : 0);
