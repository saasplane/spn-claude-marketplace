// `checks/page-template.ts` — a written page read against its template while it is written: the headings it does not hold, what it kept of
// the template and the lines it kept of the finished sample, as SOFT advice that never blocks. How much a section holds is not judged.
const { checkPageTemplate } = await import("../../../../src/scripts/checks/page-template.ts");
const { RECORD_TEMPLATES, WORKSTREAM_TEMPLATES, headingsOf, pageTemplateFindings, parseTemplate, readTemplate, sampleOf, templateFiles, templatesDir, templatesFor } = await import("../../../../src/scripts/lib/page-template.ts");
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const dir = mkdtempSync(join(tmpdir(), "page-template-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
const put = (rel, text) => { const path = join(dir, rel); mkdirSync(join(path, ".."), { recursive: true }); writeFileSync(path, text); return path; };
const write = (file_path, content) => ({ tool_name: "Write", cwd: dir, tool_input: { file_path, content } });
const said = (path, text) => pageTemplateFindings(path, text).map(([, message]) => message);
const verdictOf = (verdict) => (verdict?.deny ? "deny" : verdict?.note ? "note" : "silent");

console.log("=== a line kept from the sample of the page's kind (RULE.DEVEX.WORKSPACE.837)");
{
  const article = put("data/datasets/x-help/records/help-article/1/body.md", "");
  ok("a help article that keeps a line of its sample is told so, as SOFT advice", pageTemplateFindings(article, "When a workshop is full, you can ask for the next free seat, and the person who has waited longest is asked first. Waiting costs nothing: you pay only if you take a seat.\n")
    .some(([severity, message]) => severity === "SOFT" && message.includes("keeps a line of article-sample.md")));
  ok("a help article in its own words is told nothing of the sample", !said(article, "Open the order and choose **Return**. You have thirty days from the day it arrived.\n").some((m) => m.includes("sample")));
}

console.log("\n=== which template a page is written from");
{
  const files = templateFiles(templatesDir());
  const named = [...Object.values(WORKSTREAM_TEMPLATES), ...Object.values(RECORD_TEMPLATES).flat()];
  ok("every template a record's page names is there, and says how its page is written", named.every((file) => files.includes(file) && readTemplate(file) !== null), named.filter((file) => !readTemplate(file)).join(", "));
  ok("every template that ships has a head that reads", files.every((file) => readTemplate(file) !== null), files.filter((file) => !readTemplate(file)).join(", "));
  const at = (path) => templatesFor(join(dir, path)).join();
  ok("a purpose page, a construct, a behaviours page, a register and a concept each have their own",
    at("docs/01-purpose/01-why.md") === "docs/purpose/why-template.md" && at("docs/02-constructs/01-x/a.md") === "docs/constructs/construct-template.md"
      && at("docs/03-behaviors/01-x/a.md") === "docs/behaviors/behaviors-template.md" && at("docs/registers/decisions.md") === "docs/registers/register-template.md" && at("CONCEPT.md") === "docs/concept/concept-template.md");
  ok("each file a page is told to start from is there", ["docs/01-purpose/README.md", "docs/02-constructs/01-x/README.md", "docs/02-constructs/01-x/02-y/README.md", "docs/04-capabilities/01-x/a.md", "workstreams/001-x/notes/N001/plan.md",
    "workstreams/001-x/notes/N001/handover.md", "workstreams/001-x/notes/N001/orders/3.md", "workstreams/001-x/approach.md"].every((path) => templatesFor(join(dir, path)).length > 0 && templatesFor(join(dir, path)).every((file) => files.includes(file))));
  ok("a body of a record that is no written page, a report and any other file have none", at("data/sites/guides/records/site-page/home/body.md") === "" && at("docs/05-reports/x/a.md") === "" && at("notes.md") === "" && at("data/datasets/g/records/guide-task/a/notes.md") === "");
  ok("a sample is found by its template's name", sampleOf("docs/guides/guide-template.md") === "docs/guides/guide-sample.md" && sampleOf("docs/guides/move-template.md") === null);
}

console.log("\n=== the head of a template, and the page below it");
{
  const file = (head, page) => `<!-- spn:plugin ${JSON.stringify({ type: "TEMPLATE", restates: {}, ...head })} -->\n\n${page}`;
  const one = parseTemplate("x-template.md", file({ agentInstructions: "Why. Say who.", page: { id: "template-x" } }, "## Why\n\n{Who has it}\n\n## {Part}\n\n:::items{view=grid}\n:::\n\n```md\n## Not one\n```\n"));
  ok("a head gives the instructions and the id, and the page its headings and placeholders; a heading that is a placeholder is any heading",
    one?.instructions === "Why. Say who." && one.id === "template-x" && one.headings.join() === "Why" && one.slots.join() === "{Who has it},{Part}", JSON.stringify(one));
  ok("a head with no instructions is no template", parseTemplate("x-template.md", file({ template: { sections: [] } }, "## Why\n")) === null);
  ok("the headings of a text leave out its fences and comments", headingsOf("<!--\n## a\n-->\n## b\n~~~\n## c\n~~~\n### d\n## e\n").join() === "b,e");
}

console.log("\n=== a page is told what it lacks and what it kept");
const conceptPath = put("CONCEPT.md", "");
const concept = ["Overview", "Why", "Vision", "Who", "What", "How", "Goals", "Domains", "Start here"].map((one) => `## ${one}\n\nOne line.\n`).join("\n");
ok("a page that holds every heading of its template has no finding, however short its sections are", said(conceptPath, concept).length === 0, said(conceptPath, concept).join("\n"));
const lacking = concept.replace(/## Goals[\s\S]*?## Domains/, "## Domains");
ok("a heading the page lacks is named once, and may be left out where the instructions say so", said(conceptPath, lacking).length === 1 && /has no "Goals"/.test(said(conceptPath, lacking)[0]) && /leave it out where/.test(said(conceptPath, lacking)[0]), said(conceptPath, lacking).join("\n"));
ok("a placeholder left is named with its line", said(conceptPath, `${concept}\n{The one idea the rest unpacks}\n`).some((m) => /:37: still holds the template's \{The one idea/.test(m)), said(conceptPath, `${concept}\n{The one idea the rest unpacks}\n`).join("\n"));
ok("a brace of the page's own, in prose or in code, is not one", said(conceptPath, `${concept}\nCall \`/orders/{id}\` or \`{link}\`.\n\n\`\`\`json\n{ "name": "{link}" }\n\`\`\`\n`).length === 0);
ok("what is kept of the template's head is named", said(conceptPath, `<!-- spn:doc { "id": "template-concept", "isTemplate": true } -->\n${concept}`).length === 2);
ok("a page that names a word of the head in code keeps nothing of it", said(conceptPath, `${concept}\nA template sets \`"isTemplate": true\` in its head.\n`).length === 0, said(conceptPath, `${concept}\nA template sets \`"isTemplate": true\` in its head.\n`).join("\n"));
const guidePath = put("data/datasets/guides/records/guide-task/a-guide/body.md", "");
ok("a page several templates serve is read against the nearest", said(guidePath, "## Who must read this\n\nx\n\n## What changes\n\nx\n\n## How to move\n\nx\n\n## Result\n\nx\n\n## Related\n\nx\n").length === 0);

console.log("\n=== the hook never blocks");
ok("[a concept with a heading missing] the verdict is a note and never a deny", verdictOf(checkPageTemplate(write(conceptPath, lacking))) === "note");
ok("[a fitting concept] the verdict is silent", verdictOf(checkPageTemplate(write(conceptPath, concept))) === "silent");
ok("a file that is no written page is silent", verdictOf(checkPageTemplate(write(join(dir, "notes.md"), "# x\n"))) === "silent");
ok("the note names the command that starts a page", (checkPageTemplate(write(conceptPath, lacking))?.note ?? "").includes("data record add"));

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
