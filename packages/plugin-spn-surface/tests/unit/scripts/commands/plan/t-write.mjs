// `plan write` — a page generated from a plan that holds (RULE.SUPPORT.SURFACE.721).
//
// Against a fixture template and two fixture web nodes it proves the skeleton places the plan's sections in order with their words, the
// data wiring holds one reader for each name read, the test is the node's own tier, a plan with a finding writes nothing and a file that
// exists is left as it is.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CLI = resolve(import.meta.dirname, "..", "..", "..", "..", "..", "src", "scripts", "cli.ts");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

const BASE = mkdtempSync(join(tmpdir(), "t-plan-write-"));
process.on("exit", () => rmSync(BASE, { recursive: true, force: true }));
const templates = join(BASE, "templates");
mkdirSync(templates, { recursive: true });
writeFileSync(join(templates, "marketing-home.json"), JSON.stringify({
  kind: "MARKETING_HOME", requiredParts: ["hero"],
  sections: [{ part: "hero", maxScreens: null, maxItems: null }, { part: "faq", maxScreens: null, maxItems: 6 }],
}));
const node = (name, kind) => {
  const folder = join(BASE, name);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "spn.apps.kind.json"), JSON.stringify({ mtype: kind }));
  return folder;
};
const plan = { kind: "MARKETING_HOME", sections: [
  { part: "hero", unit: "DSFeature", reads: [], slots: { title: "Sell the team's courses" } },
  { part: "faq", unit: "DSFaqList", items: 2, reads: ["questions", "prices"], slots: {} },
] };

let made = 0;
function write(held, folder, page = "Pricing") {
  made += 1;
  const file = join(BASE, `plan-${made}.json`);
  writeFileSync(file, JSON.stringify(held));
  const args = [CLI, "plan", "write", file, "--templates", templates, "--page", page, "--out", join(folder, "src"), "--tests", join(folder, "tests", "unit")];
  try {
    return { out: execFileSync("node", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, SPN_TELEMETRY: "off" } }), code: 0 };
  } catch (error) {
    return { out: `${error.stdout ?? ""}${error.stderr ?? ""}`, code: error.status ?? 1 };
  }
}
const text = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

const R = "[MKT.SCRIPTS.816] [RULE.SUPPORT.SURFACE.721]";
console.log("=== plan write — a page from a plan that holds");
{
  const web = node("module", "MODULE_WEB");
  const run = write(plan, web);
  const view = text(join(web, "src", "PricingPageSections.tsx")), hook = text(join(web, "src", "usePricingPageData.ts"));
  const page = text(join(web, "src", "PricingPage.tsx")), test = text(join(web, "tests", "unit", "pricing-page.spec.tsx"));
  ok(`${R} the skeleton places each section in the plan's order with its unit and its words`,
    run.code === 0 && view.indexOf('data-part="hero"') < view.indexOf('data-part="faq"') && view.includes('data-unit="DSFaqList"') && view.includes("Sell the team\\'s courses"), run.out + view);
  ok(`${R} the data wiring holds one reader for each name the plan reads`,
    hook.includes("questions: () => Promise<unknown>;") && hook.includes("prices: () => Promise<unknown>;") && page.includes("usePricingPageData(readers)"), hook + page);
  ok(`${R} a module web gets a unit test that names the plan's parts in order and each slot's words`,
    test.includes("from 'vitest'") && test.includes("toEqual(['hero', 'faq'])") && test.includes("Sell the team\\'s courses") && test.includes("from '../../src/PricingPageSections'"), test);
  const again = write(plan, web);
  ok(`${R} a file that exists is never overwritten`, again.code !== 0 && again.out.includes("overwrites no file"), again.out);

  const app = node("app", "APP_WEB");
  const still = write({ ...plan, sections: [plan.sections[0]] }, app);
  ok(`${R} an app web gets a Playwright component test, and a page that reads nothing gets no data wiring`,
    still.code === 0 && text(join(app, "tests", "unit", "pricing-page.ct.spec.tsx")).includes("experimental-ct-react") && readdirSync(join(app, "src")).join() === "PricingPage.tsx", still.out);

  const bare = node("bare", "MODULE_WEB");
  const bad = write({ kind: "MARKETING_HOME", sections: [{ part: "faq", unit: "DSFaqList", reads: [], slots: {} }] }, bare);
  ok(`${R} known-bad: a plan with a finding writes nothing`, bad.code === 1 && bad.out.includes("nothing written") && !existsSync(join(bare, "src")), bad.out);
  const lost = write(plan, node("server", "APP_SERVER"));
  ok(`${R} known-bad: a tests folder of no web node is refused`, lost.code !== 0 && lost.out.includes("tier is unknown"), lost.out);
}

console.log(`\n  ${failed ? `${failed} of ${total} FAILED` : `all ${total} passed`} — plan write`);
process.exit(failed ? 1 : 0);
