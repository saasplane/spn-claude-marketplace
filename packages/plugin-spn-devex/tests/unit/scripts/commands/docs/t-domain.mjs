import { PLUGIN } from "../../../../helpers/harness.mjs";
// `docs domain` — list, add and move on a fixture book: a small tree of domains and subdomains in a git
// repository, with its behaviours and capabilities mirrors, links between its files and a plugin reference
// that names one of its paths.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const TOOL = resolve(PLUGIN, "src", "scripts", "cli.ts");
const BASE = mkdtempSync(join(tmpdir(), "t-docs-domain-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));

let made = 0;
/** A book repository under git, with the files given, and a marketplace beside it holding one reference. */
function book(extra = {}) {
  made += 1;
  const root = join(BASE, `w${made}`);
  const repo = join(root, "bookrepo");
  const files = {
    "spn.devex.repo.json": JSON.stringify({ type: "GENERAL", name: "t", config: null }),
    "docs/02-constructs/README.md": "## Overview\n\nThe domains.\n",
    "docs/02-constructs/01-core/README.md": "<!-- spn:doc\n{\"id\":\"core\",\"title\":\"Core\"}\n-->\n\n## Overview\n\nSee [boot](01-boot.md) and [the part](02-sub/01-a.md).\n",
    "docs/02-constructs/01-core/01-boot.md": "# Boot\n\nSee [a](02-sub/01-a.md), [the row](../../03-behaviors/01-core/01-boot.md) and [up](../README.md#top).\n",
    "docs/02-constructs/01-core/02-sub/README.md": "<!-- spn:doc\n{\"id\":\"sub\",\"title\":\"Core sub\"}\n-->\n\n## Overview\n\nThe part.\n",
    "docs/02-constructs/01-core/02-sub/01-a.md": "# A\n\nBack to [boot](../01-boot.md).\n",
    "docs/02-constructs/02-more/README.md": "<!-- spn:doc\n{\"id\":\"more\",\"title\":\"More\"}\n-->\n\n## Overview\n\nMore.\n",
    "docs/02-constructs/02-more/01-m.md": "# M\n\nLinks [boot](../01-core/01-boot.md).\n",
    "docs/03-behaviors/01-core/01-boot.md": "# Boot rows\n",
    "docs/04-capabilities/01-core/pkg/01-boot.md": "# Boot cap\n",
    ...extra,
  };
  for (const [path, text] of Object.entries(files)) {
    const full = join(repo, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, text, "utf8");
  }
  const ref = join(root, "spn-claude-marketplace", "packages", "plugin-x", "src", "refs", "r.md");
  mkdirSync(dirname(ref), { recursive: true });
  writeFileSync(ref, "Read bookrepo/docs/02-constructs/01-core/01-boot.md and bookrepo/docs/02-constructs/01-core/01-boot.md2.\n");
  const git = (...args) => execFileSync("git", args, { cwd: repo, stdio: "pipe" });
  git("init", "-q"); git("add", "."); git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "fixture");
  return { root, repo, ref };
}

function run(cwd, args) {
  try {
    return { code: 0, out: execFileSync(process.execPath, [TOOL, "docs", "domain", ...args],
      { encoding: "utf8", cwd, stdio: "pipe", env: { ...process.env, SPN_WORKSPACE: dirname(cwd) } }) };
  } catch (e) { return { code: e.status, out: String(e.stdout ?? "") + String(e.stderr ?? "") }; }
}
const read = (repo, path) => readFileSync(join(repo, path), "utf8");

let n = 0, failed = 0;
function one(name, got, want) {
  n += 1;
  const ok = typeof want === "function" ? want(got) : got === want;
  if (!ok) { failed += 1; console.log(`  FAIL  ${name}\n        got: ${JSON.stringify(typeof got === "string" ? got.slice(0, 400) : got)}`); }
  else console.log(`  PASS  ${name}`);
}
const has = (s) => (got) => String(got.out ?? got).includes(s);

console.log("=== docs domain list — the tree, its depths and its hints");
{
  const { repo } = book();
  const out = run(repo, ["list"]);
  one("each category is listed with its depth, title and construct count", out,
    (g) => g.code === 0 && g.out.includes("01-core  DOMAIN depth 1 · 1 construct · Core") && g.out.includes("02-sub  SUBDOMAIN depth 2 · 1 construct · Core sub"));
  one("a subdomain of one or two constructs is hinted to fold into its parent, and the run still exits 0", out,
    (g) => g.code === 0 && g.out.includes("consider folding into its parent (1 construct)"));
  const many = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`docs/02-constructs/02-more/${String(i + 2).padStart(2, "0")}-c${i}.md`, "# C\n"]));
  const wide = run(book(many).repo, ["list"]);
  one("a category over nine constructs is hinted to divide into subdomains", wide, has("consider dividing into subdomains (11 constructs, more than 9)"));
  one("a domain of one construct is not hinted to fold: only a subdomain is", wide, (g) => !/01-core[^\n]*\n[^\n]*consider folding/.test(g.out));
  one("`--json` gives the same tree as data", JSON.parse(run(repo, ["list", "--json"]).out).map((c) => `${c.path}:${c.depth}`).join(), "01-core:1,01-core/02-sub:2,02-more:1");
}

console.log("\n=== docs domain add — a domain or a subdomain at the next free number");
{
  const { repo } = book();
  const sub = run(repo, ["add", "01-core/02-sub/deep", "Core deep"]);
  one("a subdomain of a subdomain is made at the next free number, three levels deep", sub,
    (g) => g.code === 0 && existsSync(join(repo, "docs/02-constructs/01-core/02-sub/01-deep/README.md")));
  one("its README carries a spn:doc head with the title and a slot to fill",
    read(repo, "docs/02-constructs/01-core/02-sub/01-deep/README.md"), (t) => t.includes("\"title\": \"Core deep\"") && t.includes("{{") && t.startsWith("<!-- spn:doc"));
  one("its behaviours mirror is made where the parent has one, and none where it has none", [
    existsSync(join(repo, "docs/03-behaviors/01-core/02-sub")), existsSync(join(repo, "docs/04-capabilities/01-core/02-sub"))].join(), "false,false");
  const top = run(repo, ["add", "third", "Third"]);
  one("a top domain takes the number after its siblings, and its mirrors where the seats exist", [
    top.code, existsSync(join(repo, "docs/02-constructs/03-third/README.md")), existsSync(join(repo, "docs/03-behaviors/03-third")), existsSync(join(repo, "docs/04-capabilities/03-third"))].join(), "0,true,true,true");
  const word = run(repo, ["add", "core/mid", "Core mid"]);
  one("a parent named by its word, without its number, is found", word, (g) => g.code === 0 && existsSync(join(repo, "docs/02-constructs/01-core/03-mid/README.md")));
  const orphan = run(repo, ["add", "nowhere/child", "Child"]);
  one("a path whose parent is no category is refused and nothing is written", orphan,
    (g) => g.code === 1 && g.out.includes("is no category") && !existsSync(join(repo, "docs/02-constructs/nowhere")));
  one("a number already taken among siblings is refused", run(repo, ["add", "01-clash", "Clash"]), (g) => g.code === 1 && g.out.includes("number 01 is taken"));
  one("a path that reaches outside docs/ is refused as a usage fault", run(repo, ["add", "../../etc/x", "X"]), (g) => g.code === 2 && g.out.includes("outside"));
  one("`--dry-run` writes nothing", [run(repo, ["add", "ghost", "Ghost", "--dry-run"]).code, existsSync(join(repo, "docs/02-constructs/04-ghost"))].join(), "0,false");
}

console.log("\n=== docs domain move — mirrors, links and references follow");
{
  const { repo, root, ref } = book();
  const dry = run(repo, ["move", "01-core/01-boot.md", "02-more/02-boot.md", "--dry-run"]);
  one("`--dry-run` says what it would change and changes nothing", [dry.code, dry.out.includes("would move 2 paths"), existsSync(join(repo, "docs/02-constructs/01-core/01-boot.md"))].join(), "0,true,true");
  const out = run(repo, ["move", "01-core/01-boot.md", "02-more/02-boot.md"]);
  one("a construct file moves with its behaviours mirror, by git mv", out, (g) => g.code === 0 && g.out.includes("moved 2 paths"));
  one("the files stand at their new paths and not at the old", [
    existsSync(join(repo, "docs/02-constructs/02-more/02-boot.md")), existsSync(join(repo, "docs/03-behaviors/02-more/02-boot.md")), existsSync(join(repo, "docs/02-constructs/01-core/01-boot.md"))].join(), "true,true,false");
  one("git sees renames, never a delete of content", execFileSync("git", ["-C", repo, "status", "--short"], { encoding: "utf8" }), (s) => /^R/m.test(s) && !/^ ?D/m.test(s));
  one("a link to the moved file is rewritten, in a file that did not move", read(repo, "docs/02-constructs/01-core/README.md"), has("[boot](../02-more/02-boot.md)"));
  one("a link in the moved file is rewritten from its new place, to files that did not move",
    read(repo, "docs/02-constructs/02-more/02-boot.md"), (t) => t.includes("[a](../01-core/02-sub/01-a.md)") && t.includes("[up](../README.md#top)"));
  one("a link from a file that did not move to another that did, in a sibling folder, is rewritten", read(repo, "docs/02-constructs/01-core/02-sub/01-a.md"), has("../../02-more/02-boot.md"));
  one("the plugin's reference names the new path, and a longer name is left alone", readFileSync(ref, "utf8"), has("bookrepo/docs/02-constructs/02-more/02-boot.md and bookrepo/docs/02-constructs/01-core/01-boot.md2"));
  one("the pages to produce again are named", out, has("spn-devex docs page write docs/02-constructs/02-more/02-boot.md"));
  one("`list` reads the moved tree", run(repo, ["list"]), has("02-more  DOMAIN depth 1 · 2 constructs"));
  void root;

  const { repo: second } = book();
  const folder = run(second, ["move", "01-core/02-sub", "02-more/01-sub", "--renumber"]);
  one("a folder moves to another domain as a subdomain, and the numbers of its new siblings close up", folder,
    (g) => g.code === 0 && existsSync(join(second, "docs/02-constructs/02-more/01-sub/README.md")) && existsSync(join(second, "docs/02-constructs/02-more/02-m.md")));
  one("with --renumber the folder it left has no gap", existsSync(join(second, "docs/02-constructs/01-core/01-boot.md")), true);
  one("links across the folder move still resolve", read(second, "docs/02-constructs/01-core/README.md"), has("[the part](../02-more/01-sub/01-a.md)"));

  const { repo: third } = book();
  one("a target already there is refused", run(third, ["move", "01-core/01-boot.md", "02-more/01-m.md"]), (g) => g.code === 1 && g.out.includes("already there"));
  one("a target in no category is refused", run(third, ["move", "01-core/01-boot.md", "09-none/01-boot.md"]), (g) => g.code === 1 && g.out.includes("no category"));
  one("a path outside docs/ is a usage fault", run(third, ["move", "../spn.devex.repo.json", "02-more/x.md"]), (g) => g.code === 2);
  one("a missing source is refused", run(third, ["move", "01-core/09-x.md", "02-more/09-x.md"]), (g) => g.code === 1 && g.out.includes("not in the constructs seat"));
}

console.log("\n=== docs domain move — a construct file's capability folder follows it");
{
  const cap = { "docs/04-capabilities/01-core/01-boot/01-one.md": "# One\n\nSee [two](02-two.md).\n", "docs/04-capabilities/01-core/01-boot/02-two.md": "# Two\n",
    "docs/02-constructs/01-core/01-boot.md": "# Boot\n\nChapters: [one](../../04-capabilities/01-core/01-boot/01-one.md).\n" };
  const { repo } = book(cap);
  const dry = run(repo, ["move", "01-core/01-boot.md", "02-more/02-boot.md", "--dry-run"]);
  one("--dry-run names the capability folder among the paths it would move", dry, (g) => g.code === 0 && g.out.includes("would move 3 paths") && g.out.includes("docs/04-capabilities/01-core/01-boot → docs/04-capabilities/02-more/02-boot"));
  one("--dry-run leaves the capability folder where it is", existsSync(join(repo, "docs/04-capabilities/01-core/01-boot/01-one.md")), true);
  const out = run(repo, ["move", "01-core/01-boot.md", "02-more/02-boot.md"]);
  one("the capability folder moves with the construct file", [out.code, existsSync(join(repo, "docs/04-capabilities/02-more/02-boot/01-one.md")), existsSync(join(repo, "docs/04-capabilities/01-core/01-boot"))].join(), "0,true,false");
  one("the link from the moved construct into its chapters is rewritten", read(repo, "docs/02-constructs/02-more/02-boot.md"), has("(../../04-capabilities/02-more/02-boot/01-one.md)"));
  one("a link between chapters inside the moved folder is untouched", read(repo, "docs/04-capabilities/02-more/02-boot/01-one.md"), has("[two](02-two.md)"));
}
{
  const { repo } = book({ "docs/04-capabilities/02-more/01-m/01-x.md": "# X\n", "docs/02-constructs/02-more/02-n.md": "# N\n", "docs/04-capabilities/02-more/02-n/01-y.md": "# Y\n" });
  const out = run(repo, ["move", "02-more/01-m.md", "01-core/03-m.md", "--renumber"]);
  one("--renumber renumbers a sibling's capability folder as it renumbers the sibling", [out.code, existsSync(join(repo, "docs/04-capabilities/02-more/01-n/01-y.md")), existsSync(join(repo, "docs/04-capabilities/01-core/03-m/01-x.md"))].join(), "0,true,true");
}

console.log(failed ? `\n  ${failed} of ${n} FAILED — docs domain` : `\n  all ${n} passed — docs domain`);
process.exit(failed ? 1 : 0);
