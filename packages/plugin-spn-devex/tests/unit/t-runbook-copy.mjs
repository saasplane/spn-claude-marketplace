// The runbook copy of the build (`scripts/lib/runbooks.mjs`): each runbook page of the book goes into the plugin its head's `owner`
// names, under `refs/runbooks/` and a `spn:plugin` RUNBOOK head; two runbooks that claim one trigger stop the copy before it writes anything. Every case builds a book and a
// packages folder of its own in a temporary folder.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { copyRunbooks, runbookHead, runbookPages, runbookProblems } from "../../../../scripts/lib/runbooks.mjs";

const BASE = mkdtempSync(join(tmpdir(), "t-runbook-copy-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const page = (id, owner, triggers) => `<!-- spn:doc\n${JSON.stringify({ id, type: "DOMAIN_RUNBOOK", title: id, stage: "build", owner, triggers, steps: [], doneWhen: { check: null, artifact: null }, blocking: false, trust: false }, null, 2)}\n-->\n# ${id}\n\nBody  with two spaces \n`;
let made = 0;
function world(files, plugins = ["spn-devex", "spn-apps"]) {
  made += 1;
  const book = join(BASE, `book-${made}`), packages = join(BASE, `packages-${made}`);
  for (const [path, body] of Object.entries(files)) { mkdirSync(dirname(join(book, "docs", path)), { recursive: true }); writeFileSync(join(book, "docs", path), body); }
  for (const plugin of plugins) mkdirSync(join(packages, `plugin-${plugin}`, "src"), { recursive: true });
  return { book, packages };
}

console.log("=== the build copies the book's runbooks into the plugin that owns each");
{
  const files = { "a/runbooks/one.md": page("one", "spn-devex", ["a moment"]), "b/c/runbooks/two.md": page("two", "spn-apps", ["another moment"]), "a/other.md": "# not a runbook\n" };
  const { book, packages } = world(files);
  const done = copyRunbooks(book, packages);
  const one = join(packages, "plugin-spn-devex", "src", "refs", "runbooks", "one.md");
  const two = join(packages, "plugin-spn-apps", "src", "refs", "runbooks", "two.md");
  const copied = (path) => readFileSync(path, "utf8");
  ok("each page lands in the plugin its owner names, under a spn:plugin RUNBOOK head with a files stamp naming the book page", existsSync(one) && existsSync(two)
    && copied(one).startsWith("<!-- spn:plugin\n") && JSON.parse(/<!-- spn:plugin\n([\s\S]*?)\n-->/.exec(copied(one))[1]).type === "RUNBOOK"
    && JSON.parse(/<!-- spn:plugin\n([\s\S]*?)\n-->/.exec(copied(one))[1]).restates.files[0].path === "spn-foundation/docs/a/runbooks/one.md"
    && /^[0-9a-f]{8}$/.test(JSON.parse(/<!-- spn:plugin\n([\s\S]*?)\n-->/.exec(copied(one))[1]).restates.files[0].seen));
  ok("the book's text after the head is carried as it stands", copied(one).endsWith("# one\n\nBody  with two spaces \n") && copied(two).endsWith("# two\n\nBody  with two spaces \n"));
  ok("a page outside a runbooks folder is not copied", !existsSync(join(packages, "plugin-spn-devex", "src", "refs", "runbooks", "other.md")));
  ok("the files written are named, and a second copy writes none", done.written.length === 2 && copyRunbooks(book, packages).written.length === 0);
  writeFileSync(join(packages, "plugin-spn-devex", "src", "refs", "runbooks", "mine.md"), "kept");
  ok("a file only the plugin holds is reported and never deleted", copyRunbooks(book, packages).pluginOnly.some((file) => file.endsWith("mine.md")) && existsSync(join(packages, "plugin-spn-devex", "src", "refs", "runbooks", "mine.md")));
}

console.log("=== the merge refuses a trigger two runbooks claim, and writes nothing");
{
  const { book, packages } = world({ "a/runbooks/one.md": page("one", "spn-devex", ["Same Moment"]), "a/runbooks/two.md": page("two", "spn-apps", ["same moment", "own"]) });
  let said = "";
  try { copyRunbooks(book, packages); } catch (error) { said = String(error.message); }
  ok("the build stops, naming the trigger and both runbooks", said.includes("same moment") && said.includes("two.md") && said.includes("one"), said);
  ok("nothing was written", !existsSync(join(packages, "plugin-spn-devex", "src", "refs", "runbooks")) && !existsSync(join(packages, "plugin-spn-apps", "src", "refs", "runbooks")));
}

console.log("=== the head, the id and the owner");
{
  ok("a head reads from its comment", runbookHead(page("x", "spn-devex", ["t"]))?.id === "x");
  ok("a page with no head reads as null", runbookHead("# plain\n") === null);
  const same = [{ name: "a.md", head: { id: "x", owner: "o", triggers: ["t"] } }, { name: "b.md", head: { id: "x", owner: "o", triggers: ["u"] } }];
  ok("two pages with one id are a problem", runbookProblems(same).some((line) => line.includes("id x")));
  const { book, packages } = world({ "a/runbooks/one.md": page("one", "spn-infra", ["t"]) });
  let said = "";
  try { copyRunbooks(book, packages); } catch (error) { said = String(error.message); }
  ok("an owner with no plugin stops the copy", said.includes("spn-infra has no plugin"), said);
  ok("no book is no copy", copyRunbooks(null, packages) === null && runbookPages(join(BASE, "nowhere")).length === 0);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — t-runbook-copy` : `\n  all ${total} passed — t-runbook-copy`);
process.exit(failed ? 1 : 0);
