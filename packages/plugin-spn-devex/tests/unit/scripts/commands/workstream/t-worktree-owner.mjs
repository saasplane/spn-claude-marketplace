// Whose a workstream's worktree set is: recorded beside it.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setOf, ownerOfSet, recordOwner } from "../../../../../src/scripts/lib/worktree-owner.ts";

let failed = 0;
let total = 0;
const ok = (label, condition, detail = "") => { total += 1; if (condition) console.log(`  PASS  ${label}`); else { failed += 1; console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`); } };

const root = mkdtempSync(join(tmpdir(), "wt-"));
ok("[MKT.SCRIPTS.775] green: the set is .worktrees/<nnn>-<subject>, padded and lowercase", setOf(root, "43-Search") === join(root, ".worktrees", "043-search"));
ok("[MKT.SCRIPTS.775] green: a workstream of the dataset has its set by its number and its record's subject, and none with no subject", setOf(root, "55", "search") === join(root, ".worktrees", "055-search") && setOf(root, "55") === null);
ok("[MKT.SCRIPTS.775] red: an id with no number has no set", setOf(root, "search") === null);
const set = setOf(root, "43-search");
ok("[MKT.SCRIPTS.775] red: a set that is not open cannot be claimed", /finds no worktree set/.test(recordOwner(set, "ana", new Date()) ?? ""));
mkdirSync(set, { recursive: true });
ok("[MKT.SCRIPTS.775] green: the first login to record owns the set", recordOwner(set, "ana", new Date()) === null && ownerOfSet(set) === "ana");
ok("[MKT.SCRIPTS.775] red: another login cannot take it and is pointed to a set of their own", /ana's/.test(recordOwner(set, "bo", new Date()) ?? "") && ownerOfSet(set) === "ana");
console.log(failed ? `\n${failed} FAILED` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
