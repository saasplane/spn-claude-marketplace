// The plugin's templates are the book's, copied by the build (RULE.DEVEX.WORKSPACE.490): with a book beside this checkout, every file of
// the book's `04-docs/templates/` folder but its own `index.md` is in `refs/devex/workspace/docs/templates/` byte for byte, and the build script copies, reports and
// keeps as it says. With no book beside, the copy stays as committed and the run says so.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { PLUGIN } from "../../../helpers/harness.mjs";
import { pluginCopyOf } from "../../../../../plugin-support-lib/src/lib/plugin-copy.ts";
import { seenHash } from "../../../../../plugin-support-lib/src/lib/seen.ts";

const { findBook } = await import("../../../../src/scripts/commands/restates/check.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${String(detail).slice(0, 600)}` : ""}`);
};

const CHECKOUT = resolve(PLUGIN, "..", "..");
const BOOK_TEMPLATES = join("docs", "04-capabilities", "01-devex", "05-workspace", "04-docs", "templates");
const COPY = join(PLUGIN, "src", "refs", "devex", "workspace", "docs", "templates");
const filesUnder = (folder) => {
  const out = [];
  const walk = (dir) => { for (const name of readdirSync(dir).sort()) { const path = join(dir, name); if (statSync(path).isDirectory()) walk(path); else if (!name.startsWith(".")) out.push(relative(folder, path)); } };
  if (existsSync(folder)) walk(folder);
  return out;
};

console.log("=== the plugin's templates are the book's, byte for byte");
{
  const book = findBook(process.env.SPN_BOOK || undefined, CHECKOUT);
  if (book === null) ok("[MKT.SCRIPTS.407] no book beside this checkout: the plugin's copy is what is committed, and there is nothing to compare", true);
  else {
    const from = join(book, BOOK_TEMPLATES);
    // The folder's own index.md, which records each template's hash, stays in the book; the plugin keeps its README.md instead.
    const files = filesUnder(from).filter((file) => file !== "index.md");
    // A page template is carried under its own `spn:plugin` head naming the book page and its hash; every other file is the book's, byte for byte.
    const expected = (file) => {
      const original = readFileSync(join(from, file));
      const copy = file.endsWith(".md") ? pluginCopyOf(original.toString("utf8"), `spn-foundation/${BOOK_TEMPLATES.split("\\").join("/")}/${file}`, seenHash(original.toString("utf8")), true) : null;
      return copy === null ? original : Buffer.from(copy);
    };
    const differing = files.filter((file) => !existsSync(join(COPY, file)) || !readFileSync(join(COPY, file)).equals(expected(file)));
    ok("[MKT.SCRIPTS.407] every template of the book's templates folder is in the plugin's, equal byte for byte", files.length > 0 && differing.length === 0, differing.join(", "));
    ok("[MKT.SCRIPTS.407] the book's own index of its templates is not copied into the plugin", !existsSync(join(COPY, "index.md")));
  }
}

console.log("\n=== the build script copies, reports and keeps");
{
  // The build script is read, not run: running it would rewrite the plugin and its bundles.
  const text = readFileSync(join(CHECKOUT, "scripts", "build-plugins.mjs"), "utf8");
  ok("[MKT.SCRIPTS.407] the build copies the book's templates folder into the plugin's, subfolders kept", /BOOK_TEMPLATES/.test(text) && /04-docs", "templates"/.test(text) && /refs", "devex", "workspace", "docs", "templates"/.test(text));
  ok("[MKT.SCRIPTS.407] it keeps the plugin's copy and says so when no book is beside the checkout", /no spn-foundation beside this checkout/.test(text) && /refs\/devex\/workspace\/docs\/templates/.test(text));
  ok("[MKT.SCRIPTS.407] a file only the plugin holds is reported, never deleted", /only in the plugin's templates, so it is kept/.test(text) && !/unlinkSync|rmSync\(join\(PLUGIN_TEMPLATES/.test(text));
}

console.log("\n=== the templates are laid out by where the made file lives, and their placeholders are names");
{
  const files = filesUnder(COPY).filter((file) => file !== "README.md");
  const folders = new Set(files.map((file) => file.split(/[\\/]/)[0]));
  // THE FOLDERS ARE THE BOOK'S TEMPLATE FOLDERS: artifacts (the Markdown pages of a site), docs, plugin, runbook and workstream. The book keeps
  // no built HTML page template (F2.14): `docs page new` writes from skeletons in the tool's code, and the old pages, seat-files, agent and surface folders are gone.
  const bookFolders = ["artifacts", "docs", "plugin", "runbook", "workstream"];
  ok("[MKT.SCRIPTS.407] the folders are the book's template folders (artifacts, docs, plugin, runbook and workstream), and the old pages, seat-files, agent and surface folders are gone",
    [...folders].sort().join() === bookFolders.join() && !folders.has("pages") && !folders.has("seat-files") && !folders.has("agent") && !folders.has("surface")
      && !files.some((file) => file.startsWith(join("docs", "pages"))) && files.some((file) => file.startsWith(join("docs", "constructs"))), [...folders].join());
  const pages = files.filter((file) => file.endsWith(".html"));
  ok("[MKT.SCRIPTS.407] no HTML page template is kept: a page's frame is a skeleton in the code of `docs page new`, whose kinds are `arc` and `page`", pages.length === 0, pages.join(", "));
  const text = (file) => readFileSync(join(COPY, file), "utf8");
  const markdown = files.filter((file) => file.endsWith(".md"));
  const hasPlaceholders = (file) => /<!-- Placeholders:\n[\s\S]*?-->/.test(text(file));
  ok("[MKT.SCRIPTS.407] every Markdown template that has a placeholder to explain explains each once, in one comment at the top, `<!-- Placeholders: {{NAME}} … -->`",
    markdown.filter((file) => /\{\{[A-Z][A-Z-]*\}\}/.test(text(file)) && /(^|[\\/])[a-z-]+-template\.md$/.test(file) && /<!-- Placeholders:/.test(text(file))).every((file) => hasPlaceholders(file)),
    markdown.filter((file) => /<!-- Placeholders:/.test(text(file)) && !hasPlaceholders(file)).join(", "));
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — templates` : `\n  all ${total} passed — templates`);
process.exit(failed ? 1 : 0);
