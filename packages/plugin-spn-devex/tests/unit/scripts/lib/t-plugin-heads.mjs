// The three tag families as the plugins read them: a plugin file's `spn:plugin` head holds its stamp (the retired `spn:restates` is
// refused), a SKILL.md or an agent keeps Claude Code's frontmatter first with the head after it, and a whole-file copy of a book page
// carries a `files` stamp of its original. Every case works in a temporary folder.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { pluginCopyOf } from "../../../../../plugin-support-lib/src/lib/plugin-copy.ts";
import { generatedOpen, generatedOpenPattern, pluginHead, REGION_CLOSE } from "../../../../../plugin-support-lib/src/lib/tags.ts";

const PLUGIN = resolve(import.meta.dirname, "..", "..", "..", "..");
const restates = await import(pathToFileURL(resolve(PLUGIN, "src", "scripts", "lib", "restates.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const BASE = realpathSync(mkdtempSync(join(tmpdir(), "t-plugin-heads-")));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const put = (path, body) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, body); return path; };

console.log("=== the stamp is the restates of the spn:plugin head");
{
  const stamp = { docs: [{ path: "spn-foundation/docs/a.md", seen: "00000000" }], decisions: [], files: null };
  const file = put(join(BASE, "a.md"), `<!-- spn:plugin\n${JSON.stringify({ type: "REFERENCE", restates: stamp })}\n-->\n# a\n`);
  const [block, broken] = restates.parse(file);
  ok("a head's restates reads as the block", broken === null && block.docs.length === 1 && block.files === null);
  ok("an empty stamp is told apart from a real one", restates.isEmptyStamp({ docs: [], decisions: [], files: null }) && !restates.isEmptyStamp(block));
  ok("a program names a stamp too", !restates.isEmptyStamp({ program: { name: "spn-devex", version: "1" } }));
  const old = put(join(BASE, "old.md"), `<!-- spn:restates\n{ "docs": [] }\n-->\n# old\n`);
  const [none, refused] = restates.parse(old);
  ok("the retired spn:restates comment is refused, naming the head", none === null && /spn:plugin/.test(refused ?? ""), String(refused));
  const noStamp = put(join(BASE, "n.md"), `<!-- spn:plugin\n{"type":"REFERENCE"}\n-->\n# n\n`);
  ok("a head with no restates is refused", restates.parse(noStamp)[1] !== null);
  const next = restates.replaceStamp(`<!-- spn:plugin\n{"type":"STEP","restates":{"docs":[]}}\n-->\nbody\n`, { docs: [{ path: "x", seen: "1" }] });
  ok("replacing a stamp keeps the head's type and the body", pluginHead(next)?.type === "STEP" && pluginHead(next)?.restates.docs[0].seen === "1" && next.endsWith("-->\nbody\n"));
}

console.log("=== a SKILL.md keeps its frontmatter first, and the head follows it");
{
  const skill = put(join(BASE, "SKILL.md"), `---\nname: x\ndescription: Do x.\n---\n<!-- spn:plugin\n{"type":"SKILL","restates":{"docs":[{"path":"spn-foundation/docs/a.md","seen":"00000000"}]}}\n-->\nSteps.\n`);
  const [block, broken] = restates.parse(skill);
  ok("the stamp of a skill reads from after its frontmatter", broken === null && block.docs.length === 1);
}

console.log("=== a whole-file copy carries a files stamp of its original");
{
  const runbook = `<!-- spn:doc\n${JSON.stringify({ id: "r", type: "DOMAIN_RUNBOOK", title: "R", stage: "build", owner: "spn-devex", triggers: ["t"], steps: [], doneWhen: { check: null, artifact: null }, blocking: false, trust: false })}\n-->\n# R\n`;
  const copy = pluginCopyOf(runbook, "spn-foundation/docs/x/runbooks/r.md", "abcd1234");
  const head = pluginHead(copy ?? "");
  ok("a runbook becomes a RUNBOOK head with its own fields and the files stamp", head?.type === "RUNBOOK" && head.id === "r" && head.restates.files[0].seen === "abcd1234" && copy.endsWith("# R\n"));
  const template = `<!-- spn:doc\n{"id":"t","isTemplate":true,"agentInstructions":"Why. Say who."}\n-->\n# T\n`;
  const made = pluginHead(pluginCopyOf(template, "spn-foundation/docs/t.md", "11111111") ?? "");
  ok("a template becomes a TEMPLATE head holding its instructions and, under `page`, what the template is", made?.type === "TEMPLATE" && made.agentInstructions === "Why. Say who." && made.page.id === "t" && !("agentInstructions" in made.page) && !("template" in made));
  ok("a page that is neither is left to be copied as it is", pluginCopyOf("# plain\n", "p", "1") === null);
  ok("a plain template with no head is wrapped, with no instructions", pluginHead(pluginCopyOf("# plain\n", "p", "1", true) ?? "")?.agentInstructions === null);
  ok("a template of a Claude Code file keeps its frontmatter format and takes no head", pluginCopyOf("---\nname: x\n---\nbody\n", "p", "1", true) === null);
}

console.log("=== a generated region is a spn:region");
{
  const open = generatedOpen("progress", "workstream progress write");
  ok("the marker is one JSON line of type GENERATED", JSON.parse(/\{.*\}/.exec(open)[0]).type === "GENERATED" && open.startsWith("<!-- spn:region "));
  ok("a pattern finds the marker of its kind and no other", generatedOpenPattern("progress").test(`  ${open}\n`) && !generatedOpenPattern("open").test(open));
  ok("the closing marker is spn:region's", REGION_CLOSE === "<!-- /spn:region -->");
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — plugin heads` : `\n  all ${total} passed — plugin heads`);
process.exit(failed ? 1 : 0);
