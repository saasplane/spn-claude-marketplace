// `events/stop.ts` — after an install changes the plugins this window loaded, the window offers a new window once, in one line naming the
// version, only while the developer is PRESENT and has not said to stay, at the window's clean point (part of RULE.DEVEX.AGENT.103).
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EVENTS } from "../../../helpers/harness.mjs";

const { checkInstallOffer, installedVersion, loadedVersion } = await import(join(EVENTS, "stop.ts"));

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const R = "RULE.DEVEX.AGENT.103";
const offer = (over = {}) => {
  const { loaded = "0.185.0", installed = "0.186.0", presence = "PRESENT", stays = false, running = false, helper = false, offered = null } = over;
  return checkInstallOffer(loaded, installed, presence, stays, running, helper, offered);
};

console.log("=== the offer");
const made = offer();
ok(`[MKT.HOOKS.647] [${R}] present, not staying and the plugins changed: one offer, naming both versions and the handover first`,
  made.length === 1 && made[0].check === "window" && made[0].message.includes("0.186.0") && made[0].message.includes("0.185.0") && made[0].message.includes("handover"),
  JSON.stringify(made));

console.log("\n=== no offer");
ok(`[MKT.HOOKS.648] [${R}] away gives none`, offer({ presence: "AWAY" }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] watching gives none`, offer({ presence: "WATCHING" }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] told to stay gives none`, offer({ stays: true }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] an unchanged install gives none`, offer({ installed: "0.185.0" }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] an offer already made for that version gives none`, offer({ offered: "0.186.0" }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] a running row or a helper out waits for the clean point`, offer({ running: true }).length === 0 && offer({ helper: true }).length === 0);
ok(`[MKT.HOOKS.648] [${R}] an unknown version on either side gives none`, offer({ loaded: null }).length === 0 && offer({ installed: null }).length === 0);

console.log("\n=== the versions are read");
const list = join(mkdtempSync(join(tmpdir(), "spn-inst-")), "installed_plugins.json");
writeFileSync(list, JSON.stringify({ plugins: {
  "spn-devex@saasplane": [{ version: "0.185.0", lastUpdated: "2026-12-27T15:13:07.842Z" }, { version: "0.186.0", lastUpdated: "2026-12-29T18:00:00.000Z" }],
  "spn-apps@saasplane": [{ version: "9.9.9", lastUpdated: "2030-01-01T00:00:00.000Z" }] } }));
ok(`[MKT.HOOKS.648] [${R}] the installed version is spn-devex's newest install, never another plugin's`, installedVersion(list) === "0.186.0");
ok(`[MKT.HOOKS.648] [${R}] no installed list reads as no version`, installedVersion(join(tmpdir(), "no-such-list.json")) === null);
const home = mkdtempSync(join(tmpdir(), "spn-plugins-"));
const installed = join(home, "cache", "saasplane", "spn-devex", "0.186.0");
mkdirSync(join(installed, ".claude-plugin"), { recursive: true });
mkdirSync(join(installed, "dist", "events"), { recursive: true });
writeFileSync(join(installed, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "spn-devex", version: "0.186.0" }));
ok(`[MKT.HOOKS.648] [${R}] the loaded version is read from the plugin.json above an installed hook`, loadedVersion(join(installed, "dist", "events"), home) === "0.186.0");
ok(`[MKT.HOOKS.648] [${R}] a hook run from a checkout loaded no install, and reads none, so a suite never hears the offer`, loadedVersion() === null);

console.log(`\n${total - failed}/${total} passed`);
if (failed) process.exit(1);
