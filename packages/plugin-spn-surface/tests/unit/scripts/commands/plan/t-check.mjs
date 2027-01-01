// `plan check` — a page plan read against its page kind's template before any code (RULE.SUPPORT.SURFACE.721).
//
// Against a fixture template folder it proves a plan that holds passes, and that each fault is named on its own line: a section with no
// unit, a new unit with no reason, a section with no predicted screens, and a head taller than its kind allows. A required part missing,
// a part the kind has no place for, a section out of the template's order, and items and screens past their budget are advice, which
// alone leaves the plan holding (RULE.SUPPORT.SURFACE.754). Then the refusals.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const PLUGIN_SRC = resolve(import.meta.dirname, "..", "..", "..", "..", "..", "src");
const CLI = join(PLUGIN_SRC, "scripts", "cli.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BASE = mkdtempSync(join(tmpdir(), "t-plan-check-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const templates = join(BASE, "templates");
mkdirSync(templates, { recursive: true });
writeFileSync(join(templates, "marketing-home.json"), JSON.stringify({
  kind: "MARKETING_HOME", text: { summary: { maxChars: 160 } }, requiredParts: ["hero", "faq", "footer"],
  head: { role: "FULL", maxHeight: { "1440": 900, "390": 844 } },
  sections: [
    { part: "hero", maxScreens: 1, maxItems: null }, { part: "claim", maxScreens: 1.2, maxItems: 4 },
    { part: "faq", maxScreens: 1.2, maxItems: 6 }, { part: "footer", maxScreens: null, maxItems: null },
  ],
}));
writeFileSync(join(templates, "broken.json"), "{}");

let made = 0;
function check(plan, ...more) {
  made += 1;
  const file = join(BASE, `plan-${made}.json`);
  writeFileSync(file, typeof plan === "string" ? plan : JSON.stringify(plan));
  try {
    return { out: execFileSync("node", [CLI, "plan", "check", file, "--templates", templates, ...more], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, SPN_TELEMETRY: "off" } }), code: 0 };
  } catch (error) {
    return { out: `${error.stdout ?? ""}${error.stderr ?? ""}`, code: error.status ?? 1 };
  }
}

const R = "[MKT.SCRIPTS.799] [RULE.SUPPORT.SURFACE.721]";
const good = { kind: "MARKETING_HOME", head: { "1440": 720, "390": 800 }, sections: [
  { part: "hero", unit: "DSFeature", items: 0, screens: 0.9 }, { part: "claim", unit: "DSClaim", items: 3, screens: 1 },
  { part: "faq", unit: "DSFaqList", items: 6, screens: 1.1 }, { part: "footer", unit: "DSFooter" },
].map((section) => ({ reads: [], slots: {}, ...section })) };

console.log("\n=== plan check — a plan read against its kind's template");
{
  const held = check(good);
  ok(`${R} a plan that holds every required part, in order, within its budgets, holds`, held.code === 0 && held.out.includes("plan holds"), held.out);

  const bad = check({ kind: "MARKETING_HOME", head: { "1440": 980 }, sections: [
    { part: "faq", unit: "DSFaqList", items: 9, screens: 1.6 }, { part: "hero", unit: "DSFeature", screens: 1 },
    { part: "pricing", unit: "DSPlans", screens: 1 }, { part: "claim", unit: "", items: 2, screens: 1 },
    { part: "claim", unit: "DSClaimGrid", isNew: true, items: 2 },
  ] });
  const lines = bad.out.split("\n");
  const has = (text) => lines.some((line) => line.includes(text));
  ok(`${R} known-bad: a required part the plan leaves out is named`, has("advice: the plan has no `footer`, which a MARKETING_HOME page usually holds"), bad.out);
  ok(`${R} items and screens past their section's budget are each named`, has("holds 9 items, and a MARKETING_HOME page's faq holds at most 6") && has("is predicted at 1.6 screens, and its budget is 1.2"), bad.out);
  ok(`${R} a section the template puts earlier, standing later, is named`, has("advice: section 2 (`hero`) stands after `faq`, and the template puts it before"), bad.out);
  ok(`${R} a part the page kind has no place for is named with the kind's parts`, has("advice: section 3 (`pricing`) is no part of a MARKETING_HOME page's template: its parts are hero, claim, faq, footer"), bad.out);
  ok(`${R} a section with no unit, and a new unit with no reason, are named`, has("section 4 (`claim`) names no `unit`") && has("needs a new unit, `DSClaimGrid`, and gives no `why`"), bad.out);
  ok(`${R} a section with a screen budget and no prediction is named`, has("section 5 (`claim`) predicts no `screens`: its budget is 1.2"), bad.out);
  ok(`${R} a head taller than its kind allows is named`, has("the head is predicted at 980 px at 1440, and a MARKETING_HOME head stands at most 900"), bad.out);
  ok(`${R} the run exits 1 and counts its findings`, bad.code === 1 && has("findings · exit 1"), bad.out);

  const other = check({ ...good, sections: [good.sections[2], good.sections[0], { ...good.sections[1], items: 9, screens: 2 }] });
  ok(`${R} [RULE.SUPPORT.SURFACE.754] another order, a part left out and a budget passed are advice, and the plan holds`,
    other.code === 0 && other.out.includes("plan holds") && other.out.includes("advice: the plan has no `footer`") && other.out.includes("stands after `faq`") && other.out.includes("holds 9 items"), other.out);

  const json = check(good, "--json");
  let parsed = null; try { parsed = JSON.parse(json.out); } catch { /* not JSON */ }
  ok(`${R} --json prints the findings as data`, json.code === 0 && Array.isArray(parsed?.findings) && parsed.findings.length === 0, json.out);
}

console.log("\n=== plan check — the data and the words of a section");
{
  const withFirst = (first) => ({ ...good, sections: [{ ...good.sections[0], ...first }, ...good.sections.slice(1)] });
  const absent = check(withFirst({ reads: undefined, slots: undefined }));
  ok(`${R} a section that names no reads and no slots is named twice`, absent.code === 1 && absent.out.includes("section 1 (`hero`) names no `reads`") && absent.out.includes("section 1 (`hero`) names no `slots`"), absent.out);
  const wrong = check(withFirst({ reads: ["the courses"], slots: { title: "  ", summary: "x".repeat(161) } }));
  ok(`${R} a read that is no name, a slot without words and a slot over its template budget are each named`,
    wrong.out.includes("reads `the courses`, which is no lower camel case name") && wrong.out.includes("leaves the slot `title` without words") && wrong.out.includes("writes 161 characters in `summary`, and it holds at most 160"), wrong.out);
}

console.log("\n=== plan check — the refusals");
{
  const unknown = check({ kind: "DOCS_HOME", sections: [{ part: "hero", unit: "DSFeature", screens: 1 }] });
  ok(`${R} a kind no template holds is refused, naming the kinds there are`, unknown.code === 1 && unknown.out.includes("no template holds the page kind `DOCS_HOME`: the kinds are MARKETING_HOME"), unknown.out);
  const nokind = check({ sections: [] });
  ok(`${R} a plan with no kind is refused`, nokind.code === 1 && nokind.out.includes("names no `kind`"), nokind.out);
  const empty = check({ kind: "MARKETING_HOME", sections: [] });
  ok(`${R} a plan with no sections is refused`, empty.code === 1 && empty.out.includes("holds no `sections`"), empty.out);
  const garbage = check("{ not json");
  ok(`${R} a file that reads as no JSON is a usage fault`, garbage.code !== 0 && garbage.out.includes("as no JSON"), garbage.out);
}

console.log(`\n  ${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`} — plan check`);
process.exit(failed ? 1 : 0);
