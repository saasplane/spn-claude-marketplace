// The write-time reading of a page's spellings (RULE.DEVEX.WORKSPACE.626, 627, 628 and 629): a spelling the chapter lists is silent, one it does not is a
// finding that names what to write, a mermaid fence is refused naming `dg`, and a figure of a kind the drawer does not draw is refused.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HERE = resolve(import.meta.dirname, "..", "..", "..", "..");
const { spellingFindings, FIGURE_KINDS } = await import(pathToFileURL(resolve(HERE, "src", "scripts", "lib", "block-spellings.ts")).href);
const { blockFit } = await import(pathToFileURL(resolve(HERE, "src", "scripts", "lib", "block-fit.ts")).href);

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const say = (text, strict = true) => spellingFindings(`## A part\n\n${text}\n`, strict).map(([severity, message]) => `${severity} ${message}`);

console.log("=== RULE.DEVEX.WORKSPACE.626 — one dialect: every spelling the chapter lists reads clean");
{
  const listed = [
    ":::items{view=rows name=Plan facts=end}\n- **Solo** — one teacher\n  - Seats: 12\n:::",
    ":::items{view=grid}\n- [**Workshops**](workshops.md) — what a learner can book\n:::",
    ":::items{view=pager}\n- [Previous: Enrolments](enrolments.md)\n:::",
    ":::panel[Teachers]{frame=card href=\"teachers.md\"}\nWho runs each session.\n:::",
    ":::card[Q143 · Which seats stay open?]{accent=warning}\nOpen.\n:::",
    "::::tabs{look=pill}\n:::tab[Rooms]\n- **Wheel room** — twelve wheels\n:::\n:::tab[Teaching]\n- **Mornings** — wheel work\n:::\n::::",
    "::::columns{count=2}\n:::col\n**Morning**\n:::\n:::col\n**Afternoon**\n:::\n::::",
    ":::feature[Teach what you know]{description=\"One page\"}\n- **Page** — says what you teach\n::::actions\n- [**Start**](/teach)\n::::\n:::",
    "::video[A walk]{src=assets/video/walk.mp4}\n\n::markdown{src=content/shared/house-rules.md}",
    "> [!IMPORTANT]\n> **A teacher sets the date.**",
    "> [!NOTE] Before you start\n> Bring a clean apron.",
    "| A | B |\n| --- | --- |\n| 1 | 2 |\nTable: What the rows hold",
    "```ts file=packages/x/src/theme.ts lines=3-12 mark=5-6\n```\n\n```sh run=claude\n$ atelier workshops list\n```\n\n```tree\nacademy/  one folder\n```",
    "```dg\n{ \"kind\": \"map\", \"boxes\": [{ \"id\": \"a\", \"label\": \"A\" }], \"links\": [] }\n```",
    "```cards\nReading path | what the path covers | path.md\n```",
    "::dataset{source=\"dataset:spn-workspace/saasplane-workspace/PERSON\" view=table columns=\"name, login\" sort=\"-name\" limit=10}",
  ];
  listed.forEach((spelling) => ok(`[RULE.DEVEX.WORKSPACE.626] silent: ${spelling.split("\n")[0].slice(0, 56)}`, say(spelling).length === 0, say(spelling).join(" | ")));
  const inside = "````markdown\n```mermaid\ngraph TD\n```\n:::items{view=wide}\n````";
  ok("[RULE.DEVEX.WORKSPACE.626] a spelling inside a longer fence is the fence's text, read as none", say(inside).length === 0, say(inside).join(" | "));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.627 — a spelling the chapter does not list is a finding that names what to write instead");
{
  const catalog = say("```catalog layout=GRID\nHub | the page\n```");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a `catalog` fence names `:::items`", catalog.length === 1 && /retired/.test(catalog[0]) && /:::items/.test(catalog[0]), catalog.join(" | "));
  const tabs = say("~~~tabs look=LINE\n--- A\ntext\n~~~");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a tilde `tabs` fence names `::::tabs`", tabs.length === 1 && /::::tabs/.test(tabs[0]), tabs.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.627] red: a tilde `group` and a tilde `fold` each name their replacement", /:::panel/.test(say("~~~group Name | d\n~~~").join()) && /<details>/.test(say("~~~fold Why\n| a |\n~~~").join()));
  const next = say("```next\nprevious | A | a.md\n```");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a `next` fence names the pager", next.length === 1 && /view=pager/.test(next[0]), next.join(" | "));
  const upper = say(":::CALLOUT {\"callout\":\"INFO\"}\ntext\n:::");
  ok("[RULE.DEVEX.WORKSPACE.627] red: an uppercase `:::KIND {json}` container is a retired spelling", upper.length === 1 && /retired/.test(upper[0]), upper.join(" | "));
  const unknown = say(":::sidebar\ntext\n:::");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a container the chapter does not list is named with the list", unknown.length === 1 && /no container the chapter lists/.test(unknown[0]) && /items/.test(unknown[0]), unknown.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.627] red: a view and a frame outside the lists are named", /no view of items/.test(say(":::items{view=wide}\n- x\n:::").join()) && /no frame of a panel/.test(say(":::panel[A]{frame=round}\nx\n:::").join()));
  const callout = say("> [!INFO]\n> text");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a callout name outside the five is named with the one for its tone", callout.length === 1 && /`\[!NOTE\]`/.test(callout[0]), callout.join(" | "));
  const titled = say("> [!INFO] A title\n> text");
  ok("[RULE.DEVEX.WORKSPACE.627] red: a titled callout with a name outside the five is still named", titled.length === 1 && /`\[!NOTE\]`/.test(titled[0]), titled.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.627] red: a container never closed is a RULE finding", /^RULE .*never closed/.test(say(":::items{view=rows}\n- x").join()), say(":::items{view=rows}\n- x").join());
  const records = say(":::records{view=grid}\n- **A** — a\n:::");
  ok("[RULE.DEVEX.WORKSPACE.627] red: the retired `:::records` container names `:::items` and the `::dataset` leaf", records.length === 1 && /retired spelling/.test(records[0]) && /:::items/.test(records[0]) && /::dataset/.test(records[0]), records.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.733] green: a `::dataset` leaf with a source and a view of table, rows, grid or facts reads clean", ["table", "rows", "grid", "facts"].every((view) => say(`::dataset{source="dataset:r/d/T" view=${view}}`).length === 0));
  ok("[RULE.DEVEX.WORKSPACE.733] red: a `::dataset` leaf with a view outside the four, no source, an unknown key, or a body is a finding", /no view of a dataset leaf/.test(say('::dataset{source="dataset:r/d/T" view=pager}').join())
    && /names its/.test(say("::dataset{view=table}").join()) && /no key of a/.test(say('::dataset{source="dataset:r/d/T" colour=red}').join()) && /has no body/.test(say(':::dataset{source="dataset:r/d/T"}\n- x\n:::').join()));
  ok("[RULE.DEVEX.WORKSPACE.627] green: the findings reach a seat file through blockFit, and `docs blocks units` hints", blockFit("## A part\n\n```catalog\nHub | the page\n```\n", false, "seat").some(([, message]) => /retired spelling/.test(message)));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.628 — a mermaid fence is refused and names `dg`");
{
  const mermaid = say("```mermaid\ngraph TD\n  A --> B\n```");
  ok("[RULE.DEVEX.WORKSPACE.628] red: a mermaid fence is a RULE finding naming `dg` and its kinds", mermaid.length === 1 && /^RULE /.test(mermaid[0]) && /`dg`/.test(mermaid[0]) && FIGURE_KINDS.every((kind) => mermaid[0].includes(kind)), mermaid.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.628] a page that is not strict is still refused a mermaid fence", say("```mermaid\ngraph TD\n```", false).length === 1);
  ok("[RULE.DEVEX.WORKSPACE.628] green: the same text as a `dg` fence is silent", say("```dg\n{ \"kind\": \"chain\", \"boxes\": [], \"links\": [] }\n```").length === 0);
}

console.log("\n=== RULE.DEVEX.WORKSPACE.629 — a figure is a `dg` block of one of the drawer's kinds");
{
  ok("[RULE.DEVEX.WORKSPACE.629] the drawer's seven kinds are listed", FIGURE_KINDS.length === 7 && ["map", "chain", "flowchart", "sequence", "skeleton", "entities", "system"].every((kind) => FIGURE_KINDS.includes(kind)));
  const blob = say("```dg\n{ \"kind\": \"blob\" }\n```");
  ok("[RULE.DEVEX.WORKSPACE.629] red: a kind the drawer does not draw names the seven and the authored asset", blob.length === 1 && /^RULE /.test(blob[0]) && /authored SVG/.test(blob[0]), blob.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.629] red: a `dg` fence that is not strict JSON is a RULE finding", /^RULE .*strict JSON/.test(say("```dg\n{ kind: map }\n```").join()));
}

console.log("\n=== RULE.DEVEX.WORKSPACE.638 — a code fence holds its code, and its view is one of four");
{
  const body = "export interface AtelierOrder {\n  code: CDTString;\n}";
  for (const view of ["model", "service", "seam", "keys"])
    ok(`[RULE.DEVEX.WORKSPACE.638] green: view=${view} over a body is silent`, say(`\`\`\`ts view=${view} file=a/b.ts\n${body}\n\`\`\``).length === 0);
  const wrong = say(`\`\`\`ts view=graph\n${body}\n\`\`\``);
  ok("[RULE.DEVEX.WORKSPACE.638] red: a view that is none of the four is a RULE finding naming the four", wrong.length === 1 && /^RULE /.test(wrong[0]) && /model, service, seam, keys/.test(wrong[0]), wrong.join(" | "));
  const mixed = say(`\`\`\`ts view=model view=service\n${body}\n\`\`\``);
  ok("[RULE.DEVEX.WORKSPACE.638] red: a fence that mixes views is a RULE finding", mixed.length === 1 && /never mixes views/.test(mixed[0]), mixed.join(" | "));
  const empty = say("```ts view=model file=a/b.ts\n```");
  ok("[RULE.DEVEX.WORKSPACE.638] red: a view over an empty body is a RULE finding", empty.length === 1 && /body is empty/.test(empty[0]), empty.join(" | "));
  const fenceOf = (info, text, tag = "ts") => say(`\`\`\`${tag} ${info}\n${text}\n\`\`\``);
  ok("[RULE.DEVEX.WORKSPACE.638] green: a root the body declares, and `opens=code`, `group=` with `tab=` are silent", fenceOf("view=model root=AtelierOrder opens=code group=g tab=Model file=a/b.ts", body).length === 0);
  const undeclared = fenceOf("view=model root=Missing file=a/b.ts", body);
  ok("[RULE.DEVEX.WORKSPACE.638] red: an undeclared root stops, naming the name", undeclared.length === 1 && /root=Missing/.test(undeclared[0]) && /^RULE /.test(undeclared[0]), undeclared.join(" | "));
  const noModel = fenceOf("view=model file=a/b.ts", "const answer = 42;");
  ok("[RULE.DEVEX.WORKSPACE.638] red: a model that declares no state, command, event, enum or table stops", noModel.length === 1 && /declares no state/.test(noModel[0]), noModel.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.638] green: a sql model with a table is silent", fenceOf("view=model file=a/b.sql", "CREATE TABLE orders (id TEXT PRIMARY KEY);", "sql").length === 0);
  ok("[RULE.DEVEX.WORKSPACE.638] red: `opens=` other than code, and a `tab=` with no `group=`, stop", /opens=map/.test(fenceOf("view=model opens=map file=a/b.ts", body).join()) && /no `group=`/.test(fenceOf("view=model tab=Model file=a/b.ts", body).join()));
  const dropped = ["contract", "provider", "tables", "env"].map((word) => fenceOf(`view=${word}`, body).join());
  ok("[RULE.DEVEX.WORKSPACE.638] red: the dropped view words are refused, each naming the view to write", /view=model/.test(dropped[0]) && /view=seam/.test(dropped[1]) && /view=model/.test(dropped[2]) && /view=keys/.test(dropped[3]), dropped.join(" | "));
  ok("[RULE.DEVEX.WORKSPACE.638] red: `schema=`, `symbol=` and `package=` are refused as dropped words", ["schema", "symbol", "package"].every((key) => /no word of a code fence/.test(fenceOf(`view=model ${key}=x file=a/b.ts`, body).join())));
  ok("[RULE.DEVEX.WORKSPACE.638] red: a seam over a service, a service over a provider, and a model rooted in a service each name the right view",
    /view=service/.test(fenceOf("view=seam", "export interface IOrderService { a(): void }").join()) && /view=seam/.test(fenceOf("view=service", "export interface IFileProvider { a(): void }").join())
    && /view=service/.test(fenceOf("view=model root=IOrderService", "export interface IOrderService { a(): void }").join()));
  ok("[RULE.DEVEX.WORKSPACE.638] green: a seam over a provider and a service over a service are silent", fenceOf("view=seam", "export interface IFileProvider { a(): void }").length === 0 && fenceOf("view=service", "export interface IOrderService { a(): void }").length === 0);
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — block spellings` : `\n  all ${total} passed — block spellings`);
process.exit(failed ? 1 : 0);
