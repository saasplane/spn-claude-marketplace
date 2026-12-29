// `lib/person.ts` — the once-a-session note a Stop hook says for a window that works in an open workstream with no active arc: its hours count as Outside a stage.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspace } from "../../../helpers/fixture.mjs";
import { outsideStageNote, OUTSIDE_STAGE, personFrom } from "../../../../src/scripts/lib/person.ts";
import { sessionDir } from "../../../../../plugin-support-lib/src/lib/debug-store.ts";

let total = 0, failed = 0;
const ok = (label, condition, detail = "") => {
  total += 1;
  if (condition) { console.log(`  PASS  ${label}`); return; }
  failed += 1;
  console.log(`  FAIL  ${label}${detail ? `\n        ${detail}` : ""}`);
};
const root = workspace("person-note", { ".spndevex/workstreams/open/036-x/arcs/N017/state.json": "{}\n", ".spndevex/workstreams/closed/008-old/approach.md": "x\n" });
const carry = (session, main) => { mkdirSync(sessionDir(root, session), { recursive: true }); writeFileSync(join(sessionDir(root, session), "tags.json"), JSON.stringify({ main })); };

carry("s1", { workstream: "036-x", arc: "N017", part: null, skill: null });
ok("a window with an active arc hears nothing", outsideStageNote(root, "s1") === "");
carry("s2", { workstream: "036-x", arc: null, part: null, skill: null });
ok("a window in an open workstream with no active arc hears the note", outsideStageNote(root, "s2") === OUTSIDE_STAGE && OUTSIDE_STAGE === "These hours count as Outside a stage.");
ok("and hears it once", outsideStageNote(root, "s2") === "");
carry("s3", { workstream: "008-old", arc: null, part: null, skill: null });
ok("a window in a workstream that is not open hears nothing", outsideStageNote(root, "s3") === "");
ok("a window with no workstream hears nothing", outsideStageNote(root, "s4") === "");

const byEmail = () => "pateldhruv05";
ok("the GitHub handle is the username, spelled as the record spells it", personFrom(["DhruvPPatel"], "dhruvppatel", byEmail) === "DhruvPPatel");
ok("a handle no record holds is the username as it is", personFrom(["ana"], "dhruvppatel", byEmail) === "dhruvppatel");
ok("with no GitHub sign-in, the Git email decides", personFrom(["dhruvppatel"], null, byEmail) === "pateldhruv05" && personFrom([], "  ", () => null) === null);

console.log(failed ? `\n  ${failed} of ${total} FAILED — person` : `\n  all ${total} passed — person`);
process.exit(failed ? 1 : 0);
