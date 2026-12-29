// A behaviour proved by hand survives a refresh: the cause `PROVED_BY_HAND` is carried from the newest earlier run into the new one, and a measured line never overwrites it.
import { PROVED_BY_HAND, manualRecordsOf, withManualProofs } from "../../../../../src/scripts/lib/manual-proofs.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const hand = { id: "BHV-1", gap: PROVED_BY_HAND, reason: "Decided by ana because the browser walk passed", where: { path: "docs/x.md", line: 3, count: null } };
const measured = { id: "BHV-2", gap: "PLANNED: no test names the behaviour" };
const old = { id: "r1", repo: "r", reportType: "PROGRESS", measuredAt: "2026-12-20T10:00:00+05:30", records: [hand, measured], facts: null };
const fresh = { id: "r2", repo: "r", reportType: "PROGRESS", measuredAt: "2026-12-28T10:00:00+05:30", records: [{ id: "BHV-2", gap: "PLANNED: no test names the behaviour" }], facts: null };

console.log("\n=== what a refresh carries");
const carried = withManualProofs(fresh, [old]);
ok("[MKT.SCRIPTS.778] green: a PROVED_BY_HAND line survives a second refresh, keeping its where and its sentence", carried.records.some((one) => one.id === "BHV-1" && one.reason.startsWith("Decided by ana") && one.where.path === "docs/x.md"), JSON.stringify(carried.records));
ok("[MKT.SCRIPTS.778] green: the run says how many it carried and from which run", /1 behaviour\(s\) proved by hand, carried from r1/.test(carried.facts?.manual ?? ""));
ok("[MKT.SCRIPTS.778] green: a measured record is not carried", !manualRecordsOf([old], "r", "PROGRESS").records.some((one) => one.id === "BHV-2"));
const measuredLater = { ...fresh, records: [{ id: "BHV-1", gap: "FAILED: a test of the behaviour fails" }] };
ok("[MKT.SCRIPTS.778] red: a measured line of another source never overwrites a hand proof", withManualProofs(measuredLater, [old]).records.filter((one) => one.id === "BHV-1").every((one) => one.gap === PROVED_BY_HAND));
ok("[MKT.SCRIPTS.778] green: another repository's or family's proofs are not carried", withManualProofs({ ...fresh, repo: "other" }, [old]).records.length === 1 && withManualProofs({ ...fresh, reportType: "SETUP" }, [old]).records.length === 1);
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
