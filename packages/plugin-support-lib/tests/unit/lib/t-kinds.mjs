// The table of which tier each kind owes lives once, in `../../../src/lib/kinds.ts`, imported by
// both spn-devex and spn-apps. In the builder workspace the toolchain's own kind table sits beside
// this checkout, and this suite holds the copy to it, member for member. A partner's install has no
// toolchain beside it, and says so.
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// `tests/` SITS BESIDE `src/`, so a case walks up to this folder's own root and back down into
// `src/lib/`. THE FOLDER IS FOUND, NEVER COUNTED, the same discipline every plugin's harness keeps.
const HERE = resolve(import.meta.dirname, "..", "..", "..");
const WORKSPACE = resolve(HERE, "..", "..", "..");

const { OWED_TIERS, TIERS } = await import(pathToFileURL(resolve(HERE, "src", "lib", "kinds.ts")).href);
const FACTS = resolve(WORKSPACE, "spn-support-ts", "packages", "toolchain-ts", "src", "bin", "kind-facts.mjs");
const CONTRACT = resolve(WORKSPACE, "spn-support-ts", "packages", "toolchain-ts", "src", "contract", "index.mjs");

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};

console.log("=== the tiers each kind owes");

ok("the ladder is the book's six, in its order", JSON.stringify(TIERS) === JSON.stringify(["UNIT", "INTEGRATION", "CONTRACT", "COMPONENT", "JOURNEY", "PACKAGE"]));
ok("every owed tier is a rung of the ladder", Object.values(OWED_TIERS).flat().every((tier) => TIERS.includes(tier)));

// The four cells RULE.SUPPORT.APPS.135 settled, held to the book's table whether or not a toolchain sits beside this checkout.
const owes = (kind, tiers) => JSON.stringify(OWED_TIERS[kind]) === JSON.stringify(tiers);
ok("CLIENT_API owes CONTRACT, never INTEGRATION — its suite is its service's contract tier", owes("CLIENT_API", ["CONTRACT"]), `${OWED_TIERS.CLIENT_API}`);
ok("APP_SERVER owes CONTRACT and no journey — it deploys no screen", owes("APP_SERVER", ["CONTRACT"]), `${OWED_TIERS.APP_SERVER}`);
ok("APP_WEB owes JOURNEY and COMPONENT", owes("APP_WEB", ["JOURNEY", "COMPONENT"]), `${OWED_TIERS.APP_WEB}`);
ok("CONTRACT owes UNIT only, and the old MODULE_UNIVERSAL is no kind", owes("CONTRACT", ["UNIT"]) && !("MODULE_UNIVERSAL" in OWED_TIERS), `${OWED_TIERS.CONTRACT}`);
ok("SUPPORT_SERVER owes UNIT only — it carries INTEGRATION where it fronts a resource", owes("SUPPORT_SERVER", ["UNIT"]), `${OWED_TIERS.SUPPORT_SERVER}`);

if (existsSync(FACTS) && existsSync(CONTRACT)) {
  const { KIND_FACTS } = await import(pathToFileURL(FACTS).href);
  const { SPAppsKindType, SPTestTierType } = await import(pathToFileURL(CONTRACT).href);
  ok("the copy names every kind the toolchain names, and no other",
     JSON.stringify(Object.keys(OWED_TIERS).sort()) === JSON.stringify(Object.keys(KIND_FACTS).sort()),
     `${Object.keys(OWED_TIERS)} vs ${Object.keys(KIND_FACTS)}`);
  for (const kind of Object.values(SPAppsKindType)) {
    ok(`${kind} owes the tiers the toolchain says it owes`,
       JSON.stringify(OWED_TIERS[kind]) === JSON.stringify(KIND_FACTS[kind]?.tiers), `${OWED_TIERS[kind]} vs ${KIND_FACTS[kind]?.tiers}`);
  }
  ok("the ladder is the toolchain contract's SPTestTierType", JSON.stringify([...TIERS].sort()) === JSON.stringify(Object.values(SPTestTierType).sort()));
} else {
  console.log("  ·     no toolchain checkout beside this one — the copy is held to the book's table alone");
}

console.log(failed ? `\n  ${failed} of ${total} FAILED — kinds` : `\n  all ${total} passed — kinds`);
process.exit(failed ? 1 : 0);
