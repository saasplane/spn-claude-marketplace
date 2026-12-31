// `checks/dataset-cap.ts` (MKT.HOOKS.534) — a page of a site or a sample never maps a whole set of records down one section: the section is
// capped, paged or searchable, and one taller than three screens is told to split. A Write is judged whole, an Edit by what it adds to the file.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHECKS } from "../../../helpers/harness.mjs";

const { checkDatasetCap, applies, CAP } = await import(join(CHECKS, "dataset-cap.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  [MKT.HOOKS.534] ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  [MKT.HOOKS.534] ${label}${detail ? `\n        ${String(detail).slice(0, 400)}` : ""}`);
};

const PAGE = "/work/spn-sample-atelier/data/sites/website/records/site-page/courses/body.md";
const SAMPLE = "/work/.spndevex/workstreams/open/037-probe/notes/N003/samples/courses.md";
const write = (file_path, content, tool_name = "Write") => ({ tool_name, tool_input: { file_path, content } });
const kind = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");
const leaf = (options) => `::dataset{source="dataset:spn-atelier/COURSE" ${options}}`;
const section = (body) => `## Courses\n\n${body}\n`;

console.log("=== which writes it reads");
ok("a site page's body", applies(PAGE));
ok("a content page of a site", applies("/work/repo/content/website/pages/courses.md"));
ok("a Markdown sample in an arc's samples folder", applies(SAMPLE));
ok("a seat file is not a site page", !applies("/work/repo/docs/02-constructs/01-a/01-thing.md"));

console.log("\n=== a set with a cap, a pager or a search is passed");
ok(`a leaf with limit=${CAP}`, kind(checkDatasetCap(write(PAGE, section(leaf(`view=table limit=${CAP}`))))) === "silent");
ok("a leaf with limit=6 in a grid", kind(checkDatasetCap(write(PAGE, section(leaf("view=grid limit=6"))))) === "silent");
ok("a leaf with a filter stands for a search", kind(checkDatasetCap(write(PAGE, section(leaf('view=rows filter="level=beginner"'))))) === "silent");
ok("a pager in the same section", kind(checkDatasetCap(write(PAGE, section(`${leaf("view=rows")}\n\n:::items{view=pager}\n- [Next: Teachers](teachers.md)\n:::`)))) === "silent");
ok("a page with no dataset", kind(checkDatasetCap(write(PAGE, "## About\n\nWe teach.\n"))) === "silent");

console.log("\n=== a set with none is refused, naming the section and the way out");
const bare = checkDatasetCap(write(PAGE, section(leaf("view=table"))));
ok("a leaf with no limit is refused", kind(bare) === "deny" && /"Courses"/.test(bare.deny) && /limit=/.test(bare.deny), JSON.stringify(bare));
ok("a limit above the cap is no cap", kind(checkDatasetCap(write(PAGE, section(leaf(`view=table limit=${CAP + 1}`))))) === "deny");
ok("an items block given a source is a set too", kind(checkDatasetCap(write(PAGE, section(':::items{view=grid source="dataset:r/d/T"}\n:::')))) === "deny");
ok("a sample page is held to it as well", kind(checkDatasetCap(write(SAMPLE, section(leaf("view=table"))))) === "deny");
ok("a cap in another section does not bound this one",
  kind(checkDatasetCap(write(PAGE, `## A\n\n${leaf("view=table limit=5")}\n\n## B\n\n${leaf("view=table")}\n`))) === "deny");
ok("a leaf shown inside a code fence is the fence's text", kind(checkDatasetCap(write(PAGE, section("```md\n" + leaf("view=table") + "\n```")))) === "silent");

console.log("\n=== a section over three screens is told, never refused");
const tallItems = ":::items{view=rows}\n" + Array.from({ length: 40 }, (_, i) => `- Item ${i}`).join("\n") + "\n:::";
const tall = checkDatasetCap(write(PAGE, section(tallItems)));
ok("forty hand-written rows are a note to split", kind(tall) === "note" && /screens tall/.test(tall.note), JSON.stringify(tall));
ok("twelve rows are not", kind(checkDatasetCap(write(PAGE, section(":::items{view=rows}\n" + Array.from({ length: 12 }, (_, i) => `- Item ${i}`).join("\n") + "\n:::")))) === "silent");

console.log("\n=== an Edit is judged by what it adds to the file");
const root = mkdtempSync(join(tmpdir(), "dataset-cap-"));
const folder = join(root, "data/sites/website/records/site-page/courses");
mkdirSync(folder, { recursive: true });
const file = join(folder, "body.md");
const edit = (old_string, new_string) => ({ tool_name: "Edit", tool_input: { file_path: file, old_string, new_string } });
writeFileSync(file, section(leaf("view=table limit=6")));
ok("an Edit that takes the cap away is refused", kind(checkDatasetCap(edit(" limit=6", ""))) === "deny");
ok("an Edit that adds an uncapped section is refused", kind(checkDatasetCap(edit("## Courses", `## More\n\n${leaf("view=rows")}\n\n## Courses`))) === "deny");
ok("an Edit that adds a capped section passes", kind(checkDatasetCap(edit("## Courses", `## More\n\n${leaf("view=rows limit=3")}\n\n## Courses`))) === "silent");
writeFileSync(file, `${section(leaf("view=table"))}\n## About\n\nWe teach.\n`);
ok("an unrelated Edit of a page already uncapped passes", kind(checkDatasetCap(edit("We teach.", "We teach well."))) === "silent");
rmSync(root, { recursive: true });

console.log(failed ? `\n  ${failed} of ${total} FAILED — dataset cap` : `\n  all ${total} passed — dataset cap`);
process.exit(failed ? 1 : 0);
