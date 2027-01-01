// `lib/verify.ts` — every changed file gets one result, the kind decides what it owes, and only what the change brings is judged. The cases run
// the real checkers of the plugins beside this one; the last section hands the step checkers of its own.
import { join } from "node:path";
import { LIB } from "../../../helpers/harness.mjs";
import { repository, tally } from "../../../helpers/change-fixture.mjs";

const { isWhole, ONLY_NOTES, refused, render, verify } = await import(join(LIB, "verify.ts"));
const { neighbours, pluginsOn } = await import(join(LIB, "neighbour-checkers.ts"));
const { ok, done } = tally("verify");
const EACH = "[MKT.SCRIPTS.836]", BROUGHT = "[MKT.SCRIPTS.837]";

const APPS = { "spn.devex.repo.json": '{"mtype":"APPS","stack":"TS"}', "packages/thing-ts/spn.apps.kind.json": '{"mtype":"PACKAGE"}',
  "packages/thing-ts/package.json": '{"name":"thing","exports":{".":"./src/index.ts"}}', "packages/thing-ts/src/index.ts": 'export * from "./contract/states/order.ts";\nexport * from "./contract/states/old.ts";\n' };
const STATES = "packages/thing-ts/src/contract/states";
const OLD = "/** An order. */\nexport interface SPOld {\n  id: string;\n}\n\nexport interface SPBare {\n  id: string;\n}\n";
const row = (report, rel) => report.rows.find((one) => one.path === join(report.repository, rel));
const told = (one) => JSON.stringify(one);
const staged = async (repo, files, given) => {
  for (const [rel, text] of Object.entries(files)) repo.put(rel, text);
  repo.git("add", "-A");
  return verify(repo.dir, { from: "staged" }, given);
};

console.log("=== one result for each file, by its kind");
{
  const repo = repository("kinds", { ...APPS, [`${STATES}/old.ts`]: OLD });
  const report = await staged(repo, {
    [`${STATES}/order.ts`]: "/** An order. */\nexport interface SPOrder {\n  /** The id. */\n  id: string;\n}\n\nexport interface SPOrderLine {\n  id: string;\n}\n",
    "packages/thing-ts/tests/unit/a.spec.ts": 'import { expect, it } from "vitest";\nit("[THG.ORDER.01] adds", () => { expect(1 + 1).toBe(2); });\n',
    "docs/04-capabilities/01-thing/01-page.md": "# Thing\n\nThere are three questions, and a gate holds them.\n",
    "packages/thing-ts/scripts/run.sh": "#!/bin/sh\necho hello\n",
    "odd/place.xyz": "anything\n",
    "pnpm-lock.yaml": "lockfileVersion: 9\n",
  });
  const contract = row(report, `${STATES}/order.ts`);
  ok(`${EACH} a contract is read, and the published name with no line is noted by its line`, contract?.kind === "contract-state" && contract.faults.length === 1 && contract.faults[0].check === "published-name" && contract.faults[0].line === 7 && !contract.faults[0].refuse, told(contract));
  const spec = row(report, "packages/thing-ts/tests/unit/a.spec.ts");
  ok(`${EACH} a test is read by the checks a test owes`, spec?.kind === "test-spec" && spec.result === "ok", told(spec));
  const page = row(report, "docs/04-capabilities/01-thing/01-page.md");
  ok(`${EACH} a page is read by the checks a page owes`, page?.kind === "docs-seat-page" && page.result === "found" && page.faults.some((one) => one.check === "page"), told(page));
  const held = row(report, "packages/thing-ts/scripts/run.sh");
  ok(`${EACH} a kind no check reads is said to be not checked by machine, and never ok`, held?.kind === "script" && held.result === "not checked by machine", told(held));
  const unknown = row(report, "odd/place.xyz");
  ok(`${EACH} a file no kind names is reported as an unknown kind`, unknown?.kind === "—" && unknown.result === "unknown kind", told(unknown));
  const text = render(report);
  ok(`${EACH} the report has a line for each file, then the faults, then one closing line`, report.rows.every((one) => text.includes(one.path.slice(report.repository.length + 1))) && /^verify · \d+ file\(s\): /.test(text.split("\n").at(-1)) && /1 of an unknown kind/.test(text.split("\n").at(-1)), text);
  const brief = render(report, true);
  ok(`${EACH} the short report leaves out the files that are in order`, !brief.includes("a.spec.ts") && brief.includes("place.xyz"), brief);
}

console.log("\n=== a secret, in a file of any kind");
{
  const repo = repository("secret", { "spn.devex.repo.json": '{"mtype":"INFRA"}', ".claude/settings.json": '{"enabledPlugins":{"spn-devex@x":true,"spn-infra@x":true}}' });
  const key = ["AKIA", "ABCDEFGHIJKLMNOP"].join("");
  const report = await staged(repo, { "odd/place.xyz": `id = ${key}\n` });
  const found = row(report, "odd/place.xyz");
  ok(`${EACH} a file of an unknown kind is still searched for a secret, and the value is not printed`, found?.result === "found" && found.faults[0].check === "secret" && !render(report).includes(key), told(found));
  ok(`${EACH} a secret refuses where the infra plugin is on`, refused(report), told(found));
  const other = repository("secret-off", { ".claude/settings.json": '{"enabledPlugins":{"spn-devex@x":true}}' });
  const noted = await staged(other, { "odd/place.xyz": `id = ${key}\n` });
  ok(`${EACH} it is a note where that plugin is off`, row(noted, "odd/place.xyz").faults.length === 1 && !refused(noted), told(noted.rows));
}

console.log("\n=== what nobody read is said");
{
  const key = ["AKIA", "ABCDEFGHIJKLMNOP"].join("");
  const repo = repository("unread", {});
  const report = await staged(repo, { "logo.png": "a\0b", "src/templates/a.ts": "export const a = 1;\n", "src/templates/b.ts": `export const b = "${key}";\n`, "web/public/x.txt": "x\n", "pnpm-lock.yaml": `a: ${key}\n` });
  const image = row(report, "logo.png");
  ok(`${EACH} red: a file with no text is unchecked, with why, in the short report too`, image?.result === "not checked by machine" && image.why === "no text" && render(report, true).includes("logo.png (no text)"), told(image));
  ok(`${EACH} red: a file the kinds leave out is searched for a secret`, row(report, "src/templates/b.ts")?.faults[0]?.check === "secret" && row(report, "pnpm-lock.yaml")?.faults[0]?.check === "secret", told(report.rows));
  const text = render(report);
  ok(`${EACH} red: the ones with no secret are counted by the pattern that leaves them out`, /left out .*templates.*: 1 file/.test(text) && /left out .*public.*: 1 file/.test(text) && /2 left out, searched for a secret alone/.test(text), text);
}

console.log("\n=== the refusals of a write, at the commit");
{
  const TABLE = '::dataset{source="dataset:spn-atelier/COURSE" view=table}';
  const DRAWING = '<figure><svg class="sds-drawing" viewBox="0 0 400 200"><rect x="20" y="20" width="160" height="60"/><text class="sds-label" x="184" y="56">Turn end</text></svg></figure>\n';
  const CLOSED = ".spndevex/workstreams/closed/001-old/notes.md";
  const PAGE = "docs/02-constructs/01-core/01-thing.md", DRAWN = "docs/02-constructs/01-core/02-drawn.md";
  const COURSES = "content/website/pages/courses.md";
  const OLD_TITLE = "### What the agent misses most, by kind\n";
  const repo = repository("writes", { [PAGE]: `# Thing\n\nOne.\n\n${OLD_TITLE}`, [COURSES]: `## Courses\n\n${TABLE}\n`, [CLOSED]: "x\n", ".spndevex/workstreams/open/002-new/notes.md": "one\ntwo\nthree\n" });
  const kept = await staged(repo, { [PAGE]: `# Thing\n\nOne more.\n\n${OLD_TITLE}`, [COURSES]: `## Courses\n\nMore.\n\n${TABLE}\n` });
  ok(`${BROUGHT} a fault of a page's shape that the page already had is not named`, !told(kept.rows).includes("page-title") && !told(kept.rows).includes("dataset-cap"), told(kept.rows));
  repo.git("mv", ".spndevex/workstreams/open/002-new", ".spndevex/workstreams/closed/002-new");
  const report = await staged(repo, {
    [PAGE]: `# Thing\n\nThis page was renamed from the old one.\n\n${OLD_TITLE}\n### What the agent reads first, by kind\n`,
    [COURSES]: `## Courses\n\n${TABLE}\n\n## Teachers\n\n${TABLE}\n`,
    [DRAWN]: `# Drawn\n\n${DRAWING}`,
    "content/guides/01-test.md": "Run:\n\n```\nnpx nx test api\n```\n",
    "packages/a/migrations/002.sql": "ALTER TABLE a ADD COLUMN b text;\n",
    "packages/a/scripts/run.sh": "#!/bin/sh\ngit push origin main\n",
    [CLOSED]: "x\ny\n",
  });
  const by = (rel, check) => row(report, rel)?.faults.some((one) => one.check === check && one.refuse !== ONLY_NOTES.has(check)) ?? false;
  for (const [rel, check] of [[PAGE, "no-history"], [PAGE, "page-title"], [COURSES, "dataset-cap"], [DRAWN, "figure-spacing"], ["content/guides/01-test.md", "guide-commands"], ["packages/a/migrations/002.sql", "alter-migration"], ["packages/a/scripts/run.sh", "shell-refusals"], [CLOSED, "kept-paths"]])
    ok(`${EACH} red: \`${check}\` ${ONLY_NOTES.has(check) ? "notes" : "refuses"} at the commit what it refuses at the write`, by(rel, check), told(row(report, rel)));
  ok(`${EACH} a workstream moved into closed/ as it closes is not refused`, !by(".spndevex/workstreams/closed/002-new/notes.md", "kept-paths"), told(report.rows));
}

console.log("\n=== only what the change brings");
{
  const repo = repository("brought", { ...APPS, [`${STATES}/old.ts`]: OLD, "packages/thing-ts/src/contract/states/plain.ts": "/** A. */\nexport type SPPlain = string;\n" });
  const report = await staged(repo, { [`${STATES}/old.ts`]: OLD.replace("An order.", "An older order.") });
  const old = row(report, `${STATES}/old.ts`);
  ok(`${BROUGHT} a fault in a part the change leaves alone is not reported`, old?.result === "ok", told(old));
  const touched = await staged(repo, { [`${STATES}/old.ts`]: OLD.replace("An order.", "An older order.").replace("interface SPBare {", "interface SPBare extends SPOld {") });
  ok(`${BROUGHT} red: the same fault is reported once the change touches its line`, row(touched, `${STATES}/old.ts`).faults.some((one) => one.check === "published-name" && one.message.includes("SPBare")), told(touched.rows));
}
{
  const repo = repository("moved", { ...APPS, [`${STATES}/plain.ts`]: "/** A. */\nexport type SPPlain = string;\n/** B. */\nexport type SPOther = string;\n", [`${STATES}/BadName.ts`]: "/** A. */\nexport type SPBad = string;\n" });
  repo.git("mv", `${STATES}/plain.ts`, `${STATES}/PlainThing.ts`);
  const report = await staged(repo, { [`${STATES}/BadName.ts`]: "/** A name. */\nexport type SPBad = string;\n" });
  const moved = row(report, `${STATES}/PlainThing.ts`);
  ok(`${BROUGHT} a file moved to a name off its kind's pattern is noted, though no line of it changed`, moved?.faults.some((one) => one.check === "file-name" && !one.refuse), told(report.rows));
  ok(`${BROUGHT} a file that already had such a name is left alone`, row(report, `${STATES}/BadName.ts`)?.result === "ok", told(report.rows));
  ok(`${BROUGHT} the checks whose fault the tree still holds note, and one setting says so`, [...ONLY_NOTES].sort().join() === "file-name,no-history,page-title,published-name" && !refused(report));
}

{
  const BOX = "# Thing\n\n:::note\nOne line.\n:::\n\nThe end.\n";
  const PAGE = "docs/02-constructs/01-core/01-thing.md";
  const repo = repository("blocks", { [PAGE]: BOX, [`${STATES}/one.ts`]: "/** A. */\nexport const first = 1;\n/** See `first`. */\nexport const second = 2;\n" });
  const opened = row(await staged(repo, { [PAGE]: BOX.replace(":::note", ":::info") }), PAGE);
  ok(`${BROUGHT} a block whose opening line alone changed is read whole, so it is closed`, opened && !told(opened).includes("never closed"), told(opened));
  const left = row(await staged(repo, { [PAGE]: BOX.replace("One line.\n:::\n", "One line.\n") }), PAGE);
  ok(`${BROUGHT} red: a block the change leaves open is named`, told(left).includes("never closed"), told(left));
  await staged(repo, { [`${STATES}/one.ts`]: "/** A. */\nexport const first = 1;\n/** B. */\nexport const second = 2;\n" });
  repo.git("commit", "-q", "-m", "no comment names it");
  const wrote = row(await staged(repo, { [`${STATES}/one.ts`]: "/** The first of the other module is `first`. */\nexport const second = 2;\n" }), `${STATES}/one.ts`);
  ok(`${BROUGHT} a comment this change writes may name what it removes`, !told(wrote).includes("stale-comment"), told(wrote));
  repo.git("reset", "-q", "--hard", "HEAD~1");
  const reworded = row(await staged(repo, { [`${STATES}/one.ts`]: "/** Look at `first` instead. */\nexport const second = 2;\n" }), `${STATES}/one.ts`);
  ok(`${BROUGHT} red: one the change reworded and left naming it is noted`, told(reworded).includes("stale-comment"), told(reworded));
  const stale = row(await staged(repo, { [`${STATES}/one.ts`]: "/** See `first`. */\nexport const second = 2;\n" }), `${STATES}/one.ts`);
  ok(`${BROUGHT} red: a comment left from before that names it is noted`, told(stale).includes("stale-comment"), told(stale));
}

{
  const REGISTER = "docs/registers/decisions.md";
  const ruling = (id) => `| DEC.SUPPORT.EVENTS.${id} | A row ${"that runs on past any length a reader holds in mind ".repeat(3)}ends here |\n`;
  const TABLE = `# A register\n\n| id | ruling |\n| --- | --- |\n${ruling("098")}`;
  const repo = repository("second", { [REGISTER]: TABLE });
  const found = row(await staged(repo, { [REGISTER]: `${TABLE}${ruling("099")}` }), REGISTER);
  ok(`${BROUGHT} red: a second fault of the same words as an old one is named, and the old one is not`, told(found).includes("EVENTS.099") && !told(found).includes("EVENTS.098"), told(found));
}

console.log("\n=== a checker that fails, one that is slow, and one that is off");
{
  const repo = repository("given", { ".claude/settings.json": '{"enabledPlugins":{"spn-a@x":true,"spn-b@x":false}}' });
  const files = { "packages/x/package.json": "{}\n" };
  const good = { plugin: "spn-a", file: "", load: async () => ({ check: async () => [] }) };
  const passes = await staged(repo, files, { checkers: [good] });
  ok(`${EACH} a checker that answers with nothing found makes the file ok`, row(passes, "packages/x/package.json").result === "ok", told(passes.rows));
  const throws = await verify(repo.dir, { from: "staged" }, { checkers: [{ ...good, load: async () => ({ check: async () => { throw new Error("broken"); } }) }] });
  ok(`${EACH} red: a checker that throws refuses nothing, and the closing line says it did not run`, !refused(throws) && row(throws, "packages/x/package.json").result === "not checked by machine" && render(throws).includes("DID NOT RUN: spn-a"), render(throws));
  const unloaded = await verify(repo.dir, { from: "staged" }, { checkers: [{ ...good, load: async () => { throw new Error("no file"); } }] });
  ok(`${EACH} red: a checker that cannot be loaded is named the same way`, !refused(unloaded) && [...unloaded.failed.keys()].join() === "spn-a", told(unloaded));
  const off = await verify(repo.dir, { from: "staged" }, { checkers: [{ ...good, plugin: "spn-b" }] });
  ok(`${EACH} the checker of a plugin the repository turns off is not asked`, row(off, "packages/x/package.json").result === "not checked by machine", told(off.rows));
  const late = await verify(repo.dir, { from: "staged" }, { checkers: [good], withinMs: -1 });
  ok(`${EACH} a file the time ran out on is said to be unchecked`, row(late, "packages/x/package.json").why === "out of time" && render(late, true).includes("(out of time)") && late.late === 1 && render(late).includes("1 OUT OF TIME") && !isWhole(late), render(late));
  const partly = await verify(repo.dir, { from: "staged" }, { checkers: [good, { ...good, load: async () => ({ check: async () => { throw new Error("broken"); } }) }] });
  ok(`${EACH} red: a file one check read and another broke on is never ok, and its line says which`, row(partly, "packages/x/package.json").result === "not checked by machine" && row(partly, "packages/x/package.json").why === "did not run: spn-a", told(partly.rows));
  ok(`${EACH} red: a run with no plugin that searches for secrets says so`, render(passes).includes("NO SECRET SEARCH") && !isWhole(passes), render(passes));
  const part = await verify(repo.dir, { from: "staged" }, { checkers: [{ ...good, load: async () => ({ check: async () => null, everywhere: async () => [] }) }] });
  ok(`${EACH} an answer about a part of the file alone never makes it ok`, row(part, "packages/x/package.json").result === "not checked by machine", told(part.rows));
}

console.log("\n=== the checkers beside this plugin");
{
  const names = neighbours().map((one) => one.plugin);
  ok(`${EACH} each stack plugin that ships a checker is found, and none is named here`, ["spn-apps", "spn-infra", "spn-surface"].every((one) => names.includes(one)), names.join());
  const repo = repository("cache", Object.fromEntries(["spn-devex/1.0.0/dist/cli.mjs", "spn-apps/1.0.0/dist/checker.mjs", "spn-apps/0.9.0/dist/checker.mjs", "spn-infra/0.9.0/dist/checker.mjs"].map((one) => [one, "export {};\n"])));
  const cached = neighbours(join(repo.dir, "spn-devex/1.0.0/dist/events"));
  ok(`${EACH} in the installed cache a neighbour is taken at this plugin's own version`, cached.length === 1 && cached[0].file === join(repo.dir, "spn-apps/1.0.0/dist/checker.mjs"), told(cached));
  ok(`${EACH} a repository that lists no plugins has every checker`, pluginsOn(repo.dir) === null);
}
done();
